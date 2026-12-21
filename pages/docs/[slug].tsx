"use client";
import type { GetStaticPaths, GetStaticProps } from "next";

import Head from "next/head";
import Link from "next/link";

import DocsLayout from "@/layouts/docs";
import {
  allContent,
  formatDate,
  getContentBySlug,
  getContentByType,
  getGuides,
  resolveCurriculumMeta,
  type ContentMeta,
} from "@/lib/blog/registry";
import { getContentComponent } from "@/lib/blog/componentMap";
import { getDocLogos, techLogo, TECH_LABELS } from "@/lib/blog/docLogos";
import { LEVELS } from "@/lib/blog/taxonomy";
import {
  TaxonomyMetaStrip,
  PrerequisitesBlock,
  ObjectivesBlock,
  RelatedContentBlock,
} from "@/components/blog/TaxonomyMeta";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import { IconClock } from "@/components/blog/shared";
import { siteConfig } from "@/config/site";
import { useT } from "@/hooks/useT";
import { useLocaleStore } from "@/store/localeStore";

type GuideMeta = ReturnType<typeof getGuides>[number];

interface Props {
  meta: ContentMeta;
  prevMeta: ContentMeta | null;
  nextMeta: ContentMeta | null;
  ownerGuide: GuideMeta | null;
  guideSteps: ContentMeta[];
}

function levelLabel(
  level: string | undefined,
  t: (k: string, p?: Record<string, string | number>) => string,
): string {
  if (!level) return "";
  const l = LEVELS.find((x) => x.id === level);

  return l ? t(l.labelKey) : level;
}

