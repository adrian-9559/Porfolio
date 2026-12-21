"use client";
import { getDeepDive } from "@/lib/docs/deepDive";
import { getDocLogos, TECH_LABELS, TECH_SITES } from "@/lib/blog/docLogos";
import { siteShot } from "@/lib/docs/siteShots";
import { useT } from "@/hooks/useT";

interface Props {
  slug: string;
  title: string;
  categoryId?: string;
  category?: string;
  tags?: string[];
  objectives?: string[];
}

const ICONS = {
  when: (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12Z" />
    </svg>
  ),
  steps: (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d="M4 6h16M4 12h16M4 18h10" />
    </svg>
  ),
  pitfalls: (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4M12 17h.01" />
    </svg>
  ),
  resources: (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
  ),
};

/** Sección «en profundidad»: cuándo usarlo, primeros pasos, errores frecuentes y recursos oficiales. */
export default function ResourceDeepDive(meta: Props) {
  const { t } = useT();
  const deep = getDeepDive(meta);
  const heroTech = getDocLogos(meta).find((tech) => siteShot(tech));
  const heroShot = heroTech ? siteShot(heroTech) : null;

  const cardTitle =
    "flex items-center gap-2.5 text-sm font-black uppercase tracking-wider text-[var(--text-primary)]";
  const iconTile =
    "flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--accent)]";

  return (
    <section aria-label={t("docs.deepTitle")} className="mb-12 space-y-5">
      <div>
        <p className="ds-section-label">{t("docs.breadcrumb")}</p>
        <h2
          className="mt-1 text-2xl font-black text-[var(--text-primary)] md:text-3xl"
          style={{ letterSpacing: "-0.03em" }}
        >
          {t("docs.deepTitle")}
        </h2>
      </div>

      {heroTech && heroShot && (
        <figure className="overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)]">
          <div className="relative aspect-[21/9]">
            <img
              alt={`${TECH_LABELS[heroTech] ?? heroTech} — ${t("docs.deepScreenshot")}`}
              className="absolute inset-0 h-full w-full object-cover object-top"
              loading="lazy"
              src={heroShot}
            />
          </div>
          <figcaption className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-default)] px-5 py-3.5">
            <span className="text-sm text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">
                {TECH_LABELS[heroTech] ?? heroTech}
              </strong>
              {" — "}
              {t("docs.deepScreenshot")}
            </span>
            {TECH_SITES[heroTech] && (
              <a
                className="inline-flex items-center gap-1 text-sm font-bold text-[var(--accent)] transition-colors hover:text-[var(--accent-hover)]"
                href={TECH_SITES[heroTech]}
                rel="noopener noreferrer"
                target="_blank"
              >
                {t("docs.deepVisit")} ↗
              </a>
            )}
          </figcaption>
        </figure>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5">
          <h3 className={cardTitle}>
            <span className={iconTile}>{ICONS.when}</span>
            {t("docs.deepWhen")}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            {deep.when}
          </p>
        </article>

        <article className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5">
          <h3 className={cardTitle}>
            <span className={iconTile}>{ICONS.steps}</span>
            {t("docs.deepSteps")}
          </h3>
          <ol className="mt-3 space-y-2.5">
            {deep.steps.map((step, i) => (
              <li
                key={step}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text-secondary)]"
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-[var(--accent-light)] text-[10px] font-black text-[var(--accent)]"
                >
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </article>

        <article className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5">
          <h3 className={cardTitle}>
            <span className={iconTile}>{ICONS.pitfalls}</span>
            {t("docs.deepPitfalls")}
          </h3>
          <ul className="mt-3 space-y-2.5">
            {deep.pitfalls.map((pitfall) => (
              <li
                key={pitfall}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text-secondary)]"
              >
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-red-400"
                />
                <span>{pitfall}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5">
          <h3 className={cardTitle}>
            <span className={iconTile}>{ICONS.resources}</span>
            {t("docs.deepResources")}
          </h3>
          <ul className="mt-3 space-y-2">
            {deep.resources.map((resource) => (
              <li key={resource.url}>
                <a
                  className="group flex items-center justify-between gap-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-all hover:border-[var(--border-hover)] hover:text-[var(--accent)]"
                  href={resource.url}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <span className="truncate">{resource.label}</span>
                  <span
                    aria-hidden="true"
                    className="flex-shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
