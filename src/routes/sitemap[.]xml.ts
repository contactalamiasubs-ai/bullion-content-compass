import { createFileRoute } from "@tanstack/react-router";
import { getRouterInstance } from "@tanstack/react-start";
import { sitemapStaticPaths, sitemapPathForLocation, isSitemapRouteIncluded, sitemapXML, type SitemapEntry } from "@/lib/sitemap";
import { SEO_ORIGIN, publicEntityPaths, buildSeo } from "@/lib/seo";

export const Route = createFileRoute("/sitemap.xml")({
  staticData: { sitemap: false },
  server: { handlers: { GET: async () => {
    try {
      const { readPublicBundle } = await import("@/lib/seo-public.server");
      const b = await readPublicBundle(); const router = await getRouterInstance();
      const entries: SitemapEntry[] = sitemapStaticPaths(router).filter(path => buildSeo(b,path).robots !== "noindex").map(path => ({ path }));
      for (const publicPath of publicEntityPaths(b)) {
        if (buildSeo(b, publicPath).robots === "noindex") continue;
        const id = publicPath.split("/").pop();
        if (!id) continue;
        const to = publicPath.startsWith("/products/") ? "/products/$id" : publicPath.startsWith("/posts/") ? "/posts/$slug" : publicPath.startsWith("/services/") ? "/services/$id" : publicPath.startsWith("/groups/") ? "/groups/$id" : "/categories/$id";
        const routeId = to === "/products/$id" ? "/products_/$id" : to === "/services/$id" ? "/services_/$id" : to;
        if (!isSitemapRouteIncluded(router.routesById[routeId])) continue;
        const location = router.buildLocation({ to, params: { id, slug: id }, search: () => ({}), hash: "" });
        const path = sitemapPathForLocation(router, location, routeId);
        if (path) entries.push({ path });
      }
      return new Response(sitemapXML(SEO_ORIGIN, entries), { headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=60" } });
    } catch (error) {
      console.error("Sitemap unavailable", error);
      return new Response("Sitemap unavailable", { status: 503, headers: { "Cache-Control": "no-store" } });
    }
  } } },
});