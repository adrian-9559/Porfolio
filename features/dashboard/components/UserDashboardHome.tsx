import { useEffect, useState } from "react";

import { useT } from "@/hooks/useT";
import { useAuth } from "@/hooks/useAuth";
import { repositoryService } from "@/services/repositoryService";
import {
  notificationService,
  AppNotification,
} from "@/services/notificationService";
import { tricountService } from "@/services/tricountService";
import {
  analyticsService,
  type AnalyticsStats,
  type TrafficByDay,
  type TrafficByPage,
} from "@/services/analyticsService";

type Section =
  | "home"
  | "repositories"
  | "notifications"
  | "tricount"
  | "finances"
  | "empleo"
  | "settings-profile";

interface Props {
  onNavigate: (s: Section) => void;
}

interface Stats {
  repos: number;
  groups: number;
  unread: number;
}

function formatDuration(ms: number): string {
  if (!ms || ms < 1000) return "—";
  const s = Math.floor(ms / 1000);

  if (s < 60) return `${s}s`;

  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

function relTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);

  if (m < 1) return "ahora";
  if (m < 60) return `hace ${m}m`;
  const h = Math.floor(m / 60);

  if (h < 24) return `hace ${h}h`;
  const d = Math.floor(h / 24);

  if (d < 30) return `hace ${d}d`;

  return new Date(iso).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
  });
}

function quickAccessItems(t: (k: string) => string): {
  id: Section;
  label: string;
  desc: string;
  color: string;
  icon: React.ReactNode;
}[] {
  return [
    {
      id: "repositories",
      label: t("dashboard.quickRepos"),
      desc: t("dashboard.quickReposDesc"),
      color:
        "from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20 border-blue-200 dark:border-blue-800/40",
      icon: (
        <svg
          className="w-5 h-5 text-blue-600 dark:text-blue-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
          />
        </svg>
      ),
    },
    {
      id: "tricount",
      label: t("dashboard.quickTricount"),
      desc: t("dashboard.quickTricountDesc"),
      color:
        "from-emerald-50 to-emerald-100 dark:from-emerald-950/20 dark:to-emerald-900/20 border-emerald-200 dark:border-emerald-800/40",
      icon: (
        <svg
          className="w-5 h-5 text-emerald-600 dark:text-emerald-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <rect height="14" rx="2" strokeWidth={1.5} width="22" x="1" y="6" />
          <path
            d="M1 10h22M7 15h.01M12 15h3"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
          />
        </svg>
      ),
    },
    {
      id: "empleo",
      label: t("dashboard.sidebarEmpleo"),
      desc: t("dashboard.quickEmpleoDesc"),
      color:
        "from-indigo-50 to-indigo-100 dark:from-indigo-950/20 dark:to-indigo-900/20 border-indigo-200 dark:border-indigo-800/40",
      icon: (
        <svg
          className="w-5 h-5 text-indigo-600 dark:text-indigo-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <rect height="14" rx="2" strokeWidth={1.5} width="20" x="2" y="7" />
          <path
            d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
          />
        </svg>
      ),
    },
    {
      id: "finances",
      label: "Panel financiero",
      desc: "Presupuestos, metas y suscripciones",
      color:
        "from-cyan-50 to-cyan-100 dark:from-cyan-950/20 dark:to-cyan-900/20 border-cyan-200 dark:border-cyan-800/40",
      icon: (
        <svg
          className="w-5 h-5 text-cyan-600 dark:text-cyan-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            d="M3 17l4-4 3 3 6-6"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
          />
          <path
            d="M14 10h7v7"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
          />
          <path d="M21 3L3 21" strokeLinecap="round" strokeWidth={1.5} />
        </svg>
      ),
    },
    {
      id: "notifications",
      label: t("dashboard.quickNotifications"),
      desc: t("dashboard.quickNotificationsDesc"),
      color:
        "from-amber-50 to-amber-100 dark:from-amber-950/20 dark:to-amber-900/20 border-amber-200 dark:border-amber-800/40",
      icon: (
        <svg
          className="w-5 h-5 text-amber-600 dark:text-amber-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            d="M15 17H20L18 9.42A6 6 0 006 9.42L4 17h5m6 0v1a3 3 0 01-6 0v-1m6 0H9"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
          />
        </svg>
      ),
    },
  ];
}

