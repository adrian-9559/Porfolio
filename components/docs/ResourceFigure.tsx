"use client";
import { TECH_LABELS, TECH_SITES } from "@/lib/blog/docLogos";
import { siteShot } from "@/lib/docs/siteShots";

/**
 * Figura dentro del contenido del tutorial: captura de la web oficial
 * de la tecnología que se está usando en ese paso, con pie y enlace.
 * Si no hay captura para la tecnología, no renderiza nada.
 */
export default function ResourceFigure({ tech }: { tech: string }) {
  const shot = siteShot(tech);

  if (!shot) return null;

  const label = TECH_LABELS[tech] ?? tech;
  const site = TECH_SITES[tech];

  return (
    <figure className="my-8 overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)]">
      <div className="relative aspect-[21/9]">
        <img
          alt={`${label} — web oficial`}
          className="absolute inset-0 h-full w-full object-cover object-top"
          loading="lazy"
          src={shot}
        />
      </div>
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-default)] px-4 py-3">
        <span className="text-sm font-semibold text-[var(--text-primary)]">
          {label}
          <span className="font-normal text-[var(--text-muted)]"> — web oficial</span>
        </span>
        {site && (
          <a
            className="inline-flex items-center gap-1 text-sm font-bold text-[var(--accent)] transition-colors hover:text-[var(--accent-hover)]"
            href={site}
            rel="noopener noreferrer"
            target="_blank"
          >
            Visitar ↗
          </a>
        )}
      </figcaption>
    </figure>
  );
}
