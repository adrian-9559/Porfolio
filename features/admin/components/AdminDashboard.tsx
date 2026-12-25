"use client";

import type { UserWithProfile } from "@/types/auth";

import { useEffect, useState, useMemo, useCallback } from "react";

import { relativeTime } from "./AdminShared";
import { AdminBarChart } from "./AdminCharts";
import {
  AdminPageHeader,
  AdminEmptyState,
  AdminLoadingSkeleton,
} from "./AdminShell";

import { useT } from "@/hooks/useT";
import {
  adminService,
  AdminStats,
  SystemHealth,
} from "@/services/adminService";
import { apiFetch } from "@/services/apiClient";
import { analyticsService } from "@/services/analyticsService";
import { userService } from "@/services/userService";
import {
  roleService,
  type RoleStat,
  type RoleUser,
} from "@/services/roleService";
import { allContent } from "@/lib/blog/registry";
import {
  fetchApplications,
  fetchOffers,
  type JobApplication,
  type JobOffer,
} from "@/lib/empleo";

/* ── Helpers ─────────────────────────────────────────────────────────────── */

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

const CONTACT_STATUS_KEY: Record<string, string> = {
  pending: "admin.filterPending",
  reviewed: "admin.filterReviewed",
  replied: "admin.filterResponded",
};
const CONTACT_STATUS_CLASS: Record<string, string> = {
  pending: "admin-badge-warning",
  reviewed: "admin-badge-info",
  replied: "admin-badge-success",
};

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);

    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function writeStored(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

const COLLAPSED_KEY = "admin_dash_collapsed";

function readCollapsed(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(COLLAPSED_KEY);
    const parsed = raw ? JSON.parse(raw) : {};

    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

/* Panel minimizable: persiste su estado plegado por id. */
function Panel({
  id,
  title,
  actions,
  children,
}: {
  id: string;
  title: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { t } = useT();
  const [collapsed, setCollapsed] = useState<boolean>(
    () => !!readCollapsed()[id],
  );

  const toggle = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;

      try {
        const all = readCollapsed();

        all[id] = next;
        localStorage.setItem(COLLAPSED_KEY, JSON.stringify(all));
      } catch {}

      return next;
    });
  }, [id]);

  return (
    <section className="admin-panel">
      <div className="admin-panel-header">
        <div className="admin-panel-title">{title}</div>
        <div className="flex items-center gap-1.5">
          {actions}
          <button
            aria-expanded={!collapsed}
            aria-label={
              collapsed ? t("admin.expandSidebar") : t("admin.collapseSidebar")
            }
            className="ds-btn-icon !h-7 !w-7"
            type="button"
            onClick={toggle}
          >
            <svg
              aria-hidden="true"
              fill="none"
              height="14"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              style={{
                transform: collapsed ? "rotate(-90deg)" : "rotate(0deg)",
                transition: "transform 200ms ease",
              }}
              viewBox="0 0 24 24"
              width="14"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        </div>
      </div>
      {!collapsed && <div className="admin-panel-body">{children}</div>}
    </section>
  );
}

/* Modal de detalle (backdrop = botón nativo, Escape cierra). */
function Modal({
  title,
  onClose,
  children,
  zClass = "z-[100]",
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  zClass?: string;
}) {
  const { t } = useT();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className={`fixed inset-0 ${zClass} flex items-start justify-center px-4 pt-[7vh]`}
    >
      <button
        aria-label="Close"
        className="absolute inset-0 cursor-default bg-black/45"
        type="button"
        onClick={onClose}
      />
      <div className="admin2-modal relative flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border-default)] px-5 py-3.5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            {title}
          </h3>
          <button
            aria-label={t("admin.cancel")}
            className="ds-btn-icon !h-8 !w-8"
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
        <div className="overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  );
}

type ActivityType =
  | "user"
  | "notification"
  | "message"
  | "issue"
  | "idea"
  | "audit"
  | "apikey"
  | "empleo"
  | "publication";

interface ActivityItem {
  type: ActivityType;
  title: string;
  detail: string;
  date: string;
}

const ACTIVITY_BORDER_COLORS: Record<ActivityType, string> = {
  user: "border-l-[var(--accent)]",
  notification: "border-l-amber-500",
  message: "border-l-blue-500",
  issue: "border-l-purple-500",
  idea: "border-l-emerald-500",
  audit: "border-l-rose-500",
  apikey: "border-l-cyan-500",
  empleo: "border-l-orange-500",
  publication: "border-l-pink-500",
};

const ACTIVITY_TYPES: { id: ActivityType; labelKey: string }[] = [
  { id: "user", labelKey: "admin.typeUsers" },
  { id: "message", labelKey: "admin.typeMessages" },
  { id: "notification", labelKey: "admin.typeNotifications" },
  { id: "issue", labelKey: "admin.typeIssues" },
  { id: "idea", labelKey: "admin.typeIdeas" },
  { id: "audit", labelKey: "admin.typeAudit" },
  { id: "apikey", labelKey: "admin.typeApiKeys" },
  { id: "empleo", labelKey: "admin.typeEmpleo" },
  { id: "publication", labelKey: "admin.typePublications" },
];

