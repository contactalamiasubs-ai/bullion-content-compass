import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useLocation,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useMemo, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { LangProvider } from "@/lib/i18n";
import { Header, Footer, Popup } from "@/components/site";
import { Toaster } from "@/components/ui/sonner";
import { ShoppingProvider } from "@/components/shopping-provider";
import { seoBundleQuery, seedPublicQueries } from "@/lib/seo-public.functions";
import { SeoAnalytics } from "@/components/seo-analytics";
import { GOOGLE_TAG_MANAGER_ID, googleTagManagerScript } from "@/lib/google-tag";

function NotFoundComponent() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-gold-gradient">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">الصفحة غير موجودة</h2>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            الرئيسية
          </Link>
        </div>
      </div>
    </main>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold text-foreground">This page didn't load</h1>
        <div className="mt-6 flex justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
          >
            Try again
          </button>
          <a href="/" className="rounded-md border border-input px-4 py-2 text-sm">
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>): { lang?: "ar" | "en" } => search["lang"] === "en" || search["lang"] === "ar" ? { lang: search["lang"] } : {},
  loader: async ({ context }) => {
    const bundle = await context.queryClient.ensureQueryData(seoBundleQuery);
    seedPublicQueries(context.queryClient, bundle);
    return bundle;
  },
  head: ({ loaderData }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(loaderData?.config?.google_verification ? [{ name: "google-site-verification", content: loaderData.config.google_verification }] : []),
      ...(loaderData?.config?.bing_verification ? [{ name: "msvalidate.01", content: loaderData.config.bing_verification }] : []),
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "preconnect", href: import.meta.env["VITE_SUPABASE_URL"], crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=El+Messiri:wght@500;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const lang = location.search.lang === "en" ? "en" : "ar";
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} suppressHydrationWarning>
      <head>
        <script id="goldcenter-gtm" dangerouslySetInnerHTML={{ __html: googleTagManagerScript }} />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("theme")==="light")document.documentElement.classList.add("light")}catch(e){}`,
          }}
        />
        <HeadContent />
      </head>
      <body>
        <noscript>
          <iframe
            title="Google Tag Manager"
            src={`https://www.googletagmanager.com/ns.html?id=${GOOGLE_TAG_MANAGER_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const bundle = Route.useLoaderData();
  useMemo(() => {
    queryClient.setQueryData(seoBundleQuery.queryKey, bundle);
    seedPublicQueries(queryClient, bundle);
  }, [queryClient, bundle]);
  const { pathname } = useLocation();
  const bare = pathname.startsWith("/admin") || pathname.startsWith("/auth") || pathname === "/set-password" || pathname === "/reset-password" || pathname === "/account" || ["/login", "/register", "/forgot-password", "/verify-email"].includes(pathname);

  return (
    <QueryClientProvider client={queryClient}>
      <LangProvider>
        <ShoppingProvider>
        {!bare && <Header />}
        {!bare && <Popup />}
        <Outlet />
        <SeoAnalytics />
        {!bare && <Footer />}
        <Toaster />
        </ShoppingProvider>
      </LangProvider>
    </QueryClientProvider>
  );
}
