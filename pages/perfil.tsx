"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/router";
import Link from "next/link";

import Seo from "@/components/Seo";
import DefaultLayout from "@/layouts/default";
import { useT } from "@/hooks/useT";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useAuth } from "@/hooks/useAuth";
import { allContent, contentHref } from "@/lib/blog/registry";
import ScrollReveal from "@/components/ui/ScrollReveal";

// ── Animated Counter ──────────────────────────────────────────────────────────

function AnimatedCounter({
  value,
  shouldAnimate,
}: {
  value: number;
  shouldAnimate: boolean;
}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!shouldAnimate) return;
    let start = 0;
    const step = (timestamp: number) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / 1200, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      setCount(Math.floor(eased * value));
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  }, [shouldAnimate, value]);

  return <span>{count}</span>;
}

// ── Iconos (SVG, trazo neutro heredado del contenedor) ───────────────────────

const iconProps = {
  fill: "none",
  stroke: "currentColor",
  viewBox: "0 0 24 24",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  strokeWidth: 1.8,
};

const GearIcon = (
  <svg aria-hidden="true" className="h-4 w-4" {...iconProps}>
    <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c-.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-2.572-1.065c-.426-1.756-2.924-1.756-3.35 0a1.724 1.724 0 00-2.573 1.066c-1.926.722-2.596 2.68-1.947 4.592M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const ArrowIcon = (
  <svg
    aria-hidden="true"
    className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)]"
    {...iconProps}
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

// ── Definición de servicios y acciones ────────────────────────────────────────

