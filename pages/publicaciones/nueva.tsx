"use client";
import { useCallback, useEffect, useState } from "react";

import Seo from "@/components/Seo";
import DefaultLayout from "@/layouts/default";
import { useT } from "@/hooks/useT";
import {
  canPublish,
  createPublication,
  deletePublication,
  fetchMe,
  fetchPublications,
  loginPublisher,
  type MeUser,
  type Publication,
} from "@/lib/publications";

const inputCls =
  "w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]";

export default function NuevaPublicacionPage() {
  const { t } = useT();
  const [me, setMe] = useState<MeUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [posts, setPosts] = useState<Publication[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [link, setLink] = useState("");
  const [image, setImage] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);

  const loadPosts = useCallback(async () => {
    try {
      setPosts(await fetchPublications());
    } catch {
      setPosts([]);
    }
  }, []);

  useEffect(() => {
    fetchMe()
      .then((u) => setMe(u))
      .finally(() => setChecking(false));
    void loadPosts();
  }, [loadPosts]);

  const allowed = canPublish(me);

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

  const onPublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setNotice("");
    if (!title.trim() || !body.trim()) {
      setFormError(t("publications.required"));

      return;
    }
    setSaving(true);
    try {
      await createPublication({
        title: title.trim(),
        body: body.trim(),
        linkedin_url: link.trim() || undefined,
        image_url: image.trim() || undefined,
      });
      setTitle("");
      setBody("");
      setLink("");
      setImage("");
      setNotice(t("publications.createdOk"));
      await loadPosts();
    } catch {
      setFormError(t("publications.errorLoad"));
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id: string) => {
    setNotice("");
    try {
      await deletePublication(id);
      setPosts((prev) => prev.filter((p) => p.id !== id));
      setNotice(t("publications.deletedOk"));
    } catch {
      setFormError(t("publications.errorLoad"));
    }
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
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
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
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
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
          <p className="ds-card mt-10 p-6 text-center text-sm text-[var(--text-secondary)]">
            {t("publications.forbidden")}
          </p>
        ) : (
          <>
            <form className="ds-card mt-10 space-y-4 p-6" onSubmit={onPublish}>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t("publications.titleLabel")}
                <input
                  required
                  className={`${inputCls} mt-1.5`}
                  maxLength={200}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t("publications.bodyLabel")}
                <textarea
                  required
                  className={`${inputCls} mt-1.5`}
                  maxLength={5000}
                  rows={6}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                />
              </label>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t("publications.linkLabel")}
                <input
                  className={`${inputCls} mt-1.5`}
                  placeholder="https://www.linkedin.com/posts/…"
                  type="url"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                />
              </label>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t("publications.imageLabel")}
                <input
                  className={`${inputCls} mt-1.5`}
                  placeholder="https://…"
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                />
              </label>
              {formError && <p className="text-sm text-red-500">{formError}</p>}
              {notice && <p className="text-sm text-emerald-600">{notice}</p>}
              <button
                className="ds-btn-primary px-6 py-3 text-sm font-semibold !rounded-full disabled:opacity-60"
                disabled={saving}
                type="submit"
              >
                {saving
                  ? t("publications.saving")
                  : t("publications.publishBtn")}
              </button>
            </form>

            <h2 className="mt-12 text-xl font-black text-[var(--text-primary)]">
              {t("publications.mine")}
            </h2>
            <div className="mt-4 space-y-4">
              {posts.length === 0 && (
                <p className="text-sm text-[var(--text-secondary)]">
                  {t("publications.noneMine")}
                </p>
              )}
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="ds-card flex items-start justify-between gap-4 p-5"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[var(--text-primary)]">
                      {post.title}
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm text-[var(--text-secondary)]">
                      {post.body}
                    </p>
                  </div>
                  <button
                    className="shrink-0 text-sm font-semibold text-red-500 hover:underline"
                    type="button"
                    onClick={() => void onDelete(post.id)}
                  >
                    {t("publications.delete")}
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </DefaultLayout>
  );
}
