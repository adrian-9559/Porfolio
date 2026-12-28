"use client";
import Link from "next/link";

import { IconChevronRight } from "@/components/blog/shared";
import { techLogo, TECH_LABELS } from "@/lib/blog/docLogos";
import { useT } from "@/hooks/useT";

export interface DocCrumb {
  href?: string;
  label: string;
}

/** Migas editoriales: mono, con chevrones y título actual truncado. */
export function DocBreadcrumb({ items }: { items: DocCrumb[] }) {
  const { t } = useT();

  return (
    <nav
      aria-label={t("docs.breadcrumbLabel")}
      className="mb-6 flex flex-wrap items-center gap-x-1.5 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em]"
    >
      {items.map((item, i) => {
        const isLast = i === items.length - 1;

        return (
          <span
            key={`${item.label}-${i}`}
            className="flex min-w-0 items-center gap-1.5"
          >
            {i > 0 && (
              <IconChevronRight className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
            )}
            {item.href && !isLast ? (
              <Link
                className="inline-flex min-h-11 items-center text-[var(--text-muted)] no-underline transition-colors hover:text-[var(--accent)]"
                href={item.href}
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current={isLast ? "page" : undefined}
                className="inline-flex min-h-11 max-w-none items-center truncate font-bold text-[var(--text-secondary)] sm:max-w-[18rem]"
              >
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}

/** Fila de tecnologías como chips etiquetados (logo + nombre), sin animación. */
export function TechChips({
  label,
  techs,
}: {
  label: string;
  techs: string[];
}) {
  if (!techs.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
        {label}
      </span>
      <ul className="flex flex-wrap gap-1.5">
        {techs.map((tech) => (
          <li
            key={tech}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-card)] py-1 pl-2 pr-2.5 text-xs font-semibold text-[var(--text-secondary)]"
          >
            <img
              alt=""
              aria-hidden="true"
              className="h-4 w-4 object-contain"
              loading="lazy"
              src={techLogo(tech)}
            />
            {TECH_LABELS[tech] ?? tech}
          </li>
        ))}
      </ul>
    </div>
  );
}
