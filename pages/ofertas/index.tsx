"use client";
import { useEffect, useState } from "react";
import Image from "next/image";

import Seo from "@/components/Seo";
import DefaultLayout from "@/layouts/default";
import { useT } from "@/hooks/useT";
import { fetchPublicOffers, type PublicJobOffer } from "@/lib/empleo";

const thCls =
  "px-4 py-3 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]";
// Etiqueta de cada campo: visible solo en móvil, donde la fila va apilada.
const tdLabelCls =
  "mb-0.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] sm:hidden";

// Bolsas de empleo: su favicon no es el logo de la empresa → monograma.
const JOB_BOARDS = [
  "linkedin.com",
  "indeed.com",
  "indeed.es",
  "infojobs.net",
  "tecnoempleo.com",
  "ziprecruiter.com",
  "simplyhired.com",
  "jooble.org",
  "bit.ly",
  "tinyurl.com",
];

function hostOf(url: string | null): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function isJobBoard(host: string): boolean {
  return (
    JOB_BOARDS.some((b) => host === b || host.endsWith(`.${b}`)) ||
    /^(glassdoor|monster)\./.test(host)
  );
}

function companyInitials(name: string): string {
  const initials = name
    .split(/\s+/)
    .map((w) => w.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => [...w][0])
    .join("")
    .toUpperCase();

  return initials || "?";
}

/**
 * Logo de la empresa: primero el extraído por el backend de la propia
 * página de la oferta (bolsas como LinkedIn); si no, favicon del dominio
 * vía Google; si falla, monograma.
 */
function CompanyLogo({
  company,
  url,
  logoUrl,
}: {
  company: string;
  url: string | null;
  logoUrl?: string | null;
}) {
  const [extractedFailed, setExtractedFailed] = useState(false);
  const [faviconFailed, setFaviconFailed] = useState(false);
  const host = hostOf(url);
  const tileCls =
    "flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)]";

  if (logoUrl && !extractedFailed) {
    return (
      <span className={tileCls}>
        {/* CDNs arbitrarios de cada empresa: sin optimizar vía next/image */}
        <img
          alt=""
          className="h-full w-full object-contain p-1.5"
          loading="lazy"
          src={logoUrl}
          onError={() => setExtractedFailed(true)}
        />
      </span>
    );
  }

  if (!host || isJobBoard(host) || faviconFailed) {
    return (
      <span
        aria-hidden="true"
        className={`${tileCls} text-sm font-black text-[var(--accent)]`}
      >
        {companyInitials(company)}
      </span>
    );
  }

  return (
    <span className={tileCls}>
      <Image
        alt=""
        className="h-full w-full object-contain p-1.5"
        height={40}
        src={`https://www.google.com/s2/favicons?domain=${host}&sz=128`}
        width={40}
        onError={() => setFaviconFailed(true)}
      />
    </span>
  );
}

