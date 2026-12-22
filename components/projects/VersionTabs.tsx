"use client";
import type { ProjectVersion } from "@/data/projects";

import { useRef, useState } from "react";

interface Props {
  versions: ProjectVersion[];
  projectTitle: string;
}

/**
 * Pestañas por versión: cada una documenta esa entrega con su
 * captura (icono/splash real extraído del binario, sobre el fondo
 * de arranque configurado en la app) y sus cambios. Navegables
 * con teclado (←/→/Inicio/Fin) y roles ARIA de tablist.
 */
export default function VersionTabs({ versions, projectTitle }: Props) {
  const [active, setActive] = useState(versions.length - 1);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const version = versions[active];

  const onKeyDown = (e: React.KeyboardEvent) => {
    let next: number | null = null;

    if (e.key === "ArrowRight") next = (active + 1) % versions.length;
    else if (e.key === "ArrowLeft")
      next = (active - 1 + versions.length) % versions.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = versions.length - 1;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  if (!version) return null;

  const tabId = `version-tab-${active}`;
  const panelId = `version-panel-${active}`;

  return (
    <div>
      {/* Barra de pestañas */}
      <div
        aria-label={`${projectTitle} — versiones`}
        className="mb-6 flex gap-2 overflow-x-auto pb-2"
        role="tablist"
        onKeyDown={onKeyDown}
      >
        {versions.map((v, i) => {
          const isActive = i === active;

          return (
            <button
              key={`${v.label}-${i}`}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              aria-controls={`version-panel-${i}`}
              aria-selected={isActive}
              className={`inline-flex shrink-0 flex-col items-start rounded-2xl border px-4 py-3 text-left transition-all ${
                isActive
                  ? "border-transparent bg-[var(--accent)] text-white shadow-md"
                  : "border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
              }`}
              id={`version-tab-${i}`}
              role="tab"
              tabIndex={isActive ? 0 : -1}
              type="button"
              onClick={() => setActive(i)}
            >
              <span className="text-sm font-black">{v.label}</span>
              {v.platform && (
                <span
                  className={`mt-0.5 text-[11px] font-semibold ${isActive ? "text-white/75" : "text-[var(--text-muted)]"}`}
                >
                  {v.platform}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Panel de la versión */}
      <div
        key={`${version.label}-${active}`}
        aria-labelledby={tabId}
        className={`rounded-3xl border border-[var(--border-default)] bg-[var(--bg-card)] p-6 shadow-sm md:p-8 ${
          version.asset && !version.images?.length
            ? "grid items-start gap-8 lg:grid-cols-[280px_1fr]"
            : ""
        }`}
        id={panelId}
        role="tabpanel"
      >
        {/* Capturas reales de la app en marcos de teléfono */}
        {version.images && version.images.length > 0 && (
          <figure className="mb-8">
            <div
              className={`grid gap-4 ${
                version.images.length === 1
                  ? "max-w-[240px] grid-cols-1"
                  : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
              }`}
            >
              {version.images.map((src, i) => (
                <div
                  key={src}
                  className="relative aspect-[9/19] overflow-hidden rounded-[1.6rem] border-[5px] border-neutral-800 bg-black shadow-lg"
                >
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 top-2 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-black"
                  />
                  <img
                    alt={`${projectTitle} ${version.label} — captura ${i + 1} de la app`}
                    className="h-full w-full object-cover object-top"
                    loading="lazy"
                    src={src}
                  />
                </div>
              ))}
            </div>
            <figcaption className="mt-3 text-xs text-[var(--text-muted)]">
              {version.imagesCaption ??
                `Capturas reales de ${projectTitle} — ${version.label}`}
            </figcaption>
          </figure>
        )}

        {/* Splash real de la app en marco de teléfono */}
        {version.asset && !version.images?.length && (
          <figure className="mx-auto w-full max-w-[240px]">
            <div className="relative flex aspect-[9/19] items-center justify-center overflow-hidden rounded-[2.2rem] border-[6px] border-neutral-800 bg-[#0f0f23] shadow-xl">
              <span
                aria-hidden="true"
                className="absolute left-1/2 top-2.5 h-5 w-24 -translate-x-1/2 rounded-full bg-black"
              />
              <img
                alt={`${projectTitle} ${version.label} — icono y splash de la app`}
                className="w-28 object-contain"
                loading="lazy"
                src={version.asset}
              />
              <span className="absolute inset-x-0 bottom-5 text-center font-mono text-[11px] font-bold tracking-widest text-white/50">
                {version.label}
              </span>
            </div>
            <figcaption className="mt-3 text-center text-xs text-[var(--text-muted)]">
              {projectTitle} · splash {version.label}
            </figcaption>
          </figure>
        )}

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-gradient-to-r from-[var(--color-brand-from)] to-[var(--color-brand-via)] px-3 py-1 text-xs font-black text-white">
              {version.label}
            </span>
            {version.date && (
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                {version.date}
              </span>
            )}
            {version.platform && (
              <span className="ds-badge ds-badge-accent">
                {version.platform}
              </span>
            )}
          </div>

          <h3
            className="mt-4 text-2xl font-black text-[var(--text-primary)]"
            style={{ letterSpacing: "-0.02em" }}
          >
            {version.title}
          </h3>
          <p className="mt-2 leading-relaxed text-[var(--text-secondary)]">
            {version.motivation}
          </p>

          <ul className="mt-5 space-y-2.5">
            {version.changes.map((change) => (
              <li
                key={change}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text-secondary)]"
              >
                <svg
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M5 13l4 4L19 7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                  />
                </svg>
                <span>{change}</span>
              </li>
            ))}
          </ul>

          {version.stackDelta && (
            <p className="mt-5 inline-block rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)]">
              {version.stackDelta}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
