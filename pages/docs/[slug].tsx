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
import { getDocLogos } from "@/lib/blog/docLogos";
import { DocBreadcrumb, TechChips } from "@/components/docs/DocChrome";
import ResourceDeepDive from "@/components/docs/ResourceDeepDive";
import {
  TaxonomyMetaStrip,
  PrerequisitesBlock,
  ObjectivesBlock,
  RelatedContentBlock,
} from "@/components/blog/TaxonomyMeta";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import {
  IconArrowLeft,
  IconCheck,
  IconChevronRight,
  IconClock,
} from "@/components/blog/shared";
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
  const logos = getDocLogos(meta).slice(0, 5);
  const articleRef = useRef<HTMLElement>(null);
  const stepsRef = useRef<HTMLElement>(null);
  const routeListRef = useRef<HTMLOListElement>(null);
  const [tocItems, setTocItems] = useState<
    { id: string; label: string; level: number }[]
  >([]);
  const [activeHeading, setActiveHeading] = useState("");
  const [textScale, setTextScale] = useState(100);
  const [tocOpen, setTocOpen] = useState(false);
  const tocButtonRef = useRef<HTMLButtonElement>(null);
  const tocWrapperRef = useRef<HTMLDivElement>(null);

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

  // En móvil la fila de pasos se auto-centra en el documento actual
  useEffect(() => {
    const strip = stepsRef.current;
    const current = strip?.querySelector<HTMLElement>('[aria-current="page"]');

    if (strip && current && strip.clientWidth > 0) {
      strip.scrollLeft =
        current.offsetLeft - strip.clientWidth / 2 + current.clientWidth / 2;
    }
  }, [meta.slug]);

  // La lista de la ruta del rail se centra en el documento actual
  useEffect(() => {
    const list = routeListRef.current;
    const current = list?.querySelector<HTMLElement>('[aria-current="page"]');

    if (list && current && list.clientHeight > 0) {
      const listRect = list.getBoundingClientRect();
      const currentRect = current.getBoundingClientRect();

      list.scrollTop +=
        currentRect.top -
        listRect.top -
        listRect.height / 2 +
        currentRect.height / 2;
    }
  }, [meta.slug, currentPosition]);

  // Escape dentro del acordeón «En esta página» (móvil) lo cierra y
  // devuelve el foco al botón que lo abrió
  useEffect(() => {
    if (!tocOpen) return;
    const wrapper = tocWrapperRef.current;

    if (!wrapper) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setTocOpen(false);
        tocButtonRef.current?.focus();
      }
    };

    wrapper.addEventListener("keydown", onKey);

    return () => wrapper.removeEventListener("keydown", onKey);
  }, [tocOpen]);

  const hasBeforeStart =
    (meta.prerequisites?.length ?? 0) > 0 || (meta.objectives?.length ?? 0) > 0;
  const hasRail = Boolean(ownerGuide) || tocItems.length > 1;
  const railLabelCls =
    "font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]";

  const tocNav = (
    <nav aria-label={t("docs.onThisPage")}>
      <p className={`mb-3 ${railLabelCls}`}>{t("docs.onThisPage")}</p>
      <ul className="border-l border-[var(--border-default)]">
        {tocItems.map((item) => (
          <li key={item.id}>
            <a
              aria-current={activeHeading === item.id ? "true" : undefined}
              className={`-ml-px flex min-h-11 items-center border-l-2 py-1.5 pr-2 text-[13px] leading-snug transition-colors ${
                item.level === 3 ? "pl-5" : "pl-3"
              } ${
                activeHeading === item.id
                  ? "border-[var(--accent)] font-bold text-[var(--accent)]"
                  : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
              href={`#${item.id}`}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );

  const routeNav = ownerGuide && guideSteps.length > 1 && (
    <nav aria-label={t("docs.guideIndex")}>
      <Link
        className="group block no-underline"
        href={`/docs/guias/${ownerGuide.slug}`}
      >
        <p className={railLabelCls}>{t("docs.guideIndex")}</p>
        <p className="mt-1.5 text-sm font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
          {ownerGuide.title}
        </p>
      </Link>
      <div
        aria-hidden="true"
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--bg-surface)]"
      >
        <div
          className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-300"
          style={{
            width: `${Math.round((currentPosition / guideSteps.length) * 100)}%`,
          }}
        />
      </div>
      <p className="mt-2 font-mono text-[11px] text-[var(--text-muted)]">
        {t("docs.lesson")} {String(currentPosition).padStart(2, "0")} /{" "}
        {String(guideSteps.length).padStart(2, "0")}
      </p>
      <ol
        ref={routeListRef}
        className="mt-4 max-h-[42vh] space-y-0.5 overflow-y-auto pr-1"
      >
        {guideSteps.map((step, i) => {
          const isCurrent = step.slug === meta.slug;
          const isDone = i + 1 < currentPosition;

          return (
            <li key={step.slug}>
              <Link
                aria-current={isCurrent ? "page" : undefined}
                className={`flex min-h-11 items-start gap-2.5 rounded-lg px-2.5 py-2 text-[13px] leading-snug no-underline transition-colors ${
                  isCurrent
                    ? "bg-[var(--accent-light)] font-bold text-[var(--accent)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                }`}
                href={`/docs/${step.slug}`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] font-black ${
                    isCurrent
                      ? "border-transparent bg-[var(--accent)] text-[var(--text-interactive)]"
                      : isDone
                        ? "border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent)]"
                        : "border-[var(--border-default)] text-[var(--text-muted)]"
                  }`}
                >
                  {isDone ? <IconCheck className="h-3 w-3" /> : i + 1}
                </span>
                <span className="line-clamp-2">{step.title}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );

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

      <DocBreadcrumb
        items={[
          { href: "/docs", label: t("docs.breadcrumb") },
          ...(ownerGuide
            ? [
                {
                  href: `/docs/guias/${ownerGuide.slug}`,
                  label: ownerGuide.title,
                },
              ]
            : []),
          { label: meta.title },
        ]}
      />

      <div
        className={
          hasRail
            ? "w-full lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[260px_minmax(0,1fr)]"
            : "mx-auto w-full max-w-[52rem]"
        }
      >
        {hasRail && (
          <aside className="hidden lg:block">
            <div className="sticky top-24 max-h-[calc(100dvh-8rem)] space-y-8 overflow-y-auto pb-6 pr-2">
              {routeNav}
              {tocItems.length > 1 && tocNav}
            </div>
          </aside>
        )}

        <div className="min-w-0 max-w-[52rem]">
          {/* Cabecera editorial, sin caja contenedora */}
          <header>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              {ownerGuide && currentPosition > 0 && (
                <span className="rounded-full bg-[var(--accent)] px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-interactive)]">
                  {t("docs.lesson")} {String(currentPosition).padStart(2, "0")}{" "}
                  / {String(guideSteps.length).padStart(2, "0")}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${meta.categoryColor}`}
                />
                {meta.category}
              </span>
            </div>

            <h1
              className="mt-4 text-4xl font-black leading-[1.05] text-[var(--text-primary)] md:text-[2.75rem]"
              style={{ letterSpacing: "-0.03em" }}
            >
              {meta.title}
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[var(--text-secondary)]">
              {meta.description}
            </p>

            {logos.length > 0 && (
              <div className="mt-6">
                <TechChips label={t("docs.stack")} techs={logos} />
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-y border-[var(--border-default)] py-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                <IconClock className="h-3.5 w-3.5" />
                {meta.readTime}
                {t("blog.readTimeSuffix")}
              </span>
              <span className="text-xs font-medium text-[var(--text-muted)]">
                {formatDate(meta.publishedAt)}
              </span>
              <TaxonomyMetaStrip meta={meta} />
              <span className="ml-auto inline-flex items-center gap-1">
                <button
                  aria-label={`${t("docs.fontDecrease")} ${textScale}%`}
                  className="flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-card)] text-xs font-black text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] disabled:opacity-40"
                  disabled={textScale === 100}
                  type="button"
                  onClick={() => changeScale(textScale === 125 ? 112 : 100)}
                >
                  A−
                </button>
                <button
                  aria-label={`${t("docs.fontIncrease")} ${textScale}%`}
                  className="flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-card)] text-sm font-black text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] disabled:opacity-40"
                  disabled={textScale === 125}
                  type="button"
                  onClick={() => changeScale(textScale === 100 ? 112 : 125)}
                >
                  A+
                </button>
              </span>
            </div>

            {meta.tags && meta.tags.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {meta.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--text-secondary)]"
                  >
                    #{tag}
                  </li>
                ))}
              </ul>
            )}
          </header>

          {/* Pasos de la ruta en horizontal (móvil/tablet) */}
          {ownerGuide && guideSteps.length > 1 && (
            <nav
              ref={stepsRef}
              aria-label={t("docs.guideIndex")}
              className="mt-8 flex gap-2 overflow-x-auto pb-2 lg:hidden"
            >
              {guideSteps.map((step, i) => {
                const isCurrent = step.slug === meta.slug;

                return (
                  <Link
                    key={step.slug}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 text-sm font-semibold transition-colors ${
                      isCurrent
                        ? "border-transparent bg-[var(--accent)] text-[var(--text-interactive)] shadow-sm"
                        : "border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                    }`}
                    href={`/docs/${step.slug}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-5 w-5 items-center justify-center rounded-full font-mono text-[10px] font-black ${
                        isCurrent
                          ? "bg-black/15 text-[var(--text-interactive)]"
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

          {hasBeforeStart && (
            <section
              aria-label={t("docs.beforeStart")}
              className="mt-8 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5 md:p-6"
            >
              <h2 className="mb-5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                {t("docs.beforeStart")}
              </h2>
              <div
                className={`grid gap-6 ${
                  (meta.prerequisites?.length ?? 0) > 0 &&
                  (meta.objectives?.length ?? 0) > 0
                    ? "sm:grid-cols-2"
                    : ""
                }`}
              >
                <PrerequisitesBlock meta={meta} />
                <ObjectivesBlock meta={meta} />
              </div>
            </section>
          )}

          {/* «En esta página» en móvil/tablet (el rail ya lo muestra en escritorio) */}
          {tocItems.length > 1 && (
            <div
              ref={tocWrapperRef}
              className="mt-8 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] lg:hidden"
            >
              <button
                ref={tocButtonRef}
                aria-controls="toc-mobile-panel"
                aria-expanded={tocOpen}
                className="flex min-h-11 w-full items-center justify-between gap-3 px-5 py-3 text-left"
                type="button"
                onClick={() => setTocOpen((v) => !v)}
              >
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  {t("docs.onThisPage")}
                </span>
                <IconChevronRight
                  className={`h-4 w-4 text-[var(--text-muted)] transition-transform duration-200 ${
                    tocOpen ? "rotate-90" : ""
                  }`}
                />
              </button>
              {tocOpen && (
                <nav
                  aria-label={t("docs.onThisPage")}
                  className="border-t border-[var(--border-default)] px-5 py-3"
                  id="toc-mobile-panel"
                >
                  <ul className="space-y-0.5">
                    {tocItems.map((item) => (
                      <li key={item.id}>
                        <a
                          aria-current={
                            activeHeading === item.id ? "true" : undefined
                          }
                          className={`flex min-h-11 items-center rounded-lg px-2 text-sm leading-snug transition-colors ${
                            item.level === 3 ? "pl-5" : ""
                          } ${
                            activeHeading === item.id
                              ? "bg-[var(--accent-light)] font-bold text-[var(--accent)]"
                              : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                          }`}
                          href={`#${item.id}`}
                          onClick={() => {
                            const dest = document.getElementById(item.id);

                            if (dest) {
                              dest.tabIndex = -1;
                              dest.focus({ preventScroll: true });
                            }
                            setTocOpen(false);
                          }}
                        >
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
            </div>
          )}

          <article
            ref={articleRef}
            className="doc-prose mt-10 mb-4"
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

          <ResourceDeepDive
            category={meta.category}
            categoryId={meta.categoryId}
            objectives={meta.objectives}
            slug={meta.slug}
            tags={meta.tags}
            title={meta.title}
          />

          <div className="mt-10">
            <RelatedContentBlock meta={meta} />
          </div>

          {/* Anterior / siguiente */}
          <nav
            aria-label={t("docs.pager")}
            className="mt-10 grid gap-3 sm:grid-cols-2"
          >
            <Link
              className="group block min-h-11 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5 no-underline transition-colors hover:border-[var(--border-hover)] hover:shadow-sm"
              href={
                prevMeta
                  ? `/docs/${prevMeta.slug}`
                  : ownerGuide
                    ? `/docs/guias/${ownerGuide.slug}`
                    : "/docs"
              }
            >
              <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                <IconArrowLeft className="h-3.5 w-3.5" />
                {t("docs.previous")}
              </span>
              <span className="mt-2 line-clamp-2 block font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
                {prevMeta?.title ?? ownerGuide?.title ?? t("docs.breadcrumb")}
              </span>
              {prevMeta && (
                <span className="mt-1 line-clamp-1 block text-xs leading-relaxed text-[var(--text-muted)]">
                  {prevMeta.description}
                </span>
              )}
            </Link>
            {nextMeta && (
              <Link
                className="group block min-h-11 rounded-2xl border border-[var(--accent)] bg-[var(--accent-light)] p-5 text-right no-underline transition-colors hover:shadow-sm"
                href={`/docs/${nextMeta.slug}`}
              >
                <span className="flex items-center justify-end gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                  {t("docs.next")}
                  <span aria-hidden="true">→</span>
                </span>
                <span className="mt-2 line-clamp-2 block font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
                  {nextMeta.title}
                </span>
                <span className="mt-1 line-clamp-1 block text-xs leading-relaxed text-[var(--text-secondary)]">
                  {nextMeta.description}
                </span>
              </Link>
            )}
          </nav>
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