export default function OfertasPage() {
  const { t, locale } = useT();
  const [offers, setOffers] = useState<PublicJobOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;

    fetchPublicOffers()
      .then((data) => {
        if (alive) setOffers(data);
      })
      .catch(() => {
        if (alive) setError(true);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, []);

  const dateFmt = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const fmtDate = (d?: string | null) =>
    d && /^\d{4}-\d{2}-\d{2}/.test(d)
      ? dateFmt.format(new Date(d.slice(0, 10) + "T12:00:00"))
      : "—";
  const modalityLabel = (m?: string | null) =>
    !m
      ? ""
      : ["remoto", "hibrido", "presencial"].includes(m)
        ? t(`empleo.modality_${m}`)
        : m;

  return (
    <DefaultLayout>
      <Seo
        noindex
        description={t("empleo.publicSubtitle")}
        title={t("empleo.publicTitle")}
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-10 md:py-14">
        <span className="ds-badge ds-badge-accent">
          {t("empleo.publicBadge")}
        </span>
        <h1
          className="mt-2 text-2xl font-black text-[var(--text-primary)] md:text-3xl"
          style={{ letterSpacing: "-0.03em" }}
        >
          {t("empleo.publicTitle")}
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
          {t("empleo.publicSubtitle")}
        </p>

        {loading ? (
          <p
            aria-busy="true"
            className="ds-card mt-8 p-6 text-center text-sm text-[var(--text-secondary)]"
          >
            …
          </p>
        ) : error ? (
          <p className="ds-card mt-8 p-6 text-center text-sm text-[var(--text-secondary)]">
            {t("empleo.errorLoad")}
          </p>
        ) : offers.length === 0 ? (
          <p className="ds-card mt-8 p-6 text-center text-sm text-[var(--text-secondary)]">
            {t("empleo.emptyList")}
          </p>
        ) : (
          <div className="ds-card mt-8 overflow-x-auto">
            <table className="w-full text-left text-sm sm:min-w-[720px]">
              <thead className="hidden sm:table-header-group">
                <tr className="border-b border-[var(--border-default)]">
                  <th className={thCls} scope="col">
                    {t("empleo.fieldCompany")}
                  </th>
                  <th className={thCls} scope="col">
                    {t("empleo.fieldTitle")}
                  </th>
                  <th className={thCls} scope="col">
                    {t("empleo.appliedOn")}
                  </th>
                  <th className={thCls} scope="col">
                    {t("empleo.fieldUrl")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {offers.map((o) => {
                  const url =
                    o.url && /^https?:\/\//i.test(o.url) ? o.url : null;
                  const techs = o.technologies ?? [];
                  const meta = [
                    o.location || "",
                    modalityLabel(o.modality),
                    o.salary || "",
                    o.experience || "",
                    o.contractType || "",
                    o.languages?.length ? o.languages.join(", ") : "",
                  ]
                    .filter(Boolean)
                    .join(" · ");

                  return (
                    <tr
                      key={o.id}
                      className="flex flex-col gap-2.5 border-b border-[var(--border-default)] px-4 py-4 transition-colors last:border-0 hover:bg-[var(--bg-surface)] sm:table-row sm:px-0 sm:py-0"
                    >
                      <td className="text-[15px] font-bold text-[var(--text-primary)] sm:px-4 sm:py-3 sm:text-sm sm:font-semibold">
                        <span className={tdLabelCls}>
                          {t("empleo.fieldCompany")}
                        </span>
                        <span className="flex items-center gap-3">
                          <CompanyLogo
                            company={o.company}
                            logoUrl={o.logoUrl ?? null}
                            url={url}
                          />
                          <span className="[overflow-wrap:anywhere]">
                            {o.company}
                          </span>
                        </span>
                      </td>
                      <td className="text-[var(--text-secondary)] [overflow-wrap:anywhere] sm:px-4 sm:py-3">
                        <span className={tdLabelCls}>
                          {t("empleo.fieldTitle")}
                        </span>
                        {o.title}
                        {meta && (
                          <span className="mt-1 block text-xs leading-relaxed text-[var(--text-muted)]">
                            {meta}
                          </span>
                        )}
                        {techs.length > 0 && (
                          <span className="mt-2 flex flex-wrap gap-1.5">
                            {techs.map((tech) => (
                              <span
                                key={tech}
                                className="rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]"
                              >
                                {tech}
                              </span>
                            ))}
                          </span>
                        )}
                      </td>
                      <td className="tabular-nums text-[var(--text-secondary)] sm:px-4 sm:py-3 sm:whitespace-nowrap">
                        <span className={tdLabelCls}>
                          {t("empleo.appliedOn")}
                        </span>
                        {fmtDate(o.appliedAt)}
                      </td>
                      <td className="sm:whitespace-nowrap sm:px-4 sm:py-3">
                        <span className={tdLabelCls}>
                          {t("empleo.fieldUrl")}
                        </span>
                        {url ? (
                          <a
                            aria-label={`${t("empleo.viewOffer")}: ${o.title} — ${o.company}`}
                            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-2.5 font-semibold text-[var(--accent)] sm:inline sm:min-h-0 sm:w-auto sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:hover:underline"
                            href={url}
                            rel="noopener noreferrer"
                            target="_blank"
                          >
                            {t("empleo.viewOffer")} ↗
                          </a>
                        ) : (
                          <span className="text-[var(--text-muted)]">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DefaultLayout>
  );
}
