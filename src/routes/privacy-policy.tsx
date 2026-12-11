import type { ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHero } from "@/components/site";
import { sectionsQuery } from "@/lib/data";
import { pick, useLang } from "@/lib/i18n";
import { loadPublicPage } from "@/lib/seo-public.functions";
import { seoHead } from "@/lib/seo";

export const Route = createFileRoute("/privacy-policy")({
  staticData: { sitemap: true },
  loaderDeps: ({ search }) => ({ lang: search.lang }),
  loader: ({ context, deps }) => loadPublicPage(context.queryClient, "/privacy-policy", deps.lang),
  head: ({ loaderData }) => seoHead(loaderData?.seo),
  component: PrivacyPolicy,
});

function linkedText(text: string): ReactNode[] {
  return text.split(/(https?:\/\/[^\s)]+)/g).map((part, index) =>
    /^https?:\/\//.test(part) ? (
      <a
        key={index}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        dir="ltr"
        className="break-all text-gold underline underline-offset-4"
      >
        {part}
      </a>
    ) : (
      part
    ),
  );
}

type PolicyBlock = { type: "heading" | "list" | "paragraph"; lines: string[] };

function PolicyContent({ body }: { body: string }) {
  const blocks: PolicyBlock[] = [];
  for (const rawLine of body.split("\n")) {
    const line = rawLine.trim();
    if (!line) {
      if (blocks.at(-1)?.type === "paragraph") blocks.at(-1)?.lines.push("");
      continue;
    }
    if (line.startsWith("## ")) {
      blocks.push({ type: "heading", lines: [line.slice(3)] });
    } else if (line.startsWith("- ")) {
      if (blocks.at(-1)?.type === "list") blocks.at(-1)?.lines.push(line.slice(2));
      else blocks.push({ type: "list", lines: [line.slice(2)] });
    } else if (blocks.at(-1)?.type === "paragraph") {
      blocks.at(-1)?.lines.push(line);
    } else {
      blocks.push({ type: "paragraph", lines: [line] });
    }
  }

  return blocks.map((block, index) => {
    if (block.type === "heading") {
      return (
        <h2 key={index} className="pt-3 text-2xl font-semibold text-gold">
          {block.lines[0]}
        </h2>
      );
    }
    if (block.type === "list") {
      return (
        <ul key={index} className="list-disc space-y-2 ps-6 leading-relaxed text-muted-foreground">
          {block.lines.map((line, lineIndex) => (
            <li key={lineIndex}>{linkedText(line)}</li>
          ))}
        </ul>
      );
    }
    return (
      <p key={index} className="whitespace-pre-line leading-8 text-muted-foreground">
        {linkedText(block.lines.join("\n"))}
      </p>
    );
  });
}

function PrivacyPolicy() {
  const { lang } = useLang();
  const { data: sections } = useQuery(sectionsQuery);
  const policy = sections?.["privacy_policy"];
  const title = pick(policy, "title", lang) || (lang === "ar" ? "سياسة الخصوصية" : "Privacy Policy");

  return (
    <main>
      <PageHero title={title} centered />
      <section className="mx-auto max-w-4xl px-4 py-14">
        <article className="space-y-6 rounded-2xl border border-border bg-card p-6 sm:p-10">
          <PolicyContent body={pick(policy, "body", lang)} />
        </article>
      </section>
    </main>
  );
}
