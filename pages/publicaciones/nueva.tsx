"use client";
import { useCallback, useEffect, useRef, useState } from "react";

import Seo from "@/components/Seo";
import DefaultLayout from "@/layouts/default";
import { useT } from "@/hooks/useT";
import {
  canPublish,
  createApiToken,
  createPublication,
  deletePublication,
  fetchMe,
  fetchPublications,
  listApiTokens,
  loginPublisher,
  revokeApiToken,
  slugify,
  updatePublication,
  uploadCover,
  type ApiToken,
  type MeUser,
  type Publication,
  type SourceLink,
} from "@/lib/publications";
import { PUBLICATION_COMPONENTS } from "@/components/publications/PublicationBody";

const inputCls =
  "w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]";
const labelCls =
  "block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]";

type ListFilter = "all" | "published" | "draft" | "scheduled";

function isScheduled(post: Publication): boolean {
  return new Date(post.published_at).getTime() > Date.now();
}

export default function NuevaPublicacionPage() {
  const { t, locale } = useT();
  const [me, setMe] = useState<MeUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [posts, setPosts] = useState<Publication[]>([]);
  const [listFilter, setListFilter] = useState<ListFilter>("all");
  const [tokens, setTokens] = useState<ApiToken[]>([]);

  // Formulario
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const slugTouched = useRef(false);
  const [excerpt, setExcerpt] = useState("");
  const [body, setBody] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [excerptEn, setExcerptEn] = useState("");
  const [bodyEn, setBodyEn] = useState("");
  const [link, setLink] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageSrcset, setImageSrcset] = useState("");
  const [tagsStr, setTagsStr] = useState("");
  const [sources, setSources] = useState<SourceLink[]>([]);
  const [series, setSeries] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("published");
  const [publishedAt, setPublishedAt] = useState("");
  const [pinned, setPinned] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const bodyRef = useRef<HTMLTextAreaElement | null>(null);

  const insertSnippet = (snippet: string) => {
    const insertion = `\n\n${snippet}\n`;
    const el = bodyRef.current;

    if (!el) {
      setBody((prev) => prev + insertion);

      return;
    }
    const start = el.selectionStart ?? body.length;
    const end = el.selectionEnd ?? body.length;

    setBody(body.slice(0, start) + insertion + body.slice(end));
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + insertion.length;

      el.setSelectionRange(pos, pos);
    });
  };

  const [tokenName, setTokenName] = useState("muse");
  const [newToken, setNewToken] = useState("");

  const loadPosts = useCallback(async () => {
    try {
      setPosts(await fetchPublications());
    } catch {
      setPosts([]);
    }
  }, []);

  const loadTokens = useCallback(async () => {
    try {
      setTokens(await listApiTokens());
    } catch {
      setTokens([]);
    }
  }, []);

  useEffect(() => {
    fetchMe()
      .then((u) => setMe(u))
      .finally(() => setChecking(false));
    void loadPosts();
  }, [loadPosts]);

  useEffect(() => {
    if (canPublish(me)) void loadTokens();
  }, [me, loadTokens]);

  const allowed = canPublish(me);

  const visiblePosts = posts.filter((post) => {
    if (listFilter === "all") return true;
    if (listFilter === "scheduled") return isScheduled(post);
    if (listFilter === "draft")
      return post.status === "draft" && !isScheduled(post);

    return post.status === "published" && !isScheduled(post);
  });

  const onLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    try {
      await loginPublisher(email.trim().toLowerCase(), password);
      setMe(await fetchMe());
      setPassword("");
    } catch {
      setLoginError(t("publications.loginError"));
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    slugTouched.current = false;
    setExcerpt("");
    setBody("");
    setTitleEn("");
    setExcerptEn("");
    setBodyEn("");
    setLink("");
    setImageUrl("");
    setImageSrcset("");
    setTagsStr("");
    setSources([]);
    setSeries("");
    setStatus("published");
    setPublishedAt("");
    setPinned(false);
  };

  const onTitleChange = (v: string) => {
    setTitle(v);
    if (!slugTouched.current) setSlug(slugify(v));
  };

  const startEdit = (post: Publication) => {
    setEditingId(post.id);
    setTitle(post.title);
    setSlug(post.slug);
    slugTouched.current = true;
    setExcerpt(post.excerpt ?? "");
    setBody(post.body);
    setTitleEn(post.title_en ?? "");
    setExcerptEn(post.excerpt_en ?? "");
    setBodyEn(post.body_en ?? "");
    setLink(post.linkedin_url ?? "");
    setImageUrl(post.image_url ?? "");
    setImageSrcset(post.image_srcset ?? "");
    setTagsStr(post.tags.join(", "));
    setSources(post.sources ?? []);
    setSeries(post.series ?? "");
    setStatus(post.status);
    setPublishedAt(post.published_at ? post.published_at.slice(0, 16) : "");
    setPinned(post.pinned);
    setNotice("");
    setFormError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setFormError("");
    try {
      const up = await uploadCover(file);

      setImageUrl(up.url);
      setImageSrcset(up.srcset);
    } catch {
      setFormError(t("publications.errorLoad"));
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setNotice("");
    if (!title.trim() || !body.trim()) {
      setFormError(t("publications.required"));

      return;
    }
    const payload = {
      title: title.trim(),
      body: body.trim(),
      excerpt: excerpt.trim() || undefined,
      title_en: titleEn.trim() || undefined,
      body_en: bodyEn.trim() || undefined,
      excerpt_en: excerptEn.trim() || undefined,
      linkedin_url: link.trim() || undefined,
      image_url: imageUrl.trim() || undefined,
      image_srcset: imageSrcset.trim() || undefined,
      slug: slug.trim() || undefined,
      tags: tagsStr
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 10),
      sources: sources.filter((s) => s.title.trim() && s.url.trim()),
      series: series.trim() || undefined,
      status,
      pinned,
      published_at: publishedAt
        ? new Date(publishedAt).toISOString()
        : undefined,
    };

    setSaving(true);
    try {
      if (editingId) {
        await updatePublication(editingId, payload);
      } else {
        await createPublication(payload);
      }
      resetForm();
      setNotice(
        editingId ? t("publications.createdOk") : t("publications.createdOk"),
      );
      await loadPosts();
    } catch {
      setFormError(t("publications.errorLoad"));
    } finally {
      setSaving(false);
    }
  };

  const onPublishNow = async (post: Publication) => {
    setNotice("");
    setFormError("");
    try {
      await updatePublication(post.id, {
        status: "published",
        published_at: new Date().toISOString(),
      });
      setNotice(`${t("publications.publishNow")}: ${post.title}`);
      await loadPosts();
    } catch {
      setFormError(t("publications.errorLoad"));
    }
  };

  const onDelete = async (id: string) => {
    setNotice("");
    try {
      await deletePublication(id);
      setPosts((prev) => prev.filter((p) => p.id !== id));
      if (editingId === id) resetForm();
      setNotice(t("publications.deletedOk"));
    } catch {
      setFormError(t("publications.errorLoad"));
    }
  };

  const onCreateToken = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewToken("");
    try {
      const tk = await createApiToken(tokenName.trim() || "muse");

      setNewToken(tk.token ?? "");
      await loadTokens();
    } catch {
      setFormError(t("publications.errorLoad"));
    }
  };

  const onRevoke = async (id: string) => {
    try {
      await revokeApiToken(id);
      setTokens((prev) => prev.filter((tk) => tk.id !== id));
    } catch {}
  };

  return (
    <DefaultLayout>
      <Seo
        description={t("publications.formHint")}
        title={t("publications.newTitle")}
      />
      <div className="mx-auto w-full max-w-3xl px-4 py-14 md:py-20">
        <div className="space-y-3 text-center">
          <span className="ds-badge ds-badge-accent">
            {t("publications.badge")}
          </span>
          <h1
            className="text-3xl font-black text-[var(--text-primary)] md:text-4xl"
            style={{ letterSpacing: "-0.03em" }}
          >
            {t("publications.newTitle")}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {t("publications.formHint")}
          </p>
        </div>

        {checking ? (
          <p className="ds-card mt-10 p-6 text-center text-sm text-[var(--text-secondary)]">
            …
          </p>
        ) : !me ? (
          <form
            className="ds-card mx-auto mt-10 max-w-md space-y-4 p-6"
            onSubmit={onLogin}
          >
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              {t("publications.loginTitle")}
            </h2>
            <label className={labelCls}>
              {t("publications.email")}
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
              {t("publications.password")}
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
              {t("publications.loginBtn")}
            </button>
          </form>
        ) : !allowed ? (
          <div className="ds-card mt-10 space-y-2 p-6 text-center">
            <p className="text-sm text-[var(--text-secondary)]">
              {t("publications.forbidden")}
            </p>
            <p className="break-all text-xs text-[var(--text-muted)]">
              {t("publications.sessionLabel")}: {me.email} ·{" "}
              {me.roles.length > 0
                ? me.roles.join(", ")
                : t("publications.noRoles")}
            </p>
          </div>
        ) : (
          <>
            <form className="ds-card mt-10 space-y-4 p-6" onSubmit={onSubmit}>
              <label className={labelCls}>
                {t("publications.titleLabel")}
                <input
                  required
                  className={`${inputCls} mt-1.5`}
                  maxLength={200}
                  value={title}
                  onChange={(e) => onTitleChange(e.target.value)}
                />
              </label>

              <label className={labelCls}>
                {t("publications.slugLabel")}
                <input
                  className={`${inputCls} mt-1.5 font-mono text-xs`}
                  maxLength={100}
                  value={slug}
                  onChange={(e) => {
                    slugTouched.current = true;
                    setSlug(e.target.value);
                  }}
                />
                <span className="mt-1 block font-normal normal-case tracking-normal text-[var(--text-muted)]">
                  /publicaciones/{slug || "…"}
                </span>
              </label>

              <label className={labelCls}>
                {t("publications.excerptLabel")}
                <textarea
                  className={`${inputCls} mt-1.5`}
                  maxLength={400}
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                />
                <span className="mt-1 block font-normal normal-case tracking-normal text-[var(--text-muted)]">
                  {t("publications.excerptHint")}
                </span>
              </label>

              <div>
                <span className={labelCls}>Componentes para el cuerpo</span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {PUBLICATION_COMPONENTS.map((c) => (
                    <button
                      key={c.name}
                      className="ds-btn-secondary rounded-full px-3 py-1.5 text-xs font-semibold"
                      title={c.description}
                      type="button"
                      onClick={() => insertSnippet(c.snippet)}
                    >
                      + {c.name}
                    </button>
                  ))}
                </div>
                <span className="mt-1.5 block font-normal normal-case tracking-normal text-[var(--text-muted)]">
                  Cada botón inserta su sintaxis en el cuerpo, en el cursor.{" "}
                  <a
                    className="font-semibold text-[var(--accent)] hover:underline no-underline"
                    href="/publicaciones/guia"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Ver guía completa de componentes y tecnologías →
                  </a>
                </span>
              </div>

              <label className={labelCls}>
                {t("publications.bodyLabel")}
                <textarea
                  ref={bodyRef}
                  required
                  className={`${inputCls} mt-1.5 font-mono text-xs`}
                  maxLength={60000}
                  rows={14}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                />
                <span className="mt-1 block font-normal normal-case tracking-normal text-[var(--text-muted)]">
                  {t("publications.bodyHint")}
                </span>
              </label>

              <div className="space-y-3 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
                <p className="text-sm font-black text-[var(--text-primary)]">
                  {t("publications.enSection")}
                </p>
                <label className={labelCls}>
                  {t("publications.titleEnLabel")}
                  <input
                    className={`${inputCls} mt-1.5`}
                    maxLength={200}
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                  />
                </label>
                <label className={labelCls}>
                  {t("publications.excerptEnLabel")}
                  <textarea
                    className={`${inputCls} mt-1.5`}
                    maxLength={400}
                    rows={2}
                    value={excerptEn}
                    onChange={(e) => setExcerptEn(e.target.value)}
                  />
                </label>
                <label className={labelCls}>
                  {t("publications.bodyEnLabel")}
                  <textarea
                    className={`${inputCls} mt-1.5 font-mono text-xs`}
                    maxLength={60000}
                    rows={10}
                    value={bodyEn}
                    onChange={(e) => setBodyEn(e.target.value)}
                  />
                  <span className="mt-1 block font-normal normal-case tracking-normal text-[var(--text-muted)]">
                    {t("publications.bodyEnHint")}
                  </span>
                </label>
              </div>

              <label className={labelCls}>
                {t("publications.linkLabel")}
                <input
                  className={`${inputCls} mt-1.5`}
                  placeholder="https://www.linkedin.com/posts/…"
                  type="url"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                />
              </label>

              <div>
                <span className={labelCls}>{t("publications.coverLabel")}</span>
                <div className="mt-1.5 flex flex-wrap items-center gap-3">
                  <input
                    accept="image/*"
                    className="text-sm text-[var(--text-secondary)]"
                    type="file"
                    onChange={(e) => void onUpload(e.target.files?.[0])}
                  />
                  {uploading && (
                    <span className="text-xs text-[var(--text-muted)]">…</span>
                  )}
                </div>
                <input
                  className={`${inputCls} mt-2`}
                  placeholder="https://… (o sube el fichero arriba)"
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
                {imageUrl && (
                  <img
                    alt=""
                    className="mt-3 max-h-48 w-full rounded-xl object-cover"
                    src={imageUrl}
                    srcSet={imageSrcset || undefined}
                  />
                )}
              </div>

              <label className={labelCls}>
                {t("publications.tagsLabel")}
                <input
                  className={`${inputCls} mt-1.5`}
                  placeholder="programación, agentes ia, ciberseguridad"
                  value={tagsStr}
                  onChange={(e) => setTagsStr(e.target.value)}
                />
              </label>

              <div>
                <span className={labelCls}>{t("publications.sources")}</span>
                <div className="mt-2 space-y-2">
                  {sources.map((s, i) => (
                    <div key={i} className="flex flex-wrap gap-2">
                      <input
                        className={`${inputCls} flex-1`}
                        placeholder={t("publications.sourceTitle")}
                        value={s.title}
                        onChange={(e) =>
                          setSources((prev) =>
                            prev.map((x, j) =>
                              j === i ? { ...x, title: e.target.value } : x,
                            ),
                          )
                        }
                      />
                      <input
                        className={`${inputCls} flex-1`}
                        placeholder={t("publications.sourceUrl")}
                        type="url"
                        value={s.url}
                        onChange={(e) =>
                          setSources((prev) =>
                            prev.map((x, j) =>
                              j === i ? { ...x, url: e.target.value } : x,
                            ),
                          )
                        }
                      />
                      <button
                        className="text-sm font-semibold text-red-500 hover:underline"
                        type="button"
                        onClick={() =>
                          setSources((prev) => prev.filter((_, j) => j !== i))
                        }
                      >
                        {t("publications.removeSource")}
                      </button>
                    </div>
                  ))}
                  <button
                    className="text-sm font-semibold text-[var(--accent)] hover:underline"
                    type="button"
                    onClick={() =>
                      setSources((prev) => [...prev, { title: "", url: "" }])
                    }
                  >
                    + {t("publications.addSource")}
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelCls}>
                  {t("publications.seriesLabel")}
                  <input
                    className={`${inputCls} mt-1.5`}
                    list="pub-series"
                    placeholder="noticias-tech"
                    value={series}
                    onChange={(e) => setSeries(e.target.value)}
                  />
                  <datalist id="pub-series">
                    <option value="noticias-tech" />
                    <option value="top-5-semanal" />
                  </datalist>
                </label>
                <label className={labelCls}>
                  {t("publications.statusLabel")}
                  <select
                    className={`${inputCls} mt-1.5`}
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as "draft" | "published")
                    }
                  >
                    <option value="published">
                      {t("publications.statusPublished")}
                    </option>
                    <option value="draft">
                      {t("publications.statusDraft")}
                    </option>
                  </select>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelCls}>
                  {t("publications.dateLabel")}
                  <input
                    className={`${inputCls} mt-1.5`}
                    type="datetime-local"
                    value={publishedAt}
                    onChange={(e) => setPublishedAt(e.target.value)}
                  />
                </label>
                <label className="flex items-center gap-2 self-end pb-3 text-sm font-semibold text-[var(--text-secondary)]">
                  <input
                    checked={pinned}
                    type="checkbox"
                    onChange={(e) => setPinned(e.target.checked)}
                  />
                  {t("publications.pinnedLabel")}
                </label>
              </div>

              {formError && <p className="text-sm text-red-500">{formError}</p>}
              {notice && <p className="text-sm text-emerald-600">{notice}</p>}

              <div className="flex flex-wrap gap-3">
                <button
                  className="ds-btn-primary px-6 py-3 text-sm font-semibold !rounded-full disabled:opacity-60"
                  disabled={saving || uploading}
                  type="submit"
                >
                  {saving
                    ? t("publications.saving")
                    : editingId
                      ? t("publications.saveBtn")
                      : t("publications.publishBtn")}
                </button>
                {editingId && (
                  <button
                    className="text-sm font-semibold text-[var(--text-secondary)] hover:underline"
                    type="button"
                    onClick={() => {
                      resetForm();
                      setFormError("");
                      setNotice("");
                    }}
                  >
                    {t("publications.cancelEdit")}
                  </button>
                )}
              </div>
            </form>

            <h2 className="mt-12 text-xl font-black text-[var(--text-primary)]">
              {t("publications.mine")}
            </h2>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {(
                [
                  ["all", t("publications.allPosts")],
                  ["published", t("publications.publishedPosts")],
                  ["draft", t("publications.statusDraft")],
                  ["scheduled", t("publications.scheduledPosts")],
                ] as [ListFilter, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    listFilter === value
                      ? "bg-[var(--accent)] text-[var(--text-interactive)]"
                      : "border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--accent)]"
                  }`}
                  type="button"
                  onClick={() => setListFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="mt-4 space-y-4">
              {visiblePosts.length === 0 && (
                <p className="text-sm text-[var(--text-secondary)]">
                  {t("publications.noneMine")}
                </p>
              )}
              {visiblePosts.map((post) => (
                <div
                  key={post.id}
                  className="ds-card flex flex-wrap items-start justify-between gap-3 p-5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-[var(--text-primary)]">
                      {post.title}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      /publicaciones/{post.slug} · {post.views}{" "}
                      {t("publications.viewsLabel")} ·{" "}
                      {t("publications.minutesRead", {
                        n: post.reading_minutes,
                      })}
                      {post.status === "draft" && (
                        <span className="ml-2 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
                          {t("publications.statusDraft")}
                        </span>
                      )}
                      {isScheduled(post) && (
                        <span className="ml-2 rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-[var(--text-interactive)]">
                          {t("publications.scheduledLabel")} ·{" "}
                          {new Date(post.published_at).toLocaleDateString(
                            locale === "en" ? "en-GB" : "es-ES",
                            {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            },
                          )}
                        </span>
                      )}
                      {post.pinned && (
                        <span className="ml-2 rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-[var(--text-interactive)]">
                          {t("publications.pinned")}
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-3">
                    {(post.status === "draft" || isScheduled(post)) && (
                      <button
                        className="ds-btn-primary !rounded-full !px-3.5 !py-1.5 !text-xs"
                        type="button"
                        onClick={() => void onPublishNow(post)}
                      >
                        {t("publications.publishNow")}
                      </button>
                    )}
                    <a
                      className="text-sm font-semibold text-[var(--accent)] hover:underline no-underline"
                      href={`/publicaciones/${post.slug}`}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {t("publications.previewPost")}
                    </a>
                    <button
                      className="text-sm font-semibold text-[var(--accent)] hover:underline"
                      type="button"
                      onClick={() => startEdit(post)}
                    >
                      {t("publications.edit")}
                    </button>
                    <button
                      className="text-sm font-semibold text-red-500 hover:underline"
                      type="button"
                      onClick={() => void onDelete(post.id)}
                    >
                      {t("publications.delete")}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <section className="ds-card mt-12 p-6">
              <h2 className="text-lg font-black text-[var(--text-primary)]">
                {t("publications.tokenTitle")}
              </h2>
              <form
                className="mt-4 flex flex-wrap gap-2"
                onSubmit={onCreateToken}
              >
                <input
                  className={`${inputCls} max-w-xs flex-1`}
                  placeholder={t("publications.tokenName")}
                  value={tokenName}
                  onChange={(e) => setTokenName(e.target.value)}
                />
                <button
                  className="ds-btn-primary px-5 py-2.5 text-sm font-semibold !rounded-full"
                  type="submit"
                >
                  {t("publications.tokenCreate")}
                </button>
              </form>
              {newToken && (
                <div className="mt-4 rounded-xl border border-amber-500/50 bg-amber-500/10 p-4">
                  <p className="text-xs font-bold text-amber-600">
                    {t("publications.tokenOnce")}
                  </p>
                  <input
                    readOnly
                    className="mt-2 w-full rounded-lg bg-[var(--bg-card)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
                    value={newToken}
                    onFocus={(e) => e.target.select()}
                  />
                </div>
              )}
              <div className="mt-4 space-y-2">
                {tokens.length === 0 && (
                  <p className="text-sm text-[var(--text-secondary)]">
                    {t("publications.tokenListEmpty")}
                  </p>
                )}
                {tokens.map((tk) => (
                  <div
                    key={tk.id}
                    className="flex flex-wrap items-center justify-between gap-2 text-sm"
                  >
                    <span className="text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-primary)]">
                        {tk.name}
                      </strong>{" "}
                      ·{" "}
                      {new Date(tk.created_at).toLocaleDateString(
                        locale === "en" ? "en-GB" : "es-ES",
                      )}
                      {tk.last_used_at && (
                        <>
                          {" "}
                          · {t("publications.tokenLastUsed")}:{" "}
                          {new Date(tk.last_used_at).toLocaleDateString(
                            locale === "en" ? "en-GB" : "es-ES",
                          )}
                        </>
                      )}
                    </span>
                    <button
                      className="font-semibold text-red-500 hover:underline"
                      type="button"
                      onClick={() => void onRevoke(tk.id)}
                    >
                      {t("publications.tokenRevoke")}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </DefaultLayout>
  );
}
