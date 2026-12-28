"use client";
import Link from "next/link";

import { useT } from "@/hooks/useT";
import { IconCheck, IconChevronRight } from "@/components/blog/shared";
import {
  getContentBySlug,
  contentHref,
  type ContentMeta,
} from "@/lib/blog/registry";
import {
  getLevel,
  getRelatedContent,
  LEARNING_PATHS,
  type DifficultyLevel,
} from "@/lib/blog/taxonomy";

// ── Level badge ───────────────────────────────────────────────────────────────

export function LevelBadge({
  level,
  size = "sm",
}: {
  level: DifficultyLevel;
  size?: "xs" | "sm";
}) {
  const { t } = useT();
  const l = getLevel(level);
  const cls =
    size === "xs"
      ? `px-1.5 py-0.5 rounded text-[10px] leading-none font-semibold ${l.bgColor} ${l.color}`
      : `px-2 py-0.5 rounded-full text-xs font-semibold ${l.bgColor} ${l.color}`;

  return <span className={cls}>{t(l.labelKey)}</span>;
}

// ── Taxonomy sidebar / header strip ──────────────────────────────────────────

interface TaxonomyMetaProps {
  meta: ContentMeta;
}

export function TaxonomyMetaStrip({ meta }: TaxonomyMetaProps) {
  const { t } = useT();

  if (!meta.level && !meta.learningPaths?.length && !meta.estimatedMinutes)
    return null;

  const paths = LEARNING_PATHS.filter((p) =>
    meta.learningPaths?.includes(p.id),
  );

  return (
    <div
      aria-label={t("blog.taxonomy.metadata")}
      className="flex flex-wrap items-center gap-2 text-xs"
      role="list"
    >
      {meta.level && (
        <span role="listitem">
          <LevelBadge level={meta.level} />
        </span>
      )}
      {paths.map((p) => (
        <span
          key={p.id}
          className="inline-flex items-center gap-1 rounded-full border border-[var(--border-default)] bg-[var(--bg-card)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
          role="listitem"
        >
          <span aria-hidden="true">{p.icon}</span> {t(p.titleKey)}
        </span>
      ))}
    </div>
  );
}

// ── Prerequisites block ───────────────────────────────────────────────────────

export function PrerequisitesBlock({ meta }: TaxonomyMetaProps) {
  const { t } = useT();

  if (!meta.prerequisites?.length) return null;

  const prereqs = meta.prerequisites
    .map((slug) => getContentBySlug(slug))
    .filter(Boolean) as ContentMeta[];

  if (!prereqs.length) return null;

  return (
    <section aria-labelledby="prereqs-heading" className="min-w-0">
      <h2
        className="mb-3 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]"
        id="prereqs-heading"
      >
        <IconChevronRight className="h-3.5 w-3.5 text-[var(--accent)]" />
        {t("blog.taxonomy.prerequisites")}
      </h2>
      <ul className="flex flex-col gap-1">
        {prereqs.map((p) => (
          <li key={p.slug}>
            <Link
              className="group -mx-2 flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-[var(--text-primary)] no-underline transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--accent)]"
              href={contentHref(p.type, p.slug)}
            >
              <span className="min-w-0 flex-1">{p.title}</span>
              {p.level && <LevelBadge level={p.level} size="xs" />}
              <IconChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ── Objectives block ──────────────────────────────────────────────────────────

export function ObjectivesBlock({ meta }: TaxonomyMetaProps) {
  const { t } = useT();

  if (!meta.objectives?.length) return null;

  return (
    <section aria-labelledby="objectives-heading" className="min-w-0">
      <h2
        className="mb-3 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]"
        id="objectives-heading"
      >
        <IconCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
        {t("blog.taxonomy.objectives")}
      </h2>
      <ul className="flex flex-col gap-2.5">
        {meta.objectives.map((obj, i) => (
          <li
            key={i}
            className="flex items-start gap-2 text-sm leading-relaxed text-[var(--text-secondary)]"
          >
            <IconCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
            <span>{obj}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ── Related content block ─────────────────────────────────────────────────────

const RELATION_COLOR: Record<string, string> = {
  prerequisite: "text-amber-600 dark:text-amber-400",
  related: "text-blue-600 dark:text-blue-400",
  next: "text-emerald-600 dark:text-emerald-400",
  deepdive: "text-purple-600 dark:text-purple-400",
};

const RELATION_LABEL_KEYS: Record<string, string> = {
  prerequisite: "blog.taxonomy.relationPrerequisite",
  related: "blog.taxonomy.relationRelated",
  next: "blog.taxonomy.relationNext",
  deepdive: "blog.taxonomy.relationDeepDive",
};

export function RelatedContentBlock({ meta }: TaxonomyMetaProps) {
  const { t } = useT();
  const relations = getRelatedContent(meta.slug);

  if (!relations.length) return null;

  const items = relations
    .map((r) => ({ ...r, content: getContentBySlug(r.slug) }))
    .filter((r) => r.content) as Array<{
    slug: string;
    type: string;
    content: ContentMeta;
  }>;

  if (!items.length) return null;

  return (
    <section
      aria-labelledby="related-heading"
      className="overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)]"
    >
      <div className="border-b border-[var(--border-default)] bg-[var(--bg-surface)] px-5 py-3">
        <h2
          className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]"
          id="related-heading"
        >
          {t("blog.taxonomy.related")}
        </h2>
      </div>
      <ul className="divide-y divide-[var(--border-default)]">
        {items.map(({ type, content }) => (
          <li key={content.slug}>
            <Link
              className="group flex items-center gap-3 px-5 py-3.5 no-underline transition-colors hover:bg-[var(--bg-hover)]"
              href={contentHref(content.type, content.slug)}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${content.categoryColor}`}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
                  {content.title}
                </p>
                <p className="mt-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                  {content.category}
                  {content.level && (
                    <>
                      {" "}
                      ·{" "}
                      <span className={RELATION_COLOR[type]}>
                        {t(RELATION_LABEL_KEYS[type])}
                      </span>
                    </>
                  )}
                </p>
              </div>
              {content.level && <LevelBadge level={content.level} size="xs" />}
              <IconChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
