"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

import DocsLayout from "@/layouts/docs";
import {
  formatDate,
  getContentByType,
  getGuides,
  guideTotalMinutes,
  type ContentMeta,
} from "@/lib/blog/registry";
import { LEVELS } from "@/lib/blog/taxonomy";
import GuideCover from "@/components/docs/GuideCover";
import EmojiIcon from "@/components/ui/EmojiIcon";
import { IconSearch, IconClock, IconBook } from "@/components/blog/shared";
import { useT } from "@/hooks/useT";
import ScrollReveal from "@/components/ui/ScrollReveal";

const ALL_GUIDES = getGuides();
const ALL_DOCS: ContentMeta[] = [
  ...getContentByType("tutorial"),
  ...getContentByType("article"),
];

type Collection = "all" | "guides" | "docs";

function levelLabel(
  level: string | undefined,
  t: (k: string) => string,
): string | null {
  if (!level) return null;
  const found = LEVELS.find((l) => l.id === level);

  return found ? t(found.labelKey) : level;
}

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
    <Link
      className="group block h-full no-underline"
      href={`/docs/guias/${slug}`}
    >
      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--border-hover)] hover:shadow-lg">
        <GuideCover slug={slug} title={title} />
        <div className="flex flex-1 flex-col p-4">
          <h3 className="mb-1 text-sm font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
            {title}
          </h3>
          <p className="mb-3 line-clamp-2 min-h-[2.5rem] flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">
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

