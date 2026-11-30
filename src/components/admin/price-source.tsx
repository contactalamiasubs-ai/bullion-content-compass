import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Coins } from "lucide-react";
import { toast } from "sonner";
import { SingleEditor } from "@/components/admin/editors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { priceApiStatus, priceApiUsage, refreshVerifiedPrices, saveGoldSilverApiKey, savePriceApiLimit, testGoldSilverApiKey } from "@/lib/prices.functions";
import { verifiedPricesQuery } from "@/lib/data";
import { priceRefreshQueryKeys } from "@/lib/price-budget";

export function PriceSource() {
  const qc = useQueryClient();
  const refresh = useServerFn(refreshVerifiedPrices);
  const [busy, setBusy] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const { data: updates = [] } = useQuery(verifiedPricesQuery);
  return (
    <div className="space-y-6">
      <SingleEditor
        table="site_settings"
        id={1}
        queryKey={["settings"]}
        fields={[
          { name: "price_source_enabled", label: "تفعيل مصدر GoldAPI", type: "bool" },
        ]}
      />
      <ApiKeyBox />
      <DailyBudget />
      <Button
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setRefreshError(null);
          try {
            await refresh();
            await Promise.all(priceRefreshQueryKeys.map(queryKey => qc.invalidateQueries({ queryKey })));
            toast.success("تم توثيق وتحديث أسعار الذهب والفضة");
          } catch (err) {
            const message = err instanceof Error ? err.message : "تعذر تحديث الأسعار";
            setRefreshError(message);
            toast.error(message);
          } finally {
            void qc.invalidateQueries({ queryKey: ["admin", "price-api-status"] });
            void qc.invalidateQueries({ queryKey: ["admin", "price-api-usage"] });
            setBusy(false);
          }
        }}
      >
        <Coins />
        {busy ? "جارٍ التحليل والتوثيق…" : "جلب الأسعار وتحليلها وتحديثها"}
      </Button>
      {refreshError && <p role="alert" className="text-sm text-destructive">{refreshError}</p>}
      <p className="text-xs text-muted-foreground">المصدر يحدّث سعر الأونصة بالدولار فقط. أسعار البيع والشراء بالجنيه وأسعار الجرام للمنتجات تبقى حسب إعداداتك الحالية.</p>
      {updates.map((update) => (
        <div key={update.id} className="space-y-2 border-t border-border py-4">
          <p dir="ltr">
            XAU: {update.gold_usd} USD · XAG: {update.silver_usd} USD
          </p>
          <p>
            {new Date(update.verified_at).toLocaleString("ar-EG", { timeZone: "Africa/Cairo" })}
          </p>
          <p className="text-sm text-muted-foreground">{update.summary_ar}</p>
          <p className="text-xs text-muted-foreground">
            وقت مصدر الذهب: {new Date(update.gold_source_at).toLocaleString("ar-EG")} · الفضة:{" "}
            {new Date(update.silver_source_at).toLocaleString("ar-EG")}
          </p>
        </div>
      ))}
    </div>
  );
}


type TestResult = { ok: boolean; gold: number | null; silver: number | null; goldError: string | null; silverError: string | null };

