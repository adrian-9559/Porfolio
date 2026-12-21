"use client";
import Link from "next/link";

import { useT } from "@/hooks/useT";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { getGuides, guideTotalMinutes } from "@/lib/blog/registry";
import { guideLogo } from "@/lib/blog/guideLogos";
import { IconBook, IconClock } from "@/components/blog/shared";

const PREFERRED = ["ruta-fullstack", "ruta-c", "ruta-frontend", "ruta-devops"];

export default function DocsHighlights() {
  const { t } = useT();
  const guides = getGuides();
  const bySlug = new Map(guides.map((g) => [g.slug, g]));
  const featured: (typeof guides)[number][] = [
    ...PREFERRED.map((slug) => bySlug.get(slug)).filter(
      (g): g is (typeof guides)[number] => Boolean(g),
    ),
    ...guides.filter((g) => !PREFERRED.includes(g.slug)),
  ].slice(0, 4);

  return (
    <section className="relative w-full" id="docs">
      <div className="space-y-8">
        <ScrollReveal>
          <div className="space-y-2 text-center">
            <p className="ds-section-label">{t("docs.highlightsBadge")}</p>
            <h2
              className="text-3xl font-black md:text-4xl"
              style={{ letterSpacing: "-0.03em", color: "var(--text-primary)" }}
            >
              {t("docs.highlightsTitle")}
            </h2>
            <p
              className="mx-auto max-w-xl text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              {t("docs.highlightsDesc")}
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((guide, idx) => (
            <ScrollReveal key={guide.slug} delay={idx * 80}>
              <Link
                className="group block h-full no-underline"
                href={`/docs/guias/${guide.slug}`}
              >
                <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--border-hover)] hover:shadow-lg">
                  <div className="relative flex aspect-[16/7] items-center justify-center border-b border-[var(--border-default)] bg-[var(--bg-surface)]">
                    <img
                      alt={`Logo de ${guide.title}`}
                      className="h-16 w-16 object-contain transition-transform duration-300 group-hover:scale-110"
                      loading="lazy"
                      src={guideLogo(guide.slug)}
                    />
                    <span className="absolute right-3 top-2 text-[10px] font-black tracking-widest text-[var(--text-muted)]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="mb-1 text-sm font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
                      {guide.title}
                    </h3>
                    <p className="mb-3 line-clamp-2 flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {guide.description}
                    </p>
                    <p className="flex items-center gap-3 text-[10px] font-medium text-[var(--text-muted)]">
                      <span className="flex items-center gap-1">
                        <IconBook className="h-3 w-3" />
                        {guide.curriculum.length} {t("docs.documentsWord")}
                      </span>
                      <span className="flex items-center gap-1">
                        <IconClock className="h-3 w-3" />~
                        {guideTotalMinutes(guide)} min
                      </span>
                    </p>
                  </div>
                </article>
              </Link>
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal>
          <div className="flex justify-center">
            <Link className="ds-btn-primary no-underline" href="/docs">
              {t("docs.exploreAll")} →
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
