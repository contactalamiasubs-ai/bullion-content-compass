import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/prices")({
  staticData: { sitemap: false },
  server: { handlers: {
    POST: async ({ request }) => {
      const { handlePriceRefreshBridge } = await import("@/lib/prices.server");
      return handlePriceRefreshBridge(request);
    },
  } },
});