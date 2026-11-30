import { describe, expect, it, vi } from "vitest";
import { priceBudgetSchema, reserveMetalRequests } from "@/lib/price-budget";
import { priceRefreshBridgeUrl, relayPriceRefresh, usesHostedPriceRefresh } from "@/lib/price-refresh-bridge";

describe("daily provider budget", () => {
  it("reserves exactly two provider requests for the two metals", async () => {
    const rpc = vi.fn().mockResolvedValue({ error: null });
    await reserveMetalRequests({ rpc });
    expect(rpc).toHaveBeenCalledExactlyOnceWith("reserve_price_api_requests", { _count: 2 });
  });
  it("blocks before any provider request when the daily budget is exhausted", async () => {
    const rpc = vi.fn().mockResolvedValue({ error: { message: "daily_price_limit" } });
    const send = vi.fn();
    await expect((async () => { await reserveMetalRequests({ rpc }); send(); })()).rejects.toThrow();
    expect(send).not.toHaveBeenCalled();
  });
  it("fails closed when the counter is unavailable", async () => {
    await expect(reserveMetalRequests({ rpc: vi.fn().mockResolvedValue({ error: { message: "connection failure" } }) })).rejects.toThrow();
  });
  it("accepts a zero pause limit and an explicit unlimited limit", () => {
    expect(priceBudgetSchema.parse({ limit: 0 }).limit).toBe(0);
    expect(priceBudgetSchema.parse({ limit: null }).limit).toBeNull();
  });
  it.each([-1, 1.5, 1000001])("rejects invalid daily limit %s", limit => {
    expect(priceBudgetSchema.safeParse({ limit }).success).toBe(false);
  });
});

describe("external-host refresh", () => {
  it("relays Hostinger without relaying local or hosted execution", () => {
    expect(usesHostedPriceRefresh("https://goldcenterstr.com/")).toBe(true);
    expect(usesHostedPriceRefresh("http://localhost:8080/")).toBe(false);
    expect(usesHostedPriceRefresh("https://bullion-content-compass.lovable.app/")).toBe(false);
    expect(usesHostedPriceRefresh("https://lovable.app.attacker.test/")).toBe(true);
  });
  it("uses only the pinned service and staff bearer, never a provider key", async () => {
    const send = vi.fn().mockResolvedValue(Response.json({ success: true }));
    expect(await relayPriceRefresh("Bearer test-staff-token", send)).toEqual({ success: true });
    expect(send).toHaveBeenCalledExactlyOnceWith(priceRefreshBridgeUrl, { method: "POST", headers: { Authorization: "Bearer test-staff-token", "Content-Type": "application/json" }, body: "{}", redirect: "manual" });
  });
  it("never calls the hosted service without a session", async () => {
    const send = vi.fn();
    await expect(relayPriceRefresh(null, send)).rejects.toThrow();
    expect(send).not.toHaveBeenCalled();
  });
  it("does not report success when the hosted route is unpublished", async () => {
    await expect(relayPriceRefresh("Bearer test-staff-token", vi.fn().mockResolvedValue(new Response("Not found", { status: 404 })))).rejects.toThrow();
  });
  it("does not retry an ambiguous refresh failure", async () => {
    const send = vi.fn().mockRejectedValue(new Error("connection lost"));
    await expect(relayPriceRefresh("Bearer test-staff-token", send)).rejects.toThrow();
    expect(send).toHaveBeenCalledTimes(1);
  });
});