/** Índice de la ruta a la que pertenece el documento (sidebar en escritorio). */
function GuideIndex({
  guide,
  steps,
  currentSlug,
}: {
  guide: GuideMeta;
  steps: ContentMeta[];
  currentSlug: string;
}) {
  const { t } = useT();

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)]">
      <div className="border-b border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-3">
        <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
          {t("docs.guideIndex")}
        </p>
        <Link
          className="mt-1 block truncate text-sm font-bold text-[var(--text-primary)] no-underline transition-colors hover:text-[var(--accent)]"
          href={`/docs/guias/${guide.slug}`}
        >
          {guide.title}
        </Link>
      </div>
      <ol className="py-1.5">
        {steps.map((step, idx) => {
          const isCurrent = step.slug === currentSlug;

          return (
            <li key={step.slug}>
              <Link
                aria-current={isCurrent ? "page" : undefined}
                className={`flex items-center gap-2.5 border-l-2 px-3.5 py-2 text-xs no-underline transition-colors ${
                  isCurrent
                    ? "border-[var(--accent)] bg-[var(--accent-light)] font-bold text-[var(--text-primary)]"
                    : "border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                }`}
                href={`/docs/${step.slug}`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md text-[9px] font-black ${
                    isCurrent
                      ? "bg-[var(--accent)] text-white"
                      : "bg-[var(--bg-surface)] text-[var(--text-muted)]"
                  }`}
                >
                  {idx + 1}
                </span>
                <span className="min-w-0 flex-1 truncate">{step.title}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default function DocPage({
  meta,
  prevMeta,
  nextMeta,
  ownerGuide,
  guideSteps,
}: Props) {
  const { t } = useT();
  const locale = useLocaleStore((s) => s.locale);
  const Component = getContentComponent(meta.id, locale);
  const currentPosition = ownerGuide
    ? guideSteps.findIndex((s) => s.slug === meta.slug) + 1
    : 0;
  const logos = getDocLogos(meta);

  return (
    <DocsLayout
      seo={{
        title: meta.title,
        description: meta.description,
        ogType: "article",
      }}
    >
      <Head>
        <script
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "TechArticle",
              headline: meta.title,
              description: meta.description,
              datePublished: meta.publishedAt,
              author: {
                "@type": "Person",
                name: "Adrián Escribano Pérez",
                url: siteConfig.url,
              },
              publisher: { "@type": "Person", name: "Adrián Escribano Pérez" },
              keywords: meta.tags?.join(", "),
              mainEntityOfPage: {
                "@type": "WebPage",
                "@id": `${siteConfig.url}/docs/${meta.slug}`,
              },
            }),
          }}
          type="application/ld+json"
        />
      </Head>
      <ReadingProgress />

      <div>
        {/* Breadcrumb */}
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
          {ownerGuide && (
            <>
              <span aria-hidden="true">/</span>
              <Link
                className="max-w-[220px] truncate no-underline transition-colors hover:text-[var(--text-primary)]"
                href={`/docs/guias/${ownerGuide.slug}`}
              >
                {ownerGuide.title}
              </Link>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span
            aria-current="page"
            className="max-w-[260px] truncate font-medium text-[var(--text-secondary)]"
          >
            {meta.title}
          </span>
        </nav>

        <div className="flex gap-8">
          <div className="min-w-0 flex-1">
            {/* Cabecera */}
            <header className="mb-8">
              <div className="mb-6 rounded-3xl border border-[var(--border-default)] bg-[var(--bg-card)] p-6 shadow-sm md:p-10">
                <div className="flex flex-col gap-10 lg:flex-row lg:items-center">
                  <div className="min-w-0 flex-1">
                    {ownerGuide && currentPosition > 0 && (
                      <span className="mb-4 inline-block rounded-full bg-[var(--accent-light)] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[var(--accent)]">
                        {t("docs.lesson")} {currentPosition} /{" "}
                        {guideSteps.length}
                      </span>
                    )}
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 rounded-full ${meta.categoryColor}`}
                      />
                      <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                        {meta.category}
                        {meta.level ? ` · ${levelLabel(meta.level, t)}` : ""}
                      </span>
                    </div>
                    <h1
                      className="mt-3 text-4xl font-black leading-tight text-[var(--text-primary)] md:text-5xl"
                      style={{ letterSpacing: "-0.04em" }}
                    >
                      {meta.title}
                    </h1>
                    <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)] md:text-lg">
                      {meta.description}
                    </p>
                  </div>

                  {logos.length > 0 && (
                    <div
                      aria-hidden="true"
                      className="grid shrink-0 grid-cols-3 gap-3 self-center sm:grid-cols-4 lg:grid-cols-3"
                    >
                      {logos.map((tech, i) => (
                        <span
                          key={tech}
                          className="guide-logo-float flex h-20 w-20 items-center justify-center rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4"
                          style={{ animationDelay: `${i * 0.35}s` }}
                          title={TECH_LABELS[tech] ?? tech}
                        >
                          <img
                            alt=""
                            className="max-h-full max-w-full object-contain"
                            loading="lazy"
                            src={techLogo(tech)}
                          />
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-[var(--border-default)] pt-5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[var(--text-muted)]">
                    <span className="flex items-center gap-1.5">
                      <IconClock className="h-3.5 w-3.5" />
                      {meta.readTime}
                      {t("blog.readTimeSuffix")}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDate(meta.publishedAt)}</span>
                    <TaxonomyMetaStrip meta={meta} />
                  </div>

                  {meta.tags && meta.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {meta.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </header>

            {/* Índice móvil */}
            {ownerGuide && guideSteps.length > 1 && (
              <details className="mb-6 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] lg:hidden">
                <summary className="cursor-pointer px-4 py-3 text-sm font-bold text-[var(--text-primary)]">
                  {t("docs.guideIndex")} — {ownerGuide.title}
                </summary>
                <div className="border-t border-[var(--border-default)] px-2 py-2">
                  <GuideIndex
                    currentSlug={meta.slug}
                    guide={ownerGuide}
                    steps={guideSteps}
                  />
                </div>
              </details>
            )}

            <div className="grid gap-4 lg:grid-cols-2 [&>*]:mb-0">
              <PrerequisitesBlock meta={meta} />
              <ObjectivesBlock meta={meta} />
            </div>

            {/* Contenido largo */}
            <article className="mb-10">
              {Component ? (
                <Component />
              ) : (
                <div className="py-12 text-center text-[var(--text-secondary)]">
                  {t("blog.contentUnavailable")}
                </div>
              )}
            </article>

            <RelatedContentBlock meta={meta} />

            {/* Siguiente documento */}
            {nextMeta && (
              <Link
                className="group mb-8 block no-underline"
                href={`/docs/${nextMeta.slug}`}
              >
                <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5 transition-all hover:border-[var(--border-hover)] hover:shadow-lg">
                  <div className="flex items-center gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-[var(--accent)]">
                        {t("docs.next")} →
                      </p>
                      <h3 className="truncate text-base font-bold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
                        {nextMeta.title}
                      </h3>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[var(--text-secondary)]">
                        {nextMeta.description}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[var(--accent-light)] text-[var(--accent)] transition-transform group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </div>
                </div>
              </Link>
            )}

            {/* Nav anterior / índice */}
            <nav
              aria-label={t("docs.breadcrumb")}
              className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-default)] pt-6"
            >
              <Link
                className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-secondary)] no-underline transition-colors hover:text-[var(--text-primary)]"
                href={ownerGuide ? `/docs/guias/${ownerGuide.slug}` : "/docs"}
              >
                ← {ownerGuide ? ownerGuide.title : t("docs.breadcrumb")}
              </Link>
              {prevMeta && (
                <Link
                  className="inline-flex max-w-[260px] items-center gap-2 truncate text-sm text-[var(--text-secondary)] no-underline transition-colors hover:text-[var(--text-primary)]"
                  href={`/docs/${prevMeta.slug}`}
                >
                  ← <span className="truncate">{prevMeta.title}</span>
                </Link>
              )}
            </nav>
          </div>

          {/* Sidebar escritorio */}
          {ownerGuide && guideSteps.length > 1 && (
            <aside
              aria-label={t("docs.guideIndex")}
              className="hidden w-72 shrink-0 lg:block"
            >
              <div className="sticky top-24">
                <GuideIndex
                  currentSlug={meta.slug}
                  guide={ownerGuide}
                  steps={guideSteps}
                />
              </div>
            </aside>
          )}
        </div>
      </div>
    </DocsLayout>
  );
}

export const getStaticPaths: GetStaticPaths = async () => {
  const docs = allContent.filter((c) => c.type !== "tool");

  return {
    paths: docs.map((d) => ({ params: { slug: d.slug } })),
    fallback: false,
  };
};

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const slug = params?.slug as string;
  const meta = getContentBySlug(slug);

  if (!meta || meta.type === "tool") return { notFound: true };

  const guides = getGuides();
  const ownerGuide =
    guides.find((g) => g.curriculum.some((s) => s.slug === slug)) ?? null;
  const guideSteps: ContentMeta[] = ownerGuide
    ? resolveCurriculumMeta(ownerGuide)
    : [];

  let prevMeta: ContentMeta | null = null;
  let nextMeta: ContentMeta | null = null;

  if (ownerGuide) {
    const idx = ownerGuide.curriculum.findIndex((s) => s.slug === slug);
    const prevSlug = idx > 0 ? ownerGuide.curriculum[idx - 1]?.slug : null;
    const nextSlug =
      idx < ownerGuide.curriculum.length - 1
        ? ownerGuide.curriculum[idx + 1]?.slug
        : null;

    if (prevSlug) prevMeta = getContentBySlug(prevSlug) ?? null;
    if (nextSlug) nextMeta = getContentBySlug(nextSlug) ?? null;
  } else {
    const sameType = getContentByType(meta.type);
    const idx = sameType.findIndex((c) => c.slug === slug);

    prevMeta = sameType[idx - 1] ?? null;
    nextMeta = sameType[idx + 1] ?? null;
  }

  return { props: { meta, prevMeta, nextMeta, ownerGuide, guideSteps } };
};
