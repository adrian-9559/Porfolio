"use client";
import Link from "next/link";
import { useMemo, useState } from "react";

import {
  AdminPageHeader,
  AdminPanel,
  AdminEmptyState,
  AdminFilterChip,
} from "./AdminShell";

import { useT } from "@/hooks/useT";
import { allContent, contentHref } from "@/lib/blog/registry";
import {
  CATEGORIES,
  CATEGORY_GROUPS,
  CONTENT_RELATIONSHIPS,
  LEARNING_PATHS,
  LEVELS,
  STANDARD_TAGS,
  type RelationType,
} from "@/lib/blog/taxonomy";

type Tab = "categories" | "levels" | "paths" | "relationships" | "tags";

const RELATION_LABEL: Record<RelationType, string> = {
  prerequisite: "Requisito previo",
  related: "Relacionado",
  next: "Siguiente paso",
  deepdive: "Profundiza",
};

const RELATION_ICON: Record<RelationType, string> = {
  prerequisite: "→",
  related: "↔",
  next: "▸",
  deepdive: "↓",
};

// Nombre de entidad: siempre tinta principal, tamaño legible. Nada de color por nombre.
const entityNameCls =
  "text-[15px] font-semibold leading-snug text-[var(--text-primary)]";
const entityMetaCls = "text-xs text-[var(--text-muted)]";

function NeutralBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
      {children}
    </span>
  );
}

// ── Categories View ─────────────────────────────────────────────────────────

