import { createFileRoute } from "@tanstack/react-router";
import { ForgotPanel } from "@/components/login-panel";
export const Route = createFileRoute("/forgot-password")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "طلب استعادة كلمة المرور | جولد سنتر" }, { name: "description", content: "استعادة كلمة المرور في جولد سنتر." }, { property: "og:title", content: "طلب استعادة كلمة المرور | جولد سنتر" }, { property: "og:description", content: "استعادة كلمة المرور في جولد سنتر." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});
function Page() { return <ForgotPanel />; }
