"use client";
import { useEffect, useMemo, useState } from "react";

import Seo from "@/components/Seo";
import DefaultLayout from "@/layouts/default";
import { useT } from "@/hooks/useT";
import {
  canPublish,
  fetchMe,
  loginPublisher,
  type MeUser,
} from "@/lib/publications";
import {
  APPLICATION_STATUSES,
  MODALITIES,
  OFFER_STATUSES,
  SOURCE_SUGGESTIONS,
  createApplication,
  createChip,
  createOffer,
  createRecruiter,
  deleteApplication,
  deleteChip,
  deleteOffer,
  deleteRecruiter,
  fetchApplications,
  fetchChips,
  fetchOffers,
  fetchRecruiters,
  updateApplication,
  updateOffer,
  updateRecruiter,
  type EmpleoChip,
  type JobApplication,
  type JobOffer,
  type RecruiterContact,
} from "@/lib/empleo";

const inputCls =
  "w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]";
const filterCls =
  "w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--accent)] sm:w-auto";
const labelCls =
  "block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]";

const STATUS_COLORS: Record<string, string> = {
  nueva: "bg-sky-500",
  interesante: "bg-violet-500",
  aplicada: "bg-blue-500",
  descartada: "bg-zinc-400",
  enviada: "bg-blue-500",
  entrevista: "bg-emerald-500",
  prueba: "bg-amber-500",
  oferta: "bg-green-600",
  rechazada: "bg-red-500",
  sin_respuesta: "bg-zinc-400",
};

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}
function inDays(days: number): string {
  const d = new Date();

  d.setDate(d.getDate() + days);

  return d.toISOString().slice(0, 10);
}

type OfferSort = "date-desc" | "date-asc" | "company";

