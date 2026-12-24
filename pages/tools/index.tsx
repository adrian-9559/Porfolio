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

const GROUP_ICONS: Record<string, React.ReactNode> = {
  colores: (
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
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="4" />
    </svg>
  ),
  texto: (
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
      <path d="M4 7V4h16v3M9 20h6M12 4v16" />
    </svg>
  ),
  datos: (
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
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
    </svg>
  ),
  documentos: (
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
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
    </svg>
  ),
  generadores: (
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
      <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" />
    </svg>
  ),
  sql: (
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
      <path d="M4 7h16M4 12h16M4 17h10" />
    </svg>
  ),
  utilidades: (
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
      <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l3.76 3.76z" />
    </svg>
  ),
};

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

type SortMode = "relevant" | "az";

const GROUP_DOTS: Record<string, string> = {
  colores: "bg-fuchsia-500",
  texto: "bg-indigo-500",
  datos: "bg-cyan-500",
  documentos: "bg-red-500",
  generadores: "bg-amber-500",
  sql: "bg-blue-500",
  utilidades: "bg-teal-500",
};

const GROUP_COUNTS = TOOL_GROUPS.map(
  (group) =>
    allTools.filter((tool) => group.toolIds.includes(tool.slug)).length,
);

export default function ToolsPage() {
  const { t } = useT();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortMode>("relevant");
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Deep links: /tools?q=json · /tools?grupo=texto (filtra al apartado)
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
    if (grupo && TOOL_GROUPS.some((g) => g.id === grupo)) setActiveGroup(grupo);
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

  /** Herramientas agrupadas por apartado, cada grupo ordenado según el modo. */
  const sections = useMemo(() => {
    const q = normalize(search);

    return TOOL_GROUPS.map((group) => {
      const tools = allTools
        .filter((tool) => group.toolIds.includes(tool.slug))
        .map((tool, idx) => ({ tool, idx, score: searchScore(tool, q) }))
        .filter(({ score }) => !q || score > 0);

      if (sort === "az") {
        tools.sort((a, b) => a.tool.title.localeCompare(b.tool.title, "es"));
      } else {
        tools.sort(
          (a, b) =>
            b.score - a.score ||
            Number(b.tool.featured ?? false) -
              Number(a.tool.featured ?? false) ||
            a.idx - b.idx,
        );
      }

      return { group, tools: tools.map(({ tool }) => tool) };
    }).filter(
      ({ group, tools }) =>
        tools.length > 0 && (!activeGroup || group.id === activeGroup),
    );
  }, [search, sort, activeGroup]);

  const totalResults = sections.reduce((sum, s) => sum + s.tools.length, 0);
  const hasActiveFilters = Boolean(search || activeGroup);
  const clearAllFilters = () => {
    setSearch("");
    setActiveGroup(null);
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

      <div id="tools-top">
        {/* Cabecera */}
        <ScrollReveal>
          <div className="mb-10 space-y-4 text-center">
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

        <div className="flex items-start gap-8">
          {/* Selector lateral de apartados (escritorio) */}
          <aside
            aria-label={t("tools.categoryFilter")}
            className="sticky top-24 hidden w-60 flex-shrink-0 lg:block"
          >
            <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-2 shadow-sm">
              <p className="px-3 pb-2 pt-2 text-[11px] font-black uppercase tracking-widest text-[var(--text-muted)]">
                {t("tools.groupsTitle")}
              </p>
              <nav className="space-y-1">
                <button
                  aria-pressed={!activeGroup}
                  className={sideItemClass(!activeGroup)}
                  type="button"
                  onClick={() => setActiveGroup(null)}
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-[var(--accent)]"
                  />
                  {t("tools.allGroups")}
                  <span className={sideCountClass(!activeGroup)}>
                    {allTools.length}
                  </span>
                </button>
                {TOOL_GROUPS.map((group, idx) => {
                  const isActive = activeGroup === group.id;

                  return (
                    <button
                      key={group.id}
                      aria-pressed={isActive}
                      className={sideItemClass(isActive)}
                      type="button"
                      onClick={() => setActiveGroup(isActive ? null : group.id)}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full ${GROUP_DOTS[group.id] ?? "bg-neutral-400"}`}
                      />
                      {t(group.titleKey)}
                      <span className={sideCountClass(isActive)}>
                        {GROUP_COUNTS[idx]}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="mt-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-3 shadow-sm">
              <label
                className="mb-2 block text-[11px] font-black uppercase tracking-widest text-[var(--text-muted)]"
                htmlFor="tools-sort"
              >
                {t("tools.sortLabel")}
              </label>
              <div className="relative">
                <select
                  className="w-full appearance-none rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] py-2.5 pl-3 pr-9 text-sm font-semibold text-[var(--text-primary)] transition-all hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/25 [color-scheme:light_dark]"
                  id="tools-sort"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortMode)}
                >
                  <option value="relevant">{t("tools.sortRelevant")}</option>
                  <option value="az">{t("tools.sortAz")}</option>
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
          </aside>

          {/* Contenido principal */}
          <div className="min-w-0 flex-1 space-y-8">
            {/* Buscador */}
            <div role="search">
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

            {/* Selector de apartado + orden (móvil/tablet) */}
            <div className="grid grid-cols-2 gap-3 lg:hidden">
              <div className="relative">
                <select
                  aria-label={t("tools.categoryFilter")}
                  className="w-full appearance-none rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] py-2.5 pl-4 pr-10 text-sm font-semibold text-[var(--text-primary)] shadow-sm transition-all hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/25 [color-scheme:light_dark]"
                  value={activeGroup ?? ""}
                  onChange={(e) => setActiveGroup(e.target.value || null)}
                >
                  <option value="">
                    {t("tools.allGroups")} · {allTools.length}
                  </option>
                  {TOOL_GROUPS.map((group, idx) => (
                    <option key={group.id} value={group.id}>
                      {t(group.titleKey)} · {GROUP_COUNTS[idx]}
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
                  aria-label={t("tools.sortLabel")}
                  className="w-full appearance-none rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] py-2.5 pl-4 pr-10 text-sm font-semibold text-[var(--text-primary)] shadow-sm transition-all hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/25 [color-scheme:light_dark]"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortMode)}
                >
                  <option value="relevant">{t("tools.sortRelevant")}</option>
                  <option value="az">{t("tools.sortAz")}</option>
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

            {/* Contador de resultados */}
            <div
              aria-live="polite"
              className="flex flex-wrap items-center gap-3"
            >
              <p className="text-sm font-medium text-[var(--text-secondary)]">
                {search
                  ? t("tools.resultsFor", {
                      count: totalResults,
                      query: search,
                    })
                  : `${totalResults} ${t("tools.toolsCount")} · ${sections.length} ${t("tools.sectionsWord")}`}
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

            {/* Apartados */}
            {sections.length === 0 ? (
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
                  onClick={clearAllFilters}
                >
                  {t("tools.clearFilters")}
                </button>
              </div>
            ) : (
              <div className="space-y-14">
                {sections.map(({ group, tools }) => (
                  <section
                    key={group.id}
                    aria-label={t(group.titleKey)}
                    className="scroll-mt-24"
                    id={`grupo-${group.id}`}
                  >
                    <header className="mb-5 flex items-start gap-4">
                      <span
                        aria-hidden="true"
                        className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl ${group.bg} ${group.text}`}
                      >
                        {GROUP_ICONS[group.id] ?? GROUP_ICONS.utilidades}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h2
                          className="text-xl font-black text-[var(--text-primary)]"
                          style={{ letterSpacing: "-0.02em" }}
                        >
                          {t(group.titleKey)}
                        </h2>
                        <p className="mt-0.5 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
                          {t(group.descriptionKey)}
                        </p>
                      </div>
                      <span className="ds-badge ds-badge-accent flex-shrink-0">
                        {tools.length} {t("tools.toolsCount")}
                      </span>
                    </header>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                      {tools.map((tool) => (
                        <ToolCard key={tool.slug} tool={tool} />
                      ))}
                    </div>
                  </section>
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
        </div>
      </div>
    </DefaultLayout>
  );
}
