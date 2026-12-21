"use client";
import { useMemo, useState } from "react";
import Link from "next/link";

import DocsLayout from "@/layouts/docs";
import {
  getGuides,
  getContentByType,
  guideTotalMinutes,
  type ContentMeta,
} from "@/lib/blog/registry";
import { LEVELS } from "@/lib/blog/taxonomy";
import GuideCover from "@/components/docs/GuideCover";
import { IconSearch, IconClock, IconBook } from "@/components/blog/shared";
import { useT } from "@/hooks/useT";
import ScrollReveal from "@/components/ui/ScrollReveal";

const ALL_GUIDES = getGuides();
const ALL_DOCS: ContentMeta[] = [
  ...getContentByType("tutorial"),
  ...getContentByType("article"),
];

const GRADIENTS: [string, string][] = [
  ["#7c3aed", "#06b6d4"],
  ["#06b6d4", "#8b5cf6"],
  ["#ec4899", "#7c3aed"],
  ["#8b5cf6", "#06b6d4"],
  ["#00f5ff", "#7c3aed"],
  ["#ec4899", "#06b6d4"],
];

function GuideCard({
  slug,
  title,
  description,
  steps,
  minutes,
}: {
  slug: string;
  title: string;
  description: string;
  steps: number;
  minutes: number;
}) {
  const { t } = useT();

  return (
    <Link className="group block no-underline" href={`/docs/guias/${slug}`}>
      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--border-hover)] hover:shadow-lg">
        <GuideCover slug={slug} title={title} />
        <div className="flex flex-1 flex-col p-4">
          <h3 className="mb-1 text-sm font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
            {title}
          </h3>
          <p className="mb-3 line-clamp-2 flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            {description}
          </p>
          <p className="flex items-center gap-3 text-[10px] font-medium text-[var(--text-muted)]">
            <span className="flex items-center gap-1">
              <IconBook className="h-3 w-3" />
              {steps} {t("docs.documentsWord")}
            </span>
            <span className="flex items-center gap-1">
              <IconClock className="h-3 w-3" />~{minutes} min
            </span>
          </p>
        </div>
      </article>
    </Link>
  );
}