const servicesDef = (t: (k: string) => string) => [
  {
    id: "repositories",
    label: t("profile.serviceRepos"),
    desc: t("profile.serviceReposDesc"),
    href: "/dashboard?s=repositories",
    icon: (
      <svg aria-hidden="true" className="h-5 w-5" {...iconProps}>
        <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
      </svg>
    ),
  },
  {
    id: "agents",
    label: t("profile.serviceAgents"),
    desc: t("profile.serviceAgentsDesc"),
    href: "/dashboard?s=agents",
    icon: (
      <svg aria-hidden="true" className="h-5 w-5" {...iconProps}>
        <path d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    id: "tricount",
    label: t("profile.serviceTricount"),
    desc: t("profile.serviceTricountDesc"),
    href: "/dashboard?s=tricount",
    icon: (
      <svg aria-hidden="true" className="h-5 w-5" {...iconProps}>
        <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    id: "friends",
    label: t("profile.serviceFriends"),
    desc: t("profile.serviceFriendsDesc"),
    href: "/dashboard?s=friends",
    icon: (
      <svg aria-hidden="true" className="h-5 w-5" {...iconProps}>
        <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
  },
  {
    id: "notifications",
    label: t("profile.serviceNotifications"),
    desc: t("profile.serviceNotificationsDesc"),
    href: "/dashboard?s=notifications",
    icon: (
      <svg aria-hidden="true" className="h-5 w-5" {...iconProps}>
        <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 8.165 6 10.388 6 13v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
    ),
  },
];

const quickActionsDef = (t: (k: string) => string) => [
  {
    label: t("profile.panelBtn"),
    href: "/dashboard",
    icon: (
      <svg aria-hidden="true" className="h-4 w-4" {...iconProps}>
        <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    label: t("profile.configBtn"),
    href: "/configuracion",
    icon: GearIcon,
  },
  {
    label: t("nav.docs"),
    href: "/docs",
    icon: (
      <svg aria-hidden="true" className="h-4 w-4" {...iconProps}>
        <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
  },
];

const articles = allContent.filter((c) => c.type === "article").slice(0, 5);
const tutorials = allContent.filter((c) => c.type === "tutorial").slice(0, 5);
const tools = allContent.filter((c) => c.type === "tool").slice(0, 5);

// ── Página principal ──────────────────────────────────────────────────────────

export default function PerfilPage() {
  const { t } = useT();
  const { isAuthenticated, loadingAuth } = useRequireAuth();
  const { user, isAdmin } = useAuth();
  const router = useRouter();
  const SERVICES = servicesDef(t);
  const QUICK_ACTIONS = quickActionsDef(t);
  const statsRef = useRef<HTMLDivElement>(null);
  const [statsVisible, setStatsVisible] = useState(false);

  useEffect(() => {
    if (!statsRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStatsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );

    observer.observe(statsRef.current);

    return () => observer.disconnect();
    // Se re-ejecuta al autenticar: el div de stats solo existe tras el loading.
  }, [isAuthenticated, loadingAuth]);

  if (loadingAuth || !isAuthenticated) {
    return (
      <DefaultLayout>
        <Seo
          description="Gestiona tu perfil, preferencias y actividad en Porfolio."
          title="Mi Perfil"
        />
        <div className="flex justify-center py-20">
          <div className="ds-spinner" />
        </div>
      </DefaultLayout>
    );
  }

  const displayName =
    user?.profile?.full_name ?? user?.email ?? t("profile.fullName");
  const firstName = displayName.split(" ")[0];
  const initials = displayName.includes("@")
    ? displayName
        .split("@")[0]
        .replace(/[^A-Za-z]/g, "")
        .slice(0, 2)
        .toUpperCase() || "U"
    : displayName
        .split(/\s+/)
        .map((w: string) => w.replace(/^[^A-Za-zÀ-ÿ]+/, "")[0])
        .filter(Boolean)
        .join("")
        .slice(0, 2)
        .toUpperCase() || "U";
  const memberSince = (user as { created_at?: string })?.created_at
    ? new Date(
        (user as { created_at?: string }).created_at as string,
      ).getFullYear()
    : new Date().getFullYear();

  const stats = [
    {
      label: t("profile.statArticles"),
      value: allContent.filter((c) => c.type === "article").length,
    },
    {
      label: t("profile.statTutorials"),
      value: allContent.filter((c) => c.type === "tutorial").length,
    },
    {
      label: t("profile.statTools"),
      value: allContent.filter((c) => c.type === "tool").length,
    },
    {
      label: t("profile.statServices"),
      value: SERVICES.length,
    },
  ];

  return (
    <DefaultLayout>
      <Seo
        description="Gestiona tu perfil, preferencias y actividad en Porfolio."
        title="Mi Perfil"
      />
      <div className="mx-auto w-full max-w-5xl space-y-10 py-2">
        {/* Migas de pan */}
        <ScrollReveal>
          <nav
            aria-label="breadcrumb"
            className="flex items-center gap-2 text-[13px]"
          >
            <Link
              className="text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] no-underline"
              href="/dashboard"
            >
              {t("profile.panelBtn")}
            </Link>
            <span aria-hidden="true" className="text-[var(--text-muted)]">
              /
            </span>
            <span className="font-semibold text-[var(--text-primary)]">
              {t("profile.title")}
            </span>
          </nav>
        </ScrollReveal>

        {/* Identidad */}
        <ScrollReveal>
          <section className="ds-card p-6 sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-3xl border border-[var(--border-default)] bg-[var(--bg-surface)] text-3xl font-black tracking-tight text-[var(--text-primary)]">
                {user?.profile?.avatar_url ? (
                  <img
                    alt=""
                    className="h-full w-full object-cover"
                    src={user.profile.avatar_url}
                  />
                ) : (
                  initials
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  {isAdmin && (
                    <span className="ds-badge border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)]">
                      {t("admin.adminBadge")}
                    </span>
                  )}
                  <span className="ds-badge border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[var(--color-success)]"
                    />
                    {t("profile.activeBadge")}
                  </span>
                </div>
                <h1
                  className="truncate text-3xl font-black text-[var(--text-primary)]"
                  style={{ letterSpacing: "-0.02em" }}
                >
                  {t("profile.greeting", { name: firstName })}
                </h1>
                <p className="mt-1 break-all text-sm text-[var(--text-secondary)]">
                  {user?.email}
                </p>
                <p className="mt-0.5 text-[13px] text-[var(--text-muted)]">
                  {t("profile.memberSince", { year: memberSince })}
                </p>
              </div>

              <div className="flex shrink-0 sm:items-end">
                <button
                  className="ds-btn-primary"
                  type="button"
                  onClick={() => router.push("/configuracion")}
                >
                  {GearIcon}
                  {t("profile.editProfile")}
                </button>
              </div>
            </div>

            {/* Cifras del portfolio */}
            <div
              ref={statsRef}
              className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 border-t border-[var(--border-default)] pt-6 md:grid-cols-4"
            >
              {stats.map((s) => (
                <div key={s.label}>
                  <p
                    className="text-3xl font-black tabular-nums text-[var(--text-primary)]"
                    style={{ letterSpacing: "-0.02em" }}
                  >
                    <AnimatedCounter
                      shouldAnimate={statsVisible}
                      value={s.value}
                    />
                  </p>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </ScrollReveal>

        {/* Servicios */}
        <ScrollReveal>
          <section>
            <h2 className="text-lg font-black text-[var(--text-primary)]">
              {t("profile.services")}
            </h2>
            <div className="ds-card mt-4 divide-y divide-[var(--border-default)] overflow-hidden">
              {SERVICES.map((s) => (
                <Link
                  key={s.id}
                  className="group flex items-center gap-4 px-5 py-4 no-underline transition-colors hover:bg-[var(--bg-surface)] sm:px-6"
                  href={s.href}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]">
                    {s.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-bold text-[var(--text-primary)]">
                      {s.label}
                    </span>
                    <span className="mt-0.5 block text-sm leading-snug text-[var(--text-muted)]">
                      {s.desc}
                    </span>
                  </span>
                  {ArrowIcon}
                </Link>
              ))}
            </div>
          </section>
        </ScrollReveal>

        {/* Contenido y acciones */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
          <ScrollReveal>
            <section className="ds-card h-full p-6">
              <h2 className="text-lg font-black text-[var(--text-primary)]">
                {t("profile.contentTitle")}
              </h2>
              <div className="mt-5 space-y-7">
                <ContentGroup
                  href="/docs"
                  items={articles}
                  title={t("profile.statArticles")}
                />
                <ContentGroup
                  href="/docs"
                  items={tutorials}
                  title={t("profile.statTutorials")}
                />
                <ContentGroup
                  href="/tools"
                  items={tools}
                  title={t("profile.statTools")}
                />
              </div>
            </section>
          </ScrollReveal>

          <ScrollReveal delay={120}>
            <section className="ds-card flex h-full flex-col p-6">
              <h2 className="text-lg font-black text-[var(--text-primary)]">
                {t("profile.quickActions")}
              </h2>
              <div className="mt-4 flex flex-col gap-1">
                {QUICK_ACTIONS.map((a) => (
                  <Link
                    key={a.href}
                    className="group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-[var(--text-primary)] no-underline transition-colors hover:bg-[var(--bg-surface)]"
                    href={a.href}
                  >
                    <span className="text-[var(--text-secondary)]">
                      {a.icon}
                    </span>
                    <span className="flex-1">{a.label}</span>
                    {ArrowIcon}
                  </Link>
                ))}
              </div>
              <div className="h-6" />
              <button
                className="ds-btn-primary mt-auto w-full"
                type="button"
                onClick={() => router.push("/configuracion")}
              >
                {GearIcon}
                {t("profile.editProfile")}
              </button>
            </section>
          </ScrollReveal>
        </div>
      </div>
    </DefaultLayout>
  );
}

// ── Grupo de contenido ────────────────────────────────────────────────────────

function ContentGroup({
  title,
  items,
  href,
}: {
  title: string;
  items: typeof articles;
  href: string;
}) {
  const { t } = useT();

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--text-primary)]">
          {title}
        </h3>
        <Link
          className="shrink-0 text-[13px] font-semibold text-[var(--text-secondary)] underline decoration-[var(--border-hover)] underline-offset-4 transition-colors hover:text-[var(--text-primary)] no-underline"
          href={href}
        >
          {t("profile.viewAll")}
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-[var(--text-muted)]">—</p>
      ) : (
        <ul className="mt-2 divide-y divide-[var(--border-default)]">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                className="group flex items-center gap-3 py-2.5 no-underline"
                href={contentHref(item.type, item.slug)}
              >
                <span className="line-clamp-1 flex-1 text-sm text-[var(--text-secondary)] transition-colors group-hover:text-[var(--text-primary)]">
                  {item.title}
                </span>
                <span
                  aria-hidden="true"
                  className="shrink-0 text-[var(--text-muted)] transition-all group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)]"
                >
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
