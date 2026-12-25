"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { relativeTime } from "./AdminShared";
import {
  AdminPageHeader,
  AdminStatGrid,
  AdminStat,
  AdminPanel,
  AdminEmptyState,
  AdminLoadingSkeleton,
} from "./AdminShell";

import { useT } from "@/hooks/useT";
import {
  fetchApplications,
  fetchOffers,
  fetchRecruiters,
  updateApplication,
  APPLICATION_STATUSES,
  OFFER_STATUSES,
  type JobApplication,
  type JobOffer,
  type RecruiterContact,
} from "@/lib/empleo";

function StatusBars({
  counts,
  total,
  prefix,
  t,
}: {
  counts: Record<string, number>;
  total: number;
  prefix: string;
  t: (k: string) => string;
}) {
  return (
    <div className="space-y-2">
      {Object.entries(counts).map(([status, count]) => (
        <div key={status} className="flex items-center gap-3">
          <span className="w-24 shrink-0 text-[11px] text-[var(--text-muted)]">
            {t(`${prefix}.status_${status}`)}
          </span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--bg-hover)]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
              style={{
                width:
                  total > 0 ? `${Math.round((count / total) * 100)}%` : "0%",
              }}
            />
          </div>
          <span className="w-8 shrink-0 text-right text-[11px] font-medium tabular-nums text-[var(--text-primary)]">
            {count}
          </span>
        </div>
      ))}
    </div>
  );
}