const ACTIVITY_SECTION: Record<ActivityType, string> = {
  user: "users",
  notification: "notifications",
  message: "contact",
  issue: "issues",
  idea: "ideas",
  audit: "logs",
  apikey: "api-keys",
  empleo: "empleo",
  publication: "blog",
};

type ActivityGroupKey = "today" | "yesterday" | "week" | "older";

function activityGroup(iso: string): ActivityGroupKey {
  const d = new Date(iso);
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = startToday.getTime() - d.getTime();

  if (d >= startToday) return "today";
  if (diff < 86400000) return "yesterday";
  if (diff < 7 * 86400000) return "week";

  return "older";
}

type DashModal = "users" | "visits" | "messages" | "notifications" | null;
type Period = 7 | 30 | 60;

/* ── Dashboard ───────────────────────────────────────────────────────────── */

export function AdminDashboard({
  onNavigate,
}: {
  onNavigate: (section: string) => void;
}) {
  const { t, locale } = useT();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [statsError, setStatsError] = useState(false);
  const [usersAll, setUsersAll] = useState<UserWithProfile[] | null>(null);
  const [usersError, setUsersError] = useState(false);
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [healthError, setHealthError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lastLoaded, setLastLoaded] = useState<Date | null>(null);

  const [traffic60, setTraffic60] = useState<
    { date: string; visits: number }[] | null
  >(null);
  const [trafficError, setTrafficError] = useState(false);
  const [topPages, setTopPages] = useState<{ path: string; visits: number }[]>(
    [],
  );
  const [historicalVisits, setHistoricalVisits] = useState<number | null>(null);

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
  const [recentAudit, setRecentAudit] = useState<any[]>([]);
  const [recentApiKeys, setRecentApiKeys] = useState<any[]>([]);
  const [recentPublications, setRecentPublications] = useState<any[]>([]);
  const [recentContacts, setRecentContacts] = useState<any[]>([]);
  const [recentIssues, setRecentIssues] = useState<any[]>([]);
  const [recentIdeas, setRecentIdeas] = useState<any[]>([]);

  const [period, setPeriod] = useState<Period>(() => {
    const v = readStored<number>("admin_dash_period", 30);

    return v === 7 || v === 60 ? (v as Period) : 30;
  });

  useEffect(() => writeStored("admin_dash_period", period), [period]);
  const [activityQuery, setActivityQuery] = useState(() =>
    readStored<string>("admin_dash_activity_query", ""),
  );

  useEffect(
    () => writeStored("admin_dash_activity_query", activityQuery),
    [activityQuery],
  );
  const [activityLimit, setActivityLimit] = useState(15);
  const [activityFilter, setActivityFilter] = useState<
    ActivityItem["type"] | "all"
  >(() =>
    readStored<ActivityItem["type"] | "all">(
      "admin_dash_activity_filter",
      "all",
    ),
  );

  useEffect(
    () => writeStored("admin_dash_activity_filter", activityFilter),
    [activityFilter],
  );
  const [modal, setModal] = useState<DashModal>(null);
  const [selectedUser, setSelectedUser] = useState<UserWithProfile | null>(
    null,
  );
  const [roleModal, setRoleModal] = useState<{
    role: RoleStat;
    users: RoleUser[] | null;
  } | null>(null);
  const [userSearch, setUserSearch] = useState("");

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
        .then((n) => setRecentNotifications(n.slice(0, 8)))
        .catch(() => {}),
      adminService
        .listContact()
        .then((c) => setRecentContacts(c.slice(0, 8)))
        .catch(() => {}),
      adminService
        .listIssueTickets()
        .then((tk) => setRecentIssues(tk.slice(0, 5)))
        .catch(() => {}),
      adminService
        .listAllIdeas()
        .then((i) => setRecentIdeas(i.slice(0, 5)))
        .catch(() => {}),
      adminService
        .listAuditLogs({ limit: 50 })
        .then((r) => setRecentAudit(r.logs))
        .catch(() => {}),
      adminService
        .listApiKeys()
        .then(setRecentApiKeys)
        .catch(() => {}),
      apiFetch<any[]>("/api/publications")
        .then((pubs) =>
          setRecentPublications(
            (pubs ?? []).filter((x) => x.status === "published").slice(0, 5),
          ),
        )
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
      items.push({
        type: "user",
        title: t("admin.activityUser"),
        detail: u.profile?.full_name ?? u.email,
        date:
          u.profile?.created_at ??
          (u as { created_at?: string }).created_at ??
          new Date().toISOString(),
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
    for (const tk of recentIssues)
      items.push({
        type: "issue",
        title: t("admin.activityIssue"),
        detail: tk.title,
        date: tk.created_at,
      });
    for (const i of recentIdeas)
      items.push({
        type: "idea",
        title: t("admin.activityIdea"),
        detail: i.title,
        date: i.created_at,
      });
    const actorNames = new Map<string, string>();

    for (const u of usersAll ?? [])
      actorNames.set(u.id, u.profile?.full_name ?? u.email);
    for (const log of recentAudit) {
      const actor = log.actor_id
        ? (actorNames.get(log.actor_id) ?? log.actor_id.slice(0, 8))
        : "";

      items.push({
        type: "audit",
        title: log.action,
        detail: [actor, log.target_type ?? ""].filter(Boolean).join(" · "),
        date: log.created_at,
      });
    }
    for (const k of recentApiKeys)
      items.push({
        type: "apikey",
        title: `${t("admin.activityApiKey")}: ${k.name}`,
        detail: k.is_active
          ? t("admin.apiKeyBadgeActive")
          : t("admin.apiKeyBadgeRevoked"),
        date: k.created_at,
      });
    for (const a of [...(empleoApps ?? [])]
      .sort(
        (x, y) =>
          new Date(y.updated_at ?? y.created_at).getTime() -
          new Date(x.updated_at ?? x.created_at).getTime(),
      )
      .slice(0, 8))
      items.push({
        type: "empleo",
        title: t("admin.activityApplication"),
        detail: `${t(`empleo.status_${a.status}`)} · ${a.role_title} · ${a.company}`,
        date: a.updated_at ?? a.created_at,
      });
    for (const o of [...(empleoOffers ?? [])]
      .sort(
        (x, y) =>
          new Date(y.created_at).getTime() - new Date(x.created_at).getTime(),
      )
      .slice(0, 8))
      items.push({
        type: "empleo",
        title: t("admin.activityOffer"),
        detail: `${o.title} · ${o.company}`,
        date: o.created_at,
      });
    for (const pub of recentPublications)
      items.push({
        type: "publication",
        title: t("admin.activityPublication"),
        detail: pub.title,
        date: pub.published_at ?? pub.created_at,
      });
    items.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );

    return items;
  }, [
    recentUsers,
    recentNotifications,
    recentContacts,
    recentIssues,
    recentIdeas,
    usersAll,
    recentAudit,
    recentApiKeys,
    empleoApps,
    empleoOffers,
    recentPublications,
    t,
  ]);

  const activityCounts = useMemo(() => {
    const counts: Record<string, number> = { all: activityFeed.length };

    for (const item of activityFeed)
      counts[item.type] = (counts[item.type] ?? 0) + 1;

    return counts;
  }, [activityFeed]);

  const filteredActivity = useMemo(() => {
    const q = activityQuery.trim().toLowerCase();

    return activityFeed.filter((i) => {
      if (activityFilter !== "all" && i.type !== activityFilter) return false;
      if (!q) return true;

      return (
        i.title.toLowerCase().includes(q) || i.detail.toLowerCase().includes(q)
      );
    });
  }, [activityFeed, activityFilter, activityQuery]);

  const visibleActivity = filteredActivity.slice(0, activityLimit);

  const activityGroups = useMemo(() => {
    const order: ActivityGroupKey[] = ["today", "yesterday", "week", "older"];
    const map = new Map<ActivityGroupKey, ActivityItem[]>();

    for (const item of visibleActivity) {
      const g = activityGroup(item.date);

      if (!map.has(g)) map.set(g, []);
      map.get(g)!.push(item);
    }

    return order
      .filter((k) => map.has(k))
      .map((k) => ({ key: k, items: map.get(k)! }));
  }, [visibleActivity]);

  const trafficSlice = traffic60?.slice(-period) ?? [];
  const totalPeriod = trafficSlice.reduce((a, d) => a + d.visits, 0);
  const prevSlice =
    period < 60 ? (traffic60 ?? []).slice(-2 * period, -period) : [];
  const totalPrev = prevSlice.reduce((a, d) => a + d.visits, 0);
  const delta =
    totalPrev > 0
      ? Math.round(((totalPeriod - totalPrev) / totalPrev) * 100)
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
  const overdueFollowUps = (empleoApps ?? []).filter(
    (a) =>
      a.next_follow_up &&
      a.next_follow_up < new Date().toISOString().slice(0, 10),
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
  if (overdueFollowUps > 0)
    attentionItems.push({
      label: t("admin.empleoUpcoming"),
      count: overdueFollowUps,
      section: "empleo",
    });
  if (traffic60 && totalPeriod === 0 && period === 30)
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

  const openRole = async (role: RoleStat) => {
    setRoleModal({ role, users: null });
    try {
      const users = await roleService.usersByRole(role.id);

      setRoleModal({ role, users });
    } catch {
      setRoleModal({ role, users: [] });
    }
  };

  const retryBtn = (
    <button
      className="ds-btn-secondary !py-1 !text-[11px]"
      type="button"
      onClick={() => void loadAll()}
    >
      {t("admin.retry")}
    </button>
  );

  const userRow = (u: UserWithProfile, onClick?: () => void) => (
    <button
      key={u.id}
      className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-[var(--bg-hover)]"
      type="button"
      onClick={onClick}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent-light)] text-[11px] font-bold text-[var(--accent)]">
        {(u.profile?.full_name ?? u.email)
          .split(" ")
          .map((w) => w[0] ?? "")
          .join("")
          .slice(0, 2)
          .toUpperCase() || "?"}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-medium text-[var(--text-primary)]">
          {u.profile?.full_name ?? "—"}
        </span>
        <span className="block truncate text-[11px] text-[var(--text-muted)]">
          {u.email}
        </span>
      </span>
      {isTestAccount(u) && (
        <span className="admin-badge admin-badge-warning shrink-0">
          {t("admin.testAccount")}
        </span>
      )}
      <span className="hidden shrink-0 gap-1 sm:flex">
        {u.roles.map((r) => (
          <span key={r.id} className="admin-badge admin-badge-info">
            {r.name}
          </span>
        ))}
      </span>
    </button>
  );

  /* ── Loading ──────────────────────────────────────────────────────────── */
  if (loading) {
    return (
      <div>
        <AdminPageHeader
          description={t("admin.dashboardDesc")}
          title={t("admin.dashboard")}
        />
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="admin-skeleton h-24 w-full rounded-xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <AdminLoadingSkeleton rows={8} />
            </div>
            <AdminLoadingSkeleton rows={8} />
          </div>
          <AdminLoadingSkeleton rows={6} />
        </div>
      </div>
    );
  }

  const filteredUsers = (usersAll ?? []).filter((u) => {
    const q = userSearch.trim().toLowerCase();

    return (
      !q ||
      u.email.toLowerCase().includes(q) ||
      (u.profile?.full_name ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <AdminPageHeader
        actions={
          <>
            {lastLoaded && (
              <span className="text-[11px] text-[var(--text-muted)]">
                {t("admin.updatedAt", {
                  time: lastLoaded.toLocaleTimeString(
                    locale === "en" ? "en-GB" : "es-ES",
                    { hour: "2-digit", minute: "2-digit" },
                  ),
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

      {/* Requiere atención */}
      <div className="mb-6">
        <Panel id="attention" title={t("admin.attentionTitle")}>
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
        </Panel>
      </div>

      {/* KPIs (clic → modal de detalle) */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <button
          className="admin-stat admin2-kpi"
          type="button"
          onClick={() => setModal("users")}
        >
          <span className="admin-stat-label">{t("admin.users")}</span>
          <span className="admin-stat-value">
            {usersAll ? <AnimatedNumber value={usersAll.length} /> : "—"}
          </span>
          <span className="admin-stat-sub">{`${testUsers} ${t("admin.testAccount").toLowerCase()} · ${stats ? t("admin.subAdmin", { n: stats.admins }) : "—"}`}</span>
        </button>
        <button
          className="admin-stat admin2-kpi"
          type="button"
          onClick={() => setModal("visits")}
        >
          <span className="admin-stat-label">{`${t("admin.visitsShort")} · ${period}d`}</span>
          <span className="admin-stat-value">
            {traffic60 ? <AnimatedNumber value={totalPeriod} /> : "—"}
          </span>
          <Sparkline values={trafficSlice.map((d) => d.visits)} />
          <span className="admin-stat-sub">
            {trafficError
              ? t("admin.retry")
              : delta !== null
                ? `${delta > 0 ? "+" : ""}${delta}% ${t("admin.vsPrev30d", { n: totalPrev })}`
                : historicalVisits !== null
                  ? t("admin.historicalVisits", { n: historicalVisits })
                  : "—"}
          </span>
        </button>
        <button
          className="admin-stat admin2-kpi"
          type="button"
          onClick={() => setModal("messages")}
        >
          <span className="admin-stat-label">{t("admin.messages")}</span>
          <span className="admin-stat-value">
            {stats ? <AnimatedNumber value={stats.contactMessages} /> : "—"}
          </span>
          <span className="admin-stat-sub">
            {stats ? t("admin.subPending", { n: stats.contactUnread }) : "—"}
          </span>
        </button>
        <button
          className="admin-stat admin2-kpi"
          type="button"
          onClick={() => setModal("notifications")}
        >
          <span className="admin-stat-label">{t("admin.notifications")}</span>
          <span className="admin-stat-value">
            {stats ? <AnimatedNumber value={stats.notifications} /> : "—"}
          </span>
          <span className="admin-stat-sub">
            {stats
              ? t("admin.subUnread", { n: stats.notificationsUnread })
              : "—"}
          </span>
        </button>
      </div>
      {statsError && (
        <p className="-mt-4 mb-6 flex items-center gap-2 text-[11px] text-[var(--color-danger)]">
          {t("admin.retry")} {retryBtn}
        </p>
      )}

      {/* Tráfico + Top páginas */}
      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Panel
            actions={
              <span className="flex items-center gap-1">
                {([7, 30, 60] as Period[]).map((p) => (
                  <button
                    key={p}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${period === p ? "bg-[var(--accent)] text-[var(--text-interactive)]" : "text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"}`}
                    type="button"
                    onClick={() => setPeriod(p)}
                  >
                    {p}d
                  </button>
                ))}
                {trafficError && retryBtn}
              </span>
            }
            id="traffic"
            title={`${t("admin.trafficShort")} · ${period}d`}
          >
            <AdminBarChart data={trafficSlice} height={240} />
            <p className="mt-2 text-[11px] text-[var(--text-muted)]">
              {historicalVisits !== null
                ? `${t("admin.historicalVisits", { n: historicalVisits })} · `
                : ""}
              {traffic60 && totalPeriod === 0 ? t("admin.noVisits30d") : ""}
            </p>
          </Panel>
        </div>
        <Panel id="top-pages" title={t("admin.topPages")}>
          {topPages.length === 0 ? (
            <p className="py-4 text-center text-xs text-[var(--text-muted)]">
              {t("admin.noData")}
            </p>
          ) : (
            <div className="space-y-2.5">
              {topPages.map((pg) => {
                const max = Math.max(...topPages.map((x) => x.visits), 1);

                return (
                  <button
                    key={pg.path}
                    className="block w-full text-left"
                    type="button"
                    onClick={() => setModal("visits")}
                  >
                    <span className="mb-1 flex items-center justify-between text-[12px]">
                      <span className="truncate font-mono text-[var(--text-secondary)]">
                        {pg.path}
                      </span>
                      <span className="tabular-nums font-medium text-[var(--text-primary)]">
                        {pg.visits}
                      </span>
                    </span>
                    <span className="block h-2 overflow-hidden rounded-full bg-[var(--bg-hover)]">
                      <span
                        className="block h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                        style={{
                          width: `${Math.round((pg.visits / max) * 100)}%`,
                        }}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </Panel>
      </div>

      {/* Empleo funnel + Roles + Salud */}
      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Panel
          actions={
            <button
              className="text-[11px] font-medium text-[var(--accent)] hover:underline"
              type="button"
              onClick={() => onNavigate("empleo")}
            >
              {t("admin.viewSection")}
            </button>
          }
          id="empleo-funnel"
          title={t("admin.empleoFunnel")}
        >
          {empleoOffers && empleoApps ? (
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
              <div className="flex items-center justify-between border-t border-[var(--border-default)] pt-1.5 text-[12px]">
                <span className="text-[var(--text-muted)]">
                  {t("empleo.status_sin_respuesta")}
                </span>
                <span className="font-medium tabular-nums text-[var(--text-primary)]">
                  {
                    empleoApps.filter((a) => a.status === "sin_respuesta")
                      .length
                  }
                </span>
              </div>
            </div>
          ) : empleoError ? (
            retryBtn
          ) : (
            <AdminLoadingSkeleton rows={3} />
          )}
        </Panel>

        <Panel
          actions={
            <button
              className="text-[11px] font-medium text-[var(--accent)] hover:underline"
              type="button"
              onClick={() => onNavigate("roles")}
            >
              {t("admin.viewSection")}
            </button>
          }
          id="roles"
          title={t("admin.roles")}
        >
          {rolesStats ? (
            <div className="space-y-1">
              {rolesStats.map((r) => {
                const max = Math.max(...rolesStats.map((x) => x.userCount), 1);

                return (
                  <button
                    key={r.id}
                    className="flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-[var(--bg-hover)]"
                    type="button"
                    onClick={() => void openRole(r)}
                  >
                    <span className="w-24 shrink-0 truncate text-[11px] text-[var(--text-muted)]">
                      {r.name}
                    </span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--bg-hover)]">
                      <span
                        className="block h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                        style={{
                          width: `${Math.round((r.userCount / max) * 100)}%`,
                        }}
                      />
                    </span>
                    <span className="w-8 shrink-0 text-right text-[11px] font-medium tabular-nums text-[var(--text-primary)]">
                      {r.userCount}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <AdminLoadingSkeleton rows={3} />
          )}
        </Panel>

        <Panel id="health" title={t("admin.systemHealth")}>
          {healthError ? (
            <div className="flex flex-col items-start gap-3">
              <AdminEmptyState
                description={t("admin.healthConnectionError")}
                title={t("admin.healthUnavailable")}
              />
              {retryBtn}
            </div>
          ) : health ? (
            <div className="space-y-3">
              <span
                className={`admin-badge ${health.status === "ok" && health.db?.ok !== false ? "admin-badge-success" : "admin-badge-danger"}`}
              >
                {health.status === "ok" && health.db?.ok !== false
                  ? t("admin.healthOk")
                  : t("admin.healthDegraded")}
              </span>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    {t("admin.healthEnv")}
                  </div>
                  <div className="mt-0.5 text-[13px] font-medium text-[var(--text-primary)]">
                    {health.env}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    {t("admin.serverUptime")}
                  </div>
                  <div className="mt-0.5 text-[13px] font-medium text-[var(--text-primary)]">
                    {formatUptime(health.uptime ?? 0)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    {t("admin.serverMemory")}
                  </div>
                  <div className="mt-0.5 text-[13px] font-medium text-[var(--text-primary)]">
                    {health.memory
                      ? `${Math.round((health.memory.rss ?? 0) / 1024 / 1024)} MB`
                      : "—"}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    {t("admin.healthDbChecked")}
                  </div>
                  <div className="mt-0.5 text-[13px] font-medium text-[var(--text-primary)]">
                    {health.db ? relativeTime(health.db.checkedAt) : "—"}
                  </div>
                </div>
              </div>
              {health.db?.tables && (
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
              )}
            </div>
          ) : (
            <AdminLoadingSkeleton rows={3} />
          )}
        </Panel>
      </div>

      {/* Plataforma (issues + ideas + contenido) */}
      <div className="mb-6">
        <Panel
          id="platform"
          title={`${t("admin.issues")} · ${t("admin.ideas")} · ${t("admin.areaContent")}`}
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div>
              <div className="mb-2 text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                {t("admin.issues")}
              </div>
              <div className="space-y-1.5 text-[12px]">
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">
                    {t("admin.issueBoards")}
                  </span>
                  <span className="font-medium tabular-nums text-[var(--text-primary)]">
                    {issueStats ? issueStats.totalBoards : "—"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">
                    {t("admin.issueTickets")}
                  </span>
                  <span className="font-medium tabular-nums text-[var(--text-primary)]">
                    {issueStats ? issueStats.totalTickets : "—"}
                  </span>
                </div>
                {issueStats &&
                  Object.entries(issueStats.byStatus).map(([st, n]) => (
                    <div key={st} className="flex justify-between">
                      <span className="text-[var(--text-muted)]">{st}</span>
                      <span className="tabular-nums text-[var(--text-primary)]">
                        {n}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
            <div>
              <div className="mb-2 text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                {t("admin.ideas")}
              </div>
              <div className="space-y-1.5 text-[12px]">
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">
                    {t("admin.ideas")}
                  </span>
                  <span className="font-medium tabular-nums text-[var(--text-primary)]">
                    {ideaStats ? ideaStats.total : "—"}
                  </span>
                </div>
                {ideaStats &&
                  Object.entries(ideaStats.byStatus).map(([st, n]) => (
                    <div key={st} className="flex justify-between">
                      <span className="text-[var(--text-muted)]">{st}</span>
                      <span className="tabular-nums text-[var(--text-primary)]">
                        {n}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
            <div>
              <div className="mb-2 text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                {t("admin.areaContent")}
              </div>
              <div className="space-y-1.5 text-[12px]">
                {(
                  [
                    ["article", t("admin.articles")],
                    ["tutorial", t("admin.tutorials")],
                    ["tool", t("admin.tools")],
                  ] as const
                ).map(([type, label]) => (
                  <div key={type} className="flex justify-between">
                    <span className="text-[var(--text-muted)]">{label}</span>
                    <span className="tabular-nums text-[var(--text-primary)]">
                      {allContent.filter((c) => c.type === type).length}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between border-t border-[var(--border-default)] pt-1.5">
                  <span className="font-medium text-[var(--text-secondary)]">
                    {t("admin.entries")}
                  </span>
                  <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                    {allContent.length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Panel>
      </div>

      {/* Actividad (con filtro) + Usuarios recientes */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Panel id="activity" title={t("admin.recentActivity")}>
            {/* Buscador */}
            <div className="relative mb-3">
              <input
                className="ds-input w-full pl-8 text-[12px]"
                placeholder={t("admin.activitySearch")}
                type="search"
                value={activityQuery}
                onChange={(e) => {
                  setActivityQuery(e.target.value);
                  setActivityLimit(15);
                }}
              />
              <svg
                aria-hidden="true"
                className="absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2"
                fill="none"
                stroke="var(--text-muted)"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.3-4.3" />
              </svg>
            </div>

            {/* Chips por tipo con contador (solo tipos presentes) */}
            <div className="mb-3 flex flex-wrap gap-1.5">
              <button
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${activityFilter === "all" ? "bg-[var(--accent)] text-[var(--text-interactive)]" : "text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"}`}
                type="button"
                onClick={() => {
                  setActivityFilter("all");
                  setActivityLimit(15);
                }}
              >
                {t("admin.filterAll")} ({activityCounts.all ?? 0})
              </button>
              {ACTIVITY_TYPES.filter(
                (x) => (activityCounts[x.id] ?? 0) > 0,
              ).map((x) => (
                <button
                  key={x.id}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${activityFilter === x.id ? "bg-[var(--accent)] text-[var(--text-interactive)]" : "text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"}`}
                  type="button"
                  onClick={() => {
                    setActivityFilter(x.id);
                    setActivityLimit(15);
                  }}
                >
                  {t(x.labelKey)} ({activityCounts[x.id]})
                </button>
              ))}
            </div>

            {filteredActivity.length === 0 ? (
              <AdminEmptyState
                description={t("admin.noActivityHint")}
                title={t("admin.noActivity")}
              />
            ) : (
              <div>
                {activityGroups.map((group) => (
                  <div key={group.key} className="mb-3 last:mb-0">
                    <div className="mb-1.5 px-1 text-[10px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
                      {t(
                        group.key === "today"
                          ? "admin.groupToday"
                          : group.key === "yesterday"
                            ? "admin.groupYesterday"
                            : group.key === "week"
                              ? "admin.groupWeek"
                              : "admin.groupOlder",
                      )}
                    </div>
                    <div className="space-y-0.5">
                      {group.items.map((item, i) => (
                        <button
                          key={`${item.type}-${item.date}-${i}`}
                          className={`flex w-full items-start gap-3 rounded-md border-l-2 px-3 py-2.5 -mx-3 text-left transition-colors hover:bg-[var(--bg-hover)] ${ACTIVITY_BORDER_COLORS[item.type]}`}
                          type="button"
                          onClick={() =>
                            onNavigate(ACTIVITY_SECTION[item.type])
                          }
                        >
                          <span
                            className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: "currentColor" }}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2">
                              <span className="text-[12px] font-medium text-[var(--text-primary)]">
                                {item.title}
                              </span>
                              <span className="text-[10px] font-medium text-[var(--text-muted)]">
                                {relativeTime(item.date)}
                              </span>
                            </span>
                            <span className="block truncate text-[11px] text-[var(--text-muted)]">
                              {item.detail}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                {/* Ver más / total */}
                <div className="mt-2 flex items-center justify-between border-t border-[var(--border-default)] pt-2.5">
                  <span className="text-[10px] text-[var(--text-muted)]">
                    {t("admin.activityCount", {
                      n: Math.min(activityLimit, filteredActivity.length),
                    })}
                    {filteredActivity.length > activityLimit
                      ? ` / ${filteredActivity.length}`
                      : ""}
                  </span>
                  {filteredActivity.length > activityLimit && (
                    <button
                      className="rounded-full px-3 py-1 text-[11px] font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent-light)]"
                      type="button"
                      onClick={() => setActivityLimit((n) => n + 15)}
                    >
                      {t("admin.activityShowMore", {
                        n: Math.min(
                          15,
                          filteredActivity.length - activityLimit,
                        ),
                      })}
                    </button>
                  )}
                </div>
              </div>
            )}
          </Panel>
        </div>

        <Panel
          actions={
            <button
              className="text-[11px] font-medium text-[var(--accent)] hover:underline"
              type="button"
              onClick={() => setModal("users")}
            >
              {t("admin.viewSection")}
            </button>
          }
          id="recent-users"
          title={t("admin.recentUsers")}
        >
          {usersError ? (
            <div className="flex flex-col items-start gap-3">{retryBtn}</div>
          ) : recentUsers.length === 0 ? (
            <AdminEmptyState
              description={t("admin.noUsersHint")}
              title={t("admin.noUsers")}
            />
          ) : (
            <div className="divide-y divide-[var(--border-default)]">
              {recentUsers.map((u) => userRow(u, () => setSelectedUser(u)))}
            </div>
          )}
        </Panel>
      </div>

      {/* ── Modales ─────────────────────────────────────────────────────── */}
      {modal === "users" && (
        <Modal
          title={`${t("admin.users")} (${usersAll?.length ?? 0})`}
          onClose={() => setModal(null)}
        >
          <input
            className="ds-input mb-3 w-full"
            placeholder={`${t("admin.tableEmail")} / ${t("admin.tableName")}…`}
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
          />
          {usersError ? (
            retryBtn
          ) : (
            <div className="divide-y divide-[var(--border-default)]">
              {filteredUsers.map((u) => userRow(u, () => setSelectedUser(u)))}
              {filteredUsers.length === 0 && (
                <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                  {t("admin.noData")}
                </p>
              )}
            </div>
          )}
        </Modal>
      )}

      {modal === "visits" && (
        <Modal
          title={`${t("admin.trafficShort")} · ${period}d`}
          onClose={() => setModal(null)}
        >
          {trafficError ? (
            retryBtn
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[320px] text-left text-[12px]">
                <thead>
                  <tr className="border-b border-[var(--border-default)] text-[var(--text-muted)]">
                    <th className="py-2 pr-3 font-semibold">
                      {t("admin.date")}
                    </th>
                    <th className="py-2 text-right font-semibold">
                      {t("admin.visitsShort")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[...trafficSlice].reverse().map((d) => (
                    <tr
                      key={d.date}
                      className="border-b border-[var(--border-default)]"
                    >
                      <td className="py-1.5 pr-3 tabular-nums text-[var(--text-secondary)]">
                        {d.date}
                      </td>
                      <td className="py-1.5 text-right tabular-nums text-[var(--text-primary)]">
                        {d.visits}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)]">
                      {t("admin.entries")}
                    </td>
                    <td className="py-2 text-right font-semibold tabular-nums text-[var(--text-primary)]">
                      {totalPeriod}
                    </td>
                  </tr>
                </tfoot>
              </table>
              {historicalVisits !== null && (
                <p className="mt-2 text-[11px] text-[var(--text-muted)]">
                  {t("admin.historicalVisits", { n: historicalVisits })}
                  {traffic60 && totalPeriod === 0
                    ? ` · ${t("admin.noVisits30d")}`
                    : ""}
                </p>
              )}
            </div>
          )}
        </Modal>
      )}

      {modal === "messages" && (
        <Modal title={t("admin.messages")} onClose={() => setModal(null)}>
          {recentContacts.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--text-muted)]">
              {t("admin.noData")}
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-default)]">
              {recentContacts.map((c: any) => (
                <div key={c.id} className="py-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-[13px] font-medium text-[var(--text-primary)]">
                      {c.name}{" "}
                      <span className="font-normal text-[var(--text-muted)]">
                        · {c.email}
                      </span>
                    </p>
                    <span className="shrink-0 text-[10px] text-[var(--text-muted)]">
                      {relativeTime(c.created_at)}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[12px] text-[var(--text-secondary)]">
                    {c.message}
                  </p>
                  <span
                    className={`admin-badge mt-1.5 ${CONTACT_STATUS_CLASS[c.status] ?? "admin-badge-info"}`}
                  >
                    {t(CONTACT_STATUS_KEY[c.status] ?? "admin.filterAll")}
                  </span>
                </div>
              ))}
            </div>
          )}
          <button
            className="ds-btn-primary mt-4 !py-1.5 !text-xs"
            type="button"
            onClick={() => {
              setModal(null);
              onNavigate("contact");
            }}
          >
            {t("admin.viewSection")}
          </button>
        </Modal>
      )}

      {modal === "notifications" && (
        <Modal title={t("admin.notifications")} onClose={() => setModal(null)}>
          {recentNotifications.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--text-muted)]">
              {t("admin.noData")}
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-default)]">
              {recentNotifications.map((n: any) => (
                <div key={n.id} className="py-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-[13px] font-medium text-[var(--text-primary)]">
                      {n.title}
                    </p>
                    <span className="shrink-0 text-[10px] text-[var(--text-muted)]">
                      {relativeTime(n.created_at)}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[12px] text-[var(--text-secondary)]">
                    {n.message}
                  </p>
                  {n.profiles?.full_name && (
                    <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                      {n.profiles.full_name}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
          <button
            className="ds-btn-primary mt-4 !py-1.5 !text-xs"
            type="button"
            onClick={() => {
              setModal(null);
              onNavigate("notifications");
            }}
          >
            {t("admin.viewSection")}
          </button>
        </Modal>
      )}

      {selectedUser && (
        <Modal
          title={selectedUser.profile?.full_name ?? selectedUser.email}
          zClass="z-[110]"
          onClose={() => setSelectedUser(null)}
        >
          <div className="space-y-3 text-[13px]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[var(--text-muted)]">
                {selectedUser.email}
              </span>
              {isTestAccount(selectedUser) && (
                <span className="admin-badge admin-badge-warning">
                  {t("admin.testAccount")}
                </span>
              )}
              <span
                className={`admin-badge ${selectedUser.email_confirmed ? "admin-badge-success" : "admin-badge-warning"}`}
              >
                {selectedUser.email_confirmed
                  ? t("admin.userStatsConfirmed")
                  : t("admin.userStatsUnconfirmed")}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selectedUser.roles.map((r) => (
                <span key={r.id} className="admin-badge admin-badge-info">
                  {r.name}
                </span>
              ))}
            </div>
            {selectedUser.profile?.created_at && (
              <p className="text-[var(--text-muted)]">
                {relativeTime(selectedUser.profile.created_at)}
              </p>
            )}
            <button
              className="ds-btn-primary !py-1.5 !text-xs"
              type="button"
              onClick={() => {
                setSelectedUser(null);
                setModal(null);
                onNavigate("users");
              }}
            >
              {t("admin.viewSection")}
            </button>
          </div>
        </Modal>
      )}

      {roleModal && (
        <Modal
          title={`${t("admin.roles")} · ${roleModal.role.name}`}
          zClass="z-[110]"
          onClose={() => setRoleModal(null)}
        >
          {roleModal.users === null ? (
            <AdminLoadingSkeleton rows={4} />
          ) : roleModal.users.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--text-muted)]">
              {t("admin.noData")}
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-default)]">
              {roleModal.users.map((u) => (
                <div key={u.user_id} className="flex items-center gap-3 py-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent-light)] text-[11px] font-bold text-[var(--accent)]">
                    {(u.full_name ?? u.email)
                      .split(" ")
                      .map((w) => w[0] ?? "")
                      .join("")
                      .slice(0, 2)
                      .toUpperCase() || "?"}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-medium text-[var(--text-primary)]">
                      {u.full_name ?? "—"}
                    </span>
                    <span className="block truncate text-[11px] text-[var(--text-muted)]">
                      {u.email}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
