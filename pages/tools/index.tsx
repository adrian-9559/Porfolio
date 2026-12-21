"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";

import Seo from "@/components/Seo";
import DefaultLayout from "@/layouts/default";
import ScrollReveal from "@/components/ui/ScrollReveal";
import ToolCard from "@/components/tools/ToolCard";
import { useT } from "@/hooks/useT";
import { getContentByType, type ContentMeta } from "@/lib/blog/registry";
import { TOOL_GROUPS } from "@/lib/blog/toolGroups";

const allTools = getContentByType("tool");

// Grupo de cada herramienta (mapa slug -> índice de grupo, para ordenar y contar)
const GROUP_INDEX = new Map<string, number>();

TOOL_GROUPS.forEach((group, idx) => {
  group.toolIds.forEach((slug) => GROUP_INDEX.set(slug, idx));
});

const GROUP_COUNTS = TOOL_GROUPS.map(
  (group) =>
    allTools.filter((tool) => group.toolIds.includes(tool.slug)).length,
);

/** Busca sin acentos ni mayúsculas: "contrasena" encuentra "Contraseñas". */
function normalize(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

function searchScore(tool: ContentMeta, q: string): number {
  if (!q) return 0;
  if (normalize(tool.title).includes(q)) return 4;
  if (normalize(tool.slug).includes(q)) return 3;
  if ((tool.tags ?? []).some((tag) => normalize(tag).includes(q))) return 2;
  if (normalize(tool.category).includes(q)) return 1;
  if (normalize(tool.description).includes(q)) return 1;

  return 0;
}

type SortMode = "relevant" | "az" | "group";

export default function ToolsPage() {
  const { t } = useT();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [sort, setSort] = useState<SortMode>("relevant");
  const searchRef = useRef<HTMLInputElement>(null);

  // Deep links: /tools?q=json /tools?grupo=texto (y compat: ?cat=)
  useEffect(() => {
    if (!router.isReady) return;
    const q = typeof router.query.q === "string" ? router.query.q : "";
    const grupo =
      typeof router.query.grupo === "string"
        ? router.query.grupo
        : typeof router.query.cat === "string"
          ? router.query.cat
          : "";

    if (q) setSearch(q);
    if (grupo && TOOL_GROUPS.some((g) => g.id === grupo))
      setSelectedGroup(grupo);
  }, [router.isReady]);

  // Atajo "/": enfoca el buscador (como en GitHub)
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

  const filtered = useMemo(() => {
    const q = normalize(search);
    const withIndex = allTools
      .map((tool, idx) => ({ tool, idx, score: searchScore(tool, q) }))
      .filter(({ tool, score }) => {
        const matchGroup =
          !selectedGroup ||
          TOOL_GROUPS.some(
            (g) => g.id === selectedGroup && g.toolIds.includes(tool.slug),
          );

        return matchGroup && (!q || score > 0);
      });

    if (sort === "az") {
      withIndex.sort((a, b) => a.tool.title.localeCompare(b.tool.title, "es"));
    } else if (sort === "group") {
      withIndex.sort(
        (a, b) =>
          (GROUP_INDEX.get(a.tool.slug) ?? 99) -
            (GROUP_INDEX.get(b.tool.slug) ?? 99) ||
          a.tool.title.localeCompare(b.tool.title, "es"),
      );
    } else {
      // Relevancia: puntuación de búsqueda, destacadas primero, fecha reciente
      withIndex.sort(
        (a, b) =>
          b.score - a.score ||
          Number(b.tool.featured ?? false) - Number(a.tool.featured ?? false) ||
          a.idx - b.idx,
      );
    }

    return withIndex.map(({ tool }) => tool);
  }, [search, selectedGroup, sort]);

  const hasActiveFilters = Boolean(search || selectedGroup);
  const clearFilters = () => {
    setSearch("");
    setSelectedGroup(null);
  };

  return (
    <DefaultLayout>
      <Seo
        description="Herramientas y utilidades para desarrolladores creadas por Adrián Escribano."
        title="Herramientas"
      />
      <Head>
        <title>{t("tools.pageTitle")} | Adrián Escribano</title>
        <meta content={t("tools.pageDesc")} name="description" />
        <meta content={t("tools.pageTitle")} property="og:title" />
        <meta content={t("tools.pageDesc")} property="og:description" />
      </Head>

      <div className="mx-auto max-w-6xl space-y-10">
        {/* Cabecera + buscador */}
        <ScrollReveal>
          <div className="space-y-4 text-center">
            <span className="ds-section-label">
              {t("sections.tools.badge")}
            </span>
            <h1
              className="text-3xl font-black text-[var(--text-primary)] md:text-4xl"
              style={{ letterSpacing: "-0.03em" }}
            >
              {t("tools.header")}
            </h1>
            <p className="mx-auto max-w-xl text-sm text-[var(--text-secondary)]">
              {t("tools.pageDesc")}
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={80}>
          <div className="mx-auto max-w-2xl" role="search">
            <div className="relative">
              <svg
                aria-hidden="true"
                className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--text-muted)]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
              </svg>
              <input
                ref={searchRef}
                aria-label={t("tools.searchPlaceholder")}
                className="w-full rounded-2xl border border-[var(--border-default)] bg-[var(--bg-elevated)] py-3.5 pl-12 pr-16 text-base text-[var(--text-primary)] shadow-sm transition-all placeholder:text-[var(--text-muted)] hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/25"
                placeholder={t("tools.searchPlaceholder")}
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search ? (
                <button
                  aria-label={t("tools.clearSearch")}
                  className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--bg-surface)] text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                  type="button"
                  onClick={() => setSearch("")}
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
        </ScrollReveal>

        {/* Filtros por grupo + orden */}
        <ScrollReveal delay={120}>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div
              aria-label={t("tools.categoryFilter")}
              className="flex flex-wrap gap-2"
              role="tablist"
            >
              <button
                aria-pressed={!selectedGroup}
                className={`ds-tab whitespace-nowrap ${!selectedGroup ? "ds-tab-active" : ""}`}
                type="button"
                onClick={() => setSelectedGroup(null)}
              >
                {t("tools.allGroups")} · {allTools.length}
              </button>
              {TOOL_GROUPS.map((group, idx) => (
                <button
                  key={group.id}
                  aria-pressed={selectedGroup === group.id}
                  className={`ds-tab whitespace-nowrap ${selectedGroup === group.id ? "ds-tab-active" : ""}`}
                  type="button"
                  onClick={() => setSelectedGroup(group.id)}
                >
                  {t(group.titleKey)} · {GROUP_COUNTS[idx]}
                </button>
              ))}
            </div>

            <div className="relative flex-shrink-0 lg:ml-auto">
              <select
                aria-label={t("tools.sortLabel")}
                className="w-full appearance-none rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] py-2.5 pl-4 pr-10 text-sm font-medium text-[var(--text-primary)] shadow-sm transition-all hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/25 lg:w-auto [color-scheme:light_dark]"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortMode)}
              >
                <option value="relevant">{t("tools.sortRelevant")}</option>
                <option value="az">{t("tools.sortAz")}</option>
                <option value="group">{t("tools.sortGroup")}</option>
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
        </ScrollReveal>

        {/* Contador de resultados */}
        <div aria-live="polite" className="flex flex-wrap items-center gap-3">
          <p className="text-sm font-medium text-[var(--text-secondary)]">
            {search
              ? t("tools.resultsFor", { count: filtered.length, query: search })
              : `${filtered.length} ${t("tools.toolsCount")}`}
          </p>
          {hasActiveFilters && (
            <button
              className="text-sm font-bold text-[var(--accent)] transition-colors hover:text-[var(--accent-hover)]"
              type="button"
              onClick={clearFilters}
            >
              {t("tools.clearFilters")} ✕
            </button>
          )}
        </div>

        {/* Rejilla uniforme */}
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[var(--border-default)] px-6 py-16 text-center">
            <p className="text-base font-bold text-[var(--text-primary)]">
              {t("tools.noResults", { search })}
            </p>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {t("tools.noResultsHint")}
            </p>
            <button
              className="ds-btn-primary mt-6"
              type="button"
              onClick={clearFilters}
            >
              {t("tools.clearFilters")}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        )}

        {/* Git Repositories CTA */}
        <Link
          className="group flex items-center gap-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5 no-underline transition-all hover:border-[var(--border-hover)] hover:shadow-lg"
          href="/tools/git-repositories"
        >
          <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors group-hover:text-[var(--accent)]">
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
            >
              <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22" />
            </svg>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
              {t("tools.gitManager")}
            </span>
            <span className="mt-0.5 block text-xs text-[var(--text-secondary)]">
              {t("tools.gitManagerDesc")}
            </span>
          </span>
          <span
            aria-hidden="true"
            className="flex-shrink-0 font-bold text-[var(--accent)] transition-transform group-hover:translate-x-1"
          >
            {t("tools.openBtn")}
          </span>
        </Link>
      </div>
    </DefaultLayout>
  );
}
