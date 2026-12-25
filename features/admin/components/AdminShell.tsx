"use client";

import { useState, useCallback, useEffect, useMemo, useRef } from "react";

import { useT } from "@/hooks/useT";
import { adminService } from "@/services/adminService";
import { fetchApplications } from "@/lib/empleo";
import {
  IconDashboard,
  IconUsers,
  IconShield,
  IconBlog,
  IconBell,
  IconMail,
  IconGit,
  IconIssues,
  IconSkills,
  IconLogs,
  IconFriendships,
  IconIdeas,
  IconTraffic,
  IconApps,
  IconKey,
  IconTaxonomy,
  IconAIHub,
  IconBriefcase,
  IconDocs,
} from "@/components/ui/Icons";

export type AdminSection =
  | "dashboard"
  | "users"
  | "roles"
  | "blog"
  | "taxonomy"
  | "notifications"
  | "contact"
  | "repositories"
  | "issues"
  | "ideas"
  | "traffic"
  | "logs"
  | "friendships"
  | "skills"
  | "empleo"
  | "ai-hub"
  | "api-keys"
  | "apps"
  | "mobile-apps"
  | "docs";

interface NavItem {
  id: AdminSection;
  icon: React.ReactNode;
  group: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", icon: <IconDashboard />, group: "home" },
  { id: "blog", icon: <IconBlog />, group: "content" },
  { id: "taxonomy", icon: <IconTaxonomy />, group: "content" },
  { id: "ideas", icon: <IconIdeas />, group: "content" },
  { id: "users", icon: <IconUsers />, group: "people" },
  { id: "roles", icon: <IconShield />, group: "people" },
  { id: "friendships", icon: <IconFriendships />, group: "people" },
  { id: "contact", icon: <IconMail />, group: "inbox" },
  { id: "notifications", icon: <IconBell />, group: "inbox" },
  { id: "issues", icon: <IconIssues />, group: "inbox" },
  { id: "empleo", icon: <IconBriefcase />, group: "empleo" },
  { id: "repositories", icon: <IconGit />, group: "product" },
  { id: "apps", icon: <IconApps />, group: "product" },
  { id: "mobile-apps", icon: <IconApps />, group: "product" },
  { id: "skills", icon: <IconSkills />, group: "product" },
  { id: "traffic", icon: <IconTraffic />, group: "analytics" },
  { id: "logs", icon: <IconLogs />, group: "analytics" },
  { id: "ai-hub", icon: <IconAIHub />, group: "system" },
  { id: "api-keys", icon: <IconKey />, group: "system" },
  { id: "docs", icon: <IconDocs />, group: "system" },
];

const AREAS = [
  { id: "home", labelKey: "admin.areaHome" },
  { id: "content", labelKey: "admin.areaContent" },
  { id: "people", labelKey: "admin.areaPeople" },
  { id: "inbox", labelKey: "admin.areaInbox" },
  { id: "empleo", labelKey: "admin.areaEmpleo" },
  { id: "product", labelKey: "admin.areaProduct" },
  { id: "analytics", labelKey: "admin.areaAnalytics" },
  { id: "system", labelKey: "admin.areaSystem" },
];

const NAV_LABELS: Record<string, string> = {
  dashboard: "admin.dashboard",
  users: "admin.users",
  roles: "admin.roles",
  blog: "admin.blog",
  taxonomy: "admin.taxonomy",
  notifications: "admin.notifications",
  contact: "admin.messages",
  repositories: "admin.repositories",
  issues: "admin.issues",
  ideas: "admin.ideas",
  traffic: "admin.traffic",
  logs: "admin.logs",
  friendships: "admin.friendships",
  skills: "admin.skills",
  empleo: "admin.areaEmpleo",
  "ai-hub": "admin.aiHub",
  "api-keys": "admin.apiKeys",
  apps: "admin.apps",
  "mobile-apps": "admin.mobileAppsTitle",
  docs: "admin.docs",
};

