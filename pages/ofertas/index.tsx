"use client";
import { useEffect, useId, useState } from "react";
import Image from "next/image";
import { Input, ListBox, Select } from "@heroui/react";

import Seo from "@/components/Seo";
import DefaultLayout from "@/layouts/default";
import { useT } from "@/hooks/useT";
import { fetchPublicOffers, type PublicJobOffer } from "@/lib/empleo";

const thCls =
  "px-4 py-3 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]";

/** Minúsculas y sin acentos: «telefonica» encuentra «Telefónica». */
function fold(s: string): string {
  return s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}
// Etiqueta de cada campo: visible solo en móvil, donde la fila va apilada.
const tdLabelCls =
  "mb-0.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] sm:hidden";
// Título visible sobre cada filtro/buscador.
const filterLabelCls =
  "block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]";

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

/** Desplegable de filtro (HeroUI) con título visible encima; sin selección se ve el placeholder («Todas»). */
function FilterSelect({
  label,
  onChange,
  options,
  placeholder,
  value,
}: {
  label: string;
  onChange: (v: string) => void;
  options: Array<{ label: string; value: string }>;
  placeholder: string;
  value: string;
}) {
  const labelId = useId();

  return (
    <div className="flex min-w-0 flex-col gap-2 sm:w-auto">
      <span className={filterLabelCls} id={labelId}>
        {label}
      </span>
      <Select
        aria-labelledby={labelId}
        className="w-full"
        placeholder={placeholder}
        selectedKey={value || null}
        onSelectionChange={(key) => onChange(key ? String(key) : "")}
      >
        <Select.Trigger>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox className="max-h-72 overflow-y-auto">
            {options.map((o) => (
              <ListBox.Item key={o.value} id={o.value} textValue={o.label}>
                {o.label}
                <ListBox.ItemIndicator />
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>
    </div>
  );
}

export default function OfertasPage() {
  const { t, locale } = useT();
  const [offers, setOffers] = useState<PublicJobOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState("");
  const [companyFilter, setCompanyFilter] = useState("");
  const [modalityFilter, setModalityFilter] = useState("");
  const [techFilter, setTechFilter] = useState("");
  // Por defecto se ven los últimos 3 meses: «Desde» arranca en el mes de
  // hace 3 meses («Limpiar filtros» lo quita y enseña todo).
  const [dateFrom, setDateFrom] = useState(() => {
    const d = new Date();

    d.setMonth(d.getMonth() - 3);

    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
  const [dateTo, setDateTo] = useState("");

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

  // Filtros: opciones derivadas de los datos presentes en la lista.
  const companies = [...new Set(offers.map((o) => o.company))].sort((a, b) =>
    a.localeCompare(b, locale),
  );
  const modalityValues = [
    ...new Set(offers.flatMap((o) => [o.modality])),
  ].filter((m): m is string => Boolean(m));
  const modalities = [
    ...["remoto", "hibrido", "presencial"].filter((m) =>
      modalityValues.includes(m),
    ),
    ...modalityValues.filter(
      (m) => !["remoto", "hibrido", "presencial"].includes(m),
    ),
  ];
  const techOptions = [
    ...new Set(offers.flatMap((o) => o.technologies ?? [])),
  ].sort((a, b) => a.localeCompare(b, locale));
  // Rangos por mes+año: opciones = meses presentes en las candidaturas,
  // los más recientes primero. Etiqueta corta («sept 2026») para que no se
  // parta en dos líneas en los desplegables estrechos.
  const monthFmt = new Intl.DateTimeFormat(
    locale === "en" ? "en-GB" : "es-ES",
    {
      month: "short",
      year: "numeric",
    },
  );
  const monthOptions = [
    ...new Set([
      // El mes por defecto puede no tener candidaturas y debe salir igual.
      ...(dateFrom ? [dateFrom] : []),
      ...offers.flatMap((o) => (o.appliedAt ? [o.appliedAt.slice(0, 7)] : [])),
    ]),
  ]
    .sort((a, b) => b.localeCompare(a))
    .map((v) => ({
      value: v,
      label: monthFmt.format(new Date(`${v}-15T12:00:00`)),
    }));
  const pickFromMonth = (v: string) => {
    setDateFrom(v);
    if (v && dateTo && v > dateTo) setDateTo(v);
  };
  const pickToMonth = (v: string) => {
    setDateTo(v);
    if (v && dateFrom && dateFrom > v) setDateFrom(v);
  };
  const q = fold(query.trim());
  const visible = offers.filter((o) => {
    if (companyFilter && o.company !== companyFilter) return false;
    if (modalityFilter && o.modality !== modalityFilter) return false;
    if (techFilter && !(o.technologies ?? []).includes(techFilter))
      return false;
    if (dateFrom && !(o.appliedAt && o.appliedAt.slice(0, 7) >= dateFrom))
      return false;
    if (dateTo && !(o.appliedAt && o.appliedAt.slice(0, 7) <= dateTo))
      return false;
    if (q) {
      const haystack = fold(
        [
          o.company,
          o.title,
          o.location,
          o.salary,
          o.experience,
          o.contractType,
          o.modality,
          modalityLabel(o.modality),
          ...(o.technologies ?? []),
          ...(o.languages ?? []),
        ]
          .filter(Boolean)
          .join(" "),
      );

      if (!haystack.includes(q)) return false;
    }

    return true;
  });
  const hasActiveFilters = Boolean(
    query ||
      companyFilter ||
      modalityFilter ||
      techFilter ||
      dateFrom ||
      dateTo,
  );
  const clearFilters = () => {
    setQuery("");
    setCompanyFilter("");
    setModalityFilter("");
    setTechFilter("");
    setDateFrom("");
    setDateTo("");
  };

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
          <>
            <div className="ds-card mt-6 p-4 sm:sticky sm:top-20 sm:z-10">
              <div className="flex flex-col gap-2">
                <label className={filterLabelCls} htmlFor="ofertas-buscar">
                  {t("empleo.searchLabel")}
                </label>
                <Input
                  fullWidth
                  id="ofertas-buscar"
                  placeholder={t("empleo.publicSearchPlaceholder")}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4 sm:flex sm:flex-wrap sm:items-end">
                <FilterSelect
                  label={t("empleo.filterFrom")}
                  options={monthOptions}
                  placeholder={t("empleo.filterAll")}
                  value={dateFrom}
                  onChange={pickFromMonth}
                />
                <FilterSelect
                  label={t("empleo.filterTo")}
                  options={monthOptions}
                  placeholder={t("empleo.filterAll")}
                  value={dateTo}
                  onChange={pickToMonth}
                />
                <FilterSelect
                  label={t("empleo.fieldCompany")}
                  options={companies.map((c) => ({ value: c, label: c }))}
                  placeholder={t("empleo.filterAll")}
                  value={companyFilter}
                  onChange={setCompanyFilter}
                />
                {modalities.length > 0 && (
                  <FilterSelect
                    label={t("empleo.modality")}
                    options={modalities.map((m) => ({
                      value: m,
                      label: modalityLabel(m),
                    }))}
                    placeholder={t("empleo.filterAll")}
                    value={modalityFilter}
                    onChange={setModalityFilter}
                  />
                )}
                {techOptions.length > 0 && (
                  <FilterSelect
                    label={t("empleo.filterTech")}
                    options={techOptions.map((tech) => ({
                      value: tech,
                      label: tech,
                    }))}
                    placeholder={t("empleo.filterAll")}
                    value={techFilter}
                    onChange={setTechFilter}
                  />
                )}
                {hasActiveFilters && (
                  <button
                    className="col-span-2 justify-self-start pb-2 text-xs font-bold text-[var(--accent)] hover:underline sm:col-span-1"
                    type="button"
                    onClick={clearFilters}
                  >
                    {t("empleo.clearFilters")}
                  </button>
                )}
              </div>
            </div>
            <p
              aria-live="polite"
              className="mt-3 text-xs font-semibold text-[var(--text-muted)]"
            >
              {visible.length === 1
                ? t("empleo.publicResultsOne", { count: visible.length })
                : t("empleo.publicResultsMany", { count: visible.length })}
            </p>
            {visible.length === 0 ? (
              <div className="ds-card mt-3 space-y-3 p-6 text-center">
                <p className="text-sm text-[var(--text-secondary)]">
                  {t("empleo.noResults")}
                </p>
                <button
                  className="ds-btn-primary rounded-full px-4 py-2 text-xs font-bold"
                  type="button"
                  onClick={clearFilters}
                >
                  {t("empleo.clearFilters")}
                </button>
              </div>
            ) : (
              <div className="ds-card mt-3 overflow-x-auto">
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
                    {visible.map((o) => {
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
                              <span className="text-[var(--text-muted)]">
                                —
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </DefaultLayout>
  );
}