function ApiKeyBox() {
  const qc = useQueryClient();
  const getStatus = useServerFn(priceApiStatus);
  const save = useServerFn(saveGoldSilverApiKey);
  const test = useServerFn(testGoldSilverApiKey);
  const status = useQuery({ queryKey: ["admin", "price-api-status"], queryFn: () => getStatus() });
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState<"save" | "test" | null>(null);
  const [result, setResult] = useState<TestResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const run = async (kind: "save" | "test") => {
    setBusy(kind);
    setError(null);
    try {
      const r = kind === "save" ? await save({ data: { apiKey: key.trim() } }) : await test();
      setResult(r);
      if (kind === "save" && "saved" in r && r.saved) {
        setKey("");
        toast.success("تم اختبار المفتاح وحفظه");
      }
      await qc.invalidateQueries({ queryKey: ["admin", "price-api-status"] });
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر الاتصال");
    } finally {
      void qc.invalidateQueries({ queryKey: ["admin", "price-api-usage"] });
      setBusy(null);
    }
  };
  const s = status.data;
  const connected = s?.hasKey && s.status === "connected";
  return (
    <div className="space-y-3 rounded-md border border-border p-4">
      <label className="block text-sm font-medium" htmlFor="gold-silver-key">Gold & Silver API Key</label>
      <p className="text-xs text-muted-foreground">
        مفتاح واحد من GoldAPI (goldapi.io) لجلب سعر الذهب XAU والفضة XAG. يُحفظ على الخادم ولا يظهر بعد الحفظ.
      </p>
      <div className="grid gap-2 sm:flex">
        <Input id="gold-silver-key" type="password" autoComplete="off" dir="ltr" value={key}
          placeholder={s?.hasKey ? "•••••••• (محفوظ — أدخل مفتاحًا جديدًا للاستبدال)" : "goldapi-xxxxxxxx"}
          onChange={(e) => setKey(e.target.value)} />
        <Button disabled={!key.trim() || !!busy} onClick={() => run("save")}>{busy === "save" ? "جارٍ الاختبار…" : "اختبار وحفظ"}</Button>
        <Button variant="outline" disabled={!s?.hasKey || !!busy} onClick={() => run("test")}>{busy === "test" ? "جارٍ الاختبار…" : "اختبار الاتصال"}</Button>
      </div>
      <p className={`text-sm ${connected ? "text-emerald-500" : s?.status === "failed" ? "text-destructive" : "text-muted-foreground"}`}>
        الحالة: {!s?.hasKey ? "لا يوجد مفتاح محفوظ" : connected ? "متصل ✓" : s.status === "failed" ? `فشل الاتصال — ${s.lastError ?? ""}` : "لم يُختبر بعد"}
        {s?.checkedAt && <span className="text-xs text-muted-foreground"> · آخر فحص {new Date(s.checkedAt).toLocaleString("ar-EG")}</span>}
      </p>
      {error && <p className="text-sm text-destructive">فشل الاتصال — {error}</p>}
      {result && (
        <div className="grid gap-1 text-sm" dir="ltr">
          <p className={result.goldError ? "text-destructive" : "text-emerald-500"}>XAU: {result.gold ?? "—"} USD {result.goldError && `· ${result.goldError}`}</p>
          <p className={result.silverError ? "text-destructive" : "text-emerald-500"}>XAG: {result.silver ?? "—"} USD {result.silverError && `· ${result.silverError}`}</p>
          {"saved" in result && !(result as { saved?: boolean }).saved && <p className="text-destructive" dir="rtl">لم يُحفظ المفتاح لأن الاختبار فشل.</p>}
        </div>
      )}
    </div>
  );
}

function DailyBudget() {
  const qc = useQueryClient();
  const getUsage = useServerFn(priceApiUsage);
  const saveLimit = useServerFn(savePriceApiLimit);
  const usage = useQuery({ queryKey: ["admin", "price-api-usage"], queryFn: () => getUsage(), refetchInterval: 60_000 });
  const [draft, setDraft] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const value = draft ?? (usage.data?.daily_limit?.toString() ?? "");
  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      const limit = value.trim() === "" ? null : Number(value);
      if (limit !== null && (!Number.isInteger(limit) || limit < 0 || limit > 1_000_000)) throw new Error("أدخل عددًا صحيحًا من 0 إلى 1000000");
      await saveLimit({ data: { limit } });
      await qc.invalidateQueries({ queryKey: ["admin", "price-api-usage"] });
      setDraft(null);
      toast.success("تم حفظ الحد اليومي");
    } catch (err) { setError(err instanceof Error ? err.message : "تعذر الحفظ"); }
    finally { setBusy(false); }
  };
  return <section className="space-y-3 border-t border-border py-4">
    <label htmlFor="price-daily-limit" className="block text-sm font-medium">الحد اليومي لطلبات GoldAPI</label>
    <div className="flex flex-wrap gap-2">
      <Input id="price-daily-limit" type="number" min={0} max={1_000_000} step={1} dir="ltr" className="max-w-64" value={value} placeholder="بلا حد" disabled={usage.isPending || busy || !!usage.error} onChange={e => setDraft(e.target.value)} />
      <Button disabled={usage.isPending || busy || !!usage.error} onClick={save}>{busy ? "جارٍ الحفظ…" : "حفظ الحد اليومي"}</Button>
    </div>
    <p className="text-xs text-muted-foreground">كل اختبار أو تحديث = طلبان. الطلبات الفاشلة تُحسب أيضًا. 0 يوقف الطلبات، وترك الخانة فارغة يلغي الحد المحلي. حدود باقة GoldAPI تظل سارية.</p>
    {usage.data && <>
      <p className="text-sm">المستخدم اليوم: <strong>{usage.data.used}</strong> · المتبقي: <strong>{usage.data.remaining ?? "بلا حد"}</strong></p>
      <p className="text-xs text-muted-foreground">بداية اليوم التالي: {new Date(usage.data.resets_at).toLocaleString("ar-EG", { timeZone: "Africa/Cairo" })} (القاهرة)</p>
      {usage.data.remaining !== null && usage.data.remaining < 2 && <p className="text-sm text-destructive">لا يتبقى طلبان لجلب الذهب والفضة.</p>}
    </>}
    {(error || usage.error) && <p role="alert" className="text-sm text-destructive">{error ?? (usage.error instanceof Error ? usage.error.message : "تعذر تحميل استهلاك الطلبات")}</p>}
  </section>;
}
