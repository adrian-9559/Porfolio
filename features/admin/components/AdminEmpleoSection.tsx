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

export function AdminEmpleoSection() {
  const { t, locale } = useT();
  const [offers, setOffers] = useState<JobOffer[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [recruiters, setRecruiters] = useState<RecruiterContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);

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
    .filter((a) => a.next_follow_up)
    .sort((x, y) => (x.next_follow_up! < y.next_follow_up! ? -1 : 1))
    .slice(0, 5);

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
                  className="w-60 shrink-0 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] p-2"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => void handleDrop(status)}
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
                        className="cursor-grab rounded-lg border border-[var(--border-default)] bg-[var(--bg-card)] p-2.5 shadow-sm transition-shadow hover:shadow"
                        onDragStart={() => setDragId(a.id)}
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
    </div>
  );
}
