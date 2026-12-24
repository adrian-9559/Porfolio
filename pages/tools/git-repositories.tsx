"use client";
import Head from "next/head";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import DefaultLayout from "@/layouts/default";
import Seo from "@/components/Seo";
import {
  repositoryService,
  type Analytics,
  type Branch,
  type Commit,
  type CreateRepoInput,
  type GitRepository,
  type GraphData,
  type Provider,
} from "@/services/repositoryService";
import { useAuthStore } from "@/store/authStore";
import { useLocaleStore } from "@/store/localeStore";
import { useT } from "@/hooks/useT";

// ── Paleta por proveedor ──────────────────────────────────────────────────────
const PROVIDER_COLOR: Record<Provider, string> = {
  github: "#24292e",
  gitlab: "#e24329",
  bitbucket: "#0052cc",
};

const PROVIDER_LABEL: Record<Provider, string> = {
  github: "GitHub",
  gitlab: "GitLab",
  bitbucket: "Bitbucket",
};

function relativeTime(iso: string, locale: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const fmt = new Intl.RelativeTimeFormat(locale, {
    style: "short",
    numeric: "auto",
  });
  const s = Math.floor(diff / 1000);

  if (s < 60) return fmt.format(-Math.max(s, 0), "second");
  const m = Math.floor(s / 60);

  if (m < 60) return fmt.format(-m, "minute");
  const h = Math.floor(m / 60);

  if (h < 24) return fmt.format(-h, "hour");
  const d = Math.floor(h / 24);

  if (d < 30) return fmt.format(-d, "day");

  return fmt.format(-Math.floor(d / 30), "month");
}

function shortSha(sha: string) {
  return sha.slice(0, 7);
}

const BRANCH_COLORS = [
  "#2f9eff",
  "#f47067",
  "#57ab5a",
  "#d29922",
  "#a371f7",
  "#f78166",
  "#39d353",
  "#e3b341",
  "#79c0ff",
];

// ── Git graph SVG ─────────────────────────────────────────────────────────────
function GitGraph({ data }: { data: GraphData }) {
  const ROW_H = 36;
  const COL_W = 18;
  const PAD_LEFT = 12;
  const PAD_TOP = 18;

  const branchIndex: Record<string, number> = {};

  data.branches.forEach((b, i) => {
    branchIndex[b] = i;
  });

  const commitPositions: Record<string, { x: number; y: number; col: number }> =
    {};

  data.commits.forEach((c, i) => {
    const col = branchIndex[c.branch] ?? 0;

    commitPositions[c.sha] = {
      x: PAD_LEFT + col * COL_W,
      y: PAD_TOP + i * ROW_H,
      col,
    };
  });

  const maxCol = Math.max(0, ...Object.values(branchIndex));
  const width = PAD_LEFT + (maxCol + 1) * COL_W + 8;
  const height = PAD_TOP + data.commits.length * ROW_H;

  return (
    <svg className="flex-shrink-0" height={height} width={width}>
      {data.commits.map((c) => {
        const pos = commitPositions[c.sha];

        if (!pos) return null;

        return c.parents.map((p) => {
          const ppos = commitPositions[p];

          if (!ppos) return null;
          const color = BRANCH_COLORS[pos.col % BRANCH_COLORS.length] ?? "#888";

          return (
            <path
              key={`${c.sha}-${p}`}
              d={
                pos.col === ppos.col
                  ? `M ${pos.x} ${pos.y} L ${ppos.x} ${ppos.y}`
                  : `M ${pos.x} ${pos.y} Q ${pos.x} ${(pos.y + ppos.y) / 2} ${ppos.x} ${ppos.y}`
              }
              fill="none"
              stroke={color}
              strokeWidth="2"
            />
          );
        });
      })}
      {data.commits.map((c) => {
        const pos = commitPositions[c.sha];

        if (!pos) return null;
        const color = BRANCH_COLORS[pos.col % BRANCH_COLORS.length] ?? "#888";

        return (
          <circle
            key={c.sha}
            cx={pos.x}
            cy={pos.y}
            fill={color}
            r={5}
            stroke="var(--bg-card)"
            strokeWidth="2"
          />
        );
      })}
    </svg>
  );
}

