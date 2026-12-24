"use client";
import type { GetStaticPaths, GetStaticProps } from "next";

import Head from "next/head";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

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
import { siteShot } from "@/lib/docs/siteShots";
import ResourceDeepDive from "@/components/docs/ResourceDeepDive";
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
  const articleRef = useRef<HTMLElement>(null);
  const [tocItems, setTocItems] = useState<
    { id: string; label: string; level: number }[]
  >([]);
  const [activeHeading, setActiveHeading] = useState("");
  const [textScale, setTextScale] = useState(100);

  useEffect(() => {
    const saved = Number(localStorage.getItem("docs-text-scale"));

    if ([100, 112, 125].includes(saved)) setTextScale(saved);
  }, []);

  const changeScale = (value: number) => {
    setTextScale(value);
    localStorage.setItem("docs-text-scale", String(value));
  };

  // Índice «En esta página»: se genera desde los títulos reales del tutorial
  useEffect(() => {
    const root = articleRef.current;

    if (!root) return;
    const heads = [...root.querySelectorAll("h2, h3")];
    const items = heads
      .map((h, i) => {
        const label = h.textContent?.trim() ?? "";

        if (!h.id) {
          h.id =
            `sec-${i}-` +
            label
              .toLowerCase()
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, "")
              .slice(0, 40);
        }

        return { id: h.id, label, level: h.tagName === "H2" ? 2 : 3 };
      })
      .filter((item) => item.label);

    setTocItems(items);
    if (!items.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveHeading(entry.target.id);
        });
      },
      { rootMargin: "-15% 0px -75% 0px" },
    );

    heads.forEach((h) => observer.observe(h));

    return () => observer.disconnect();
  }, [meta.slug, locale]);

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

        <div className="w-full">
          <div>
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
                      {logos.map((tech, i) => {
                        const shot = siteShot(tech);

                        return (
                          <span
                            key={tech}
                            className={`guide-logo-float flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-[var(--border-default)] ${
                              shot
                                ? "bg-[var(--bg-surface)] p-0"
                                : "bg-[var(--bg-surface)] p-4"
                            }`}
                            style={{ animationDelay: `${i * 0.35}s` }}
                            title={TECH_LABELS[tech] ?? tech}
                          >
                            <img
                              alt=""
                              className={
                                shot
                                  ? "h-full w-full object-cover"
                                  : "max-h-full max-w-full object-contain"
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
                    <span
                      aria-label={t("docs.onThisPage")}
                      className="inline-flex items-center gap-1"
                      role="group"
                    >
                      <button
                        aria-label={t("docs.fontDecrease")}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-xs font-black text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] disabled:opacity-40"
                        disabled={textScale === 100}
                        type="button"
                        onClick={() => changeScale(100)}
                      >
                        A−
                      </button>
                      <button
                        aria-label={t("docs.fontIncrease")}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-sm font-black text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] disabled:opacity-40"
                        disabled={textScale === 125}
                        type="button"
                        onClick={() =>
                          changeScale(textScale === 100 ? 112 : 125)
                        }
                      >
                        A+
                      </button>
                    </span>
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

            {/* Pasos de la ruta en horizontal */}
            {ownerGuide && guideSteps.length > 1 && (
              <nav
                aria-label={t("docs.guideIndex")}
                className="mb-6 flex gap-2 overflow-x-auto pb-2"
              >
                {guideSteps.map((step, i) => {
                  const isCurrent = step.slug === meta.slug;

                  return (
                    <Link
                      key={step.slug}
                      aria-current={isCurrent ? "page" : undefined}
                      className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-2 text-sm font-semibold transition-all ${
                        isCurrent
                          ? "border-transparent bg-[var(--accent)] text-[var(--text-interactive)] shadow-sm"
                          : "border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                      }`}
                      href={`/docs/${step.slug}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black ${
                          isCurrent
                            ? "bg-white/25 text-white"
                            : "bg-[var(--bg-surface)] text-[var(--text-muted)]"
                        }`}
                      >
                        {i + 1}
                      </span>
                      {step.title}
                    </Link>
                  );
                })}
              </nav>
            )}

            <section aria-label={t("docs.beforeStart")} className="mb-2">
              <h2 className="mb-4 text-sm font-black uppercase tracking-widest text-[var(--text-muted)]">
                {t("docs.beforeStart")}
              </h2>
              <div className="grid gap-6 lg:grid-cols-2 [&>*]:mb-0">
                <PrerequisitesBlock meta={meta} />
                <ObjectivesBlock meta={meta} />
              </div>
            </section>

            {/* Separador entre requisitos previos y el contenido del recurso */}
            <div aria-hidden="true" className="my-10 flex items-center gap-4">
              <span className="h-px flex-1 bg-[var(--border-default)]" />
              <span className="h-2 w-2 rotate-45 bg-[var(--accent)]" />
              <span className="h-px flex-1 bg-[var(--border-default)]" />
            </div>

            {/* Contenido largo */}
            <div className="flex items-start gap-10">
              {tocItems.length > 1 && (
                <aside
                  aria-label={t("docs.onThisPage")}
                  className="sticky top-24 hidden max-h-[calc(100vh-8rem)] w-60 shrink-0 overflow-y-auto rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-3 shadow-sm xl:block"
                >
                  <p className="mb-3 px-3 text-[11px] font-black uppercase tracking-widest text-[var(--text-muted)]">
                    {t("docs.onThisPage")}
                  </p>
                  <nav className="space-y-1">
                    {tocItems.map((item) => (
                      <a
                        key={item.id}
                        aria-current={
                          activeHeading === item.id ? "true" : undefined
                        }
                        className={`block rounded-lg px-3 py-1.5 text-sm leading-snug transition-colors ${
                          item.level === 3 ? "pl-6" : ""
                        } ${
                          activeHeading === item.id
                            ? "bg-[var(--accent-light)] font-bold text-[var(--accent)]"
                            : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                        }`}
                        href={`#${item.id}`}
                      >
                        {item.label}
                      </a>
                    ))}
                  </nav>
                </aside>
              )}
              <div className="mx-auto w-full min-w-0 max-w-[60rem]">
                <article
                  ref={articleRef}
                  className="doc-prose mb-10"
                  style={{ fontSize: `${textScale}%` }}
                >
                  {Component ? (
                    <Component />
                  ) : (
                    <div className="py-12 text-center text-[var(--text-secondary)]">
                      {t("blog.contentUnavailable")}
                    </div>
                  )}
                </article>
              </div>
            </div>

            <RelatedContentBlock meta={meta} />

            <ResourceDeepDive
              category={meta.category}
              categoryId={meta.categoryId}
              objectives={meta.objectives}
              slug={meta.slug}
              tags={meta.tags}
              title={meta.title}
            />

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
