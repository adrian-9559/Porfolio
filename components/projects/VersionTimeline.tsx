"use client";
import type { ProjectVersion } from "@/data/projects";

import Image from "next/image";

import ScrollReveal from "@/components/ui/ScrollReveal";

interface Props {
  versions: ProjectVersion[];
  projectTitle: string;
}

export default function VersionTimeline({ versions, projectTitle }: Props) {
  return (
    <ol className="relative space-y-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-gradient-to-b before:from-[var(--color-brand-from)] before:via-[var(--color-brand-via)] before:to-transparent sm:before:left-[15px]">
      {versions.map((v, idx) => (
        <li key={`${v.label}-${idx}`} className="relative pl-10 sm:pl-14">
          <span
            aria-hidden="true"
            className="absolute left-0 top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[var(--accent)] bg-[var(--bg-card)] text-[10px] font-black text-[var(--accent)] shadow-sm sm:h-8 sm:w-8"
          >
            {idx + 1}
          </span>
          <ScrollReveal delay={Math.min(idx * 60, 240)}>
            <article className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5 transition-shadow duration-300 hover:shadow-lg sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-gradient-to-r from-[var(--color-brand-from)] to-[var(--color-brand-via)] px-3 py-1 text-xs font-black text-white">
                  {v.label}
                </span>
                {v.date && (
                  <span className="text-xs font-semibold text-[var(--text-muted)]">
                    {v.date}
                  </span>
                )}
              </div>
              <h3
                className="mt-3 text-lg font-black text-[var(--text-primary)]"
                style={{ letterSpacing: "-0.02em" }}
              >
                {v.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {v.motivation}
              </p>
              {v.stats && v.stats.length > 0 && (
                <p className="mt-3 text-xs font-semibold text-[var(--text-muted)]">
                  {v.stats.map((s) => `${s.label}: ${s.value}`).join(" · ")}
                  {v.branch ? ` · Rama: ${v.branch}` : ""}
                  {v.period ? ` · ${v.period}` : ""}
                </p>
              )}
              {v.sections && v.sections.length > 0 ? (
                <div className="mt-4 space-y-4">
                  {v.sections.map((section) => (
                    <div key={section.heading}>
                      <h4 className="text-xs font-black uppercase tracking-wide text-[var(--text-primary)]">
                        {section.heading}
                      </h4>
                      <ul className="mt-2 space-y-2">
                        {section.items.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text-secondary)]"
                          >
                            <svg
                              aria-hidden="true"
                              className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--accent)]"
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
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <ul className="mt-4 space-y-2">
                  {v.changes.map((change) => (
                    <li
                      key={change}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text-secondary)]"
                    >
                      <svg
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--accent)]"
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
              )}
              {v.stackDelta && (
                <p className="mt-4 inline-block rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                  {v.stackDelta}
                </p>
              )}
              {v.images && v.images.length > 0 && (
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {v.images.map((src) => (
                    <figure
                      key={src}
                      className="group overflow-hidden rounded-xl border border-[var(--border-default)]"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden">
                        <Image
                          fill
                          alt={`Captura de ${projectTitle} — hito ${v.label}`}
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="(max-width: 640px) 100vw, 33vw"
                          src={src}
                        />
                      </div>
                    </figure>
                  ))}
                </div>
              )}
            </article>
          </ScrollReveal>
        </li>
      ))}
    </ol>
  );
}
