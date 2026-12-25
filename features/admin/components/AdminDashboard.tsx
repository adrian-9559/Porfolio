import type { UserWithProfile } from "@/types/auth";

import { useEffect, useState, useMemo, useCallback } from "react";

import { relativeTime } from "./AdminShared";
import { AdminBarChart, AdminHorizontalBarChart } from "./AdminCharts";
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
  adminService,
  AdminStats,
  SystemHealth,
} from "@/services/adminService";
import { analyticsService } from "@/services/analyticsService";
import { userService } from "@/services/userService";
import { roleService, type RoleStat } from "@/services/roleService";
import { allContent } from "@/lib/blog/registry";
import {
  fetchApplications,
  fetchOffers,
  type JobApplication,
  type JobOffer,
} from "@/lib/empleo";

export { SectionHeader } from "./AdminShared";

interface ActivityItem {
  type: "user" | "notification" | "message" | "issue" | "idea";
  title: string;
  detail: string;
  date: string;
}

const ACTIVITY_BORDER_COLORS: Record<ActivityItem["type"], string> = {
  user: "border-l-[var(--accent)]",
  notification: "border-l-amber-500",
  message: "border-l-blue-500",
  issue: "border-l-purple-500",
  idea: "border-l-emerald-500",
};

const QUICK_ACTIONS = [
  { id: "users", labelKey: "admin.shortcutUsers" },
  { id: "notifications", labelKey: "admin.shortcutNotifications" },
  { id: "contact", labelKey: "admin.shortcutMessages" },
  { id: "issues", labelKey: "admin.shortcutIssues" },
  { id: "ideas", labelKey: "admin.shortcutIdeas" },
  { id: "traffic", labelKey: "admin.shortcutTraffic" },
] as const;

const ISSUE_STATUS_COLORS: Record<string, string> = {
  open: "#8b5cf6",
  in_progress: "#f59e0b",
  resolved: "#10b981",
  closed: "#6b7280",
};

const IDEA_STATUS_COLORS: Record<string, string> = {
  idea: "#8b5cf6",
  planned: "#f59e0b",
  in_progress: "#3b82f6",
  done: "#10b981",
  archived: "#6b7280",
};

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const max = Math.max(...values, 1);
  const stepX = 100 / (values.length - 1);
  const points = values
    .map(
      (v, i) => `${(i * stepX).toFixed(1)},${(28 - (v / max) * 24).toFixed(1)}`,
    )
    .join(" ");

  return (
    <svg
      aria-hidden="true"
      className="mt-1 h-7 w-full"
      preserveAspectRatio="none"
      viewBox="0 0 100 30"
    >
      <polyline
        fill="none"
        points={points}
        stroke="var(--accent)"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setDisplay(value);

      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / 500, 1);

      setDisplay(Math.round(value * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [value]);

  return <>{display}</>;
}

const TEST_ACCOUNT_RE = /pruebas|test|demo|seed|ejemplo|example/i;

function isTestAccount(u: UserWithProfile): boolean {
  return (
    TEST_ACCOUNT_RE.test(u.email) ||
    TEST_ACCOUNT_RE.test(u.profile?.full_name ?? "")
  );
}