function CategoriesView() {
  const [search, setSearch] = useState("");
  const [activeGroup, setActiveGroup] = useState<string>("all");

  const contentCountByCategory = useMemo(() => {
    const counts: Record<string, number> = {};

    allContent.forEach((item) => {
      if (item.categoryId)
        counts[item.categoryId] = (counts[item.categoryId] ?? 0) + 1;
    });

    return counts;
  }, []);

  const maxCount = useMemo(
    () => Math.max(...Object.values(contentCountByCategory), 1),
    [contentCountByCategory],
  );

  const filtered = CATEGORIES.filter((c) => {
    if (activeGroup !== "all" && c.group !== activeGroup) return false;
    if (
      search &&
      !c.label.toLowerCase().includes(search.toLowerCase()) &&
      !c.id.includes(search.toLowerCase())
    )
      return false;

    return true;
  });

  const groupStats = useMemo(
    () =>
      CATEGORY_GROUPS.map((g) => {
        const cats = CATEGORIES.filter((c) => c.group === g.id);
        const contentCount = cats.reduce(
          (acc, c) => acc + (contentCountByCategory[c.id] ?? 0),
          0,
        );

        return { group: g, count: cats.length, contentCount };
      }),
    [contentCountByCategory],
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Grupos (filtro) */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {groupStats.map(({ group: g, count, contentCount }) => (
          <button
            key={g.id}
            className={`rounded-xl border p-3.5 text-left transition-colors ${
              activeGroup === g.id
                ? "border-[var(--text-primary)] bg-[var(--bg-surface)]"
                : "border-[var(--border-default)] bg-[var(--bg-card)] hover:border-[var(--border-hover)]"
            }`}
            type="button"
            onClick={() => setActiveGroup(activeGroup === g.id ? "all" : g.id)}
          >
            <span className="block text-[13px] font-semibold leading-snug text-[var(--text-primary)]">
              {g.label}
            </span>
            <span className="mt-1 block text-xs text-[var(--text-muted)]">
              {count} categorías · {contentCount} contenidos
            </span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          aria-label="Buscar categoría"
          className="ds-input max-w-sm"
          placeholder="Buscar categoría..."
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {activeGroup !== "all" && (
          <button
            className="text-[13px] font-semibold text-[var(--text-secondary)] underline decoration-[var(--border-hover)] underline-offset-4 hover:text-[var(--text-primary)]"
            type="button"
            onClick={() => setActiveGroup("all")}
          >
            Ver todos los grupos
          </button>
        )}
      </div>

      {/* Categories table */}
      <AdminPanel compact>
        {filtered.length === 0 ? (
          <AdminEmptyState title="Sin resultados" />
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Categoría</th>
                  <th>Grupo</th>
                  <th>Distribución</th>
                  <th className="text-right">Contenido</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((cat) => {
                  const count = contentCountByCategory[cat.id] ?? 0;
                  const pct = (count / maxCount) * 100;

                  return (
                    <tr key={cat.id}>
                      <td>
                        <span className={`${entityNameCls} block`}>
                          {cat.label}
                        </span>
                        <span
                          className={`${entityMetaCls} mt-0.5 block font-mono`}
                        >
                          {cat.id}
                        </span>
                      </td>
                      <td>
                        <span className="text-[13px] text-[var(--text-secondary)]">
                          {CATEGORY_GROUPS.find((g) => g.id === cat.group)
                            ?.label ?? cat.group}
                        </span>
                      </td>
                      <td>
                        <div
                          aria-hidden="true"
                          className="h-2 w-32 max-w-full overflow-hidden rounded-full bg-[var(--bg-surface)]"
                        >
                          <div
                            className="h-full rounded-full bg-[var(--text-primary)] transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td className="text-right">
                        <span className="text-[15px] font-bold tabular-nums text-[var(--text-primary)]">
                          {count}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </AdminPanel>

      <p className="text-xs text-[var(--text-muted)]">
        {filtered.length} de {CATEGORIES.length} categorías · Definidas en{" "}
        <code className="rounded bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
          lib/blog/taxonomy.ts
        </code>
      </p>
    </div>
  );
}

// ── Levels View ─────────────────────────────────────────────────────────────

function LevelsView() {
  const contentCountByLevel = useMemo(() => {
    const counts: Record<string, number> = {};

    allContent.forEach((item) => {
      if (item.level) counts[item.level] = (counts[item.level] ?? 0) + 1;
    });

    return counts;
  }, []);

  const unassigned = allContent.filter((c) => !c.level).length;
  const total = allContent.length;

  return (
    <div className="flex flex-col gap-4">
      {/* Progresión de niveles (sin color por nivel) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {LEVELS.map((lvl, i) => {
          const count = contentCountByLevel[lvl.id] ?? 0;
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;

          return (
            <div
              key={lvl.id}
              className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  {lvl.id}
                </span>
              </div>
              <h3 className="mt-2 text-base font-bold leading-snug text-[var(--text-primary)]">
                {lvl.labelEs}
              </h3>
              <p className="mt-3 text-3xl font-black tabular-nums text-[var(--text-primary)]">
                {count}
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                contenidos{pct > 0 ? ` · ${pct} %` : ""}
              </p>
            </div>
          );
        })}
      </div>

      {/* Unassigned warning */}
      {unassigned > 0 && (
        <div className="flex items-center gap-2.5 rounded-xl border border-[var(--state-warning-border)] bg-[var(--state-warning-bg)] px-4 py-3">
          <svg
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-[var(--state-warning-fg)]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" x2="12" y1="8" y2="12" />
            <line x1="12" x2="12.01" y1="16" y2="16" />
          </svg>
          <span className="text-[13px] font-medium text-[var(--text-primary)]">
            {unassigned} contenidos sin nivel asignado de {total} totales
          </span>
        </div>
      )}
    </div>
  );
}

// ── Paths View ──────────────────────────────────────────────────────────────

function PathsView() {
  const contentCountByPath = useMemo(() => {
    const counts: Record<string, number> = {};

    allContent.forEach((item) => {
      item.learningPaths?.forEach((p) => {
        counts[p] = (counts[p] ?? 0) + 1;
      });
    });

    return counts;
  }, []);

  return (
    <div className="flex flex-col gap-4">
      {LEARNING_PATHS.map((path, pathIdx) => {
        const count = contentCountByPath[path.id] ?? 0;
        const steps = path.steps ?? [];

        return (
          <AdminPanel key={path.id}>
            <div className="flex items-start gap-4">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] font-mono text-sm font-bold text-[var(--text-primary)]"
              >
                {pathIdx + 1}
              </div>
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold leading-snug text-[var(--text-primary)]">
                    {path.title}
                  </h3>
                  <NeutralBadge>{count} contenidos</NeutralBadge>
                </div>
                <p className="mb-4 max-w-3xl text-[13px] leading-relaxed text-[var(--text-secondary)]">
                  {path.description}
                </p>

                {/* Steps as timeline */}
                {steps.length > 0 ? (
                  <div className="relative">
                    <div
                      aria-hidden="true"
                      className="absolute bottom-2 left-[13px] top-2 w-px bg-[var(--border-default)]"
                    />
                    <div className="flex flex-col gap-2.5">
                      {steps.map((step, i) => (
                        <div
                          key={step.categoryId}
                          className="relative flex items-center gap-3"
                        >
                          <div
                            aria-hidden="true"
                            className="z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--bg-card)] text-[11px] font-bold text-[var(--text-primary)]"
                          >
                            {i + 1}
                          </div>
                          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                            <span className="text-sm font-semibold text-[var(--text-primary)]">
                              {step.label}
                            </span>
                            <span className="font-mono text-[11px] text-[var(--text-muted)]">
                              {step.categoryId}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-[13px] text-[var(--text-muted)]">
                    Sin pasos definidos.
                  </p>
                )}
              </div>
            </div>
          </AdminPanel>
        );
      })}
    </div>
  );
}

// ── Relationships View ──────────────────────────────────────────────────────

function RelationshipsView() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<RelationType | "all">("all");

  const filtered = CONTENT_RELATIONSHIPS.filter((r) => {
    if (typeFilter !== "all" && r.type !== typeFilter) return false;
    if (search && !r.fromSlug.includes(search) && !r.toSlug.includes(search))
      return false;

    return true;
  });

  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: CONTENT_RELATIONSHIPS.length,
    };

    CONTENT_RELATIONSHIPS.forEach((r) => {
      counts[r.type] = (counts[r.type] ?? 0) + 1;
    });

    return counts;
  }, []);

  return (
    <div className="flex flex-col gap-4">
      {/* Type filter chips with counts */}
      <div className="flex flex-wrap items-center gap-1.5">
        <AdminFilterChip
          active={typeFilter === "all"}
          onClick={() => setTypeFilter("all")}
        >
          Todas ({typeCounts.all})
        </AdminFilterChip>
        {(
          ["prerequisite", "related", "next", "deepdive"] as RelationType[]
        ).map((t) => (
          <AdminFilterChip
            key={t}
            active={typeFilter === t}
            onClick={() => setTypeFilter(t)}
          >
            {RELATION_ICON[t]} {RELATION_LABEL[t]} ({typeCounts[t] ?? 0})
          </AdminFilterChip>
        ))}
      </div>

      {/* Search */}
      <input
        aria-label="Filtrar relaciones por slug"
        className="ds-input max-w-sm"
        placeholder="Filtrar por slug..."
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Relationships list */}
      <AdminPanel compact>
        {filtered.length === 0 ? (
          <AdminEmptyState
            description="No se encontraron relaciones con esos filtros."
            title="Sin relaciones"
          />
        ) : (
          <div className="divide-y divide-[var(--border-default)]">
            {filtered.map((rel, i) => {
              const fromContent = allContent.find(
                (c) => c.slug === rel.fromSlug,
              );
              const toContent = allContent.find((c) => c.slug === rel.toSlug);

              return (
                <div
                  key={`${rel.fromSlug}-${rel.toSlug}-${i}`}
                  className="flex flex-col gap-2 px-4 py-3.5 transition-colors hover:bg-[var(--bg-hover)] sm:flex-row sm:items-center sm:gap-3"
                >
                  {/* From */}
                  <div className="min-w-0 flex-1 sm:text-right">
                    {fromContent ? (
                      <Link
                        className="block truncate text-sm font-semibold text-[var(--text-primary)] no-underline hover:underline"
                        href={contentHref(fromContent.type, fromContent.slug)}
                        title={fromContent.title}
                      >
                        {fromContent.title}
                      </Link>
                    ) : (
                      <span className="block truncate font-mono text-xs text-[var(--text-muted)]">
                        {rel.fromSlug}
                      </span>
                    )}
                  </div>

                  {/* Arrow with type */}
                  <div className="flex shrink-0 items-center gap-2 self-center px-1 sm:flex-col sm:gap-1 sm:px-2">
                    <NeutralBadge>
                      <span
                        aria-hidden="true"
                        className="text-[var(--text-muted)]"
                      >
                        {RELATION_ICON[rel.type]}
                      </span>
                      {RELATION_LABEL[rel.type]}
                    </NeutralBadge>
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4 rotate-90 text-[var(--text-muted)] sm:rotate-0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </div>

                  {/* To */}
                  <div className="min-w-0 flex-1">
                    {toContent ? (
                      <Link
                        className="block truncate text-sm font-semibold text-[var(--text-primary)] no-underline hover:underline"
                        href={contentHref(toContent.type, toContent.slug)}
                        title={toContent.title}
                      >
                        {toContent.title}
                      </Link>
                    ) : (
                      <span className="block truncate font-mono text-xs text-[var(--text-muted)]">
                        {rel.toSlug}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </AdminPanel>

      <p className="text-xs text-[var(--text-muted)]">
        {filtered.length} de {CONTENT_RELATIONSHIPS.length} relaciones
      </p>
    </div>
  );
}

// ── Tags View ───────────────────────────────────────────────────────────────

function TagsView() {
  const [search, setSearch] = useState("");

  const tagCounts = useMemo(() => {
    const counts: Record<string, number> = {};

    allContent.forEach((item) => {
      item.tags?.forEach((tag) => {
        counts[tag] = (counts[tag] ?? 0) + 1;
      });
    });

    return counts;
  }, []);

  const allTags = Array.from(
    new Set([...STANDARD_TAGS, ...Object.keys(tagCounts)]),
  ).sort();
  const filtered = allTags.filter(
    (t) => !search || t.toLowerCase().includes(search.toLowerCase()),
  );

  const maxTagCount = useMemo(
    () => Math.max(...Object.values(tagCounts), 1),
    [tagCounts],
  );

  const standardCount = STANDARD_TAGS.filter((t) =>
    filtered.includes(t),
  ).length;
  const customCount = filtered.filter(
    (t) =>
      !(STANDARD_TAGS as readonly string[]).includes(t) && tagCounts[t] > 0,
  ).length;

  return (
    <div className="flex flex-col gap-4">
      {/* Search */}
      <input
        aria-label="Buscar tag"
        className="ds-input max-w-sm"
        placeholder="Buscar tag..."
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Stats bar */}
      <div className="flex flex-wrap items-center gap-4 text-[13px] text-[var(--text-secondary)]">
        <span>{filtered.length} tags</span>
        <span className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-[var(--text-primary)]"
          />
          {standardCount} estándar
        </span>
        <span className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full border border-[var(--border-hover)] bg-transparent"
          />
          {customCount} personalizados
        </span>
      </div>

      {/* Tag cloud */}
      <AdminPanel>
        {filtered.length === 0 ? (
          <AdminEmptyState title="Sin resultados" />
        ) : (
          <div className="flex flex-wrap gap-2">
            {filtered.map((tag) => {
              const count = tagCounts[tag] ?? 0;
              const isStandard = STANDARD_TAGS.includes(
                tag as (typeof STANDARD_TAGS)[number],
              );
              // Tamaño legible siempre: el conteo solo modula entre 13 y 17 px.
              const nameSize = 13 + (count / maxTagCount) * 4;

              return (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-card)] px-3 py-1.5"
                  title={tag}
                >
                  <span
                    aria-hidden="true"
                    className={
                      isStandard
                        ? "h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--text-primary)]"
                        : "h-1.5 w-1.5 shrink-0 rounded-full border border-[var(--border-hover)]"
                    }
                  />
                  <span
                    className="font-semibold leading-none text-[var(--text-primary)]"
                    style={{ fontSize: `${nameSize}px` }}
                  >
                    {tag}
                  </span>
                  {count > 0 && (
                    <span className="text-xs font-bold tabular-nums text-[var(--text-muted)]">
                      {count}
                    </span>
                  )}
                </span>
              );
            })}
          </div>
        )}
      </AdminPanel>
    </div>
  );
}

// ── Main Component ──────────────────────────────────────────────────────────

const allTagsCount = Array.from(
  new Set([...STANDARD_TAGS, ...allContent.flatMap((c) => c.tags ?? [])]),
).length;

export default function AdminTaxonomySection() {
  const { t } = useT();
  const [tab, setTab] = useState<Tab>("categories");

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "categories", label: t("admin.category"), count: CATEGORIES.length },
    { id: "levels", label: "Niveles", count: LEVELS.length },
    { id: "paths", label: "Rutas", count: LEARNING_PATHS.length },
    {
      id: "relationships",
      label: "Relaciones",
      count: CONTENT_RELATIONSHIPS.length,
    },
    { id: "tags", label: "Tags", count: allTagsCount },
  ];

  return (
    <div>
      <AdminPageHeader
        description="Categorías, niveles, rutas de aprendizaje, relaciones y tags del blog."
        title="Taxonomía educativa"
      />

      {/* Tabs */}
      <div className="admin-tabs mb-6 overflow-x-auto">
        {tabs.map((tabItem) => (
          <button
            key={tabItem.id}
            className={`admin-tab ${tab === tabItem.id ? "admin-tab-active" : ""}`}
            type="button"
            onClick={() => setTab(tabItem.id)}
          >
            <span>{tabItem.label}</span>
            <span className="ml-1.5 text-[11px] tabular-nums opacity-60">
              {tabItem.count}
            </span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === "categories" && <CategoriesView />}
      {tab === "levels" && <LevelsView />}
      {tab === "paths" && <PathsView />}
      {tab === "relationships" && <RelationshipsView />}
      {tab === "tags" && <TagsView />}
    </div>
  );
}
