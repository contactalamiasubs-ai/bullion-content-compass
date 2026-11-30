import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { fetchGoldApiQuote } from "./price-validation";
import { priceBudgetSchema, priceUsageSchema, reserveMetalRequests } from "./price-budget";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

type AuthCtx = { supabase: SupabaseClient<Database>; userId: string };
async function assertPrices({ supabase, userId }: AuthCtx) {
  const { data: allowed, error } = await supabase.rpc("has_dashboard_permission", { _user_id: userId, _permission: "prices" });
  if (error || !allowed) throw new Error("غير مسموح");
}
async function storedKey(supabase: AuthCtx["supabase"]) {
  const { data, error } = await supabase.rpc("price_api_key");
  if (error) throw new Error("تعذر قراءة إعداد المفتاح");
  if (!data) throw new Error("أدخل مفتاح Gold & Silver API واحفظه أولًا");
  return data as string;
}
/** Tests one key against both metals independently. */
async function testKey(key: string) {
  const [gold, silver] = await Promise.allSettled([
    fetchGoldApiQuote("XAU", key, { checkFreshness: false }),
    fetchGoldApiQuote("XAG", key, { checkFreshness: false }),
  ]);
  const msg = (r: PromiseSettledResult<unknown>) => (r.status === "rejected" ? (r.reason instanceof Error ? r.reason.message : "خطأ غير معروف") : null);
  const goldError = msg(gold);
  const silverError = msg(silver);
  return {
    ok: !goldError && !silverError,
    gold: gold.status === "fulfilled" ? gold.value.price : null,
    silver: silver.status === "fulfilled" ? silver.value.price : null,
    goldError,
    silverError,
    error: [goldError && `الذهب: ${goldError}`, silverError && `الفضة: ${silverError}`].filter(Boolean).join(" · ") || null,
  };
}

export const priceApiStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertPrices(context);
    const { data, error } = await context.supabase.rpc("price_api_status");
    if (error) throw new Error("تعذر قراءة حالة الاتصال");
    const row = (Array.isArray(data) ? data[0] : data) ?? null;
    return {
      hasKey: !!row?.has_key,
      status: (row?.status ?? "unknown") as string,
      lastError: (row?.last_error ?? null) as string | null,
      checkedAt: (row?.checked_at ?? null) as string | null,
    };
  });

export const saveGoldSilverApiKey = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ apiKey: z.string().trim().regex(/^[A-Za-z0-9_-]{8,200}$/, "صيغة المفتاح غير صحيحة") }).parse(d))
  .handler(async ({ context, data }) => {
    await assertPrices(context);
    await reserveMetalRequests(context.supabase);
    const result = await testKey(data.apiKey);
    // Only a key that works for both metals replaces the stored one.
    if (!result.ok) return { saved: false, ...result };
    const { error } = await context.supabase.rpc("save_price_api_key", { _api_key: data.apiKey });
    if (error) throw new Error("نجح الاختبار لكن تعذر حفظ المفتاح");
    return { saved: true, ...result };
  });

export const testGoldSilverApiKey = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertPrices(context);
    const key = await storedKey(context.supabase);
    await reserveMetalRequests(context.supabase);
    const result = await testKey(key);
    const { error: recordError } = await context.supabase.rpc("record_price_api_check", { _ok: result.ok, _error: result.error ?? "" });
    if (recordError) throw new Error("تعذر حفظ نتيجة الاتصال");
    return result;
  });

export const refreshVerifiedPrices = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { runPriceRefresh } = await import("./prices.server");
    return runPriceRefresh(context);
  });

export const priceApiUsage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertPrices(context);
    const { data, error } = await context.supabase.rpc("price_api_usage");
    if (error) throw new Error("تعذر تحميل استهلاك الطلبات");
    return priceUsageSchema.parse(data?.[0]);
  });

export const savePriceApiLimit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => priceBudgetSchema.parse(data))
  .handler(async ({ context, data }) => {
    await assertPrices(context);
    const { error } = await context.supabase.rpc("save_price_api_limit", data.limit === null ? {} : { _limit: data.limit });
    if (error) throw new Error("تعذر حفظ الحد اليومي");
    return { success: true };
  });
