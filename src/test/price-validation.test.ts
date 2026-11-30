import { describe, expect, it, vi } from "vitest";
import { fetchGoldApiQuote, validateAnalysis, validateQuote } from "@/lib/price-validation";
describe("trusted prices", () => {
  const fresh = () => ({ metal: "XAU", currency: "USD", price: 3539, timestamp: Math.floor(Date.now() / 1000) });
  it("reads gold from the fixed GoldAPI endpoint with the key header", async () => {
    const send = vi.fn().mockResolvedValue(Response.json(fresh()));
    const q = await fetchGoldApiQuote("XAU", "goldapi-testkey123", { send });
    expect(q.price).toBe(3539);
    expect(send).toHaveBeenCalledWith("https://www.goldapi.io/api/XAU/USD", expect.objectContaining({ redirect: "manual", headers: expect.objectContaining({ "x-access-token": "goldapi-testkey123" }) }));
  });
  it("uses the same key for silver on its own endpoint", async () => {
    const send = vi.fn().mockResolvedValue(Response.json({ ...fresh(), metal: "XAG", price: 41.2 }));
    expect((await fetchGoldApiQuote("XAG", "goldapi-testkey123", { send })).price).toBe(41.2);
    expect(send).toHaveBeenCalledWith("https://www.goldapi.io/api/XAG/USD", expect.anything());
  });
  it("explains an invalid key", async () => {
    const send = vi.fn().mockResolvedValue(new Response("{}", { status: 401 }));
    await expect(fetchGoldApiQuote("XAU", "goldapi-badkey123", { send })).rejects.toThrow("المفتاح غير صالح");
  });
  it.each([301, 302, 307])("rejects source redirect %s", async (status) => {
    const send = vi.fn().mockResolvedValue(new Response(null, { status, headers: { Location: "http://127.0.0.1/" } }));
    await expect(fetchGoldApiQuote("XAU", "goldapi-testkey123", { send })).rejects.toThrow(`(${status})`);
    expect(send).toHaveBeenCalledTimes(1);
  });
  it("rejects a malformed key without contacting the provider", async () => {
    const send = vi.fn();
    await expect(fetchGoldApiQuote("XAU", "bad key", { send })).rejects.toThrow();
    expect(send).not.toHaveBeenCalled();
  });
  it("rejects a source payload above the 20000 character limit", async () => {
    const send = vi.fn().mockResolvedValue(new Response(" ".repeat(20001)));
    await expect(fetchGoldApiQuote("XAU", "goldapi-testkey123", { send })).rejects.toThrow("استجابة المصدر أكبر من الحد المسموح");
  });
  it("rejects a mismatched metal", async () => {
    const send = vi.fn().mockResolvedValue(Response.json({ ...fresh(), metal: "XAG" }));
    await expect(fetchGoldApiQuote("XAU", "goldapi-testkey123", { send })).rejects.toThrow("المعدن لا يطابق");
  });
  it("rejects stale or mismatched source data", () => {
    const now = Date.parse("2026-11-10T12:00:00Z");
    const q = { symbol: "XAU", currency: "USD", price: 4074.6, updatedAt: "2026-11-10T11:59:00Z" };
    expect(validateQuote(q, "XAU", now).price).toBe(4074.6);
    expect(() => validateQuote(q, "XAG", now)).toThrow();
    expect(() => validateQuote({ ...q, updatedAt: "2026-11-10T11:00:00Z" }, "XAU", now)).toThrow();
  });
  it("never accepts model-invented or rounded prices", () => {
    const a = {
      accepted: true,
      gold_usd: 4074.6,
      silver_usd: 57.3,
      summary_ar: "تم",
      summary_en: "Validated",
    };
    expect(validateAnalysis(a, 4074.6, 57.3).gold_usd).toBe(4074.6);
    expect(() => validateAnalysis({ ...a, gold_usd: 4075 }, 4074.6, 57.3)).toThrow();
    expect(() => validateAnalysis({ ...a, accepted: false }, 4074.6, 57.3)).toThrow();
  });
});