export function AdminDashboard({
  onNavigate,
}: {
  onNavigate: (section: string) => void;
}) {
  const { t } = useT();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [statsError, setStatsError] = useState(false);
  const [usersAll, setUsersAll] = useState<UserWithProfile[] | null>(null);
  const [usersError, setUsersError] = useState(false);
  const [lastLoaded, setLastLoaded] = useState<Date | null>(null);
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [healthError, setHealthError] = useState(false);
  const [loading, setLoading] = useState(true);

  const [traffic60, setTraffic60] = useState<
    { date: string; visits: number }[] | null
  >(null);
  const [trafficError, setTrafficError] = useState(false);
  const [historicalVisits, setHistoricalVisits] = useState<number | null>(null);
  const [topPages, setTopPages] = useState<{ path: string; visits: number }[]>(
    [],
  );
  const [issueStats, setIssueStats] = useState<{
    totalBoards: number;
    totalTickets: number;
    byStatus: Record<string, number>;
    byPriority: Record<string, number>;
  } | null>(null);
  const [ideaStats, setIdeaStats] = useState<{
    total: number;
    byStatus: Record<string, number>;
  } | null>(null);

  const [rolesStats, setRolesStats] = useState<RoleStat[] | null>(null);
  const [empleoOffers, setEmpleoOffers] = useState<JobOffer[] | null>(null);
  const [empleoApps, setEmpleoApps] = useState<JobApplication[] | null>(null);
  const [empleoError, setEmpleoError] = useState(false);
  const [recentNotifications, setRecentNotifications] = useState<any[]>([]);
  const [recentContacts, setRecentContacts] = useState<any[]>([]);
  const [recentIssues, setRecentIssues] = useState<any[]>([]);
  const [recentIdeas, setRecentIdeas] = useState<any[]>([]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setStatsError(false);
    setUsersError(false);
    setTrafficError(false);
    setEmpleoError(false);
    await Promise.all([
      adminService
        .getStats()
        .then(setStats)
        .catch(() => setStatsError(true)),
      userService
        .list()
        .then(setUsersAll)
        .catch(() => setUsersError(true)),
      adminService
        .getHealth()
        .then(setHealth)
        .catch(() => setHealthError(true)),
      analyticsService
        .getTrafficByDay(60)
        .then(setTraffic60)
        .catch(() => setTrafficError(true)),
      analyticsService
        .getTrafficByPage()
        .then((pg) => {
          setTopPages(pg.slice(0, 5));
          setHistoricalVisits(pg.reduce((acc, x) => acc + x.visits, 0));
        })
        .catch(() => {}),
      adminService
        .getIssueStats()
        .then(setIssueStats)
        .catch(() => {}),
      adminService
        .getIdeaStats()
        .then(setIdeaStats)
        .catch(() => {}),
      roleService
        .stats()
        .then(setRolesStats)
        .catch(() => {}),
      fetchOffers()
        .then(setEmpleoOffers)
        .catch(() => setEmpleoError(true)),
      fetchApplications()
        .then(setEmpleoApps)
        .catch(() => setEmpleoError(true)),
      adminService
        .listNotifications()
        .then((n) => setRecentNotifications(n.slice(0, 5)))
        .catch(() => {}),
      adminService
        .listContact()
        .then((c) => setRecentContacts(c.slice(0, 5)))
        .catch(() => {}),
      adminService
        .listIssueTickets()
        .then((tk) => setRecentIssues(tk.slice(0, 5)))
        .catch(() => {}),
      adminService
        .listAllIdeas()
        .then((i) => setRecentIdeas(i.slice(0, 5)))
        .catch(() => {}),
    ]);
    setLoading(false);
    setLastLoaded(new Date());
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const recentUsers = (usersAll ?? []).slice(0, 6);

  const activityFeed = useMemo(() => {
    const items: ActivityItem[] = [];

    for (const u of recentUsers) {
      if (!u.profile) continue;
      items.push({
        type: "user",
        title: t("admin.activityUser"),
        detail: u.profile?.full_name ?? u.email,
        date: u.profile?.created_at ?? new Date().toISOString(),
      });
    }
    for (const n of recentNotifications) {
      items.push({
        type: "notification",
        title: t("admin.activityNotification"),
        detail: n.profiles?.full_name
          ? `${n.title} · ${n.profiles.full_name}`
          : n.title,
        date: n.created_at,
      });
    }
    for (const c of recentContacts) {
      items.push({
        type: "message",
        title: t("admin.activityMessage"),
        detail: `${c.name}: ${c.message.slice(0, 60)}${c.message.length > 60 ? "…" : ""}`,
        date: c.created_at,
      });
    }
    for (const tk of recentIssues) {
      items.push({
        type: "issue",
        title: t("admin.activityIssue"),
        detail: tk.title,
        date: tk.created_at,
      });
    }
    for (const i of recentIdeas) {
      items.push({
        type: "idea",
        title: t("admin.activityIdea"),
        detail: i.title,
        date: i.created_at,
      });
    }
    items.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );

    return items.slice(0, 10);
  }, [
    recentUsers,
    recentNotifications,
    recentContacts,
    recentIssues,
    recentIdeas,
    t,
  ]);

  const trafficLast30 = traffic60?.slice(-30) ?? [];
  const total30 = trafficLast30.reduce((a, d) => a + d.visits, 0);
  const totalPrev30 = (traffic60 ?? [])
    .slice(0, -30)
    .reduce((a, d) => a + d.visits, 0);
  const delta30 =
    totalPrev30 > 0
      ? Math.round(((total30 - totalPrev30) / totalPrev30) * 100)
      : null;
  const testUsers = (usersAll ?? []).filter(isTestAccount).length;
  const unconfirmedUsers = (usersAll ?? []).filter(
    (u) => !u.email_confirmed,
  ).length;
  const openIssues = issueStats
    ? (issueStats.byStatus.open ?? 0) + (issueStats.byStatus.in_progress ?? 0)
    : 0;
  const empleoPendingApps = (empleoApps ?? []).filter(
    (a) => a.status === "enviada" || a.status === "sin_respuesta",
  ).length;

  const attentionItems: {
    label: string;
    count: number | null;
    section: string;
  }[] = [];

  if ((stats?.contactUnread ?? 0) > 0)
    attentionItems.push({
      label: t("admin.attentionContact"),
      count: stats!.contactUnread,
      section: "contact",
    });
  if ((stats?.notificationsUnread ?? 0) > 0)
    attentionItems.push({
      label: t("admin.attentionNotifications"),
      count: stats!.notificationsUnread,
      section: "notifications",
    });
  if (unconfirmedUsers > 0)
    attentionItems.push({
      label: t("admin.attentionUnconfirmed"),
      count: unconfirmedUsers,
      section: "users",
    });
  if (openIssues > 0)
    attentionItems.push({
      label: t("admin.attentionIssues"),
      count: openIssues,
      section: "issues",
    });
  if (empleoPendingApps > 0)
    attentionItems.push({
      label: t("admin.attentionEmpleo"),
      count: empleoPendingApps,
      section: "empleo",
    });
  const overdueFollowUps = (empleoApps ?? []).filter(
    (a) =>
      a.next_follow_up &&
      a.next_follow_up < new Date().toISOString().slice(0, 10),
  ).length;

  if (overdueFollowUps > 0)
    attentionItems.push({
      label: t("admin.empleoUpcoming"),
      count: overdueFollowUps,
      section: "empleo",
    });
  if (traffic60 && total30 === 0)
    attentionItems.push({
      label: t("admin.attentionTraffic"),
      count: null,
      section: "traffic",
    });

  const formatUptime = (seconds: number) => {
    const d = Math.floor(seconds / 86400);
    const h = Math.floor((seconds % 86400) / 3600);
    const m = Math.floor((seconds % 3600) / 60);

    if (d > 0) return `${d}d ${h}h ${m}m`;
    if (h > 0) return `${h}h ${m}m`;

    return `${m}m`;
  };
  const formatMemory = (bytes: number) =>
    `${Math.round(bytes / 1024 / 1024)} MB`;

  /* ── Loading ──────────────────────────────────────────────────────────── */
  if (loading) {
    return (
      <div>
        <AdminPageHeader
          description={t("admin.dashboardDesc")}
          title={t("admin.dashboard")}
        />
        <div className="space-y-6">
          <AdminStatGrid cols={4}>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="admin-skeleton h-24 w-full rounded-xl" />
            ))}
          </AdminStatGrid>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3">
              <AdminLoadingSkeleton rows={8} />
            </div>
            <div className="lg:col-span-2">
              <AdminLoadingSkeleton rows={8} />
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-2">
              <AdminLoadingSkeleton rows={6} />
            </div>
            <div className="lg:col-span-3">
              <AdminLoadingSkeleton rows={6} />
            </div>
          </div>
          <AdminLoadingSkeleton rows={5} />
        </div>
      </div>
    );
  }

  /* ── Dashboard ────────────────────────────────────────────────────────── */
  return (
    <div>
      <AdminPageHeader
        actions={
          <>
            {lastLoaded && (
              <span className="text-[11px] text-[var(--text-muted)]">
                {t("admin.updatedAt", {
                  time: lastLoaded.toLocaleTimeString("es-ES", {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                })}
              </span>
            )}
            <button
              className="ds-btn-secondary !py-1.5 !text-xs"
              type="button"
              onClick={() => void loadAll()}
            >
              {t("admin.refresh")}
            </button>
          </>
        }
        description={t("admin.dashboardDesc")}
        title={t("admin.dashboard")}
      />

      {/* Requiere atención — primero */}
      <div className="mb-6">
        <AdminPanel title={t("admin.attentionTitle")}>
          {attentionItems.length === 0 ? (
            <p className="py-1 text-[13px] text-[var(--text-secondary)]">
              {t("admin.attentionEmpty")}
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {attentionItems.map((item) => (
                <button
                  key={`${item.section}-${item.label}`}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--bg-card)] px-3 py-1.5 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                  type="button"
                  onClick={() => onNavigate(item.section)}
                >
                  {item.count !== null && (
                    <span className="admin-badge admin-badge-danger admin-nav-badge tabular-nums">
                      {item.count}
                    </span>
                  )}
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </AdminPanel>
      </div>

      {/* Row 1 — Primary Stats */}
      <div className="mb-6">
        <AdminStatGrid cols={4}>
          <AdminStat
            accent
            label={t("admin.users")}
            sub={`${testUsers} ${t("admin.testAccount").toLowerCase()} · ${stats ? t("admin.subAdmin", { n: stats.admins }) : "—"}`}
            value={usersAll ? <AnimatedNumber value={usersAll.length} /> : "—"}
          />
          <div className="admin-stat">
            <div className="admin-stat-label">{t("admin.visits30d")}</div>
            <div className="admin-stat-value">
              {traffic60 ? <AnimatedNumber value={total30} /> : "—"}
            </div>
            <Sparkline values={trafficLast30.map((d) => d.visits)} />
            <div className="admin-stat-sub">
              {trafficError
                ? t("admin.retry")
                : delta30 !== null
                  ? `${delta30 > 0 ? "+" : ""}${delta30}% ${t("admin.vsPrev30d", { n: totalPrev30 })}`
                  : historicalVisits !== null
                    ? t("admin.historicalVisits", { n: historicalVisits })
                    : "—"}
            </div>
          </div>
          <AdminStat
            label={t("admin.messages")}
            sub={
              stats ? t("admin.subPending", { n: stats.contactUnread }) : "—"
            }
            value={
              stats ? <AnimatedNumber value={stats.contactMessages} /> : "—"
            }
          />
          <AdminStat
            label={t("admin.notifications")}
            sub={
              stats
                ? t("admin.subUnread", { n: stats.notificationsUnread })
                : "—"
            }
            value={stats ? <AnimatedNumber value={stats.notifications} /> : "—"}
          />
        </AdminStatGrid>
        {statsError && (
          <p className="mt-2 text-[11px] text-[var(--color-danger)]">
            {t("admin.retry")}: stats
            <button
              className="ml-2 underline"
              type="button"
              onClick={() => void loadAll()}
            >
              {t("admin.retry")}
            </button>
          </p>
        )}
      </div>

      {/* Row 2 — Traffic Chart + Top Pages */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-6">
        <div className="lg:col-span-3">
          <AdminPanel
            actions={
              trafficError ? (
                <button
                  className="ds-btn-secondary !py-1 !text-[11px]"
                  type="button"
                  onClick={() => void loadAll()}
                >
                  {t("admin.retry")}
                </button>
              ) : undefined
            }
            title={t("admin.trafficChart")}
          >
            <AdminBarChart data={trafficLast30} height={240} />
            <p className="mt-2 text-[11px] text-[var(--text-muted)]">
              {historicalVisits !== null
                ? `${t("admin.historicalVisits", { n: historicalVisits })} · `
                : ""}
              {traffic60 && total30 === 0 ? t("admin.noVisits30d") : ""}
            </p>
          </AdminPanel>
        </div>
        <div className="lg:col-span-2">
          <AdminPanel title={t("admin.topPages")}>
            <AdminHorizontalBarChart data={topPages} height={240} />
          </AdminPanel>
        </div>
      </div>

      {/* Empleo funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <AdminPanel
          actions={
            <button
              className="text-[11px] font-medium text-[var(--accent)] hover:underline"
              type="button"
              onClick={() => onNavigate("empleo")}
            >
              {t("admin.viewSection")}
            </button>
          }
          title={t("admin.empleoFunnel")}
        >
          {empleoOffers ? (
            <div className="space-y-1.5">
              {(
                ["nueva", "interesante", "aplicada", "descartada"] as const
              ).map((st) => (
                <div
                  key={st}
                  className="flex items-center justify-between text-[12px]"
                >
                  <span className="text-[var(--text-muted)]">
                    {t(`empleo.status_${st}`)}
                  </span>
                  <span className="font-medium tabular-nums text-[var(--text-primary)]">
                    {empleoOffers.filter((o) => o.status === st).length}
                  </span>
                </div>
              ))}
            </div>
          ) : empleoError ? (
            <button
              className="ds-btn-secondary !py-1 !text-[11px]"
              type="button"
              onClick={() => void loadAll()}
            >
              {t("admin.retry")}
            </button>
          ) : (
            <AdminLoadingSkeleton rows={3} />
          )}
        </AdminPanel>
        <AdminPanel
          actions={
            <button
              className="text-[11px] font-medium text-[var(--accent)] hover:underline"
              type="button"
              onClick={() => onNavigate("empleo")}
            >
              {t("admin.viewSection")}
            </button>
          }
          title={`${t("empleo.applications")} · ${t("admin.empleoFunnel")}`}
        >
          {empleoApps ? (
            <div className="space-y-1.5">
              {(
                [
                  "enviada",
                  "entrevista",
                  "prueba",
                  "oferta",
                  "rechazada",
                  "sin_respuesta",
                ] as const
              ).map((st) => (
                <div
                  key={st}
                  className="flex items-center justify-between text-[12px]"
                >
                  <span className="text-[var(--text-muted)]">
                    {t(`empleo.status_${st}`)}
                  </span>
                  <span className="font-medium tabular-nums text-[var(--text-primary)]">
                    {empleoApps.filter((a) => a.status === st).length}
                  </span>
                </div>
              ))}
            </div>
          ) : empleoError ? (
            <button
              className="ds-btn-secondary !py-1 !text-[11px]"
              type="button"
              onClick={() => void loadAll()}
            >
              {t("admin.retry")}
            </button>
          ) : (
            <AdminLoadingSkeleton rows={3} />
          )}
        </AdminPanel>
      </div>

      {/* Roles + Contenido */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <AdminPanel
          actions={
            <button
              className="text-[11px] font-medium text-[var(--accent)] hover:underline"
              type="button"
              onClick={() => onNavigate("roles")}
            >
              {t("admin.viewSection")}
            </button>
          }
          title={t("admin.roles")}
        >
          {rolesStats ? (
            <div className="space-y-2">
              {rolesStats.map((r) => {
                const max = Math.max(...rolesStats.map((x) => x.userCount), 1);

                return (
                  <div key={r.id} className="flex items-center gap-3">
                    <span className="w-24 shrink-0 truncate text-[11px] text-[var(--text-muted)]">
                      {r.name}
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--bg-hover)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                        style={{
                          width: `${Math.round((r.userCount / max) * 100)}%`,
                        }}
                      />
                    </div>
                    <span className="w-8 shrink-0 text-right text-[11px] font-medium tabular-nums text-[var(--text-primary)]">
                      {r.userCount}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <AdminLoadingSkeleton rows={3} />
          )}
        </AdminPanel>
        <AdminPanel
          actions={
            <button
              className="text-[11px] font-medium text-[var(--accent)] hover:underline"
              type="button"
              onClick={() => onNavigate("blog")}
            >
              {t("admin.viewSection")}
            </button>
          }
          title={t("admin.areaContent")}
        >
          <div className="space-y-1.5">
            {(
              [
                ["article", t("admin.articles")],
                ["tutorial", t("admin.tutorials")],
                ["tool", t("admin.tools")],
              ] as const
            ).map(([type, label]) => (
              <div
                key={type}
                className="flex items-center justify-between text-[12px]"
              >
                <span className="text-[var(--text-muted)]">{label}</span>
                <span className="font-medium tabular-nums text-[var(--text-primary)]">
                  {allContent.filter((c) => c.type === type).length}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between border-t border-[var(--border-default)] pt-1.5 text-[12px]">
              <span className="font-medium text-[var(--text-secondary)]">
                {t("admin.entries")}
              </span>
              <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                {allContent.length}
              </span>
            </div>
          </div>
        </AdminPanel>
      </div>

      {/* Row 3 — Issues · Ideas · System Health */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-6">
        {/* Issues panel */}
        <div className="lg:col-span-2">
          <AdminPanel title={t("admin.issues")}>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <AdminStat
                  label={t("admin.issueBoards")}
                  value={issueStats ? issueStats.totalBoards : "—"}
                />
                <AdminStat
                  label={t("admin.issueTickets")}
                  value={issueStats ? issueStats.totalTickets : "—"}
                />
              </div>
              {/* Status breakdown — only rendered if there's data */}
              {issueStats && Object.keys(issueStats.byStatus).length > 0 && (
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                    {t("admin.issuesByStatus")}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(issueStats.byStatus).map(
                      ([status, count]) => (
                        <span
                          key={status}
                          className="admin-badge"
                          style={{
                            borderLeft: `3px solid ${ISSUE_STATUS_COLORS[status] ?? "var(--text-muted)"}`,
                          }}
                        >
                          {status}: {count}
                        </span>
                      ),
                    )}
                  </div>
                </div>
              )}
            </div>
          </AdminPanel>
        </div>

        {/* Ideas panel */}
        <div className="lg:col-span-1">
          <AdminPanel title={t("admin.ideas")}>
            <AdminStat
              label={t("admin.ideas")}
              value={ideaStats ? ideaStats.total : "—"}
            />
            {ideaStats && Object.keys(ideaStats.byStatus).length > 0 && (
              <div className="mt-3 space-y-1.5">
                {Object.entries(ideaStats.byStatus).map(([status, count]) => (
                  <div
                    key={status}
                    className="flex items-center justify-between text-[11px]"
                  >
                    <span className="text-[var(--text-muted)] flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{
                          backgroundColor:
                            IDEA_STATUS_COLORS[status] ?? "var(--text-muted)",
                        }}
                      />
                      {status}
                    </span>
                    <span className="font-medium text-[var(--text-primary)]">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </AdminPanel>
        </div>

        {/* System Health — wider */}
        <div className="lg:col-span-2">
          <AdminPanel title={t("admin.systemHealth")}>
            {healthError ? (
              <AdminEmptyState
                description={t("admin.healthConnectionError")}
                title={t("admin.healthUnavailable")}
              />
            ) : health ? (
              <div className="space-y-3">
                {/* Status badge */}
                <div className="flex items-center gap-2">
                  <span
                    className={`admin-badge ${health.status === "ok" && health.db?.ok !== false ? "admin-badge-success" : "admin-badge-danger"}`}
                  >
                    {health.status === "ok" && health.db?.ok !== false
                      ? t("admin.healthOk")
                      : t("admin.healthDegraded")}
                  </span>
                </div>

                {/* Core metrics */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      {t("admin.healthEnv")}
                    </div>
                    <div className="text-[13px] font-medium text-[var(--text-primary)] mt-0.5">
                      {health.env}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      {t("admin.serverUptime")}
                    </div>
                    <div className="text-[13px] font-medium text-[var(--text-primary)] mt-0.5">
                      {formatUptime(health.uptime ?? 0)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      {t("admin.serverMemory")}
                    </div>
                    <div className="text-[13px] font-medium text-[var(--text-primary)] mt-0.5">
                      {health.memory
                        ? formatMemory(health.memory.rss ?? 0)
                        : "—"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      {t("admin.healthDbChecked")}
                    </div>
                    <div className="text-[13px] font-medium text-[var(--text-primary)] mt-0.5">
                      {health.db ? relativeTime(health.db.checkedAt) : "—"}
                    </div>
                  </div>
                </div>

                {/* DB Tables */}
                {health.db?.tables && (
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                      {t("admin.dbTables")}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(health.db.tables).map(([table, ok]) => (
                        <span
                          key={table}
                          className={`admin-badge ${ok ? "admin-badge-success" : "admin-badge-danger"}`}
                        >
                          {table}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <AdminLoadingSkeleton rows={3} />
            )}
          </AdminPanel>
        </div>
      </div>

      {/* Row 4 — Activity Feed + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-6">
        <div className="lg:col-span-3">
          <AdminPanel title={t("admin.recentActivity")}>
            {activityFeed.length === 0 ? (
              <AdminEmptyState
                description={t("admin.noActivityHint")}
                title={t("admin.noActivity")}
              />
            ) : (
              <div className="space-y-0.5">
                {activityFeed.map((item, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-3 py-2.5 px-3 -mx-3 rounded-md border-l-2 hover:bg-[var(--bg-hover)] transition-colors ${ACTIVITY_BORDER_COLORS[item.type]}`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-[12px] font-medium text-[var(--text-primary)]">
                          {item.title}
                        </p>
                        <span className="text-[10px] text-[var(--text-muted)] font-medium">
                          {relativeTime(item.date)}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] truncate">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </AdminPanel>
        </div>

        <div className="lg:col-span-2">
          <AdminPanel title={t("admin.quickActions")}>
            <div className="grid grid-cols-2 gap-2">
              {QUICK_ACTIONS.map((sc) => (
                <button
                  key={sc.id}
                  className="flex items-center justify-center px-3 py-2.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-default)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-hover)] transition-all text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  onClick={() => onNavigate(sc.id)}
                >
                  {t(sc.labelKey)}
                </button>
              ))}
            </div>
          </AdminPanel>
        </div>
      </div>

      {/* Row 5 — Recent Users */}
      <AdminPanel
        actions={
          <span className="text-[11px] text-[var(--text-muted)]">
            {usersAll
              ? `${usersAll.length} · ${recentUsers.length} ${t("admin.viewSection").toLowerCase()}`
              : "—"}
          </span>
        }
        title={t("admin.recentUsers")}
      >
        {usersError ? (
          <div className="flex flex-col items-center gap-3 py-6">
            <p className="text-xs text-[var(--text-muted)]">
              {t("admin.noData")}
            </p>
            <button
              className="ds-btn-secondary !py-1.5 !text-xs"
              type="button"
              onClick={() => void loadAll()}
            >
              {t("admin.retry")}
            </button>
          </div>
        ) : recentUsers.length === 0 ? (
          <AdminEmptyState
            description={t("admin.noUsersHint")}
            title={t("admin.noUsers")}
          />
        ) : (
          <div className="divide-y divide-[var(--border-default)]">
            {recentUsers.map((u) => (
              <div
                key={u.id}
                className="flex items-center gap-3 py-3 hover:bg-[var(--bg-hover)] transition-colors -mx-5 px-5"
              >
                <div className="w-8 h-8 rounded-full bg-[var(--accent-light)] flex items-center justify-center text-[var(--accent)] text-[11px] font-bold shrink-0">
                  {(u.profile?.full_name ?? u.email)
                    .split(" ")
                    .map((w) => w[0] ?? "")
                    .join("")
                    .slice(0, 2)
                    .toUpperCase() || "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                    {u.profile?.full_name ?? "—"}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] truncate">
                    {u.email}
                  </p>
                </div>
                <div className="flex gap-1 flex-wrap justify-end">
                  {u.roles.map((r) => (
                    <span key={r.id} className="admin-badge admin-badge-info">
                      {r.name}
                    </span>
                  ))}
                </div>
                {isTestAccount(u) && (
                  <span className="admin-badge admin-badge-warning shrink-0">
                    {t("admin.testAccount")}
                  </span>
                )}
                {u.profile?.created_at && (
                  <span className="text-[10px] text-[var(--text-muted)] shrink-0 font-medium">
                    {relativeTime(u.profile.created_at)}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </AdminPanel>
    </div>
  );
}
