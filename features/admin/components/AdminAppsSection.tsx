import { useState, useEffect, useRef } from "react";

import {
  AdminPageHeader,
  AdminPanel,
  AdminEmptyState,
  AdminLoadingSkeleton,
} from "./AdminShell";
import { relativeTime } from "./AdminShared";

import { useT } from "@/hooks/useT";
import {
  mobileAppService,
  type App,
  type MobileAppVersion,
} from "@/services/mobileAppService";
import { toRawGithubUrl } from "@/lib/githubUrl";

const BUILD_TYPES: Record<"android" | "ios", string[]> = {
  android: ["apk", "aab"],
  ios: ["ipa"],
};
const PLATFORM_LABELS: Record<string, string> = {
  android: "Android",
  ios: "iOS",
};
const BUILD_LABELS: Record<string, string> = {
  apk: "APK",
  aab: "AAB",
  ipa: "IPA",
};

function formatSize(bytes: number | null) {
  if (!bytes) return "—";
  if (bytes > 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;

  return `${(bytes / 1024).toFixed(0)} KB`;
}

// ── App Modal ─────────────────────────────────────────────────────────────────

interface AppModalProps {
  initial?: App;
  onClose: () => void;
  onSaved: (app: App) => void;
}

function AppModal({ initial, onClose, onSaved }: AppModalProps) {
  const { t } = useT();
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [iconEmoji, setIconEmoji] = useState(initial?.icon_emoji ?? "");
  const [accentColor, setAccentColor] = useState(
    initial?.accent_color ?? "#34c759",
  );
  const [isPublished, setIsPublished] = useState(initial?.is_published ?? true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError(t("admin.appNameRequired"));

      return;
    }
    if (!initial && !slug.trim()) {
      setError(t("admin.appSlugRequired"));

      return;
    }
    setLoading(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim() || undefined,
        icon_emoji: iconEmoji.trim() || undefined,
        accent_color: accentColor,
        is_published: isPublished,
      };
      const app = initial
        ? await mobileAppService.updateApp(initial.id, payload)
        : await mobileAppService.createApp({
            ...payload,
            slug: slug.trim(),
          } as any);

      onSaved(app);
      onClose();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : t("admin.saveError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-default)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between px-6 pt-5 pb-4"
          style={{ borderBottom: "1px solid var(--border-default)" }}
        >
          <h3
            className="text-base font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            {initial ? t("admin.editApp") : t("admin.newApp")}
          </h3>
          <button className="ds-btn-icon" onClick={onClose}>
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              viewBox="0 0 16 16"
            >
              <path d="M3 3l10 10M13 3L3 13" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <form className="px-6 py-5 flex flex-col gap-4" onSubmit={handleSubmit}>
          {!initial && (
            <div>
              <label
                className="block text-xs font-medium mb-1.5"
                style={{ color: "var(--text-secondary)" }}
              >
                {t("admin.appSlug")}{" "}
                <span style={{ color: "var(--color-danger)" }}>*</span>
              </label>
              <input
                className="ds-input w-full"
                placeholder={t("admin.appSlugPlaceholder")}
                value={slug}
                onChange={(e) =>
                  setSlug(
                    e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                  )
                }
              />
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label
                className="block text-xs font-medium mb-1.5"
                style={{ color: "var(--text-secondary)" }}
              >
                {t("admin.appName")}{" "}
                <span style={{ color: "var(--color-danger)" }}>*</span>
              </label>
              <input
                className="ds-input w-full"
                placeholder={t("admin.appNamePlaceholder")}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label
                className="block text-xs font-medium mb-1.5"
                style={{ color: "var(--text-secondary)" }}
              >
                {t("admin.appEmoji")}
              </label>
              <input
                className="ds-input w-full"
                placeholder={t("admin.appEmojiPlaceholder")}
                value={iconEmoji}
                onChange={(e) => setIconEmoji(e.target.value)}
              />
            </div>
            <div>
              <label
                className="block text-xs font-medium mb-1.5"
                style={{ color: "var(--text-secondary)" }}
              >
                {t("admin.appAccentColor")}
              </label>
              <div className="flex gap-2 items-center">
                <input
                  className="w-8 h-8 rounded-lg cursor-pointer"
                  style={{ border: "1px solid var(--border-default)" }}
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                />
                <input
                  className="ds-input flex-1"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                />
              </div>
            </div>
          </div>
          <div>
            <label
              className="block text-xs font-medium mb-1.5"
              style={{ color: "var(--text-secondary)" }}
            >
              {t("admin.appDescription")}
            </label>
            <textarea
              className="ds-input w-full resize-none"
              placeholder={t("admin.appDescriptionPlaceholder")}
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              checked={isPublished}
              className="rounded"
              type="checkbox"
              onChange={(e) => setIsPublished(e.target.checked)}
            />
            <span className="text-sm" style={{ color: "var(--text-primary)" }}>
              {t("admin.appPublished")}
            </span>
          </label>
          {error && (
            <p className="text-sm" style={{ color: "var(--color-danger)" }}>
              {error}
            </p>
          )}
          <div className="flex gap-2 pt-1">
            <button
              className="ds-btn-secondary flex-1"
              type="button"
              onClick={onClose}
            >
              {t("admin.cancel")}
            </button>
            <button
              className="ds-btn-primary flex-1"
              disabled={loading}
              type="submit"
            >
              {loading ? t("admin.saving") : t("admin.save")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Upload Version Modal ───────────────────────────────────────────────────────

interface UploadModalProps {
  apps: App[];
  preselectedAppId?: string;
  onClose: () => void;
  onUploaded: (v: MobileAppVersion) => void;
}

function UploadModal({
  apps,
  preselectedAppId,
  onClose,
  onUploaded,
}: UploadModalProps) {
  const { t } = useT();
  const [appId, setAppId] = useState(preselectedAppId ?? apps[0]?.id ?? "");
  const [platform, setPlatform] = useState<"android" | "ios">("android");
  const [buildType, setBuildType] = useState("apk");
  const [version, setVersion] = useState("");
  const [releaseNotes, setReleaseNotes] = useState("");
  const [sourceType, setSourceType] = useState<"url" | "file">("url");
  const [externalUrl, setExternalUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function handlePlatformChange(p: "android" | "ios") {
    setPlatform(p);
    setBuildType(BUILD_TYPES[p][0]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!appId) {
      setError(t("admin.appNameRequired"));

      return;
    }
    if (!version.trim()) {
      setError(t("admin.appNameRequired"));

      return;
    }
    if (sourceType === "url" && !externalUrl.trim()) {
      setError(t("admin.appNameRequired"));

      return;
    }
    if (sourceType === "file" && !file) {
      setError(t("admin.appNameRequired"));

      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();

      fd.append("app_id", appId);
      fd.append("version", version.trim());
      fd.append("platform", platform);
      fd.append("build_type", buildType);
      if (releaseNotes.trim()) fd.append("release_notes", releaseNotes.trim());
      if (sourceType === "url")
        fd.append("external_url", toRawGithubUrl(externalUrl));
      else if (file) fd.append("file", file);
      const v = await mobileAppService.uploadVersion(appId, fd);

      onUploaded(v);
      onClose();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : t("admin.uploadError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-default)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between px-6 pt-5 pb-4"
          style={{ borderBottom: "1px solid var(--border-default)" }}
        >
          <h3
            className="text-base font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            {t("admin.newVersion")}
          </h3>
          <button className="ds-btn-icon" onClick={onClose}>
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              viewBox="0 0 16 16"
            >
              <path d="M3 3l10 10M13 3L3 13" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <form className="px-6 py-5 flex flex-col gap-4" onSubmit={handleSubmit}>
          <div>
            <label
              className="block text-xs font-medium mb-1.5"
              style={{ color: "var(--text-secondary)" }}
            >
              {t("admin.appName")}{" "}
              <span style={{ color: "var(--color-danger)" }}>*</span>
            </label>
            <select
              className="ds-input w-full"
              value={appId}
              onChange={(e) => setAppId(e.target.value)}
            >
              {apps.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.icon_emoji ? `${a.icon_emoji} ` : ""}
                  {a.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                className="block text-xs font-medium mb-1.5"
                style={{ color: "var(--text-secondary)" }}
              >
                {t("admin.platform")}
              </label>
              <select
                className="ds-input w-full"
                value={platform}
                onChange={(e) =>
                  handlePlatformChange(e.target.value as "android" | "ios")
                }
              >
                <option value="android">Android</option>
                <option value="ios">iOS</option>
              </select>
            </div>
            <div>
              <label
                className="block text-xs font-medium mb-1.5"
                style={{ color: "var(--text-secondary)" }}
              >
                {t("admin.type")}
              </label>
              <select
                className="ds-input w-full"
                value={buildType}
                onChange={(e) => setBuildType(e.target.value)}
              >
                {BUILD_TYPES[platform].map((bt) => (
                  <option key={bt} value={bt}>
                    {BUILD_LABELS[bt]}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label
              className="block text-xs font-medium mb-1.5"
              style={{ color: "var(--text-secondary)" }}
            >
              {t("admin.version")}{" "}
              <span style={{ color: "var(--color-danger)" }}>*</span>
            </label>
            <input
              className="ds-input w-full"
              placeholder="1.0.0"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
            />
          </div>
          <div>
            <label
              className="block text-xs font-medium mb-1.5"
              style={{ color: "var(--text-secondary)" }}
            >
              {t("admin.uploadVersion")}
            </label>
            <div className="flex gap-2">
              {(["url", "file"] as const).map((st) => (
                <button
                  key={st}
                  className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${
                    sourceType === st
                      ? "admin-filter-chip-active"
                      : "admin-filter-chip"
                  }`}
                  type="button"
                  onClick={() => setSourceType(st)}
                >
                  {st === "url" ? t("admin.uploadVersion") : t("admin.upload")}
                </button>
              ))}
            </div>
          </div>
          {sourceType === "url" ? (
            <div>
              <label
                className="block text-xs font-medium mb-1.5"
                style={{ color: "var(--text-secondary)" }}
              >
                URL <span style={{ color: "var(--color-danger)" }}>*</span>
              </label>
              <input
                className="ds-input w-full"
                placeholder="https://github.com/user/repo/blob/main/android/app.apk"
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
              />
              {externalUrl.trim() && (
                <p
                  className="mt-1.5 text-xs truncate"
                  style={{ color: "var(--text-muted)" }}
                >
                  →{" "}
                  <span className="font-mono">
                    {toRawGithubUrl(externalUrl)}
                  </span>
                </p>
              )}
            </div>
          ) : (
            <div>
              <label
                className="block text-xs font-medium mb-1.5"
                style={{ color: "var(--text-secondary)" }}
              >
                {t("admin.uploadVersion")}{" "}
                <span style={{ color: "var(--color-danger)" }}>*</span>
              </label>
              <div
                className="w-full rounded-xl border-2 border-dashed px-4 py-4 text-center cursor-pointer transition-colors"
                style={{ borderColor: "var(--border-default)" }}
                onClick={() => fileRef.current?.click()}
              >
                {file ? (
                  <p
                    className="text-sm"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {file.name}{" "}
                    <span style={{ color: "var(--text-muted)" }}>
                      ({formatSize(file.size)})
                    </span>
                  </p>
                ) : (
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                    {t("admin.uploadVersion")}
                  </p>
                )}
              </div>
              <input
                ref={fileRef}
                accept=".apk,.aab,.ipa"
                className="hidden"
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </div>
          )}
          <div>
            <label
              className="block text-xs font-medium mb-1.5"
              style={{ color: "var(--text-secondary)" }}
            >
              {t("admin.uploadVersion")}{" "}
              <span
                className="font-normal"
                style={{ color: "var(--text-muted)" }}
              >
                {t("common.optional")}
              </span>
            </label>
            <textarea
              className="ds-input w-full resize-none"
              placeholder={t("admin.uploadVersion")}
              rows={2}
              value={releaseNotes}
              onChange={(e) => setReleaseNotes(e.target.value)}
            />
          </div>
          {error && (
            <p className="text-sm" style={{ color: "var(--color-danger)" }}>
              {error}
            </p>
          )}
          <div className="flex gap-2 pt-1">
            <button
              className="ds-btn-secondary flex-1"
              type="button"
              onClick={onClose}
            >
              {t("admin.cancel")}
            </button>
            <button
              className="ds-btn-primary flex-1"
              disabled={loading}
              type="submit"
            >
              {loading ? t("admin.uploading") : t("admin.uploadVersion")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Versions Panel ────────────────────────────────────────────────────────────

interface VersionsPanelProps {
  app: App;
  onClose: () => void;
  onUpload: () => void;
}

function VersionsPanel({ app, onClose, onUpload }: VersionsPanelProps) {
  const { t } = useT();
  const [versions, setVersions] = useState<MobileAppVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [activating, setActivating] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    mobileAppService
      .listVersions(app.slug)
      .then(setVersions)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [app.slug]);

  async function handleActivate(id: string) {
    setActivating(id);
    try {
      await mobileAppService.activateVersion(id);
      const updated = await mobileAppService.listVersions(app.slug);

      setVersions(updated);
    } catch {
      setError(t("admin.activateError"));
    } finally {
      setActivating(null);
    }
  }

  async function handleDelete(id: string) {
    setDeleting(id);
    try {
      await mobileAppService.deleteVersion(id);
      setVersions((v) => v.filter((x) => x.id !== id));
    } catch {
      setError(t("admin.deleteError"));
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden max-h-[80vh] flex flex-col"
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-default)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between px-6 pt-5 pb-4"
          style={{ borderBottom: "1px solid var(--border-default)" }}
        >
          <h3
            className="text-base font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            {app.icon_emoji && <span className="mr-2">{app.icon_emoji}</span>}
            {app.name} — {t("admin.versionsBtn")}
          </h3>
          <div className="flex items-center gap-2">
            <button
              className="ds-btn-primary text-xs px-3 py-1.5"
              onClick={onUpload}
            >
              <svg
                className="w-3 h-3"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
                viewBox="0 0 16 16"
              >
                <path d="M8 2v12M2 8h12" />
              </svg>
              Nueva versión
            </button>
            <button className="ds-btn-icon" onClick={onClose}>
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                viewBox="0 0 16 16"
              >
                <path d="M3 3l10 10M13 3L3 13" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
        <div className="overflow-auto flex-1">
          {error && (
            <p
              className="mx-6 my-3 text-sm"
              style={{ color: "var(--color-danger)" }}
            >
              {error}
            </p>
          )}
          {loading ? (
            <AdminLoadingSkeleton rows={4} />
          ) : versions.length === 0 ? (
            <AdminEmptyState
              description={t("admin.noVersionsHint")}
              title={t("admin.noVersions")}
            />
          ) : (
            <table className="w-full min-w-[680px] text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border-default)" }}>
                  {[
                    t("admin.version"),
                    t("admin.platform"),
                    t("admin.type"),
                    t("admin.size"),
                    t("admin.status"),
                    t("admin.date"),
                    "",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-xs font-semibold whitespace-nowrap"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {versions.map((v) => (
                  <tr
                    key={v.id}
                    className="last:border-0"
                    style={{ borderBottom: "1px solid var(--border-default)" }}
                  >
                    <td
                      className="px-4 py-3 font-mono text-xs"
                      style={{ color: "var(--text-primary)" }}
                    >
                      v{v.version}
                    </td>
                    <td
                      className="px-4 py-3"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {PLATFORM_LABELS[v.platform]}
                    </td>
                    <td className="px-4 py-3">
                      <span className="admin-badge">
                        {BUILD_LABELS[v.build_type]}
                      </span>
                    </td>
                    <td
                      className="px-4 py-3 text-xs"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {formatSize(v.file_size)}
                    </td>
                    <td className="px-4 py-3">
                      {v.is_active ? (
                        <span className="admin-badge admin-badge-success">
                          {t("admin.active")}
                        </span>
                      ) : (
                        <span
                          className="text-xs"
                          style={{ color: "var(--text-muted)" }}
                        >
                          {t("admin.inactive")}
                        </span>
                      )}
                    </td>
                    <td
                      className="px-4 py-3 text-xs"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {relativeTime(v.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        {!v.is_active && (
                          <button
                            className="ds-btn-primary text-xs px-2.5 py-1"
                            disabled={activating === v.id}
                            onClick={() => handleActivate(v.id)}
                          >
                            {activating === v.id ? "…" : t("admin.activate")}
                          </button>
                        )}
                        <button
                          className="ds-btn-danger text-xs px-2.5 py-1"
                          disabled={deleting === v.id}
                          onClick={() => handleDelete(v.id)}
                        >
                          {deleting === v.id ? "…" : t("admin.delete")}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main Section ──────────────────────────────────────────────────────────────

export function AdminAppsSection() {
  const { t } = useT();
  const [apps, setApps] = useState<App[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showNewApp, setShowNewApp] = useState(false);
  const [editingApp, setEditingApp] = useState<App | null>(null);
  const [versionsApp, setVersionsApp] = useState<App | null>(null);
  const [uploadForApp, setUploadForApp] = useState<App | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    mobileAppService
      .listApps()
      .then(setApps)
      .catch(() => setError(t("admin.mobileLoadError")))
      .finally(() => setLoading(false));
  }, []);

  async function handleDeleteApp(id: string) {
    setDeleting(id);
    try {
      await mobileAppService.deleteApp(id);
      setApps((prev) => prev.filter((a) => a.id !== id));
    } catch {
      setError(t("admin.deleteAppError"));
    } finally {
      setDeleting(null);
    }
  }

  function handleAppSaved(app: App) {
    setApps((prev) => {
      const idx = prev.findIndex((a) => a.id === app.id);

      return idx >= 0
        ? prev.map((a) => (a.id === app.id ? app : a))
        : [app, ...prev];
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        actions={
          <button
            className="ds-btn-primary"
            onClick={() => setShowNewApp(true)}
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="2"
              viewBox="0 0 16 16"
            >
              <path d="M8 2v12M2 8h12" />
            </svg>
            {t("admin.newApp")}
          </button>
        }
        description={t("admin.appsDesc")}
        title={t("admin.appsTitle")}
      />

      {error && (
        <div
          className="px-4 py-2.5 rounded-xl text-sm"
          style={{
            background: "var(--bg-hover)",
            color: "var(--color-danger)",
            border: "1px solid var(--color-danger)",
          }}
        >
          {error}
        </div>
      )}

      <AdminPanel>
        {loading ? (
          <AdminLoadingSkeleton rows={5} />
        ) : apps.length === 0 ? (
          <AdminEmptyState
            description={t("admin.noAppsHint")}
            title={t("admin.noApps")}
          />
        ) : (
          <div
            className="divide-y"
            style={{ borderColor: "var(--border-default)" }}
          >
            {apps.map((app) => (
              <div
                key={app.id}
                className="flex flex-wrap items-center gap-3 px-4 py-4 transition-colors sm:gap-4 sm:px-5"
                style={{ borderColor: "var(--border-default)" }}
              >
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center text-2xl shrink-0"
                  style={{ background: `${app.accent_color}20` }}
                >
                  {app.icon_emoji ?? (
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      style={{ color: "var(--accent)" }}
                      viewBox="0 0 24 24"
                    >
                      <rect height="20" rx="2" ry="2" width="14" x="5" y="2" />
                      <line x1="12" x2="12.01" y1="18" y2="18" />
                    </svg>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p
                      className="truncate text-sm font-semibold"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {app.name}
                    </p>
                    <span
                      className="text-[10px] font-mono"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {app.slug}
                    </span>
                    {!app.is_published && (
                      <span className="admin-badge admin-badge-warning">
                        {t("admin.hiddenBadge")}
                      </span>
                    )}
                  </div>
                  {app.description && (
                    <p
                      className="text-xs mt-0.5 truncate"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {app.description}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    className="ds-btn-primary text-xs px-3 py-1.5"
                    onClick={() => {
                      setUploadForApp(app);
                      setVersionsApp(null);
                    }}
                  >
                    {t("admin.mobileNewVersion")}
                  </button>
                  <button
                    className="ds-btn-secondary text-xs px-3 py-1.5"
                    onClick={() => setVersionsApp(app)}
                  >
                    {t("admin.versionsBtn")}
                  </button>
                  <button
                    className="ds-btn-secondary text-xs px-3 py-1.5"
                    onClick={() => setEditingApp(app)}
                  >
                    {t("admin.editBtn")}
                  </button>
                  <button
                    className="ds-btn-danger text-xs px-3 py-1.5"
                    disabled={deleting === app.id}
                    onClick={() => handleDeleteApp(app.id)}
                  >
                    {deleting === app.id ? "…" : t("admin.delete")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminPanel>

      {showNewApp && (
        <AppModal
          onClose={() => setShowNewApp(false)}
          onSaved={handleAppSaved}
        />
      )}
      {editingApp && (
        <AppModal
          initial={editingApp}
          onClose={() => setEditingApp(null)}
          onSaved={handleAppSaved}
        />
      )}
      {versionsApp && (
        <VersionsPanel
          app={versionsApp}
          onClose={() => setVersionsApp(null)}
          onUpload={() => {
            setUploadForApp(versionsApp);
            setVersionsApp(null);
          }}
        />
      )}
      {uploadForApp && (
        <UploadModal
          apps={apps}
          preselectedAppId={uploadForApp.id}
          onClose={() => setUploadForApp(null)}
          onUploaded={() => {}}
        />
      )}
    </div>
  );
}
