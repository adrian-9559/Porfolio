"use client";
import type { GetStaticPaths, GetStaticProps } from "next";

import { useMemo } from "react";
import Head from "next/head";
import Link from "next/link";

import DocsLayout from "@/layouts/docs";
import {
  getGuideBySlug,
  getGuides,
  guideTotalMinutes,
  resolveCurriculumMeta,
  type ContentMeta,
} from "@/lib/blog/registry";
import { LEVELS } from "@/lib/blog/taxonomy";
import {
  IconBook,
  IconChevronRight,
  IconClock,
} from "@/components/blog/shared";
import { DocBreadcrumb, TechChips } from "@/components/docs/DocChrome";
import { siteConfig } from "@/config/site";
import { useT } from "@/hooks/useT";
import { getDocLogos } from "@/lib/blog/docLogos";

type GuideMeta = ReturnType<typeof getGuides>[number];

interface Props {
  guide: GuideMeta;
  curriculum: (ContentMeta & { optional?: boolean })[];
  totalMinutes: number;
}

function levelLabel(
  level: string | undefined,
  t: (k: string, p?: Record<string, string | number>) => string,
): string {
  if (!level) return "";
  const l = LEVELS.find((x) => x.id === level);

  return l ? t(l.labelKey) : level;
}

export default function GuidePage({ guide, curriculum, totalMinutes }: Props) {
  const { t } = useT();
  const first = curriculum[0];
  const guideLogos = useMemo(() => {
    const out: string[] = [];

    curriculum.slice(0, 4).forEach((doc) => {
      getDocLogos(doc).forEach((tech) => {
        if (!out.includes(tech)) out.push(tech);
      });
    });

    return out.slice(0, 5);
  }, [curriculum]);

  return (
    <DocsLayout
      seo={{
        title: guide.title,
        description: guide.description,
        ogType: "article",
      }}
    >
      <Head>
        <script
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "TechArticle",
              headline: guide.title,
              description: guide.description,
              datePublished: guide.publishedAt,
              author: {
                "@type": "Person",
                name: "Adrián Escribano Pérez",
                url: siteConfig.url,
              },
              publisher: { "@type": "Person", name: "Adrián Escribano Pérez" },
              keywords: guide.tags?.join(", "),
              mainEntityOfPage: {
                "@type": "WebPage",
                "@id": `${siteConfig.url}/docs/guias/${guide.slug}`,
              },
            }),
          }}
          type="application/ld+json"
        />
      </Head>

      <DocBreadcrumb
        items={[
          { href: "/docs", label: t("docs.breadcrumb") },
          { label: guide.title },
        ]}
      />

      <div className="mx-auto w-full max-w-[56rem]">
        <header>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
            {guide.category}
            {guide.level ? ` · ${levelLabel(guide.level, t)}` : ""}
          </p>
          <h1
            className="mt-4 text-4xl font-black leading-[1.05] text-[var(--text-primary)] md:text-[2.75rem]"
            style={{ letterSpacing: "-0.03em" }}
          >
            {guide.title}
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[var(--text-secondary)]">
            {guide.description}
          </p>

          {guideLogos.length > 0 && (
            <div className="mt-6">
              <TechChips label={t("docs.stack")} techs={guideLogos} />
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-y border-[var(--border-default)] py-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
              <IconBook className="h-3.5 w-3.5" />
              {curriculum.length} {t("docs.documentsWord")}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
              <IconClock className="h-3.5 w-3.5" />
              {Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m
            </span>
            {first && (
              <Link
                className="ds-btn-primary ml-auto min-h-11 no-underline"
                href={`/docs/${first.slug}`}
              >
                {t("docs.startGuide")} →
              </Link>
            )}
          </div>
        </header>

        <section aria-label={t("docs.guideContents")} className="mt-10">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-black text-[var(--text-primary)]">
              {t("docs.guideContents")}
            </h2>
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              {String(curriculum.length).padStart(2, "0")}{" "}
              {t("docs.documentsWord")}
            </span>
          </div>

          <ol className="divide-y divide-[var(--border-default)] overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)]">
            {curriculum.map((step, idx) => (
              <li key={step.slug}>
                <Link
                  className="group flex min-h-11 items-start gap-3.5 px-4 py-4 no-underline transition-colors hover:bg-[var(--bg-hover)] sm:px-5"
                  href={`/docs/${step.slug}`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-black transition-colors ${
                      idx === 0
                        ? "border-transparent bg-[var(--accent)] text-[var(--text-interactive)]"
                        : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-muted)] group-hover:border-[var(--accent)] group-hover:text-[var(--accent)]"
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${step.categoryColor}`}
                        />
                        {step.category} · {step.readTime}
                      </span>
                      {idx === 0 && (
                        <span className="rounded-full bg-[var(--accent-light)] px-1.5 py-0.5 text-[11px] leading-none font-bold normal-case tracking-normal text-[var(--accent)]">
                          {t("docs.startHere")}
                        </span>
                      )}
                      {step.optional && (
                        <span className="rounded-full bg-amber-500/10 px-1.5 py-0.5 text-[11px] leading-none font-bold normal-case tracking-normal text-amber-700 dark:text-amber-400">
                          {t("docs.optional")}
                        </span>
                      )}
                    </span>
                    <span className="mt-1.5 line-clamp-2 block text-[15px] font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
                      {step.title}
                    </span>
                    <span className="mt-1 line-clamp-2 block text-sm leading-relaxed text-[var(--text-secondary)]">
                      {step.description}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="mt-1 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
                  >
                    <IconChevronRight className="h-5 w-5" />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        {guide.tags && guide.tags.length > 0 && (
          <section className="mt-8">
            <h3 className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              {t("docs.stack")}
            </h3>
            <ul className="flex flex-wrap gap-1.5">
              {guide.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--text-secondary)]"
                >
                  #{tag}
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav
          aria-label={t("docs.pager")}
          className="mt-10 border-t border-[var(--border-default)] pt-6"
        >
          <Link
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--text-secondary)] no-underline transition-colors hover:text-[var(--text-primary)]"
            href="/docs"
          >
            ← {t("docs.breadcrumb")}
          </Link>
        </nav>
      </div>
    </DocsLayout>
  );
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: getGuides().map((g) => ({ params: { slug: g.slug } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const slug = params?.slug as string;
  const guide = getGuideBySlug(slug);

  if (!guide) return { notFound: true };

  return {
    props: {
      guide,
      curriculum: resolveCurriculumMeta(guide),
      totalMinutes: guideTotalMinutes(guide),
    },
  };
};