function DocCard({ doc }: { doc: ContentMeta }) {
  const { t } = useT();
  const level = levelLabel(doc.level, t);

  return (
    <Link
      className="group block h-full no-underline"
      href={`/docs/${doc.slug}`}
    >
      <article className="flex h-full flex-col rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--border-hover)] hover:shadow-lg">
        <div className="mb-3 flex items-center gap-2">
          <span className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className={`h-2 w-2 flex-shrink-0 rounded-full ${doc.categoryColor}`}
            />
            <span className="truncate text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              {doc.category}
            </span>
          </span>
          <span className="ml-auto flex flex-shrink-0 items-center gap-1.5">
            {level && <span className="ds-badge">{level}</span>}
            <span className="text-[10px] tabular-nums text-[var(--text-muted)]">
              {doc.readTime}
            </span>
          </span>
        </div>

        <h3 className="mb-1.5 line-clamp-2 min-h-[2.75rem] text-base font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
          {doc.title}
        </h3>

        <p className="line-clamp-3 min-h-[4.25rem] text-sm leading-relaxed text-[var(--text-secondary)]">
          {doc.description}
        </p>

        <div className="flex h-5 items-center gap-1.5 overflow-hidden text-[10px] font-medium text-[var(--text-muted)]">
          {doc.tags?.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="truncate rounded-full bg-[var(--bg-surface)] px-2 py-0.5"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[var(--border-default)] pt-3.5">
          <span className="text-xs font-medium text-[var(--text-muted)]">
            {formatDate(doc.publishedAt)}
          </span>
          <span
            aria-hidden="true"
            className="text-[var(--accent)] transition-transform duration-300 group-hover:translate-x-1"
          >
            →
          </span>
        </div>
      </article>
    </Link>
  );
}

export default function DocsIndexPage() {
  const { t } = useT();
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("all");
  const [collection, setCollection] = useState<Collection>("all");
  const searchRef = useRef<HTMLInputElement>(null);

  // Atajo "/": enfoca el buscador
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;

      if (
        e.key === "/" &&
        target &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
      ) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const matches = (title: string, description: string, extra?: string[]) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();

    return (
      title.toLowerCase().includes(q) ||
      description.toLowerCase().includes(q) ||
      (extra ?? []).some((x) => x.toLowerCase().includes(q))
    );
  };

  const guides = useMemo(() => {
    if (collection === "docs") return [];

    return ALL_GUIDES.filter((g) => {
      if (level !== "all" && g.level !== level) return false;

      return matches(g.title, g.description);
    });
  }, [query, level, collection]);

  const docs = useMemo(() => {
    if (collection === "guides") return [];

    return ALL_DOCS.filter((d) => {
      if (level !== "all" && d.level !== level) return false;

      return matches(d.title, d.description, [d.category, ...(d.tags ?? [])]);
    });
  }, [query, level, collection]);

  const levelCounts = useMemo(() => {
    const counts = new Map<string, number>();

    LEVELS.forEach((l) => counts.set(l.id, 0));
    [...ALL_GUIDES, ...ALL_DOCS].forEach((item) => {
      if (item.level) counts.set(item.level, (counts.get(item.level) ?? 0) + 1);
    });

    return counts;
  }, []);

  const totalResults = guides.length + docs.length;
  const hasActiveFilters = Boolean(
    query || level !== "all" || collection !== "all",
  );
  const clearAllFilters = () => {
    setQuery("");
    setLevel("all");
    setCollection("all");
  };

  const sideItemClass = (isActive: boolean) =>
    `flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-all duration-200 ${
      isActive
        ? "bg-[var(--accent)] text-[var(--text-interactive)] shadow-sm"
        : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
    }`;
  const sideCountClass = (isActive: boolean) =>
    `ml-auto rounded-full px-2 py-0.5 text-[11px] font-black leading-none ${
      isActive
        ? "bg-white/25 text-white"
        : "bg-[var(--bg-surface)] text-[var(--text-muted)]"
    }`;

  const collectionItems: { id: Collection; label: string; count: number }[] = [
    {
      id: "all",
      label: t("blog.filterAll"),
      count: ALL_GUIDES.length + ALL_DOCS.length,
    },
    { id: "guides", label: t("docs.guidesTitle"), count: ALL_GUIDES.length },
    { id: "docs", label: t("docs.docsTitle"), count: ALL_DOCS.length },
  ];

  return (
    <DocsLayout>
      <div className="space-y-10" id="docs-top">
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

        <div className="flex items-start gap-8">
          {/* Lateral izquierdo (escritorio) */}
          <aside
            aria-label={t("docs.breadcrumb")}
            className="sticky top-24 hidden w-60 flex-shrink-0 space-y-4 lg:block"
          >
            <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-2 shadow-sm">
              <p className="px-3 pb-2 pt-2 text-[11px] font-black uppercase tracking-widest text-[var(--text-muted)]">
                {t("docs.collectionsTitle")}
              </p>
              <nav className="space-y-1">
                {collectionItems.map((item) => (
                  <button
                    key={item.id}
                    aria-pressed={collection === item.id}
                    className={sideItemClass(collection === item.id)}
                    type="button"
                    onClick={() => setCollection(item.id)}
                  >
                    {item.label}
                    <span className={sideCountClass(collection === item.id)}>
                      {item.count}
                    </span>
                  </button>
                ))}
              </nav>
            </div>

            <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-2 shadow-sm">
              <p className="px-3 pb-2 pt-2 text-[11px] font-black uppercase tracking-widest text-[var(--text-muted)]">
                {t("docs.levelSection")}
              </p>
              <div className="space-y-1">
                <button
                  aria-pressed={level === "all"}
                  className={sideItemClass(level === "all")}
                  type="button"
                  onClick={() => setLevel("all")}
                >
                  {t("blog.filterAll")}
                  <span className={sideCountClass(level === "all")}>
                    {ALL_GUIDES.length + ALL_DOCS.length}
                  </span>
                </button>
                {LEVELS.map((l) => {
                  const count = levelCounts.get(l.id) ?? 0;

                  if (!count) return null;

                  return (
                    <button
                      key={l.id}
                      aria-pressed={level === l.id}
                      className={sideItemClass(level === l.id)}
                      type="button"
                      onClick={() => setLevel(level === l.id ? "all" : l.id)}
                    >
                      {t(l.labelKey)}
                      <span className={sideCountClass(level === l.id)}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <Link
                className="group flex items-center gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 p-4 no-underline transition-all hover:shadow-md dark:border-indigo-800/50 dark:bg-indigo-950/30"
                href="/docs/esquema"
              >
                <EmojiIcon
                  className="h-6 w-6 shrink-0 text-indigo-600 dark:text-indigo-400"
                  icon="🗄️"
                />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-indigo-700 dark:text-indigo-300">
                    {t("docs.schemaTitle")}
                  </span>
                  <span className="block truncate text-xs text-[var(--text-secondary)]">
                    {t("docs.openSchema")} →
                  </span>
                </span>
              </Link>
              <Link
                className="group flex items-center gap-3 rounded-2xl border border-[var(--border-hover)] bg-[var(--accent-light)] p-4 no-underline transition-all hover:shadow-md"
                href="/projects"
              >
                <EmojiIcon
                  className="h-6 w-6 shrink-0 text-[var(--accent)]"
                  icon="🚀"
                />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-[var(--accent)]">
                    {t("docs.projectsTitle")}
                  </span>
                  <span className="block truncate text-xs text-[var(--text-secondary)]">
                    {t("docs.openProjects")} →
                  </span>
                </span>
              </Link>
            </div>
          </aside>

          {/* Contenido principal */}
          <div className="min-w-0 flex-1 space-y-8">
            <div role="search">
              <div className="relative">
                <IconSearch className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  ref={searchRef}
                  aria-label={t("docs.searchLabel")}
                  className="w-full rounded-2xl border border-[var(--border-default)] bg-[var(--bg-elevated)] py-3.5 pl-12 pr-16 text-base text-[var(--text-primary)] shadow-sm transition-all placeholder:text-[var(--text-muted)] hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/25"
                  placeholder={t("docs.searchPlaceholder")}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {query ? (
                  <button
                    aria-label={t("tools.clearSearch")}
                    className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--bg-surface)] text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                    type="button"
                    onClick={() => setQuery("")}
                  >
                    ✕
                  </button>
                ) : (
                  <kbd
                    aria-hidden="true"
                    className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-bold text-[var(--text-muted)] sm:block"
                  >
                    /
                  </kbd>
                )}
              </div>
            </div>

            {/* Selectores (móvil/tablet) */}
            <div className="grid grid-cols-2 gap-3 lg:hidden">
              <div className="relative">
                <select
                  aria-label={t("docs.collectionsTitle")}
                  className="w-full appearance-none rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] py-2.5 pl-4 pr-10 text-sm font-semibold text-[var(--text-primary)] shadow-sm transition-all hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/25 [color-scheme:light_dark]"
                  value={collection}
                  onChange={(e) => setCollection(e.target.value as Collection)}
                >
                  {collectionItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label} · {item.count}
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
              <div className="relative">
                <select
                  aria-label={t("docs.levelLabel")}
                  className="w-full appearance-none rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] py-2.5 pl-4 pr-10 text-sm font-semibold text-[var(--text-primary)] shadow-sm transition-all hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/25 [color-scheme:light_dark]"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                >
                  <option value="all">{t("blog.filterAll")}</option>
                  {LEVELS.map((l) => (
                    <option key={l.id} value={l.id}>
                      {t(l.labelKey)} · {levelCounts.get(l.id) ?? 0}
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
            </div>

            <div
              aria-live="polite"
              className="flex flex-wrap items-center gap-3"
            >
              <p className="text-sm font-medium text-[var(--text-secondary)]">
                {totalResults} {t("docs.resultsWord")}
              </p>
              {hasActiveFilters && (
                <button
                  className="text-sm font-bold text-[var(--accent)] transition-colors hover:text-[var(--accent-hover)]"
                  type="button"
                  onClick={clearAllFilters}
                >
                  {t("tools.clearFilters")} ✕
                </button>
              )}
            </div>

            {totalResults === 0 ? (
              <div className="rounded-3xl border border-dashed border-[var(--border-default)] px-6 py-16 text-center">
                <p className="text-sm text-[var(--text-secondary)]">
                  {t("docs.noResults")}
                </p>
                <button
                  className="ds-btn-primary mt-6"
                  type="button"
                  onClick={clearAllFilters}
                >
                  {t("docs.clearFilters")}
                </button>
              </div>
            ) : (
              <>
                {guides.length > 0 && (
                  <section
                    aria-label={t("docs.guidesTitle")}
                    className="space-y-5"
                  >
                    <h2
                      className="text-xl font-black text-[var(--text-primary)]"
                      style={{ letterSpacing: "-0.03em" }}
                    >
                      {t("docs.guidesTitle")}
                    </h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      {guides.map((guide) => (
                        <GuideCard
                          key={guide.slug}
                          description={guide.description}
                          minutes={guideTotalMinutes(guide)}
                          slug={guide.slug}
                          steps={guide.curriculum.length}
                          title={guide.title}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {docs.length > 0 && (
                  <section
                    aria-label={t("docs.docsTitle")}
                    className="space-y-5"
                  >
                    <h2
                      className="text-xl font-black text-[var(--text-primary)]"
                      style={{ letterSpacing: "-0.03em" }}
                    >
                      {t("docs.docsTitle")}
                    </h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      {docs.map((doc) => (
                        <DocCard key={doc.slug} doc={doc} />
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </DocsLayout>
  );
}
