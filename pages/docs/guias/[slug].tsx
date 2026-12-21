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
import { IconBook, IconClock } from "@/components/blog/shared";
import { siteConfig } from "@/config/site";
import { useT } from "@/hooks/useT";
import { getDocLogos, techLogo, TECH_LABELS } from "@/lib/blog/docLogos";
import { siteShot } from "@/lib/docs/siteShots";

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

    return out.slice(0, 9);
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

      <div>
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]"
        >
          <Link
            className="no-underline transition-colors hover:text-[var(--text-primary)]"
            href="/docs"
          >
            {t("docs.breadcrumb")}
          </Link>
          <span aria-hidden="true">/</span>
          <span
            aria-current="page"
            className="max-w-[280px] truncate font-medium text-[var(--text-secondary)]"
          >
            {guide.title}
          </span>
        </nav>

        <header className="mb-8">
          <div className="mb-6 flex flex-col gap-8 rounded-3xl border border-[var(--border-default)] bg-[var(--bg-card)] p-6 shadow-sm md:p-10 lg:flex-row lg:items-center">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                {guide.category}
                {guide.level ? ` · ${levelLabel(guide.level, t)}` : ""}
              </p>
              <h1
                className="mt-3 text-4xl font-black leading-tight text-[var(--text-primary)] md:text-5xl"
                style={{ letterSpacing: "-0.04em" }}
              >
                {guide.title}
              </h1>
              <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)] md:text-lg">
                {guide.description}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-[var(--text-muted)]">
                <span className="flex items-center gap-1.5">
                  <IconBook className="h-3.5 w-3.5" />
                  {curriculum.length} {t("docs.documentsWord")}
                </span>
                <span aria-hidden="true">·</span>
                <span className="flex items-center gap-1.5">
                  <IconClock className="h-3.5 w-3.5" />
                  {Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m
                </span>
              </div>
            </div>

            {guideLogos.length > 0 && (
              <div
                aria-hidden="true"
                className="grid shrink-0 grid-cols-3 gap-3 self-center sm:grid-cols-4 lg:grid-cols-3"
              >
                {guideLogos.map((tech, i) => {
                  const shot = siteShot(tech);

                  return (
                    <span
                      key={tech}
                      className="guide-logo-float flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)]"
                      style={{ animationDelay: `${i * 0.35}s` }}
                      title={TECH_LABELS[tech] ?? tech}
                    >
                      <img
                        alt=""
                        className={
                          shot
                            ? "h-full w-full object-cover"
                            : "max-h-full max-w-full object-contain p-4"
                        }
                        loading="lazy"
                        src={shot ?? techLogo(tech)}
                      />
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {first && (
            <Link
              className="ds-btn-primary no-underline"
              href={`/docs/${first.slug}`}
            >
              {t("docs.startGuide")} →
            </Link>
          )}
        </header>

        <section aria-label={t("docs.guideContents")} className="space-y-1">
          <h2 className="mb-4 text-lg font-bold text-[var(--text-primary)]">
            {t("docs.guideContents")}
          </h2>
          {curriculum.map((step, idx) => (
            <Link
              key={step.slug}
              className="group flex items-center gap-3 rounded-xl px-4 py-3 no-underline transition-colors hover:bg-[var(--bg-hover)]"
              href={`/docs/${step.slug}`}
            >
              <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-[10px] font-bold text-[var(--text-muted)] transition-colors group-hover:border-[var(--accent)] group-hover:text-[var(--accent)]">
                {idx + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${step.categoryColor}`}
                  />
                  {step.category}
                  {step.optional && (
                    <span className="rounded bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-600 dark:text-amber-400">
                      {t("docs.optional")}
                    </span>
                  )}
                </span>
                <span className="block truncate text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                  {step.title}
                </span>
              </span>
              <span className="flex-shrink-0 text-[10px] tabular-nums text-[var(--text-muted)]">
                {step.readTime}
              </span>
            </Link>
          ))}
        </section>

        {guide.tags && guide.tags.length > 0 && (
          <section className="mt-8 border-t border-[var(--border-default)] pt-6">
            <h3 className="mb-3 text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
              Stack
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {guide.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </section>
        )}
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
