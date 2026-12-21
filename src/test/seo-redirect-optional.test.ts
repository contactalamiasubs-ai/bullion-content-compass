import { afterEach, expect, it, vi } from "vitest";

afterEach(() => vi.unstubAllEnvs());

it("skips redirects instead of failing the page when the Cloud connection is not configured", async () => {
  vi.stubEnv("SUPABASE_URL", "");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "");
  vi.spyOn(console, "error").mockImplementation(() => {});
  const { seoRedirect } = await import("@/lib/seo-redirect.server");
  await expect(seoRedirect("/about", "")).resolves.toBeNull();
});