function readFavorites(): string[] {
  try {
    const raw = localStorage.getItem("admin_favorites");
    const parsed = raw ? JSON.parse(raw) : [];

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function AdminShell({
  section,
  onNavigate,
  children,
}: {
  section: AdminSection;
  onNavigate: (section: AdminSection) => void;
  children: React.ReactNode;
}) {
  const { t } = useT();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return (
        JSON.parse(
          localStorage.getItem("admin_sidebar_collapsed") ?? "false",
        ) === true
      );
    } catch {
      return false;
    }
  });
  const [favorites, setFavorites] = useState<string[]>(() => readFavorites());
  const [badges, setBadges] = useState<Record<string, number>>({});
  const [healthOk, setHealthOk] = useState<boolean | null>(null);
  const [envLabel, setEnvLabel] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  const handleNav = useCallback(
    (id: AdminSection) => {
      onNavigate(id);
      setSearchOpen(false);
      setMobileOpen(false);
    },
    [onNavigate],
  );

  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;

      try {
        localStorage.setItem("admin_sidebar_collapsed", JSON.stringify(next));
      } catch {}

      return next;
    });
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id)
        ? prev.filter((f) => f !== id)
        : [...prev, id];

      try {
        localStorage.setItem("admin_favorites", JSON.stringify(next));
      } catch {}

      return next;
    });
  }, []);

  // Badges de pendientes + salud del sistema (refresco al cambiar de sección)
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const [statsRes, issuesRes, empleoRes, healthRes] =
        await Promise.allSettled([
          adminService.getStats(),
          adminService.getIssueStats(),
          fetchApplications(),
          adminService.getHealth(),
        ]);

      if (cancelled) return;
      const next: Record<string, number> = {};

      if (statsRes.status === "fulfilled") {
        if (statsRes.value.contactUnread > 0)
          next.contact = statsRes.value.contactUnread;
        if (statsRes.value.notificationsUnread > 0)
          next.notifications = statsRes.value.notificationsUnread;
      }
      if (issuesRes.status === "fulfilled") {
        const open =
          (issuesRes.value.byStatus?.open ?? 0) +
          (issuesRes.value.byStatus?.in_progress ?? 0);

        if (open > 0) next.issues = open;
      }
      if (empleoRes.status === "fulfilled") {
        const pending = empleoRes.value.filter(
          (a) => a.status === "enviada" || a.status === "sin_respuesta",
        ).length;

        if (pending > 0) next.empleo = pending;
      }
      setBadges(next);
      if (healthRes.status === "fulfilled") {
        setHealthOk(healthRes.value.status === "ok");
        setEnvLabel(healthRes.value.env ?? null);
      } else {
        setHealthOk(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [section]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();

    if (!q) return NAV_ITEMS;

    return NAV_ITEMS.filter((item) =>
      t(NAV_LABELS[item.id] ?? item.id)
        .toLowerCase()
        .includes(q),
    );
  }, [query, t]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === "Escape") setSearchOpen(false);
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const favoriteItems = NAV_ITEMS.filter((i) => favorites.includes(i.id));

  const renderSideItem = (item: NavItem) => {
    const active = section === item.id;
    const count = badges[item.id] ?? 0;
    const isFav = favorites.includes(item.id);

    return (
      <div key={item.id} className="group relative flex items-center">
        <button
          aria-current={active ? "page" : undefined}
          className={`admin-sidebar-item ${active ? "admin-sidebar-item-active" : ""}`}
          title={collapsed ? t(NAV_LABELS[item.id] ?? item.id) : undefined}
          type="button"
          onClick={() => handleNav(item.id)}
        >
          <span className="admin-sidebar-item-icon">{item.icon}</span>
          <span className="admin-sidebar-item-label">
            {t(NAV_LABELS[item.id] ?? item.id)}
          </span>
          {count > 0 && !collapsed && (
            <span className="admin-badge admin-badge-danger admin-nav-badge tabular-nums">
              {count}
            </span>
          )}
        </button>
        {!collapsed && (
          <button
            aria-label={t("admin.favorites")}
            className={`admin-sidebar-fav-btn ${isFav ? "is-fav" : ""}`}
            title={t("admin.favorites")}
            type="button"
            onClick={() => toggleFavorite(item.id)}
          >
            <svg
              aria-hidden="true"
              fill={isFav ? "currentColor" : "none"}
              height="11"
              stroke="currentColor"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
              width="11"
            >
              <path d="M12 2.5l2.85 6.15 6.65.65-5 4.35 1.5 6.5L12 16.9 6 20.15l1.5-6.5-5-4.35 6.65-.65z" />
            </svg>
          </button>
        )}
      </div>
    );
  };

  return (
    <div className={`admin2 ${collapsed ? "admin-shell-collapsed" : ""}`}>
      {/* Cabecera del panel */}
      <div className="admin2-head">
        <div className="min-w-0">
          <h1 className="admin2-title">{t("admin.panel")}</h1>
          <p className="admin2-subtitle">{t(NAV_LABELS[section] ?? section)}</p>
        </div>
        <div className="admin2-head-actions">
          <button
            aria-label={t("admin.menuToggle") || "Menu"}
            className="admin-header-menu-btn md:!hidden"
            type="button"
            onClick={() => setMobileOpen(true)}
          >
            <svg
              aria-hidden="true"
              fill="none"
              height="16"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              width="16"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <button
            className="admin2-search-btn"
            type="button"
            onClick={() => setSearchOpen(true)}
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
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
            <span className="admin2-search-btn-label">
              {t("admin.searchSections")}
            </span>
            <kbd>⌘K</kbd>
          </button>
          <span
            className={`admin-badge admin-env-badge hidden items-center gap-1.5 sm:inline-flex ${healthOk ? "admin-badge-success" : "admin-badge-danger"}`}
            title={
              healthOk ? t("admin.systemOnline") : t("admin.systemOffline")
            }
          >
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 rounded-full bg-current"
            />
            {envLabel && envLabel !== "production"
              ? envLabel
              : t("admin.envProduction")}
          </span>
        </div>
      </div>

      {/* Navegación lateral por categorías */}
      <div className="admin2-body">
        {mobileOpen && (
          <button
            aria-label="Close"
            className="admin-sidebar-overlay border-0 p-0"
            type="button"
            onClick={() => setMobileOpen(false)}
          />
        )}

        <aside
          className={`admin-sidebar admin2-side ${mobileOpen ? "admin-sidebar-open" : ""}`}
        >
          <nav className="admin-sidebar-nav">
            {favoriteItems.length > 0 && (
              <div className="admin-sidebar-group">
                <div className="admin-sidebar-group-label">
                  {t("admin.favorites")}
                </div>
                {favoriteItems.map(renderSideItem)}
              </div>
            )}
            {AREAS.map((a) => {
              const items = NAV_ITEMS.filter((i) => i.group === a.id);

              if (items.length === 0) return null;

              return (
                <div key={a.id} className="admin-sidebar-group">
                  <div className="admin-sidebar-group-label">
                    {t(a.labelKey)}
                  </div>
                  {items.map(renderSideItem)}
                </div>
              );
            })}
          </nav>

          <div className="admin-sidebar-footer">
            <button
              aria-label={
                collapsed
                  ? t("admin.expandSidebar")
                  : t("admin.collapseSidebar")
              }
              className="admin-sidebar-collapse-btn"
              type="button"
              onClick={toggleCollapsed}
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
                  transform: collapsed ? "rotate(180deg)" : "rotate(0deg)",
                  transition: "transform 200ms ease",
                }}
                viewBox="0 0 24 24"
                width="14"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
              <span>{t("admin.collapseSidebar")}</span>
            </button>
          </div>
        </aside>

        {/* Contenido de la sección */}
        <div key={section} className="admin2-content">
          {children}
        </div>
      </div>

      {/* ⌘K global search */}
      {searchOpen && (
        <div className="fixed inset-0 z-[100] bg-black/45 px-4 pt-24">
          <button
            aria-label="Close"
            className="absolute inset-0 cursor-default"
            type="button"
            onClick={() => setSearchOpen(false)}
          />
          <div className="relative mx-auto w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] shadow-2xl">
            <input
              ref={searchInputRef}
              className="w-full border-b border-[var(--border-default)] bg-transparent px-4 py-3.5 text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
              placeholder={t("admin.searchSections")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActiveIdx((i) =>
                    Math.min(i + 1, searchResults.length - 1),
                  );
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActiveIdx((i) => Math.max(i - 1, 0));
                } else if (e.key === "Enter") {
                  const item = searchResults[activeIdx];

                  if (item) handleNav(item.id);
                }
              }}
            />
            <div className="max-h-80 overflow-y-auto p-2">
              {searchResults.length === 0 ? (
                <p className="px-3 py-6 text-center text-xs text-[var(--text-muted)]">
                  {t("admin.noSearchResults")}
                </p>
              ) : (
                searchResults.map((item, i) => (
                  <button
                    key={item.id}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] transition-colors ${
                      i === activeIdx
                        ? "bg-[var(--accent-light)] text-[var(--accent)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                    }`}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    onMouseEnter={() => setActiveIdx(i)}
                  >
                    <span className="admin-sidebar-item-icon">{item.icon}</span>
                    {t(NAV_LABELS[item.id] ?? item.id)}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="admin-page-header">
      <div className="admin-page-header-row">
        <div>
          <h1 className="admin-page-title">{title}</h1>
          {description && <p className="admin-page-desc">{description}</p>}
        </div>
        {actions && <div className="admin-page-header-actions">{actions}</div>}
      </div>
      <div className="admin-page-header-divider" />
    </div>
  );
}

export function AdminStatGrid({
  children,
  cols = 4,
}: {
  children: React.ReactNode;
  cols?: 2 | 3 | 4;
}) {
  return (
    <div className={`admin-stats-grid admin-stats-grid-${cols}`}>
      {children}
    </div>
  );
}

export function AdminStat({
  label,
  value,
  sub,
  accent = false,
}: {
  label: string;
  value: React.ReactNode;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <div className={`admin-stat ${accent ? "admin-stat-accented" : ""}`}>
      <div className="admin-stat-label">{label}</div>
      <div className="admin-stat-value">{value}</div>
      {sub && <div className="admin-stat-sub">{sub}</div>}
    </div>
  );
}

export function AdminPanel({
  title,
  actions,
  children,
  compact = false,
}: {
  title?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <div className="admin-panel">
      {(title || actions) && (
        <div className="admin-panel-header">
          {title && <div className="admin-panel-title">{title}</div>}
          {actions && (
            <div className="admin-panel-header-actions">{actions}</div>
          )}
        </div>
      )}
      <div
        className={compact ? "admin-panel-body-compact" : "admin-panel-body"}
      >
        {children}
      </div>
    </div>
  );
}

export function AdminEmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="admin-empty">
      {icon && <div className="admin-empty-icon">{icon}</div>}
      <div className="admin-empty-title">{title}</div>
      {description && <div className="admin-empty-desc">{description}</div>}
      {action && <div className="admin-empty-action">{action}</div>}
    </div>
  );
}

export function AdminLoadingSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="admin-skeleton-list">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="admin-skeleton admin-skeleton-row" />
      ))}
    </div>
  );
}

export function AdminFilterChip({
  active,
  onClick,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      className={`admin-filter-chip ${active ? "admin-filter-chip-active" : ""}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
