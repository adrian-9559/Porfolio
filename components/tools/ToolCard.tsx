"use client";
import type { ContentMeta } from "@/lib/blog/registry";

import Link from "next/link";

import { useT } from "@/hooks/useT";
import { getToolIcon } from "@/components/blog/tools/ToolIcons";

/**
 * Tarjeta uniforme de herramienta: TODAS miden lo mismo.
 * Icono y badge fijos, título y descripción con altura reservada
 * (line-clamp + min-h), tags en una fila fija y footer con mt-auto.
 * Usada en la home, en /tools y en las relacionadas de cada herramienta.
 */
export default function ToolCard({ tool }: { tool: ContentMeta }) {
  const { t } = useT();
  const Icon = getToolIcon(tool.slug);

  return (
    <Link
      aria-label={`${t("tools.useTool")}: ${tool.title}`}
      className="group flex h-full flex-col rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5 no-underline transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--border-hover)] hover:shadow-lg"
      href={`/tools/${tool.slug}`}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <span
          className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border ${
            tool.featured
              ? "border-[var(--accent)]/30 bg-[var(--accent-light)] text-[var(--accent)]"
              : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
          } transition-colors group-hover:text-[var(--accent)]`}
        >
          {Icon ? (
            <Icon className="h-6 w-6" />
          ) : (
            <span className="text-base font-black">{tool.title[0]}</span>
          )}
        </span>
        <span className="ds-badge ds-badge-accent flex-shrink-0">
          {tool.category}
        </span>
      </div>

      {/* Fila reservada: destacada o vacía, para que nada se desplace */}
      <div className="mb-1.5 flex h-5 items-center">
        {tool.featured && (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
            <svg
              aria-hidden="true"
              className="h-3 w-3"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 2l2.9 6.26 6.6 1.14-4.75 4.4 1.2 6.55L12 17.3l-5.95 3.05 1.2-6.55L2.5 9.4l6.6-1.14L12 2z" />
            </svg>
            {t("tools.featuredBadge")}
          </span>
        )}
      </div>

      <h3 className="mb-1.5 line-clamp-2 min-h-[2.75rem] text-base font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
        {tool.title}
      </h3>

      <p className="line-clamp-3 min-h-[4.25rem] text-sm leading-relaxed text-[var(--text-secondary)]">
        {tool.description}
      </p>

      <div className="flex h-5 items-center gap-1.5 overflow-hidden text-[10px] font-medium text-[var(--text-muted)]">
        {tool.tags?.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="truncate rounded-full bg-[var(--bg-surface)] px-2 py-0.5"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[var(--border-default)] pt-3.5">
        <span className="text-sm font-bold text-[var(--accent)]">
          {t("tools.useTool")}
        </span>
        <span
          aria-hidden="true"
          className="text-[var(--accent)] transition-transform duration-300 group-hover:translate-x-1"
        >
          →
        </span>
      </div>
    </Link>
  );
}