export default function EmpleoPage() {
  const { t, locale } = useT();
  const [me, setMe] = useState<MeUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [offers, setOffers] = useState<JobOffer[]>([]);
  const [apps, setApps] = useState<JobApplication[]>([]);
  const [recs, setRecs] = useState<RecruiterContact[]>([]);
  const [chips, setChips] = useState<EmpleoChip[]>([]);
  const [chipName, setChipName] = useState("");
  const [query, setQuery] = useState("");
  const [offerFilter, setOfferFilter] = useState("");
  const [offerModality, setOfferModality] = useState("");
  const [offerSource, setOfferSource] = useState("");
  const [offerCompany, setOfferCompany] = useState("");
  const [offerSort, setOfferSort] = useState<OfferSort>("date-desc");
  const [appFilter, setAppFilter] = useState("");
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [showAppForm, setShowAppForm] = useState(false);
  const [showRecForm, setShowRecForm] = useState(false);
  const [notice, setNotice] = useState("");
  const [formError, setFormError] = useState("");

  // Oferta form
  const [oTitle, setOTitle] = useState("");
  const [oCompany, setOCompany] = useState("");
  const [oLocation, setOLocation] = useState("");
  const [oModality, setOModality] = useState("");
  const [oSalary, setOSalary] = useState("");
  const [oTechs, setOTechs] = useState("");
  const [oLangs, setOLangs] = useState("");
  const [oExperience, setOExperience] = useState("");
  const [oContract, setOContract] = useState("");
  const [oDate, setODate] = useState("");
  const [oStatus, setOStatus] = useState<string>("nueva");
  const [oSource, setOSource] = useState("");
  const [oUrl, setOUrl] = useState("");
  const [oFit, setOFit] = useState("");
  const [oNotes, setONotes] = useState("");
  const [editingOffer, setEditingOffer] = useState<string | null>(null);

  // Candidatura form
  const [aCompany, setACompany] = useState("");
  const [aRole, setARole] = useState("");
  const [aDate, setADate] = useState("");
  const [aStatus, setAStatus] = useState<string>("enviada");
  const [aSource, setASource] = useState("");
  const [aUrl, setAUrl] = useState("");
  const [aFollow, setAFollow] = useState("");
  const [aNotes, setANotes] = useState("");
  const [editingApp, setEditingApp] = useState<string | null>(null);

  // Reclutador form
  const [rName, setRName] = useState("");
  const [rCompany, setRCompany] = useState("");
  const [rDate, setRDate] = useState("");
  const [rChannel, setRChannel] = useState("");
  const [rRequest, setRRequest] = useState("");
  const [rNotes, setRNotes] = useState("");
  const [editingRec, setEditingRec] = useState<string | null>(null);

  const allowed = canPublish(me);

  const loadAll = async () => {
    try {
      const [o, a, r, ch] = await Promise.all([
        fetchOffers(),
        fetchApplications(),
        fetchRecruiters(),
        fetchChips().catch(() => [] as EmpleoChip[]),
      ]);

      setOffers(o);
      setApps(a);
      setRecs(r);
      setChips(ch);
      setFormError("");
    } catch {
      setFormError(t("empleo.errorLoad"));
    }
  };

  useEffect(() => {
    fetchMe()
      .then((u) => setMe(u))
      .finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    if (allowed) void loadAll();
  }, [allowed]);

  const onLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    try {
      await loginPublisher(email.trim().toLowerCase(), password);
      setMe(await fetchMe());
      setPassword("");
    } catch {
      setLoginError(t("empleo.loginError"));
    }
  };

  const dateFmt = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const fmtDate = (d: string | null) =>
    d ? dateFmt.format(new Date(d + "T12:00:00")) : "—";
  const statusLabel = (s: string) => t(`empleo.status_${s}`);
  const modalityOf = (o: JobOffer) => o.modality ?? (o.remote ? "remoto" : "");
  const modalityLabel = (o: JobOffer) => {
    const m = modalityOf(o);

    return m ? t(`empleo.modality_${m}`) : "";
  };

  const counters = useMemo(() => {
    const today = todayISO();
    const soon = inDays(7);
    const active = (s: string) =>
      ["enviada", "entrevista", "prueba", "oferta"].includes(s);

    return {
      newOffers: offers.filter((o) => o.status === "nueva").length,
      activeApps: apps.filter((a) => active(a.status)).length,
      interviews: apps.filter((a) => a.status === "entrevista").length,
      overdue: apps.filter(
        (a) => a.next_follow_up && a.next_follow_up < today && active(a.status),
      ).length,
      soon: apps.filter(
        (a) =>
          a.next_follow_up &&
          a.next_follow_up >= today &&
          a.next_follow_up <= soon &&
          active(a.status),
      ).length,
    };
  }, [offers, apps]);

  const matches = (vals: (string | null | undefined)[]) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();

    return vals.some((v) => (v ?? "").toLowerCase().includes(q));
  };

  const offerSources = useMemo(
    () =>
      [
        ...new Set(offers.map((o) => o.source).filter(Boolean) as string[]),
      ].sort(),
    [offers],
  );
  const offerCompanies = useMemo(
    () => [...new Set(offers.map((o) => o.company))].sort(),
    [offers],
  );

  const visibleOffers = useMemo(() => {
    const filtered = offers.filter(
      (o) =>
        (!offerFilter || o.status === offerFilter) &&
        (!offerModality || modalityOf(o) === offerModality) &&
        (!offerSource || o.source === offerSource) &&
        (!offerCompany || o.company === offerCompany) &&
        matches([
          o.title,
          o.company,
          o.location,
          o.source,
          o.salary,
          o.experience,
          o.contract_type,
          o.fit,
          o.notes,
          ...(o.technologies ?? []),
          ...(o.languages ?? []),
        ]),
    );
    const byDate = (o: JobOffer) => o.published_date ?? o.created_at ?? "";

    return [...filtered].sort((a, b) => {
      if (offerSort === "company") return a.company.localeCompare(b.company);

      return offerSort === "date-asc"
        ? byDate(a).localeCompare(byDate(b))
        : byDate(b).localeCompare(byDate(a));
    });
    // matches/query se recalcan en cada render a propósito
  }, [
    offers,
    offerFilter,
    offerModality,
    offerSource,
    offerCompany,
    offerSort,
    query,
  ]);

  const visibleApps = apps.filter(
    (a) =>
      (!appFilter || a.status === appFilter) &&
      matches([a.company, a.role_title, a.source, a.notes]),
  );
  const chipNames = [
    ...new Set([...chips.map((c) => c.name), ...SOURCE_SUGGESTIONS]),
  ];
  const visibleRecs = recs.filter((r) =>
    matches([r.name, r.company, r.channel, r.request, r.notes]),
  );

  const hasActiveFilters =
    query ||
    offerFilter ||
    offerModality ||
    offerSource ||
    offerCompany ||
    appFilter;
  const clearFilters = () => {
    setQuery("");
    setOfferFilter("");
    setOfferModality("");
    setOfferSource("");
    setOfferCompany("");
    setAppFilter("");
  };

  const submitOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    try {
      const payload = {
        title: oTitle.trim(),
        company: oCompany.trim(),
        location: oLocation.trim(),
        remote: oModality === "remoto",
        modality: oModality || undefined,
        salary: oSalary.trim() || undefined,
        technologies: oTechs
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean),
        languages: oLangs
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean),
        experience: oExperience.trim() || undefined,
        contract_type: oContract.trim() || undefined,
        published_date: oDate,
        status: oStatus,
        source: oSource.trim(),
        url: oUrl.trim(),
        fit: oFit.trim(),
        notes: oNotes,
      };

      if (editingOffer) await updateOffer(editingOffer, payload);
      else await createOffer(payload);
      setShowOfferForm(false);
      setEditingOffer(null);
      setOTitle("");
      setOCompany("");
      setOLocation("");
      setODate("");
      setOSource("");
      setOUrl("");
      setOFit("");
      setONotes("");
      setOModality("");
      setOSalary("");
      setOTechs("");
      setOLangs("");
      setOExperience("");
      setOContract("");
      setOStatus("nueva");
      setNotice(t("empleo.createdOk"));
      void loadAll();
    } catch {
      setFormError(t("empleo.errorLoad"));
    }
  };

  const submitApp = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    try {
      const payload = {
        company: aCompany.trim(),
        role_title: aRole.trim(),
        applied_at: aDate,
        status: aStatus,
        source: aSource.trim(),
        url: aUrl.trim(),
        next_follow_up: aFollow,
        notes: aNotes,
      };

      if (editingApp) await updateApplication(editingApp, payload);
      else await createApplication(payload);
      setShowAppForm(false);
      setEditingApp(null);
      setACompany("");
      setARole("");
      setADate("");
      setASource("");
      setAUrl("");
      setAFollow("");
      setANotes("");
      setAStatus("enviada");
      setNotice(t("empleo.createdOk"));
      void loadAll();
    } catch {
      setFormError(t("empleo.errorLoad"));
    }
  };

  const submitRec = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    try {
      const payload = {
        name: rName.trim(),
        company: rCompany.trim(),
        contacted_at: rDate,
        channel: rChannel.trim(),
        request: rRequest,
        notes: rNotes,
      };

      if (editingRec) await updateRecruiter(editingRec, payload);
      else await createRecruiter(payload);
      setShowRecForm(false);
      setEditingRec(null);
      setRName("");
      setRCompany("");
      setRDate("");
      setRChannel("");
      setRRequest("");
      setRNotes("");
      setNotice(t("empleo.createdOk"));
      void loadAll();
    } catch {
      setFormError(t("empleo.errorLoad"));
    }
  };

  const quickStatus = async (
    kind: "offer" | "application",
    id: string,
    status: string,
  ) => {
    try {
      if (kind === "offer") await updateOffer(id, { status });
      else await updateApplication(id, { status });
      void loadAll();
    } catch {
      setFormError(t("empleo.errorLoad"));
    }
  };

  const sectionHead = (title: string, count: number) => (
    <h2 className="text-base font-black text-[var(--text-primary)]">
      {title}{" "}
      <span className="text-sm font-bold text-[var(--text-muted)]">
        ({count})
      </span>
    </h2>
  );

  const editBtnCls =
    "shrink-0 text-xs font-bold text-[var(--accent)] hover:underline";
  const delBtnCls = "shrink-0 text-xs font-bold text-red-500 hover:underline";

  const offerMeta = (o: JobOffer) => {
    const techs = o.technologies ?? [];
    const parts = [
      o.location || "",
      modalityLabel(o),
      o.salary || "",
      techs.length
        ? techs.slice(0, 3).join(", ") +
          (techs.length > 3 ? ` +${techs.length - 3}` : "")
        : "",
      o.experience || "",
      o.contract_type || "",
      o.source || "",
      fmtDate(o.published_date),
    ].filter(Boolean);

    return parts.join(" · ");
  };

  const offerHasDetail = (o: JobOffer) =>
    !!(
      o.fit ||
      o.salary ||
      o.technologies?.length ||
      o.languages?.length ||
      o.experience ||
      o.contract_type ||
      o.notes ||
      o.url
    );

  return (
    <DefaultLayout>
      <Seo
        noindex
        description={t("empleo.subtitle")}
        title={t("empleo.title")}
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-10 md:py-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="ds-badge ds-badge-accent">
              {t("empleo.badge")}
            </span>
            <h1
              className="mt-2 text-2xl font-black text-[var(--text-primary)] md:text-3xl"
              style={{ letterSpacing: "-0.03em" }}
            >
              {t("empleo.title")}
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
              {t("empleo.subtitle")}
            </p>
          </div>
        </div>

        {checking ? (
          <p className="ds-card mt-8 p-6 text-center text-sm text-[var(--text-secondary)]">
            …
          </p>
        ) : !me ? (
          <form
            className="ds-card mx-auto mt-10 max-w-md space-y-4 p-6"
            onSubmit={onLogin}
          >
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              {t("empleo.loginTitle")}
            </h2>
            <label className={labelCls}>
              {t("empleo.email")}
              <input
                required
                autoComplete="username"
                className={`${inputCls} mt-1.5 normal-case tracking-normal`}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className={labelCls}>
              {t("empleo.password")}
              <input
                required
                autoComplete="current-password"
                className={`${inputCls} mt-1.5 normal-case tracking-normal`}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {loginError && <p className="text-sm text-red-500">{loginError}</p>}
            <button
              className="ds-btn-primary w-full px-5 py-3 text-sm font-semibold !rounded-full"
              type="submit"
            >
              {t("empleo.loginBtn")}
            </button>
          </form>
        ) : !allowed ? (
          <p className="ds-card mt-10 p-6 text-center text-sm text-[var(--text-secondary)]">
            {t("empleo.forbidden")}
          </p>
        ) : (
          <>
            {/* Contadores en una línea */}
            <div className="mt-6 flex flex-wrap gap-2">
              {[
                { label: t("empleo.newOffers"), value: counters.newOffers },
                {
                  label: t("empleo.activeApplications"),
                  value: counters.activeApps,
                },
                { label: t("empleo.interviews"), value: counters.interviews },
                {
                  label: t("empleo.followUpOverdue"),
                  value: counters.overdue,
                  alert: counters.overdue > 0,
                },
                { label: t("empleo.followUpSoon"), value: counters.soon },
              ].map((c) => (
                <span
                  key={c.label}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--bg-card)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)]"
                >
                  <strong
                    className={`text-sm font-black tabular-nums ${c.alert ? "text-red-500" : "text-[var(--text-primary)]"}`}
                  >
                    {c.value}
                  </strong>
                  {c.label}
                </span>
              ))}
            </div>

            {/* Filtros */}
            <div className="ds-card sticky top-20 z-10 mt-4 p-3">
              <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
                <input
                  aria-label={t("empleo.searchPlaceholder")}
                  className={`${inputCls} flex-1 !py-2`}
                  placeholder={t("empleo.searchPlaceholder")}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
                  <select
                    aria-label={t("empleo.fieldStatus")}
                    className={filterCls}
                    value={offerFilter}
                    onChange={(e) => setOfferFilter(e.target.value)}
                  >
                    <option value="">{t("empleo.fieldStatus")}: *</option>
                    {OFFER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {statusLabel(s)}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label={t("empleo.modality")}
                    className={filterCls}
                    value={offerModality}
                    onChange={(e) => setOfferModality(e.target.value)}
                  >
                    <option value="">{t("empleo.allModalities")}</option>
                    {MODALITIES.map((m) => (
                      <option key={m} value={m}>
                        {t(`empleo.modality_${m}`)}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label={t("empleo.fieldSource")}
                    className={filterCls}
                    value={offerSource}
                    onChange={(e) => setOfferSource(e.target.value)}
                  >
                    <option value="">{t("empleo.allSources")}</option>
                    {offerSources.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label={t("empleo.fieldCompany")}
                    className={filterCls}
                    value={offerCompany}
                    onChange={(e) => setOfferCompany(e.target.value)}
                  >
                    <option value="">{t("empleo.allCompanies")}</option>
                    {offerCompanies.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label={t("empleo.sortLabel")}
                    className={filterCls}
                    value={offerSort}
                    onChange={(e) => setOfferSort(e.target.value as OfferSort)}
                  >
                    <option value="date-desc">
                      {t("empleo.sortDateDesc")}
                    </option>
                    <option value="date-asc">{t("empleo.sortDateAsc")}</option>
                    <option value="company">{t("empleo.sortCompany")}</option>
                  </select>
                  {hasActiveFilters && (
                    <button
                      className="text-xs font-bold text-[var(--accent)] hover:underline"
                      type="button"
                      onClick={clearFilters}
                    >
                      {t("empleo.clearFilters")}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {formError && (
              <p className="mt-3 text-sm text-red-500">{formError}</p>
            )}
            {notice && (
              <p className="mt-3 text-sm text-emerald-600">{notice}</p>
            )}

            {/* Ofertas */}
            <section className="mt-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {sectionHead(t("empleo.offers"), visibleOffers.length)}
                <button
                  className="ds-btn-primary rounded-full px-3.5 py-1.5 text-xs font-bold"
                  type="button"
                  onClick={() => {
                    setShowOfferForm((v) => !v);
                    setEditingOffer(null);
                  }}
                >
                  + {t("empleo.add")}
                </button>
              </div>

              {showOfferForm && (
                <form
                  className="ds-card mt-3 grid gap-2.5 p-4 sm:grid-cols-2 lg:grid-cols-3"
                  onSubmit={submitOffer}
                >
                  <label className={labelCls}>
                    {t("empleo.fieldTitle")}
                    <input
                      required
                      className={`${inputCls} mt-1 !py-2`}
                      value={oTitle}
                      onChange={(e) => setOTitle(e.target.value)}
                    />
                  </label>
                  <label className={labelCls}>
                    {t("empleo.fieldCompany")}
                    <input
                      required
                      className={`${inputCls} mt-1 !py-2`}
                      list="src-list"
                      value={oCompany}
                      onChange={(e) => setOCompany(e.target.value)}
                    />
                  </label>
                  <label className={labelCls}>
                    {t("empleo.fieldLocation")}
                    <input
                      className={`${inputCls} mt-1 !py-2`}
                      value={oLocation}
                      onChange={(e) => setOLocation(e.target.value)}
                    />
                  </label>
                  <label className={labelCls}>
                    {t("empleo.modality")}
                    <select
                      className={`${inputCls} mt-1 !py-2`}
                      value={oModality}
                      onChange={(e) => setOModality(e.target.value)}
                    >
                      <option value="">—</option>
                      {MODALITIES.map((m) => (
                        <option key={m} value={m}>
                          {t(`empleo.modality_${m}`)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className={labelCls}>
                    {t("empleo.salary")}
                    <input
                      className={`${inputCls} mt-1 !py-2`}
                      placeholder="45–55k €"
                      value={oSalary}
                      onChange={(e) => setOSalary(e.target.value)}
                    />
                  </label>
                  <label className={labelCls}>
                    {t("empleo.fieldDate")}
                    <input
                      className={`${inputCls} mt-1 !py-2`}
                      type="date"
                      value={oDate}
                      onChange={(e) => setODate(e.target.value)}
                    />
                  </label>
                  <label className={labelCls}>
                    {t("empleo.fieldStatus")}
                    <select
                      className={`${inputCls} mt-1 !py-2`}
                      value={oStatus}
                      onChange={(e) => setOStatus(e.target.value)}
                    >
                      {OFFER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {statusLabel(s)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className={labelCls}>
                    {t("empleo.fieldSource")}
                    <input
                      className={`${inputCls} mt-1 !py-2`}
                      list="src-list"
                      value={oSource}
                      onChange={(e) => setOSource(e.target.value)}
                    />
                  </label>
                  <label className={labelCls}>
                    {t("empleo.fieldUrl")}
                    <input
                      className={`${inputCls} mt-1 !py-2`}
                      type="url"
                      value={oUrl}
                      onChange={(e) => setOUrl(e.target.value)}
                    />
                  </label>
                  <label className={labelCls}>
                    {t("empleo.technologies")}
                    <input
                      className={`${inputCls} mt-1 !py-2`}
                      placeholder="React, Node.js, PostgreSQL"
                      value={oTechs}
                      onChange={(e) => setOTechs(e.target.value)}
                    />
                  </label>
                  <label className={labelCls}>
                    {t("empleo.languages")}
                    <input
                      className={`${inputCls} mt-1 !py-2`}
                      placeholder="Español, Inglés B2"
                      value={oLangs}
                      onChange={(e) => setOLangs(e.target.value)}
                    />
                  </label>
                  <label className={labelCls}>
                    {t("empleo.experience")}
                    <input
                      className={`${inputCls} mt-1 !py-2`}
                      placeholder="3+ años"
                      value={oExperience}
                      onChange={(e) => setOExperience(e.target.value)}
                    />
                  </label>
                  <label className={labelCls}>
                    {t("empleo.contractType")}
                    <input
                      className={`${inputCls} mt-1 !py-2`}
                      placeholder="Indefinido"
                      value={oContract}
                      onChange={(e) => setOContract(e.target.value)}
                    />
                  </label>
                  <label className={labelCls}>
                    {t("empleo.fieldFit")}
                    <input
                      className={`${inputCls} mt-1 !py-2`}
                      value={oFit}
                      onChange={(e) => setOFit(e.target.value)}
                    />
                  </label>
                  <label className={`${labelCls} sm:col-span-2 lg:col-span-3`}>
                    {t("empleo.fieldNotes")}
                    <textarea
                      className={`${inputCls} mt-1 !py-2`}
                      rows={2}
                      value={oNotes}
                      onChange={(e) => setONotes(e.target.value)}
                    />
                  </label>
                  <div className="flex items-center gap-3 sm:col-span-2 lg:col-span-3">
                    <button
                      className="ds-btn-primary rounded-full px-4 py-2 text-xs font-bold"
                      type="submit"
                    >
                      {editingOffer ? t("empleo.save") : t("empleo.add")}
                    </button>
                    <button
                      className="text-xs font-bold text-[var(--text-secondary)] hover:underline"
                      type="button"
                      onClick={() => {
                        setShowOfferForm(false);
                        setEditingOffer(null);
                      }}
                    >
                      {t("empleo.cancel")}
                    </button>
                  </div>
                </form>
              )}

              <div className="ds-card mt-3 divide-y divide-[var(--border-default)] overflow-hidden">
                {visibleOffers.length === 0 && (
                  <p className="px-4 py-6 text-center text-sm text-[var(--text-secondary)]">
                    {t("empleo.emptyList")}
                  </p>
                )}
                {visibleOffers.map((o) => (
                  <div
                    key={o.id}
                    className="px-4 py-3 transition-colors hover:bg-[var(--bg-surface)]"
                  >
                    <div className="flex flex-wrap items-start gap-x-3 gap-y-1.5">
                      <span
                        aria-hidden="true"
                        className={`mt-2 h-2 w-2 shrink-0 rounded-full ${STATUS_COLORS[o.status] ?? "bg-zinc-400"}`}
                      />
                      <div className="min-w-0 basis-full flex-1 sm:basis-auto">
                        <p
                          className="line-clamp-2 text-[15px] font-bold leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere] sm:truncate"
                          title={o.title}
                        >
                          {o.title}
                          <span className="font-semibold text-[var(--text-secondary)]">
                            {" "}
                            · {o.company}
                          </span>
                        </p>
                        <p
                          className="truncate text-xs text-[var(--text-muted)]"
                          title={offerMeta(o)}
                        >
                          {offerMeta(o)}
                        </p>
                        {offerHasDetail(o) && (
                          <details className="mt-1">
                            <summary className="cursor-pointer text-xs font-bold text-[var(--accent)] hover:underline">
                              {t("empleo.detail")}
                            </summary>
                            <div className="space-y-1.5 pb-1 pt-2 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                              {o.fit && <p>{o.fit}</p>}
                              {o.salary && (
                                <p>
                                  <strong className="text-[var(--text-primary)]">
                                    {t("empleo.salary")}:
                                  </strong>{" "}
                                  {o.salary}
                                </p>
                              )}
                              {o.technologies?.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {o.technologies.map((tech) => (
                                    <span
                                      key={tech}
                                      className="rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]"
                                    >
                                      {tech}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {o.languages?.length > 0 && (
                                <p>
                                  <strong className="text-[var(--text-primary)]">
                                    {t("empleo.languages")}:
                                  </strong>{" "}
                                  {o.languages.join(", ")}
                                </p>
                              )}
                              {o.experience && (
                                <p>
                                  <strong className="text-[var(--text-primary)]">
                                    {t("empleo.experience")}:
                                  </strong>{" "}
                                  {o.experience}
                                </p>
                              )}
                              {o.contract_type && (
                                <p>
                                  <strong className="text-[var(--text-primary)]">
                                    {t("empleo.contractType")}:
                                  </strong>{" "}
                                  {o.contract_type}
                                </p>
                              )}
                              {o.notes && (
                                <p className="whitespace-pre-line">{o.notes}</p>
                              )}
                              {o.url && (
                                <p>
                                  <a
                                    className="font-semibold text-[var(--accent)] hover:underline"
                                    href={o.url}
                                    rel="noopener noreferrer"
                                    target="_blank"
                                  >
                                    {t("empleo.fieldUrl")} ↗
                                  </a>
                                </p>
                              )}
                            </div>
                          </details>
                        )}
                      </div>
                      <div className="flex basis-full flex-wrap items-center gap-2 sm:basis-auto sm:shrink-0">
                        <select
                          aria-label={t("empleo.fieldStatus")}
                          className={`${filterCls} !py-1.5`}
                          value={o.status}
                          onChange={(e) =>
                            void quickStatus("offer", o.id, e.target.value)
                          }
                        >
                          {OFFER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {statusLabel(s)}
                            </option>
                          ))}
                        </select>
                        <button
                          className={editBtnCls}
                          type="button"
                          onClick={() => {
                            setEditingOffer(o.id);
                            setOTitle(o.title);
                            setOCompany(o.company);
                            setOLocation(o.location ?? "");
                            setOModality(
                              o.modality ?? (o.remote ? "remoto" : ""),
                            );
                            setODate(o.published_date ?? "");
                            setOStatus(o.status);
                            setOSalary(o.salary ?? "");
                            setOTechs((o.technologies ?? []).join(", "));
                            setOLangs((o.languages ?? []).join(", "));
                            setOExperience(o.experience ?? "");
                            setOContract(o.contract_type ?? "");
                            setOSource(o.source ?? "");
                            setOUrl(o.url ?? "");
                            setOFit(o.fit ?? "");
                            setONotes(o.notes);
                            setShowOfferForm(true);
                          }}
                        >
                          {t("empleo.edit")}
                        </button>
                        <button
                          className={delBtnCls}
                          type="button"
                          onClick={() =>
                            void deleteOffer(o.id).then(() => void loadAll())
                          }
                        >
                          {t("empleo.delete")}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Candidaturas */}
            <section className="mt-10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {sectionHead(t("empleo.applications"), visibleApps.length)}
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={t("empleo.fieldStatus")}
                    className={filterCls}
                    value={appFilter}
                    onChange={(e) => setAppFilter(e.target.value)}
                  >
                    <option value="">{t("empleo.fieldStatus")}: *</option>
                    {APPLICATION_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {statusLabel(s)}
                      </option>
                    ))}
                  </select>
                  <button
                    className="ds-btn-primary rounded-full px-3.5 py-1.5 text-xs font-bold"
                    type="button"
                    onClick={() => {
                      setShowAppForm((v) => !v);
                      setEditingApp(null);
                    }}
                  >
                    + {t("empleo.add")}
                  </button>
                </div>
              </div>

              {showAppForm && (
                <form
                  className="ds-card mt-3 grid gap-2.5 p-4 sm:grid-cols-2 lg:grid-cols-3"
                  onSubmit={submitApp}
                >
                  <label className={labelCls}>
                    {t("empleo.fieldCompany")}
                    <input
                      required
                      className={`${inputCls} mt-1 !py-2`}
                      list="src-list"
                      value={aCompany}
                      onChange={(e) => setACompany(e.target.value)}
                    />
                  </label>
                  <label className={labelCls}>
                    {t("empleo.fieldRole")}
                    <input
                      required
                      className={`${inputCls} mt-1 !py-2`}
                      value={aRole}
                      onChange={(e) => setARole(e.target.value)}
                    />
                  </label>
                  <label className={labelCls}>
                    {t("empleo.fieldAppliedAt")}
                    <input
                      className={`${inputCls} mt-1 !py-2`}
                      type="date"
                      value={aDate}
                      onChange={(e) => setADate(e.target.value)}
                    />
                  </label>
                  <label className={labelCls}>
                    {t("empleo.fieldStatus")}
                    <select
                      className={`${inputCls} mt-1 !py-2`}
                      value={aStatus}
                      onChange={(e) => setAStatus(e.target.value)}
                    >
                      {APPLICATION_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {statusLabel(s)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className={labelCls}>
                    {t("empleo.fieldSource")}
                    <input
                      className={`${inputCls} mt-1 !py-2`}
                      list="src-list"
                      value={aSource}
                      onChange={(e) => setASource(e.target.value)}
                    />
                  </label>
                  <label className={labelCls}>
                    {t("empleo.fieldFollowUp")}
                    <input
                      className={`${inputCls} mt-1 !py-2`}
                      type="date"
                      value={aFollow}
                      onChange={(e) => setAFollow(e.target.value)}
                    />
                  </label>
                  <label className={labelCls}>
                    {t("empleo.fieldUrl")}
                    <input
                      className={`${inputCls} mt-1 !py-2`}
                      type="url"
                      value={aUrl}
                      onChange={(e) => setAUrl(e.target.value)}
                    />
                  </label>
                  <label className={`${labelCls} sm:col-span-2 lg:col-span-3`}>
                    {t("empleo.fieldNotes")}
                    <textarea
                      className={`${inputCls} mt-1 !py-2`}
                      rows={2}
                      value={aNotes}
                      onChange={(e) => setANotes(e.target.value)}
                    />
                  </label>
                  <div className="flex items-center gap-3 sm:col-span-2 lg:col-span-3">
                    <button
                      className="ds-btn-primary rounded-full px-4 py-2 text-xs font-bold"
                      type="submit"
                    >
                      {editingApp ? t("empleo.save") : t("empleo.add")}
                    </button>
                    <button
                      className="text-xs font-bold text-[var(--text-secondary)] hover:underline"
                      type="button"
                      onClick={() => {
                        setShowAppForm(false);
                        setEditingApp(null);
                      }}
                    >
                      {t("empleo.cancel")}
                    </button>
                  </div>
                </form>
              )}

              <div className="ds-card mt-3 divide-y divide-[var(--border-default)] overflow-hidden">
                {visibleApps.length === 0 && (
                  <p className="px-4 py-6 text-center text-sm text-[var(--text-secondary)]">
                    {t("empleo.emptyList")}
                  </p>
                )}
                {visibleApps.map((a) => {
                  const overdue =
                    !!a.next_follow_up &&
                    a.next_follow_up < todayISO() &&
                    [
                      "enviada",
                      "sin_respuesta",
                      "entrevista",
                      "prueba",
                      "oferta",
                    ].includes(a.status);
                  const meta = [
                    `${t("empleo.fieldAppliedAt")}: ${fmtDate(a.applied_at)}`,
                    a.source || "",
                    a.next_follow_up
                      ? `${t("empleo.fieldFollowUp")}: ${fmtDate(a.next_follow_up)}`
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" · ");

                  return (
                    <div
                      key={a.id}
                      className="px-4 py-3 transition-colors hover:bg-[var(--bg-surface)]"
                    >
                      <div className="flex flex-wrap items-start gap-x-3 gap-y-1.5">
                        <span
                          aria-hidden="true"
                          className={`mt-2 h-2 w-2 shrink-0 rounded-full ${STATUS_COLORS[a.status] ?? "bg-zinc-400"}`}
                        />
                        <div className="min-w-0 basis-full flex-1 sm:basis-auto">
                          <p
                            className="line-clamp-2 text-[15px] font-bold leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere] sm:truncate"
                            title={`${a.role_title} @ ${a.company}`}
                          >
                            {a.role_title}
                            <span className="font-semibold text-[var(--text-secondary)]">
                              {" "}
                              · {a.company}
                            </span>
                          </p>
                          <p
                            className="truncate text-xs text-[var(--text-muted)]"
                            title={meta}
                          >
                            <span
                              className={
                                overdue ? "font-bold text-red-500" : undefined
                              }
                            >
                              {meta}
                            </span>
                          </p>
                          {(a.notes || a.url) && (
                            <details className="mt-1">
                              <summary className="cursor-pointer text-xs font-bold text-[var(--accent)] hover:underline">
                                {t("empleo.detail")}
                              </summary>
                              {a.notes && (
                                <p className="whitespace-pre-line pb-1 pt-2 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                                  {a.notes}
                                </p>
                              )}
                              {a.url && (
                                <p className="pb-1 pt-1 text-[13px]">
                                  <a
                                    className="font-semibold text-[var(--accent)] hover:underline"
                                    href={a.url}
                                    rel="noopener noreferrer"
                                    target="_blank"
                                  >
                                    {t("empleo.fieldUrl")} ↗
                                  </a>
                                </p>
                              )}
                            </details>
                          )}
                        </div>
                        <div className="flex basis-full flex-wrap items-center gap-2 sm:basis-auto sm:shrink-0">
                          <select
                            aria-label={t("empleo.fieldStatus")}
                            className={`${filterCls} !py-1.5`}
                            value={a.status}
                            onChange={(e) =>
                              void quickStatus(
                                "application",
                                a.id,
                                e.target.value,
                              )
                            }
                          >
                            {APPLICATION_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {statusLabel(s)}
                              </option>
                            ))}
                          </select>
                          <button
                            className={editBtnCls}
                            type="button"
                            onClick={() => {
                              setEditingApp(a.id);
                              setACompany(a.company);
                              setARole(a.role_title);
                              setADate(a.applied_at ?? "");
                              setAStatus(a.status);
                              setASource(a.source ?? "");
                              setAUrl(a.url ?? "");
                              setAFollow(a.next_follow_up ?? "");
                              setANotes(a.notes);
                              setShowAppForm(true);
                            }}
                          >
                            {t("empleo.edit")}
                          </button>
                          <button
                            className={delBtnCls}
                            type="button"
                            onClick={() =>
                              void deleteApplication(a.id).then(
                                () => void loadAll(),
                              )
                            }
                          >
                            {t("empleo.delete")}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Reclutadores */}
            <section className="mt-10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {sectionHead(t("empleo.recruiters"), visibleRecs.length)}
                <button
                  className="ds-btn-primary rounded-full px-3.5 py-1.5 text-xs font-bold"
                  type="button"
                  onClick={() => {
                    setShowRecForm((v) => !v);
                    setEditingRec(null);
                  }}
                >
                  + {t("empleo.add")}
                </button>
              </div>

              {showRecForm && (
                <form
                  className="ds-card mt-3 grid gap-2.5 p-4 sm:grid-cols-2 lg:grid-cols-3"
                  onSubmit={submitRec}
                >
                  <label className={labelCls}>
                    {t("empleo.fieldName")}
                    <input
                      required
                      className={`${inputCls} mt-1 !py-2`}
                      value={rName}
                      onChange={(e) => setRName(e.target.value)}
                    />
                  </label>
                  <label className={labelCls}>
                    {t("empleo.fieldCompany")}
                    <input
                      required
                      className={`${inputCls} mt-1 !py-2`}
                      list="src-list"
                      value={rCompany}
                      onChange={(e) => setRCompany(e.target.value)}
                    />
                  </label>
                  <label className={labelCls}>
                    {t("empleo.fieldDate")}
                    <input
                      className={`${inputCls} mt-1 !py-2`}
                      type="date"
                      value={rDate}
                      onChange={(e) => setRDate(e.target.value)}
                    />
                  </label>
                  <label className={labelCls}>
                    {t("empleo.fieldChannel")}
                    <input
                      className={`${inputCls} mt-1 !py-2`}
                      list="src-list"
                      value={rChannel}
                      onChange={(e) => setRChannel(e.target.value)}
                    />
                  </label>
                  <label className={`${labelCls} sm:col-span-2 lg:col-span-3`}>
                    {t("empleo.fieldRequest")}
                    <textarea
                      className={`${inputCls} mt-1 !py-2`}
                      rows={2}
                      value={rRequest}
                      onChange={(e) => setRRequest(e.target.value)}
                    />
                  </label>
                  <label className={`${labelCls} sm:col-span-2 lg:col-span-3`}>
                    {t("empleo.fieldNotes")}
                    <textarea
                      className={`${inputCls} mt-1 !py-2`}
                      rows={2}
                      value={rNotes}
                      onChange={(e) => setRNotes(e.target.value)}
                    />
                  </label>
                  <div className="flex items-center gap-3 sm:col-span-2 lg:col-span-3">
                    <button
                      className="ds-btn-primary rounded-full px-4 py-2 text-xs font-bold"
                      type="submit"
                    >
                      {editingRec ? t("empleo.save") : t("empleo.add")}
                    </button>
                    <button
                      className="text-xs font-bold text-[var(--text-secondary)] hover:underline"
                      type="button"
                      onClick={() => {
                        setShowRecForm(false);
                        setEditingRec(null);
                      }}
                    >
                      {t("empleo.cancel")}
                    </button>
                  </div>
                </form>
              )}

              <div className="ds-card mt-3 divide-y divide-[var(--border-default)] overflow-hidden">
                {visibleRecs.length === 0 && (
                  <p className="px-4 py-6 text-center text-sm text-[var(--text-secondary)]">
                    {t("empleo.emptyList")}
                  </p>
                )}
                {visibleRecs.map((r) => {
                  const meta = [
                    r.channel || "",
                    fmtDate(r.contacted_at),
                    r.request ? r.request.split("\n")[0] : "",
                  ]
                    .filter(Boolean)
                    .join(" · ");

                  return (
                    <div
                      key={r.id}
                      className="px-4 py-3 transition-colors hover:bg-[var(--bg-surface)]"
                    >
                      <div className="flex flex-wrap items-start gap-x-3 gap-y-1.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[var(--text-muted)]"
                        />
                        <div className="min-w-0 basis-full flex-1 sm:basis-auto">
                          <p
                            className="line-clamp-2 text-[15px] font-bold leading-snug text-[var(--text-primary)] [overflow-wrap:anywhere] sm:truncate"
                            title={`${r.name} @ ${r.company}`}
                          >
                            {r.name}
                            <span className="font-semibold text-[var(--text-secondary)]">
                              {" "}
                              · {r.company}
                            </span>
                          </p>
                          <p
                            className="truncate text-xs text-[var(--text-muted)]"
                            title={meta}
                          >
                            {meta}
                          </p>
                          {(r.request || r.notes) && (
                            <details className="mt-1">
                              <summary className="cursor-pointer text-xs font-bold text-[var(--accent)] hover:underline">
                                {t("empleo.detail")}
                              </summary>
                              <div className="space-y-1.5 pb-1 pt-2 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                                {r.request && (
                                  <p className="whitespace-pre-line">
                                    {r.request}
                                  </p>
                                )}
                                {r.notes && (
                                  <p className="whitespace-pre-line">
                                    {r.notes}
                                  </p>
                                )}
                              </div>
                            </details>
                          )}
                        </div>
                        <div className="flex basis-full flex-wrap items-center gap-2 sm:basis-auto sm:shrink-0">
                          <button
                            className={editBtnCls}
                            type="button"
                            onClick={() => {
                              setEditingRec(r.id);
                              setRName(r.name);
                              setRCompany(r.company);
                              setRDate(r.contacted_at ?? "");
                              setRChannel(r.channel ?? "");
                              setRRequest(r.request);
                              setRNotes(r.notes);
                              setShowRecForm(true);
                            }}
                          >
                            {t("empleo.edit")}
                          </button>
                          <button
                            className={delBtnCls}
                            type="button"
                            onClick={() =>
                              void deleteRecruiter(r.id).then(
                                () => void loadAll(),
                              )
                            }
                          >
                            {t("empleo.delete")}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Chips compactos */}
            <section className="ds-card mt-8 p-4">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-sm font-black text-[var(--text-primary)]">
                  {t("empleo.chipsTitle")}
                </h2>
                <form
                  className="flex flex-wrap gap-2"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!chipName.trim()) return;
                    try {
                      await createChip(chipName.trim());
                      setChipName("");
                      setNotice(t("empleo.createdOk"));
                      void loadAll();
                    } catch {
                      setFormError(t("empleo.errorLoad"));
                    }
                  }}
                >
                  <input
                    className={`${inputCls} !w-52 !py-1.5 text-xs`}
                    placeholder={t("empleo.chipsPlaceholder")}
                    value={chipName}
                    onChange={(e) => setChipName(e.target.value)}
                  />
                  <button
                    className="ds-btn-primary rounded-full px-3.5 py-1.5 text-xs font-bold"
                    type="submit"
                  >
                    + {t("empleo.chipsAdd")}
                  </button>
                </form>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {chipNames.map((name) => {
                  const found = chips.find((c) => c.name === name);

                  return (
                    <span
                      key={name}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)]"
                    >
                      {name}
                      {found && (
                        <button
                          aria-label={`${t("empleo.delete")} ${name}`}
                          className="font-black leading-none text-red-500 hover:opacity-70"
                          type="button"
                          onClick={() =>
                            void deleteChip(found.id)
                              .then(() => void loadAll())
                              .catch(() => setFormError(t("empleo.errorLoad")))
                          }
                        >
                          ×
                        </button>
                      )}
                    </span>
                  );
                })}
              </div>
            </section>

            <datalist id="src-list">
              {chipNames.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </>
        )}
      </div>
    </DefaultLayout>
  );
}
