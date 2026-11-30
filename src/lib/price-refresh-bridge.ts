export const priceRefreshBridgeUrl = "https://bullion-content-compass.lovable.app/api/public/prices";

export function usesHostedPriceRefresh(url: string) {
  const host = new URL(url).hostname;
  return host !== "localhost" && host !== "127.0.0.1" && !host.endsWith(".lovable.app");
}

export async function relayPriceRefresh(authorization: string | null, send: typeof fetch = fetch) {
  if (!authorization?.startsWith("Bearer ") || !authorization.slice(7)) throw new Error("يرجى تسجيل الدخول مرة أخرى.");
  let response: Response;
  try {
    // No timeout/retries: the AI validation may already be running and must not be billed twice.
    response = await send(priceRefreshBridgeUrl, { method: "POST", headers: { Authorization: authorization, "Content-Type": "application/json" }, body: "{}", redirect: "manual" });
  } catch { throw new Error("تعذر الاتصال بخدمة توثيق الأسعار؛ تحقق من آخر سعر قبل إعادة المحاولة."); }
  const result = await response.json().catch(() => null) as { success?: boolean; error?: string } | null;
  if (response.status === 404) throw new Error("خدمة تحديث الأسعار غير منشورة؛ انشر آخر تحديث على Lovable ثم حدّث هوستنجر.");
  if (!response.ok || result?.success !== true) throw new Error(result?.error ?? "تعذر توثيق الأسعار؛ لم يُؤكد تطبيق السعر الجديد.");
  return { success: true };
}