// ── Avatar / iniciales ────────────────────────────────────────────────────────
function Avatar({
  name,
  avatarUrl,
  size = 24,
}: {
  name: string;
  avatarUrl: string | null;
  size?: number;
}) {
  if (avatarUrl) {
    return (
      <img
        alt={name}
        className="flex-shrink-0 rounded-full"
        height={size}
        src={avatarUrl}
        width={size}
      />
    );
  }
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <span
      aria-hidden="true"
      className="flex flex-shrink-0 items-center justify-center rounded-full bg-[var(--accent-light)] font-semibold text-[var(--accent)]"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {initials}
    </span>
  );
}

// ── Modal: conectar repositorio ───────────────────────────────────────────────
function AddRepoModal({
  onClose,
  onAdded,
}: {
  onClose: () => void;
  onAdded: (r: GitRepository) => void;
}) {
  const { t } = useT();
  const [form, setForm] = useState<CreateRepoInput>({
    name: "",
    provider: "github",
    repository_url: "",
    default_branch: "main",
    access_token: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const repo = await repositoryService.create({
        ...form,
        access_token: form.access_token?.trim() || undefined,
        default_branch: form.default_branch?.trim() || "main",
      });

      onAdded(repo);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t("gitmgr.addError"));
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    "w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] shadow-sm transition-all placeholder:text-[var(--text-muted)] hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/25 [color-scheme:light_dark]";
  const labelCls =
    "text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <button
        aria-label={t("gitmgr.cancel")}
        className="absolute inset-0 bg-black/45 backdrop-blur-sm"
        type="button"
        onClick={onClose}
      />
      <div
        aria-labelledby="gitmgr-modal-title"
        aria-modal="true"
        className="relative w-full max-w-md rounded-3xl border border-[var(--border-default)] bg-[var(--bg-card)] p-6 shadow-2xl"
        role="dialog"
      >
        <h2
          className="mb-5 text-lg font-black text-[var(--text-primary)]"
          id="gitmgr-modal-title"
          style={{ letterSpacing: "-0.02em" }}
        >
          {t("gitmgr.modalTitle")}
        </h2>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-1.5">
            <label className={labelCls} htmlFor="gitmgr-name">
              {t("gitmgr.fName")} *
            </label>
            <input
              required
              className={inputCls}
              id="gitmgr-name"
              placeholder="mi-portfolio"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className={labelCls} htmlFor="gitmgr-provider">
              {t("gitmgr.fProvider")}
            </label>
            <select
              className={inputCls}
              id="gitmgr-provider"
              value={form.provider}
              onChange={(e) =>
                setForm((f) => ({ ...f, provider: e.target.value as Provider }))
              }
            >
              <option value="github">GitHub</option>
              <option value="gitlab">GitLab</option>
              <option value="bitbucket">Bitbucket</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className={labelCls} htmlFor="gitmgr-url">
              {t("gitmgr.fUrl")} *
            </label>
            <input
              required
              className={inputCls}
              id="gitmgr-url"
              placeholder="https://github.com/usuario/repo"
              type="url"
              value={form.repository_url}
              onChange={(e) =>
                setForm((f) => ({ ...f, repository_url: e.target.value }))
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className={labelCls} htmlFor="gitmgr-branch">
                {t("gitmgr.fBranch")}
              </label>
              <input
                className={inputCls}
                id="gitmgr-branch"
                placeholder="main"
                value={form.default_branch}
                onChange={(e) =>
                  setForm((f) => ({ ...f, default_branch: e.target.value }))
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelCls} htmlFor="gitmgr-token">
                {t("gitmgr.fToken")}
              </label>
              <input
                autoComplete="off"
                className={inputCls}
                id="gitmgr-token"
                placeholder="ghp_…"
                type="password"
                value={form.access_token}
                onChange={(e) =>
                  setForm((f) => ({ ...f, access_token: e.target.value }))
                }
              />
            </div>
          </div>
          {error && (
            <p
              className="text-sm font-medium text-red-600 dark:text-red-400"
              role="alert"
            >
              {error}
            </p>
          )}
          <div className="mt-1 flex gap-3">
            <button
              className="flex-1 rounded-full border border-[var(--border-default)] py-2.5 text-sm font-bold text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
              type="button"
              onClick={onClose}
            >
              {t("gitmgr.cancel")}
            </button>
            <button
              className="ds-btn-primary flex-1 justify-center disabled:cursor-not-allowed disabled:opacity-60"
              disabled={saving}
              type="submit"
            >
              {saving ? t("gitmgr.connecting") : t("gitmgr.connect")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Dashboard de un repositorio ───────────────────────────────────────────────
type DashTab = "overview" | "branches" | "commits" | "graph" | "analytics";

function RepoDashboard({
  repo,
  onBack,
}: {
  repo: GitRepository;
  onBack: () => void;
}) {
  const { t } = useT();
  const locale = useLocaleStore((s) => s.locale);
  const [tab, setTab] = useState<DashTab>("overview");
  const [branches, setBranches] = useState<Branch[]>([]);
  const [commits, setCommits] = useState<Commit[]>([]);
  const [graph, setGraph] = useState<GraphData | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [selectedBranch, setSelectedBranch] = useState(repo.default_branch);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(
    async (tabToLoad: DashTab) => {
      setLoading(true);
      setError("");
      try {
        if (tabToLoad === "overview" || tabToLoad === "branches") {
          setBranches(await repositoryService.getBranches(repo.id));
        }
        if (tabToLoad === "overview" || tabToLoad === "commits") {
          setCommits(
            await repositoryService.getCommits(repo.id, selectedBranch, 30, 1),
          );
        }
        if (tabToLoad === "graph") {
          setGraph(await repositoryService.getGraph(repo.id));
        }
        if (tabToLoad === "analytics") {
          setAnalytics(await repositoryService.getAnalytics(repo.id));
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : t("gitmgr.loadError"));
      } finally {
        setLoading(false);
      }
    },
    [repo.id, selectedBranch, t],
  );

  useEffect(() => {
    void load(tab);
  }, [tab, load]);

  const tabs: { id: DashTab; label: string }[] = [
    { id: "overview", label: t("gitmgr.tabOverview") },
    { id: "branches", label: t("gitmgr.tabBranches") },
    { id: "commits", label: t("gitmgr.tabCommits") },
    { id: "graph", label: t("gitmgr.tabGraph") },
    { id: "analytics", label: t("gitmgr.tabAnalytics") },
  ];

  const tabCls = (id: DashTab) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition-all ${
      tab === id
        ? "bg-[var(--accent)] text-[var(--text-interactive)] shadow-sm"
        : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
    }`;
  const panelCls =
    "overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)]";
  const muted = "text-[var(--text-muted)]";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <button
          aria-label={t("gitmgr.backAria")}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-default)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          type="button"
          onClick={onBack}
        >
          <svg
            aria-hidden="true"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 16 16"
          >
            <path d="M10 12L6 8l4-4" />
          </svg>
        </button>
        <span
          aria-hidden="true"
          className="h-3 w-3 rounded-full"
          style={{ background: PROVIDER_COLOR[repo.provider] }}
        />
        <h2
          className="text-xl font-black text-[var(--text-primary)]"
          style={{ letterSpacing: "-0.02em" }}
        >
          {repo.name}
        </h2>
        <span className="ds-badge ds-badge-accent">
          {PROVIDER_LABEL[repo.provider]}
        </span>
        <a
          className="ml-auto inline-flex items-center gap-1 text-sm font-bold text-[var(--accent)] transition-colors hover:text-[var(--accent-hover)]"
          href={repo.repository_url}
          rel="noopener noreferrer"
          target="_blank"
        >
          {t("gitmgr.openRepo")} ↗
        </a>
      </div>

      <div
        className="flex w-fit max-w-full flex-wrap gap-1 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-1.5"
        role="tablist"
      >
        {tabs.map((tabItem) => (
          <button
            key={tabItem.id}
            aria-pressed={tab === tabItem.id}
            className={tabCls(tabItem.id)}
            type="button"
            onClick={() => setTab(tabItem.id)}
          >
            {tabItem.label}
          </button>
        ))}
      </div>

      {error && (
        <div
          className="flex flex-wrap items-center gap-3 rounded-xl border border-red-300 bg-red-50 px-4 py-3 dark:border-red-800/50 dark:bg-red-950/30"
          role="alert"
        >
          <p className="flex-1 text-sm font-medium text-red-700 dark:text-red-400">
            {error}
          </p>
          <button
            className="text-sm font-bold text-red-700 underline dark:text-red-300"
            type="button"
            onClick={() => void load(tab)}
          >
            {t("gitmgr.retry")}
          </button>
        </div>
      )}
      {loading && (
        <div className={`flex items-center gap-2 text-sm ${muted}`}>
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          {t("gitmgr.loadingData")}
        </div>
      )}

      {tab === "overview" && !loading && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                label: t("gitmgr.statBranches"),
                value: String(branches.length),
              },
              {
                label: t("gitmgr.statDefaultBranch"),
                value: repo.default_branch,
              },
              {
                label: t("gitmgr.statProvider"),
                value: PROVIDER_LABEL[repo.provider],
              },
              {
                label: t("gitmgr.statAdded"),
                value: relativeTime(repo.created_at, locale),
              },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-4"
              >
                <p className={`mb-1 text-xs ${muted}`}>{s.label}</p>
                <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                  {s.value}
                </p>
              </div>
            ))}
          </div>
          <div className={panelCls}>
            <div className="border-b border-[var(--border-default)] px-5 py-4">
              <p className="text-sm font-bold text-[var(--text-primary)]">
                {t("gitmgr.recentCommits")}
              </p>
            </div>
            {commits.length === 0 ? (
              <p className={`px-5 py-8 text-center text-sm ${muted}`}>
                {t("gitmgr.noCommits")}
              </p>
            ) : (
              commits.slice(0, 5).map((c) => (
                <div
                  key={c.sha}
                  className="flex items-start gap-3 border-b border-[var(--border-default)] px-5 py-3 last:border-0"
                >
                  <Avatar
                    avatarUrl={c.author.avatar_url}
                    name={c.author.name}
                    size={28}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-[var(--text-primary)]">
                      {c.message}
                    </p>
                    <p className={`text-xs ${muted}`}>
                      {c.author.name} · {relativeTime(c.date, locale)}
                    </p>
                  </div>
                  <code
                    className={`flex-shrink-0 font-mono text-[10px] ${muted}`}
                  >
                    {shortSha(c.sha)}
                  </code>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "branches" && !loading && (
        <div className={panelCls}>
          {branches.length === 0 ? (
            <p className={`px-5 py-8 text-center text-sm ${muted}`}>
              {t("gitmgr.noBranches")}
            </p>
          ) : (
            branches.map((b) => (
              <div
                key={b.name}
                className="flex items-center gap-3 border-b border-[var(--border-default)] px-5 py-3.5 last:border-0"
              >
                <svg
                  aria-hidden="true"
                  className={`h-4 w-4 flex-shrink-0 ${muted}`}
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  viewBox="0 0 16 16"
                >
                  <path d="M5 3v7a3 3 0 0 0 6 0V7a2 2 0 1 1 2 0" />
                  <circle cx="5" cy="3" r="1.5" />
                  <circle cx="5" cy="13" r="1.5" />
                </svg>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                      {b.name}
                    </p>
                    {b.is_default && (
                      <span className="flex-shrink-0 rounded bg-[var(--accent-light)] px-1.5 py-0.5 text-[9px] font-bold text-[var(--accent)]">
                        {t("gitmgr.defaultBadge")}
                      </span>
                    )}
                  </div>
                  {b.last_commit && (
                    <p className={`truncate text-xs ${muted}`}>
                      {b.last_commit.message} · {b.last_commit.author} ·{" "}
                      {relativeTime(b.last_commit.date, locale)}
                    </p>
                  )}
                </div>
                {b.last_commit && (
                  <code
                    className={`flex-shrink-0 font-mono text-[10px] ${muted}`}
                  >
                    {shortSha(b.last_commit.sha)}
                  </code>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === "commits" && !loading && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <select
                aria-label={t("gitmgr.tabBranches")}
                className="appearance-none rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] py-2.5 pl-4 pr-10 text-sm font-semibold text-[var(--text-primary)] shadow-sm transition-all hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/25 [color-scheme:light_dark]"
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
              >
                {branches.map((b) => (
                  <option key={b.name} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M6 9l6 6 6-6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </div>
            <button
              className="rounded-xl border border-[var(--border-default)] px-4 py-2.5 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
              type="button"
              onClick={() => void load("commits")}
            >
              {t("gitmgr.reload")}
            </button>
          </div>
          <div className={panelCls}>
            {commits.length === 0 ? (
              <p className={`px-5 py-8 text-center text-sm ${muted}`}>
                {t("gitmgr.noCommits")}
              </p>
            ) : (
              commits.map((c) => (
                <a
                  key={c.sha}
                  className="group flex items-start gap-3 border-b border-[var(--border-default)] px-5 py-3.5 transition-colors last:border-0 hover:bg-[var(--bg-hover)]"
                  href={c.url}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <Avatar
                    avatarUrl={c.author.avatar_url}
                    name={c.author.name}
                    size={32}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
                      {c.message}
                    </p>
                    <p className={`mt-0.5 text-xs ${muted}`}>
                      {c.author.name} · {relativeTime(c.date, locale)}
                    </p>
                  </div>
                  <code
                    className={`flex-shrink-0 pt-0.5 font-mono text-[10px] ${muted}`}
                  >
                    {shortSha(c.sha)}
                  </code>
                </a>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "graph" && !loading && graph && (
        <div className={panelCls}>
          <div className="flex flex-wrap items-center gap-3 border-b border-[var(--border-default)] px-5 py-4">
            <p className="text-sm font-bold text-[var(--text-primary)]">
              {t("gitmgr.graphTitle")}
            </p>
            <div className="ml-auto flex flex-wrap items-center gap-3">
              {graph.branches.slice(0, 5).map((b, i) => (
                <span
                  key={b}
                  className={`flex items-center gap-1.5 text-xs ${muted}`}
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full"
                    style={{
                      background: BRANCH_COLORS[i % BRANCH_COLORS.length],
                    }}
                  />
                  {b}
                </span>
              ))}
            </div>
          </div>
          <div className="overflow-auto p-4">
            <div className="flex">
              <GitGraph data={graph} />
              <div className="min-w-0 flex-1">
                {graph.commits.map((c) => (
                  <div key={c.sha} className="flex h-9 items-center gap-3 px-3">
                    <p className="min-w-0 flex-1 truncate text-sm text-[var(--text-primary)]">
                      {c.message}
                    </p>
                    <span className={`flex-shrink-0 text-xs ${muted}`}>
                      {c.author}
                    </span>
                    <code
                      className={`flex-shrink-0 font-mono text-[10px] ${muted}`}
                    >
                      {shortSha(c.sha)}
                    </code>
                    <span className={`flex-shrink-0 text-xs ${muted}`}>
                      {relativeTime(c.date, locale)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "analytics" && !loading && analytics && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                label: t("gitmgr.totalCommits"),
                value: analytics.total_commits,
              },
              {
                label: t("gitmgr.activeBranches"),
                value: analytics.active_branches,
              },
              {
                label: t("gitmgr.contributors"),
                value: analytics.contributors,
              },
              {
                label: t("gitmgr.commits30d"),
                value: analytics.commits_by_day
                  .slice(-30)
                  .reduce((s, d) => s + d.count, 0),
              },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-4"
              >
                <p className={`mb-1 text-xs ${muted}`}>{s.label}</p>
                <p className="text-2xl font-black text-[var(--text-primary)]">
                  {s.value}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5">
            <p className="mb-4 text-sm font-bold text-[var(--text-primary)]">
              {t("gitmgr.activityTitle")}
            </p>
            {(() => {
              const days = analytics.commits_by_day.slice(-30);
              const maxVal = Math.max(1, ...days.map((d) => d.count));

              return (
                <div className="flex h-20 items-end gap-1">
                  {days.map((d) => (
                    <div
                      key={d.date}
                      className="group relative flex flex-1 flex-col items-center gap-1"
                    >
                      <div
                        className="w-full rounded-sm bg-[var(--accent)] opacity-70 transition-opacity group-hover:opacity-100"
                        style={{
                          height: `${(d.count / maxVal) * 64}px`,
                          minHeight: d.count > 0 ? 2 : 0,
                        }}
                      />
                      <div className="absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded bg-[var(--accent)] px-2 py-1 text-[10px] font-bold text-[var(--text-interactive)] group-hover:block">
                        {d.date}: {d.count}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>

          <div className={panelCls}>
            <div className="border-b border-[var(--border-default)] px-5 py-4">
              <p className="text-sm font-bold text-[var(--text-primary)]">
                {t("gitmgr.monthlyTitle")}
              </p>
            </div>
            {analytics.commits_by_month
              .slice(-6)
              .reverse()
              .map((m) => {
                const maxM = Math.max(
                  1,
                  ...analytics.commits_by_month.map((x) => x.count),
                );

                return (
                  <div
                    key={m.month}
                    className="flex items-center gap-4 border-b border-[var(--border-default)] px-5 py-3 last:border-0"
                  >
                    <p className={`w-20 flex-shrink-0 text-sm ${muted}`}>
                      {m.month}
                    </p>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--bg-surface)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent)]"
                        style={{ width: `${(m.count / maxM) * 100}%` }}
                      />
                    </div>
                    <p className="w-8 flex-shrink-0 text-right text-sm font-bold text-[var(--text-primary)]">
                      {m.count}
                    </p>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Tarjeta de repositorio (sin botones anidados) ─────────────────────────────
function RepoCard({
  repo,
  onSelect,
  onDelete,
}: {
  repo: GitRepository;
  onSelect: () => void;
  onDelete: () => void;
}) {
  const { t } = useT();
  const locale = useLocaleStore((s) => s.locale);

  return (
    <article className="group flex items-start gap-3 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5 transition-all hover:border-[var(--border-hover)] hover:shadow-lg">
      <button
        aria-label={`${t("gitmgr.openRepo")}: ${repo.name}`}
        className="flex min-w-0 flex-1 items-start gap-3 text-left"
        type="button"
        onClick={onSelect}
      >
        <span
          aria-hidden="true"
          className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl text-sm font-black text-white"
          style={{ background: PROVIDER_COLOR[repo.provider] }}
        >
          {repo.provider[0]?.toUpperCase()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
            {repo.name}
          </span>
          <span className="mt-0.5 block truncate text-xs text-[var(--text-secondary)]">
            {repo.repository_url}
          </span>
          <span className="mt-2 flex flex-wrap items-center gap-2">
            <span className="ds-badge ds-badge-accent">
              {PROVIDER_LABEL[repo.provider]}
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">
              {repo.default_branch}
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">
              {t("gitmgr.addedLabel")} {relativeTime(repo.created_at, locale)}
            </span>
          </span>
        </span>
      </button>
      <button
        aria-label={`${t("gitmgr.removeRepo")}: ${repo.name}`}
        className="flex-shrink-0 rounded-lg p-1.5 text-[var(--text-muted)] opacity-0 transition-all hover:bg-red-50 hover:text-red-500 focus:opacity-100 group-hover:opacity-100 dark:hover:bg-red-950/30"
        type="button"
        onClick={onDelete}
      >
        <svg
          aria-hidden="true"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
          viewBox="0 0 16 16"
        >
          <path d="M2 4h12M6 4V2h4v2M5 4l1 10h4l1-10" />
        </svg>
      </button>
    </article>
  );
}

// ── Página principal ──────────────────────────────────────────────────────────
export default function GitRepositoriesPage() {
  const { t } = useT();
  const { isAuthenticated, loadingAuth } = useAuthStore();
  const [repos, setRepos] = useState<GitRepository[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [selected, setSelected] = useState<GitRepository | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");
  const [filterProvider, setFilterProvider] = useState<Provider | "all">("all");

  useEffect(() => {
    if (loadingAuth) return;
    if (!isAuthenticated) {
      setLoading(false);

      return;
    }
    let cancelled = false;

    setLoading(true);
    setListError("");
    repositoryService
      .list()
      .then((data) => {
        if (!cancelled) setRepos(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setListError(
            err instanceof Error ? err.message : t("gitmgr.listError"),
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, loadingAuth, reloadKey]);

  const filtered = repos.filter(
    (r) =>
      (filterProvider === "all" || r.provider === filterProvider) &&
      r.name.toLowerCase().includes(search.toLowerCase()),
  );

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(t("gitmgr.removeConfirm", { name }))) return;
    try {
      await repositoryService.delete(id);
      setRepos((prev) => prev.filter((r) => r.id !== id));
    } catch (err: unknown) {
      setListError(err instanceof Error ? err.message : t("gitmgr.listError"));
    }
  };

  const breadcrumb = (
    <nav
      aria-label="Breadcrumb"
      className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]"
    >
      <Link
        className="no-underline transition-colors hover:text-[var(--text-primary)]"
        href="/tools"
      >
        {t("tools.header")}
      </Link>
      <span aria-hidden="true">/</span>
      <span
        aria-current="page"
        className="font-medium text-[var(--text-secondary)]"
      >
        {t("gitmgr.title")}
      </span>
    </nav>
  );

  if (loadingAuth) {
    return (
      <DefaultLayout>
        <Seo description={t("gitmgr.subtitle")} title={t("gitmgr.title")} />
        <div
          className="flex items-center justify-center gap-2 py-24 text-sm text-[var(--text-muted)]"
          role="status"
        >
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          {t("gitmgr.loadingSession")}
        </div>
      </DefaultLayout>
    );
  }

  if (!isAuthenticated) {
    return (
      <DefaultLayout>
        <Seo description={t("gitmgr.subtitle")} title={t("gitmgr.title")} />
        {breadcrumb}
        <div className="mx-auto max-w-lg rounded-3xl border border-[var(--border-default)] bg-[var(--bg-card)] p-8 text-center shadow-sm sm:p-10">
          <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent-light)]">
            <svg
              aria-hidden="true"
              className="h-8 w-8 text-[var(--accent)]"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
            >
              <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
            </svg>
          </span>
          <h1
            className="text-2xl font-black text-[var(--text-primary)]"
            style={{ letterSpacing: "-0.02em" }}
          >
            {t("gitmgr.signinTitle")}
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
            {t("gitmgr.signinDesc")}
          </p>
          <p className="mt-4 text-xs text-[var(--text-muted)]">
            {t("gitmgr.signinHint")}
          </p>
        </div>
      </DefaultLayout>
    );
  }

  return (
    <DefaultLayout>
      <Seo description={t("gitmgr.subtitle")} title={t("gitmgr.title")} />
      <Head>
        <meta content="summary_large_image" name="twitter:card" />
      </Head>
      {breadcrumb}

      {selected ? (
        <RepoDashboard repo={selected} onBack={() => setSelected(null)} />
      ) : (
        <>
          <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="ds-section-label">{t("gitmgr.title")}</span>
              <h1
                className="mt-2 text-3xl font-black text-[var(--text-primary)] md:text-4xl"
                style={{ letterSpacing: "-0.03em" }}
              >
                {t("gitmgr.header")}
              </h1>
              <p className="mt-2 max-w-xl text-sm text-[var(--text-secondary)]">
                {t("gitmgr.subtitle")}
              </p>
            </div>
            <button
              className="ds-btn-primary flex-shrink-0"
              type="button"
              onClick={() => setShowAdd(true)}
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 16 16"
              >
                <path d="M8 2v12M2 8h12" strokeLinecap="round" />
              </svg>
              {t("gitmgr.connectRepo")}
            </button>
          </div>

          <div className="mb-6 flex flex-wrap items-center gap-3">
            <div className="relative w-full max-w-sm flex-1">
              <svg
                aria-hidden="true"
                className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
              </svg>
              <input
                aria-label={t("gitmgr.searchPlaceholder")}
                className="w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-4 text-sm text-[var(--text-primary)] shadow-sm transition-all placeholder:text-[var(--text-muted)] hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/25"
                placeholder={t("gitmgr.searchPlaceholder")}
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="relative">
              <select
                aria-label={t("gitmgr.fProvider")}
                className="appearance-none rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] py-2.5 pl-4 pr-10 text-sm font-semibold text-[var(--text-primary)] shadow-sm transition-all hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/25 [color-scheme:light_dark]"
                value={filterProvider}
                onChange={(e) =>
                  setFilterProvider(e.target.value as Provider | "all")
                }
              >
                <option value="all">{t("gitmgr.allProviders")}</option>
                <option value="github">GitHub</option>
                <option value="gitlab">GitLab</option>
                <option value="bitbucket">Bitbucket</option>
              </select>
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M6 9l6 6 6-6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </div>
          </div>

          {listError && (
            <div
              className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-red-300 bg-red-50 px-4 py-3 dark:border-red-800/50 dark:bg-red-950/30"
              role="alert"
            >
              <p className="flex-1 text-sm font-medium text-red-700 dark:text-red-400">
                {listError}
              </p>
              <button
                className="text-sm font-bold text-red-700 underline dark:text-red-300"
                type="button"
                onClick={() => setReloadKey((k) => k + 1)}
              >
                {t("gitmgr.retry")}
              </button>
            </div>
          )}

          {loading ? (
            <div
              className="flex items-center gap-2 py-10 text-sm text-[var(--text-muted)]"
              role="status"
            >
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              {t("gitmgr.loadingRepos")}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-[var(--border-default)] px-6 py-20 text-center">
              <svg
                aria-hidden="true"
                className="h-10 w-10 text-[var(--text-muted)]"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1"
                viewBox="0 0 24 24"
              >
                <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
              </svg>
              <p className="text-sm font-bold text-[var(--text-primary)]">
                {search || filterProvider !== "all"
                  ? t("gitmgr.emptyFilterTitle")
                  : t("gitmgr.emptyTitle")}
              </p>
              {!search && filterProvider === "all" && (
                <button
                  className="text-sm font-bold text-[var(--accent)] transition-colors hover:text-[var(--accent-hover)]"
                  type="button"
                  onClick={() => setShowAdd(true)}
                >
                  {t("gitmgr.connectFirst")} →
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((r) => (
                <RepoCard
                  key={r.id}
                  repo={r}
                  onDelete={() => void handleDelete(r.id, r.name)}
                  onSelect={() => setSelected(r)}
                />
              ))}
            </div>
          )}
        </>
      )}

      {showAdd && (
        <AddRepoModal
          onAdded={(r) => {
            setRepos((prev) => [r, ...prev]);
            setShowAdd(false);
            setSelected(r);
          }}
          onClose={() => setShowAdd(false)}
        />
      )}
    </DefaultLayout>
  );
}
