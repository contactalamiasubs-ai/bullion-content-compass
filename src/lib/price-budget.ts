import { z } from "zod";

export const priceBudgetSchema = z.object({ limit: z.number().int().min(0).max(1_000_000).nullable() });
export const priceUsageSchema = z.object({
  daily_limit: z.number().int().nonnegative().nullable(),
  used: z.number().int().nonnegative(),
  remaining: z.number().int().nonnegative().nullable(),
  resets_at: z.string(),
});

type BudgetClient = { rpc: (name: "reserve_price_api_requests", args: { _count: number }) => PromiseLike<{ error: { message: string } | null }> };

/** Reserve both calls atomically before either metal is requested; failures are still billable attempts. */
export async function reserveMetalRequests(client: BudgetClient) {
  const { error } = await client.rpc("reserve_price_api_requests", { _count: 2 });
  if (error) {
    if (error.message.includes("daily_price_limit")) throw new Error("بلغت الحد اليومي لطلبات GoldAPI؛ يلزم طلبان للذهب والفضة. غيّر الحد أو انتظر بداية اليوم التالي بتوقيت القاهرة.");
    throw new Error("تعذر التحقق من رصيد الطلبات؛ لم يُرسل أي طلب إلى GoldAPI.");
  }
}

export const priceRefreshQueryKeys = [["settings"], ["verified-prices"], ["prices"], ["history"], ["products"], ["admin", "site_settings"], ["admin", "price-api-status"], ["admin", "price-api-usage"]] as const;