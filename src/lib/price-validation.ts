import { z } from "zod";

// One GoldAPI key fetches both metals; fixed endpoints avoid arbitrary URLs and SSRF.
export type MetalSymbol = "XAU" | "XAG";
export function goldApiUrl(symbol: MetalSymbol) {
  return `https://www.goldapi.io/api/${symbol}/USD`;
}
export function goldApiErrorMessage(status: number) {
  if (status === 401 || status === 403) return "المفتاح غير صالح أو غير مصرّح له";
  if (status === 429) return "تم تجاوز حد الطلبات المسموح للمفتاح";
  if (status >= 500) return `خادم GoldAPI غير متاح حاليًا (${status})`;
  return `تعذر قراءة مصدر الأسعار (${status})`;
}
export const quoteSchema = z.object({
  symbol: z.enum(["XAU", "XAG"]),
  price: z.number().finite().positive(),
  currency: z.literal("USD"),
  updatedAt: z.string().datetime(),
});
export function validateQuote(value: unknown, symbol: "XAU" | "XAG", now = Date.now()) {
  const q = quoteSchema.parse(value);
  if (q.symbol !== symbol) throw new Error("المعدن لا يطابق المصدر");
  const age = now - Date.parse(q.updatedAt);
  if (age > 15 * 60 * 1000 || age < -60 * 1000)
    throw new Error("بيانات المصدر قديمة أو توقيتها غير صالح");
  return q;
}
/** Reads one metal from GoldAPI and normalizes it. checkFreshness=false is used for key tests (markets may be closed). */
export async function fetchGoldApiQuote(
  symbol: MetalSymbol,
  apiKey: string,
  { send = fetch, checkFreshness = true, now = Date.now() }: { send?: typeof fetch; checkFreshness?: boolean; now?: number } = {},
) {
  if (!/^[A-Za-z0-9_-]{8,200}$/.test(apiKey)) throw new Error("صيغة المفتاح غير صحيحة");
  let res: Response;
  try {
    res = await send(goldApiUrl(symbol), {
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
      headers: { Accept: "application/json", "x-access-token": apiKey },
    });
  } catch {
    throw new Error("تعذر الوصول إلى GoldAPI (انتهت المهلة أو انقطع الاتصال)");
  }
  // A redirect must never bypass the fixed provider endpoint.
  if (!res.ok) throw new Error(goldApiErrorMessage(res.status));
  const body = await res.text();
  if (body.length > 20000) throw new Error("استجابة المصدر أكبر من الحد المسموح");
  let raw: { metal?: unknown; currency?: unknown; price?: unknown; timestamp?: unknown; error?: unknown };
  try {
    raw = JSON.parse(body);
  } catch {
    throw new Error("استجابة GoldAPI غير مفهومة");
  }
  if (typeof raw.error === "string") throw new Error(`GoldAPI: ${raw.error.slice(0, 200)}`);
  const ts = typeof raw.timestamp === "number" ? (raw.timestamp > 1e12 ? raw.timestamp : raw.timestamp * 1000) : NaN;
  const quote = {
    symbol: raw.metal,
    price: raw.price,
    currency: raw.currency,
    updatedAt: Number.isFinite(ts) ? new Date(ts).toISOString() : "",
  };
  if (checkFreshness) return validateQuote(quote, symbol, now);
  const q = quoteSchema.parse(quote);
  if (q.symbol !== symbol) throw new Error("المعدن لا يطابق المصدر");
  return q;
}
export const analysisSchema = z.object({
  accepted: z.boolean(),
  gold_usd: z.number().positive(),
  silver_usd: z.number().positive(),
  summary_ar: z.string().min(1).max(600),
  summary_en: z.string().min(1).max(600),
});
export function validateAnalysis(value: unknown, gold: number, silver: number) {
  const a = analysisSchema.parse(value);
  if (!a.accepted || a.gold_usd !== gold || a.silver_usd !== silver)
    throw new Error("التحليل لم يؤكد أرقام المصدر؛ لم تُغيّر الأسعار.");
  return a;
}
