import { publicSiteClient } from "@/lib/seo-public.server";
import { publicPathSchema } from "@/lib/seo";
export async function seoRedirect(path: string, query: string) {
  if (!publicPathSchema.safeParse(path).success || path === "/") return null;
  // Redirects are optional: a missing or unreachable Cloud connection must not take pages down.
  let target: string | undefined;
  try {
    const result = await publicSiteClient().from("seo_redirects").select("target_path").eq("source_path",path).eq("active",true).maybeSingle();
    if (result.error) { console.error("Redirect lookup failed", result.error.message); return null; }
    target = result.data?.target_path;
  } catch (error) { console.error("Redirect lookup failed", error instanceof Error ? error.message : "unknown"); return null; }
  if (!target || target === path || !publicPathSchema.safeParse(target).success) return null;
  return target + query;
}