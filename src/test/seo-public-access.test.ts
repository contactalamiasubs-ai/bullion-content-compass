import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ from: vi.fn(), rpc: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({ createClient: () => mocks }));
// Site content comes from the site database; replaced here so tests never open live connections.
vi.mock("@/lib/mysql.server", () => ({
  publicRead: (_key: string, load: () => Promise<unknown>) => load(),
  normalize: (_table: string, row: unknown) => row,
  sqlBatch: async (queries: string[]) => queries.map((q) => (q.includes("`site_settings`") ? [{ id: 1 }] : [])),
}));
import { readPublicBundle } from "@/lib/seo-public.server";

describe("Public SEO access boundary", () => {
  beforeEach(() => {
    vi.stubEnv("SUPABASE_URL", "https://example.test");
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
    mocks.from.mockReset();
    mocks.rpc.mockReset();
    mocks.from.mockImplementation(() => ({
      select: () => ({ order: () => ({ range: async () => ({
        data: [], error: null,
      }) }) }),
    }));
  });
  afterEach(() => vi.unstubAllEnvs());

  it("reads only the public verification projection, never configuration records", async () => {
    mocks.rpc.mockResolvedValue({ data: [{ google_verification: "google-tag", bing_verification: "bing-tag", measurement_id: "G-123", private_setting: "must-not-leak" }], error: null });
    const bundle = await readPublicBundle();
    expect(mocks.rpc).toHaveBeenCalledWith("public_seo_tags");
    expect(mocks.from.mock.calls.some(([table]) => table === "seo_config")).toBe(false);
    expect(bundle.config).toEqual({ id: 1, google_verification: "google-tag", bing_verification: "bing-tag", measurement_id: "G-123" });
  });

  it("reads image records through the public, published-only access boundary", async () => {
    mocks.rpc.mockResolvedValue({ data: [], error: null });
    const bundle = await readPublicBundle();
    expect(mocks.from).toHaveBeenCalledWith("seo_images");
    expect(bundle.images).toEqual([]);
    expect(bundle.config).toBeNull();
  });

  it("still renders with default tags, leaking nothing, if the public tag read fails", async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: { message: "internal database detail" } });
    const bundle = await readPublicBundle();
    expect(bundle.config).toBeNull();
    expect(JSON.stringify(bundle)).not.toContain("internal database detail");
  });
});