function DocCard({ doc, seed }: { doc: ContentMeta; seed: number }) {
  const [from, to] = GRADIENTS[Math.abs(seed) % GRADIENTS.length];

  return (
    <Link className="group block no-underline" href={`/docs/${doc.slug}`}>
      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--border-hover)] hover:shadow-lg">
        <div className="flex items-center gap-2 px-4 pt-4">
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${doc.categoryColor}`}
          />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {doc.category}
          </span>
          <span className="ml-auto text-[10px] tabular-nums text-[var(--text-muted)]">
            {doc.readTime}
          </span>
        </div>
        <div className="flex flex-1 flex-col p-4 pt-2">
          <h3 className="mb-1 text-sm font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
            {doc.title}
          </h3>
          <p className="mb-3 line-clamp-2 flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            {doc.description}
          </p>
          <span
            aria-hidden="true"
            className="mt-auto block h-1 rounded-full"
            style={{ background: `linear-gradient(90deg, ${from}, ${to})` }}
          />
        </div>
      </article>
    </Link>
  );
}

export default function DocsIndexPage() {
  const { t } = useT();
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("all");

  const guides = useMemo(() => {
    let items = ALL_GUIDES;

    if (level !== "all") items = items.filter((g) => g.level === level);
    if (query.trim()) {
      const q = query.toLowerCase();

      items = items.filter(
        (g) =>
          g.title.toLowerCase().includes(q) ||
          g.description.toLowerCase().includes(q),
      );
    }

    return items;
  }, [query, level]);

  const docs = useMemo(() => {
    let items = ALL_DOCS;

    if (level !== "all") items = items.filter((d) => d.level === level);
    if (query.trim()) {
      const q = query.toLowerCase();

      items = items.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          d.description.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q) ||
          d.tags?.some((tag) => tag.toLowerCase().includes(q)),
      );
    }

    return items;
  }, [query, level]);

  return (
    <DocsLayout>
      <div className="space-y-12">
        <ScrollReveal>
          <header className="mx-auto max-w-2xl space-y-4 text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-light)] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[var(--accent)]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent)]"
              />
              {t("docs.badge")}
            </span>
            <h1
              className="text-3xl font-black leading-tight text-[var(--text-primary)] md:text-4xl"
              style={{ letterSpacing: "-0.04em" }}
            >
              {t("docs.title")}
            </h1>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
              {t("docs.desc")}
            </p>
          </header>
        </ScrollReveal>

        {/* Buscador + filtros */}
        <ScrollReveal delay={80}>
          <div
            className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center"
            role="search"
          >
            <div className="relative flex-1 sm:max-w-md">
              <IconSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                aria-label={t("docs.searchLabel")}
                className="w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] py-2.5 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--border-hover)] focus:outline-none"
                placeholder={t("docs.searchPlaceholder")}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="relative">
              <select
                aria-label={t("docs.levelLabel")}
                className="w-full appearance-none rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] py-2.5 pl-4 pr-10 text-sm font-medium text-[var(--text-primary)] shadow-sm transition-all hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/25 sm:w-auto [color-scheme:light_dark]"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              >
                <option value="all">{t("blog.filterAll")}</option>
                {LEVELS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {t(l.labelKey)}
                  </option>
                ))}
              </select>
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M6 9l6 6 6-6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </div>
            <p className="text-xs text-[var(--text-muted)] sm:ml-auto">
              {guides.length + docs.length} {t("docs.resultsWord")}
            </p>
          </div>
        </ScrollReveal>

        {/* Accesos especiales */}
        <ScrollReveal delay={120}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Link
              className="group rounded-2xl border border-indigo-200 bg-indigo-50 p-5 no-underline transition-all hover:shadow-md dark:border-indigo-800/50 dark:bg-indigo-950/30"
              href="/docs/esquema"
            >
              <p className="text-base font-bold text-indigo-700 dark:text-indigo-300">
                🗄️ {t("docs.schemaTitle")}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {t("docs.schemaDesc")}
              </p>
              <p className="mt-3 text-xs font-semibold text-indigo-600 opacity-0 transition-opacity group-hover:opacity-100 dark:text-indigo-400">
                {t("docs.openSchema")} →
              </p>
            </Link>
            <Link
              className="group rounded-2xl border border-[var(--border-hover)] bg-[var(--accent-light)] p-5 no-underline transition-all hover:shadow-md"
              href="/projects"
            >
              <p className="text-base font-bold text-[var(--accent)]">
                🚀 {t("docs.projectsTitle")}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {t("docs.projectsDesc")}
              </p>
              <p className="mt-3 text-xs font-semibold text-[var(--accent)] opacity-0 transition-opacity group-hover:opacity-100">
                {t("docs.openProjects")} →
              </p>
            </Link>
          </div>
        </ScrollReveal>

        {/* Rutas */}
        {guides.length > 0 && (
          <section aria-label={t("docs.guidesTitle")} className="space-y-5">
            <h2
              className="text-xl font-black text-[var(--text-primary)]"
              style={{ letterSpacing: "-0.03em" }}
            >
              {t("docs.guidesTitle")}
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {guides.map((guide, idx) => (
                <ScrollReveal key={guide.slug} delay={(idx % 3) * 70}>
                  <GuideCard
                    description={guide.description}
                    minutes={guideTotalMinutes(guide)}
                    slug={guide.slug}
                    steps={guide.curriculum.length}
                    title={guide.title}
                  />
                </ScrollReveal>
              ))}
            </div>
          </section>
        )}

        {/* Documentos */}
        {docs.length > 0 ? (
          <section aria-label={t("docs.docsTitle")} className="space-y-5">
            <h2
              className="text-xl font-black text-[var(--text-primary)]"
              style={{ letterSpacing: "-0.03em" }}
            >
              {t("docs.docsTitle")}
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {docs.map((doc, idx) => (
                <ScrollReveal key={doc.slug} delay={(idx % 3) * 70}>
                  <DocCard doc={doc} seed={idx} />
                </ScrollReveal>
              ))}
            </div>
          </section>
        ) : (
          guides.length === 0 && (
            <div className="py-16 text-center">
              <p className="text-sm text-[var(--text-secondary)]">
                {t("docs.noResults")}
              </p>
              <button
                className="mt-4 ds-btn-primary"
                type="button"
                onClick={() => {
                  setQuery("");
                  setLevel("all");
                }}
              >
                {t("docs.clearFilters")}
              </button>
            </div>
          )
        )}
      </div>
    </DocsLayout>
  );
}
