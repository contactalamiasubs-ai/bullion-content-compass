import { describe, expect, it } from "vitest";
import { changedFields } from "@/lib/changed-fields";

describe("settings save keeps source-updated prices", () => {
  it("sends only the edited field, never the stale ounce prices", () => {
    const loaded = { tiktok: null, gold_usd: 4079.56, silver_usd: 57.43 };
    expect(changedFields({ tiktok: "https://tiktok.com/@gc", gold_usd: 4079.56, silver_usd: 57.43 }, loaded)).toEqual({ tiktok: "https://tiktok.com/@gc" });
  });
  it("still saves a price the administrator edits by hand", () => {
    expect(changedFields({ gold_usd: 4100, silver_usd: 57.43 }, { gold_usd: 4079.56, silver_usd: 57.43 })).toEqual({ gold_usd: 4100 });
  });
});