const TYPE_COLOR: Record<string, string> = {
  admin: "bg-blue-500",
  sistema: "bg-violet-500",
  system: "bg-violet-500",
  info: "bg-amber-500",
  repositorio: "bg-blue-500",
  tricount: "bg-emerald-500",
};

export function UserDashboardHome({ onNavigate }: Props) {
  const { t } = useT();
  const { user, isAdmin } = useAuth();
  const name =
    (user as any)?.profile?.full_name ||
    (user as any)?.email?.split("@")[0] ||
    "Usuario";

  const hour = new Date().getHours();
  const greetingKey =
    hour < 13
      ? "dashboard.greetingMorning"
      : hour < 20
        ? "dashboard.greetingAfternoon"
        : "dashboard.greetingEvening";
  const greeting = t(greetingKey);
  const QUICK_ACCESS = quickAccessItems(t);

  const [stats, setStats] = useState<Stats>({
    repos: 0,
    groups: 0,
    unread: 0,
  });
  const [activity, setActivity] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<{
    stats: AnalyticsStats;
    pages: TrafficByPage[];
    byDay: TrafficByDay[];
  } | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    Promise.allSettled([
      repositoryService.list(),
      tricountService.listGroups(),
      notificationService.getAll(),
    ]).then(([repos, groups, notifs]) => {
      if (cancelled) return;

      setStats({
        repos: repos.status === "fulfilled" ? repos.value.length : 0,
        groups: groups.status === "fulfilled" ? groups.value.length : 0,
        unread: notifs.status === "fulfilled" ? notifs.value.unread : 0,
      });

      if (notifs.status === "fulfilled") {
        setActivity(notifs.value.notifications.slice(0, 5));
      }

      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Visitas del portfolio: solo cuentas admin (los endpoints lo exigen)
  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;

    setAnalyticsLoading(true);
    Promise.allSettled([
      analyticsService.getStats(),
      analyticsService.getTrafficByPage(),
      analyticsService.getTrafficByDay(14),
    ]).then(([statsRes, pagesRes, daysRes]) => {
      if (cancelled) return;
      if (statsRes.status === "fulfilled" && pagesRes.status === "fulfilled") {
        setAnalytics({
          stats: statsRes.value,
          pages: pagesRes.value,
          byDay: daysRes.status === "fulfilled" ? daysRes.value : [],
        });
      }
      setAnalyticsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  const cvViews =
    analytics?.pages
      .filter((p) => {
        const path = p.path.toLowerCase();

        return path === "/cv" || path.startsWith("/cv/");
      })
      .reduce((acc, p) => acc + p.visits, 0) ?? 0;
  const cvShare =
    analytics && analytics.stats.totalVisits > 0
      ? Math.round((cvViews / analytics.stats.totalVisits) * 100)
      : 0;
  const maxDayVisits = analytics
    ? Math.max(...analytics.byDay.map((d) => d.visits), 1)
    : 1;
  const maxPageVisits = analytics
    ? Math.max(...analytics.pages.map((p) => p.visits), 1)
    : 1;

  const statCards = [
    {
      label: t("dashboard.sidebarRepos"),
      value: stats.repos,
      sub: t("dashboard.reposConnected"),
      color: "text-blue-600 dark:text-blue-400",
    },
    {
      label: t("dashboard.sidebarTricount"),
      value: stats.groups,
      sub: t("dashboard.tricountActive"),
      color: "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: t("dashboard.sidebarNotifications"),
      value: stats.unread,
      sub: t("dashboard.notificationsUnread"),
      color: "text-amber-600 dark:text-amber-400",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="rounded-2xl border border-black/8 dark:border-white/8 bg-gradient-to-br from-blue-50 via-indigo-50 to-violet-50 dark:from-blue-950/15 dark:via-indigo-950/10 dark:to-violet-950/15 p-6">
        <p className="text-sm text-[#6e6e73] dark:text-[#86868b] mb-1">
          {t("dashboard.greeting", { greeting })}
        </p>
        <h2 className="text-2xl font-bold text-[#1d1d1f] dark:text-white capitalize flex items-center gap-2">
          {name}
          <svg
            className="w-6 h-6 inline-block"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            viewBox="0 0 24 24"
          >
            <path d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" />
          </svg>
        </h2>
        <p className="text-sm text-[#6e6e73] dark:text-[#86868b] mt-2">
          {t("dashboard.activitySummary")}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-black/8 dark:border-white/8 bg-white dark:bg-[#111116] p-4"
          >
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#aeaeb2] dark:text-[#636366] mb-2">
              {stat.label}
            </p>
            {loading ? (
              <div className="w-8 h-7 rounded bg-black/5 dark:bg-white/5 animate-pulse" />
            ) : (
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            )}
            <p className="text-xs text-[#aeaeb2] dark:text-[#636366] mt-0.5">
              {stat.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Visitas del portfolio (solo admin) */}
      {isAdmin && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#1d1d1f] dark:text-white">
              {t("dashboard.analyticsTitle")}
            </h3>
            <a
              className="text-xs font-bold text-[var(--accent)] hover:underline no-underline"
              href="/admin"
            >
              {t("dashboard.analyticsAdminLink")} →
            </a>
          </div>

          {analyticsLoading && !analytics ? (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse rounded-2xl border border-black/8 bg-black/[0.03] dark:border-white/8 dark:bg-white/[0.04]"
                />
              ))}
            </div>
          ) : analytics ? (
            <>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                  {
                    label: t("admin.trafficTotalVisits"),
                    value: analytics.stats.totalVisits,
                    sub: `${t("admin.trafficAvgDuration")}: ${formatDuration(analytics.stats.avgDuration)}`,
                  },
                  {
                    label: t("admin.trafficTodayVisits"),
                    value: analytics.stats.todayVisits,
                    sub: null,
                  },
                  {
                    label: t("admin.trafficUniqueVisitors"),
                    value: analytics.stats.uniqueVisitors,
                    sub: null,
                  },
                  {
                    label: t("dashboard.analyticsCv"),
                    value: cvViews,
                    sub: `${cvShare}% · /CV`,
                  },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="rounded-2xl border border-black/8 bg-white p-4 dark:border-white/8 dark:bg-[#111116]"
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#aeaeb2] dark:text-[#636366]">
                      {c.label}
                    </p>
                    <p className="mt-1 text-2xl font-black tabular-nums text-[#1d1d1f] dark:text-white">
                      {c.value}
                    </p>
                    {c.sub && (
                      <p className="mt-0.5 truncate text-xs text-[#aeaeb2] dark:text-[#636366]">
                        {c.sub}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-black/8 bg-white p-4 dark:border-white/8 dark:bg-[#111116]">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#aeaeb2] dark:text-[#636366]">
                    {t("dashboard.analyticsLast14")}
                  </p>
                  <div className="mt-3 flex h-24 items-end gap-1">
                    {analytics.byDay.map((d) => (
                      <div
                        key={d.date}
                        className="flex-1 rounded-t-sm bg-[var(--accent)] transition-all duration-300"
                        style={{
                          height: `${Math.max((d.visits / maxDayVisits) * 100, d.visits > 0 ? 4 : 0)}%`,
                        }}
                        title={`${d.date}: ${d.visits} ${t("admin.visits")}`}
                      />
                    ))}
                  </div>
                  <div className="mt-1.5 flex justify-between text-[10px] text-[#aeaeb2] dark:text-[#636366]">
                    <span>{analytics.byDay[0]?.date}</span>
                    <span>
                      {analytics.byDay[analytics.byDay.length - 1]?.date}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-black/8 bg-white p-4 dark:border-white/8 dark:bg-[#111116]">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#aeaeb2] dark:text-[#636366]">
                    {t("admin.topPages")}
                  </p>
                  {analytics.pages.length === 0 ? (
                    <p className="mt-3 text-sm text-[#aeaeb2] dark:text-[#636366]">
                      {t("admin.trafficNoData")}
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-2.5">
                      {analytics.pages.slice(0, 8).map((p) => {
                        const isCv = p.path.toLowerCase().startsWith("/cv");

                        return (
                          <li key={p.path} className="flex items-center gap-3">
                            <code className="min-w-0 flex-1 truncate rounded bg-black/[0.03] px-2 py-0.5 font-mono text-xs text-[#1d1d1f] dark:bg-white/[0.06] dark:text-white">
                              {p.path}
                            </code>
                            {isCv && (
                              <span className="shrink-0 rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-[var(--text-interactive)]">
                                CV
                              </span>
                            )}
                            <span className="hidden h-1.5 w-16 shrink-0 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08] sm:block">
                              <span
                                className="block h-full rounded-full bg-[var(--accent)]"
                                style={{
                                  width: `${(p.visits / maxPageVisits) * 100}%`,
                                }}
                              />
                            </span>
                            <span className="shrink-0 text-sm font-bold tabular-nums text-[#1d1d1f] dark:text-white">
                              {p.visits}
                            </span>
                            {p.uniqueVisitors > 0 && (
                              <span className="hidden shrink-0 text-xs tabular-nums text-[#aeaeb2] dark:text-[#636366] md:block">
                                {p.uniqueVisitors}{" "}
                                {t("admin.trafficUniqueVisitors").toLowerCase()}
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            </>
          ) : null}
        </div>
      )}

      {/* Quick access */}
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#aeaeb2] dark:text-[#636366] mb-3">
          {t("dashboard.quickAccess")}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {QUICK_ACCESS.map((item) => (
            <button
              key={item.id}
              className={`flex items-center gap-4 p-4 rounded-2xl border bg-gradient-to-br ${item.color} text-left hover:shadow-md transition-all duration-200 group`}
              onClick={() => onNavigate(item.id)}
            >
              <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#111116] flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                {item.icon}
              </div>
              <div>
                <p className="text-sm font-semibold text-[#1d1d1f] dark:text-white">
                  {item.label}
                </p>
                <p className="text-xs text-[#6e6e73] dark:text-[#86868b]">
                  {item.desc}
                </p>
              </div>
              <svg
                className="w-4 h-4 text-[#aeaeb2] ml-auto opacity-0 group-hover:opacity-100 transition-opacity"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M9 5l7 7-7 7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </button>
          ))}
        </div>
      </div>

      {/* Activity */}
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#aeaeb2] dark:text-[#636366] mb-3">
          {t("dashboard.recentActivity")}
        </p>
        <div className="rounded-2xl border border-black/8 dark:border-white/8 bg-white dark:bg-[#111116] divide-y divide-black/5 dark:divide-white/5">
          {loading && (
            <div className="flex items-center justify-center py-8">
              <div className="w-5 h-5 rounded-full border-2 border-blue-600/30 border-t-blue-600 animate-spin" />
            </div>
          )}
          {!loading && activity.length === 0 && (
            <div className="py-10 text-center text-sm text-[#aeaeb2] dark:text-[#636366]">
              {t("dashboard.noRecentActivity")}
            </div>
          )}
          {!loading &&
            activity.map((n) => (
              <div key={n.id} className="flex items-center gap-3 px-4 py-3">
                <span
                  className={`w-2 h-2 rounded-full flex-shrink-0 ${TYPE_COLOR[n.type] ?? "bg-gray-400"}`}
                />
                <span className="text-sm text-[#1d1d1f] dark:text-white flex-1 truncate">
                  {n.title}
                </span>
                <span className="text-xs text-[#aeaeb2] dark:text-[#636366] whitespace-nowrap">
                  {relTime(n.created_at)}
                </span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