function AppDrawer({
  app,
  onClose,
  onSave,
}: {
  app: JobApplication;
  onClose: () => void;
  onSave: (id: string, patch: Partial<JobApplication>) => void;
}) {
  const { t } = useT();
  const [status, setStatus] = useState<JobApplication["status"]>(app.status);
  const [followUp, setFollowUp] = useState(app.next_follow_up ?? "");
  const [notes, setNotes] = useState(app.notes);

  return (
    <div className="fixed inset-0 z-[110]">
      <button
        aria-label="Close"
        className="absolute inset-0 cursor-default bg-black/45"
        type="button"
        onClick={onClose}
      />
      <aside className="admin2-drawer absolute top-0 right-0 flex h-full w-[340px] max-w-[92vw] flex-col overflow-y-auto border-l border-[var(--border-default)] bg-[var(--bg-card)] shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-default)] px-5 py-4">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-[var(--text-primary)]">
              {app.role_title}
            </h3>
            <p className="truncate text-[12px] text-[var(--text-muted)]">
              {app.company}
              {app.source ? ` · ${app.source}` : ""}
            </p>
          </div>
          <button
            aria-label={t("admin.cancel")}
            className="ds-btn-icon !h-8 !w-8 shrink-0"
            type="button"
            onClick={onClose}
          >
            <svg
              aria-hidden="true"
              fill="none"
              height="14"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              width="14"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="flex flex-col gap-4 px-5 py-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              {t("empleo.fieldStatus")}
            </label>
            <select
              className="ds-input w-full"
              value={status}
              onChange={(e) => {
                const next = e.target.value as JobApplication["status"];

                setStatus(next);
                onSave(app.id, { status: next });
              }}
            >
              {APPLICATION_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {t(`empleo.status_${st}`)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              {t("empleo.fieldFollowUp")}
            </label>
            <input
              className="ds-input w-full"
              type="date"
              value={followUp}
              onChange={(e) => setFollowUp(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              {t("empleo.fieldNotes")}
            </label>
            <textarea
              className="ds-input w-full"
              rows={5}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
          {app.applied_at && (
            <p className="text-[11px] text-[var(--text-muted)]">
              {t("empleo.fieldAppliedAt")}: {relativeTime(app.applied_at)}
            </p>
          )}
          <button
            className="ds-btn-primary"
            type="button"
            onClick={() =>
              onSave(app.id, { next_follow_up: followUp || null, notes })
            }
          >
            {t("empleo.save")}
          </button>
        </div>
      </aside>
    </div>
  );
}

export function AdminEmpleoSection() {
  const { t, locale } = useT();
  const [offers, setOffers] = useState<JobOffer[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [recruiters, setRecruiters] = useState<RecruiterContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);
  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);
  const [calSelected, setCalSelected] = useState<string | null>(null);
  const [calCursor, setCalCursor] = useState<Date>(() => {
    const now = new Date();

    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const load = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    try {
      const [o, a, r] = await Promise.all([
        fetchOffers(),
        fetchApplications(),
        fetchRecruiters(),
      ]);

      setOffers(o);
      setApplications(a);
      setRecruiters(r);
      setUpdatedAt(new Date());
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const offerCounts = Object.fromEntries(
    OFFER_STATUSES.map((s) => [s, offers.filter((o) => o.status === s).length]),
  );
  const appCounts = Object.fromEntries(
    APPLICATION_STATUSES.map((s) => [
      s,
      applications.filter((a) => a.status === s).length,
    ]),
  );
  const activeApps = applications.filter((a) =>
    ["enviada", "entrevista", "prueba", "oferta"].includes(a.status),
  ).length;
  const interviews = applications.filter((a) =>
    ["entrevista", "prueba"].includes(a.status),
  ).length;

  const upcoming = applications
    .filter(
      (a) =>
        a.next_follow_up && (!calSelected || a.next_follow_up === calSelected),
    )
    .sort((x, y) => (x.next_follow_up! < y.next_follow_up! ? -1 : 1))
    .slice(0, 8);

  const followUpDates = new Set(
    applications.map((a) => a.next_follow_up).filter(Boolean) as string[],
  );
  const calYear = calCursor.getFullYear();
  const calMonth = calCursor.getMonth();
  const calDays = new Date(calYear, calMonth + 1, 0).getDate();
  const calOffset = (new Date(calYear, calMonth, 1).getDay() + 6) % 7;
  const isoDay = (d: number) =>
    `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

  const saveApp = async (id: string, patch: Partial<JobApplication>) => {
    const previous = applications;

    setApplications((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    );
    setSelectedApp((cur) =>
      cur && cur.id === id ? { ...cur, ...patch } : cur,
    );
    try {
      await updateApplication(id, patch);
    } catch {
      setApplications(previous);
    }
  };

  const handleDrop = async (status: JobApplication["status"]) => {
    if (!dragId) return;
    const previous = applications;
    const id = dragId;

    setDragId(null);
    setApplications((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status } : a)),
    );
    try {
      await updateApplication(id, { status });
    } catch {
      setApplications(previous);
    }
  };

  const timeLabel = updatedAt
    ? updatedAt.toLocaleTimeString(locale === "en" ? "en-GB" : "es-ES", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const headerActions = (
    <>
      {timeLabel && (
        <span className="text-[11px] text-[var(--text-muted)]">
          {t("admin.updatedAt", { time: timeLabel })}
        </span>
      )}
      <button
        className="ds-btn-secondary !py-1.5 !text-xs"
        type="button"
        onClick={() => void load()}
      >
        {t("admin.refresh")}
      </button>
      <Link
        className="ds-btn-primary !py-1.5 !text-xs no-underline"
        href="/empleo"
        rel="noopener noreferrer"
        target="_blank"
      >
        {t("admin.openEmpleoPanel")}
      </Link>
    </>
  );

  if (loading) {
    return (
      <div>
        <AdminPageHeader
          actions={headerActions}
          description={t("admin.empleoKanbanHint")}
          title={t("admin.areaEmpleo")}
        />
        <AdminStatGrid cols={4}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="admin-skeleton h-24 w-full rounded-xl" />
          ))}
        </AdminStatGrid>
        <div className="mt-6">
          <AdminLoadingSkeleton rows={8} />
        </div>
      </div>
    );
  }

  if (failed) {
    return (
      <div>
        <AdminPageHeader
          actions={headerActions}
          description={t("admin.empleoKanbanHint")}
          title={t("admin.areaEmpleo")}
        />
        <AdminEmptyState
          description={t("admin.retry")}
          title={t("admin.noData")}
        />
        <div className="mt-4 flex justify-center">
          <button
            className="ds-btn-primary"
            type="button"
            onClick={() => void load()}
          >
            {t("admin.retry")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <AdminPageHeader
        actions={headerActions}
        description={t("admin.empleoKanbanHint")}
        title={t("admin.areaEmpleo")}
      />

      <AdminStatGrid cols={4}>
        <AdminStat
          accent
          label={t("empleo.newOffers")}
          value={offerCounts.nueva ?? 0}
        />
        <AdminStat label={t("empleo.activeApplications")} value={activeApps} />
        <AdminStat label={t("empleo.interviews")} value={interviews} />
        <AdminStat label={t("empleo.recruiters")} value={recruiters.length} />
      </AdminStatGrid>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <AdminPanel
          title={`${t("empleo.offers")} · ${t("admin.empleoFunnel")}`}
        >
          <StatusBars
            counts={offerCounts}
            prefix="empleo"
            t={t}
            total={offers.length}
          />
        </AdminPanel>
        <AdminPanel
          title={`${t("empleo.applications")} · ${t("admin.empleoFunnel")}`}
        >
          <StatusBars
            counts={appCounts}
            prefix="empleo"
            t={t}
            total={applications.length}
          />
        </AdminPanel>
      </div>

      <div className="mt-6">
        <AdminPanel title={t("empleo.applications")}>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {APPLICATION_STATUSES.map((status) => {
              const cards = applications.filter((a) => a.status === status);

              return (
                <div
                  key={status}
                  className={`w-60 shrink-0 rounded-xl border p-2 transition-colors duration-200 ${dragOver === status ? "border-[var(--accent)] bg-[var(--accent-light)]" : "border-[var(--border-default)] bg-[var(--bg-primary)]"}`}
                  onDragLeave={() => setDragOver(null)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(status);
                  }}
                  onDrop={() => {
                    setDragOver(null);
                    void handleDrop(status);
                  }}
                >
                  <div className="mb-2 flex items-center justify-between px-1">
                    <span className="text-[11px] font-semibold tracking-wide text-[var(--text-secondary)] uppercase">
                      {t(`empleo.status_${status}`)}
                    </span>
                    <span className="admin-badge admin-badge-info tabular-nums">
                      {cards.length}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {cards.map((a) => (
                      <div
                        key={a.id}
                        draggable
                        aria-label={`${a.role_title} · ${a.company}`}
                        className="cursor-grab rounded-lg border border-[var(--border-default)] bg-[var(--bg-card)] p-2.5 shadow-sm transition-shadow hover:shadow"
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedApp(a)}
                        onDragStart={() => setDragId(a.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedApp(a);
                          }
                        }}
                      >
                        <p className="text-[12px] font-medium text-[var(--text-primary)]">
                          {a.role_title}
                        </p>
                        <p className="truncate text-[11px] text-[var(--text-muted)]">
                          {a.company}
                          {a.source ? ` · ${a.source}` : ""}
                        </p>
                        {a.applied_at && (
                          <p className="mt-1 text-[10px] text-[var(--text-muted)]">
                            {relativeTime(a.applied_at)}
                          </p>
                        )}
                      </div>
                    ))}
                    {cards.length === 0 && (
                      <p className="px-1 py-3 text-center text-[11px] text-[var(--text-muted)]">
                        —
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </AdminPanel>
      </div>

      <div className="mt-6">
        <AdminPanel title={t("admin.empleoUpcoming")}>
          {/* Mini calendario del mes */}
          <div className="mb-4">
            <div className="mb-2 flex items-center justify-between">
              <button
                aria-label={t("admin.collapseSidebar")}
                className="ds-btn-icon !h-7 !w-7"
                type="button"
                onClick={() => setCalCursor(new Date(calYear, calMonth - 1, 1))}
              >
                <svg
                  aria-hidden="true"
                  fill="none"
                  height="14"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  width="14"
                >
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>
              <span className="text-[12px] font-semibold capitalize text-[var(--text-primary)]">
                {calCursor.toLocaleDateString(
                  locale === "en" ? "en-GB" : "es-ES",
                  { month: "long", year: "numeric" },
                )}
              </span>
              <button
                aria-label={t("admin.expandSidebar")}
                className="ds-btn-icon !h-7 !w-7"
                type="button"
                onClick={() => setCalCursor(new Date(calYear, calMonth + 1, 1))}
              >
                <svg
                  aria-hidden="true"
                  fill="none"
                  height="14"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  width="14"
                >
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
              {(locale === "en"
                ? ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]
                : ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"]
              ).map((d) => (
                <span
                  key={d}
                  className="text-[10px] font-semibold text-[var(--text-muted)]"
                >
                  {d}
                </span>
              ))}
              {Array.from({ length: calOffset }).map((_, i) => (
                <span key={`blank-${i}`} />
              ))}
              {Array.from({ length: calDays }).map((_, i) => {
                const day = i + 1;
                const iso = isoDay(day);
                const isSel = calSelected === iso;
                const has = followUpDates.has(iso);
                const isToday = iso === new Date().toISOString().slice(0, 10);

                return (
                  <button
                    key={iso}
                    className={`relative flex h-8 items-center justify-center rounded-lg text-[11px] tabular-nums transition-colors ${isSel ? "bg-[var(--accent)] font-bold text-[var(--text-interactive)]" : has ? "font-semibold text-[var(--accent)] hover:bg-[var(--accent-light)]" : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"} ${isToday && !isSel ? "ring-1 ring-[var(--accent)]" : ""}`}
                    type="button"
                    onClick={() => setCalSelected(isSel ? null : iso)}
                  >
                    {day}
                    {has && !isSel && (
                      <span className="absolute bottom-1 h-1 w-1 rounded-full bg-current" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          {upcoming.length === 0 ? (
            <p className="py-2 text-center text-xs text-[var(--text-muted)]">
              —
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-default)]">
              {upcoming.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-[var(--text-primary)]">
                      {a.role_title}
                    </p>
                    <p className="truncate text-[11px] text-[var(--text-muted)]">
                      {a.company} · {t(`empleo.status_${a.status}`)}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] font-medium text-[var(--text-secondary)]">
                    {a.next_follow_up}
                  </span>
                </div>
              ))}
            </div>
          )}
        </AdminPanel>
      </div>

      {selectedApp && (
        <AppDrawer
          key={selectedApp.id}
          app={selectedApp}
          onClose={() => setSelectedApp(null)}
          onSave={(id, patch) => void saveApp(id, patch)}
        />
      )}
    </div>
  );
}
