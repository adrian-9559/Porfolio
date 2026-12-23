"use client";
import { useEffect, useState } from "react";

import Seo from "@/components/Seo";
import DefaultLayout from "@/layouts/default";
import { useT } from "@/hooks/useT";
import { fetchPublications, type Publication } from "@/lib/publications";
import ScrollReveal from "@/components/ui/ScrollReveal";

export default function PublicacionesPage() {
  const { t, locale } = useT();
  const [posts, setPosts] = useState<Publication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;

    fetchPublications()
      .then((data) => {
        if (alive) setPosts(data);
      })
      .catch(() => {
        if (alive) setError(true);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, []);

  const dateFmt = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <DefaultLayout>
      <Seo
        description={t("publications.subtitle")}
        title={t("publications.badge")}
      />
      <div className="mx-auto w-full max-w-4xl px-4 py-14 md:py-20">
        <ScrollReveal>
          <div className="space-y-3 text-center">
            <span className="ds-badge ds-badge-accent">
              {t("publications.badge")}
            </span>
            <h1
              className="text-4xl md:text-5xl font-black text-[var(--text-primary)]"
              style={{ letterSpacing: "-0.03em" }}
            >
              {t("publications.title")}
            </h1>
            <p className="mx-auto max-w-2xl leading-relaxed text-[var(--text-secondary)]">
              {t("publications.subtitle")}
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-12 space-y-6">
          {loading && (
            <div aria-busy="true" className="space-y-6">
              {[0, 1, 2].map((i) => (
                <div key={i} className="ds-card p-6 animate-pulse">
                  <div className="h-5 w-1/3 rounded bg-[var(--bg-surface)]" />
                  <div className="mt-4 h-4 w-full rounded bg-[var(--bg-surface)]" />
                  <div className="mt-2 h-4 w-2/3 rounded bg-[var(--bg-surface)]" />
                </div>
              ))}
            </div>
          )}

          {!loading && error && (
            <p className="ds-card p-6 text-center text-sm text-[var(--text-secondary)]">
              {t("publications.errorLoad")}
            </p>
          )}

          {!loading && !error && posts.length === 0 && (
            <p className="ds-card p-8 text-center text-sm text-[var(--text-secondary)]">
              {t("publications.empty")}
            </p>
          )}

          {posts.map((post, i) => (
            <ScrollReveal key={post.id} delay={Math.min(i * 80, 240)}>
              <article className="ds-card p-6 md:p-8">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {dateFmt.format(new Date(post.published_at))}
                </p>
                <h2 className="mt-2 text-xl font-black text-[var(--text-primary)] md:text-2xl">
                  {post.title}
                </h2>
                {post.image_url && (
                  <img
                    alt=""
                    className="mt-4 w-full rounded-xl object-cover"
                    loading="lazy"
                    src={post.image_url}
                  />
                )}
                <p className="mt-3 whitespace-pre-line leading-relaxed text-[var(--text-secondary)]">
                  {post.body}
                </p>
                {post.linkedin_url && (
                  <a
                    className="ds-btn-primary mt-5 inline-flex px-5 py-2.5 text-sm font-semibold !rounded-full no-underline"
                    href={post.linkedin_url}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {t("publications.readOnLinkedin")}
                  </a>
                )}
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </DefaultLayout>
  );
}
