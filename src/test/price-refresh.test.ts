import { createClient } from "@supabase/supabase-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Database } from "@/integrations/supabase/types";
import { executePriceRefresh } from "@/lib/prices.server";

vi.mock("@lovable.dev/ai-gateway", () => ({
  GatewayError: class extends Error {},
  generateResponse: vi.fn(async () => ({ id: "test-response", output: [{ type: "message", content: [{ type: "output_text", text: JSON.stringify({ accepted: true, gold_usd: 3539, silver_usd: 41.2, summary_ar: "موثق", summary_en: "Validated" }) }] }] })),
}));
// The site database is replaced here: a test must never write prices to the live Hostinger database.
const db = vi.hoisted(() => ({ writes: [] as { query: string; params: unknown[] }[], applyFails: false }));
vi.mock("@/lib/mysql.server", () => ({
  sql: vi.fn(async () => [{ price_source_enabled: 1 }]),
  exec: vi.fn(async (query: string, params: unknown[]) => {
    if (db.applyFails && query.startsWith("UPDATE site_settings")) throw new Error("apply failed");
    db.writes.push({ query, params });
    return { affectedRows: 1 };
  }),
}));
afterEach(() => { vi.unstubAllGlobals(); db.writes.length = 0; db.applyFails = false; });

function setup({ allowed = true, exhausted = false, key = "goldapi-testkey123", providerFails = false, applyFails = false } = {}) {
  const calls: string[] = [];
  db.applyFails = applyFails;
  const send = vi.fn(async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
    calls.push(url.pathname);
    if (url.hostname === "www.goldapi.io") {
      if (providerFails) return Response.json({}, { status: 429 });
      return Response.json({ metal: url.pathname.includes("XAU") ? "XAU" : "XAG", currency: "USD", price: url.pathname.includes("XAU") ? 3539 : 41.2, timestamp: Math.floor(Date.now() / 1000) });
    }
    if (url.pathname.endsWith("has_dashboard_permission")) return Response.json(allowed);
    if (url.pathname.endsWith("price_api_key")) return Response.json(key);
    if (url.pathname.endsWith("reserve_price_api_requests") && exhausted) return Response.json({ message: "daily_price_limit" }, { status: 400 });
    return new Response(null, { status: 204 });
  });
  vi.stubGlobal("fetch", send);
  const supabase = createClient<Database>("https://test.invalid", "test-public-key", { auth: { persistSession: false }, global: { fetch: send } });
  return { context: { supabase, userId: "test-user" }, calls };
}
describe("verified price refresh", () => {
  it("reserves once, fetches both fixed metals and applies exact source prices", async () => {
    const { context, calls } = setup();
    expect(await executePriceRefresh(context)).toEqual({ success: true });
    expect(calls.filter(p => p.endsWith("reserve_price_api_requests"))).toHaveLength(1);
    expect(calls.indexOf("/rest/v1/rpc/reserve_price_api_requests")).toBeLessThan(calls.indexOf("/api/XAU/USD"));
    expect(calls).toContain("/api/XAG/USD");
    expect(db.writes[0]?.query).toContain("INSERT INTO price_updates");
    expect(db.writes[0]?.params).toEqual(expect.arrayContaining([3539, 41.2, "test-response"]));
    expect(db.writes[1]).toMatchObject({ params: [3539, 41.2] });
    expect(db.writes[1]?.query).toContain("UPDATE site_settings");
  });
  it("rejects unauthorized staff before touching the key or provider", async () => {
    const { context, calls } = setup({ allowed: false });
    await expect(executePriceRefresh(context)).rejects.toThrow();
    expect(calls).toEqual(["/rest/v1/rpc/has_dashboard_permission"]);
  });
  it("does not consume quota or call the provider when no key is saved", async () => {
    const { context, calls } = setup({ key: "" });
    await expect(executePriceRefresh(context)).rejects.toThrow();
    expect(calls.some(p => p.includes("reserve_price") || p.startsWith("/api/"))).toBe(false);
  });
  it("does not contact either metal when the quota is exhausted", async () => {
    const { context, calls } = setup({ exhausted: true });
    await expect(executePriceRefresh(context)).rejects.toThrow();
    expect(calls.some(p => p.startsWith("/api/"))).toBe(false);
  });
  it("keeps both failed provider attempts counted without applying prices", async () => {
    const { context, calls } = setup({ providerFails: true });
    await expect(executePriceRefresh(context)).rejects.toThrow();
    expect(calls).toContain("/rest/v1/rpc/reserve_price_api_requests");
    expect(calls).toContain("/api/XAU/USD");
    expect(calls).toContain("/api/XAG/USD");
    expect(db.writes).toEqual([]);
  });
  it("never reports a successful refresh when price application failed", async () => {
    const { context } = setup({ applyFails: true });
    await expect(executePriceRefresh(context)).rejects.toThrow();
  });
});