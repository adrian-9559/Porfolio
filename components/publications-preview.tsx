"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

import { useT } from "@/hooks/useT";
import { fetchPublications, type Publication } from "@/lib/publications";
import ScrollReveal from "@/components/ui/ScrollReveal";

export default function PublicationsPreview() {
  const { t, locale } = useT();
  const [posts, setPosts] = useState<Publication[]>([]);

  useEffect(() => {
    let alive = true;

    fetchPublications()
      .then((data) => {
        if (alive) setPosts(data.slice(0, 3));
      })
      .catch(() => {});

    return () => {
      alive = false;
    };
  }, []);

  if (posts.length === 0) return null;

  const dateFmt = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <section className="relative" id="publicaciones-preview">
      <div className="space-y-8">
        <ScrollReveal>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-3">
              <span className="ds-badge ds-badge-accent">
                {t("publications.homeBadge")}
              </span>
              <h2
                className="text-3xl font-black text-[var(--text-primary)] md:text-4xl"
                style={{ letterSpacing: "-0.03em" }}
              >
                {t("publications.homeTitle")}
              </h2>
            </div>
            <Link
              className="text-sm font-semibold text-[var(--accent)] hover:underline no-underline"
              href="/publicaciones"
            >
              {t("publications.viewAll")} →
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid gap-5 md:grid-cols-3">
          {posts.map((post, i) => (
            <ScrollReveal key={post.id} delay={i * 100}>
              <article className="ds-card ds-card-interactive flex h-full flex-col p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {dateFmt.format(new Date(post.published_at))}
                  <span aria-hidden> · </span>
                  {t("publications.minutesRead", { n: post.reading_minutes })}
                  {post.pinned && (
                    <span className="ml-2 rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-white">
                      {t("publications.pinned")}
                    </span>
                  )}
                </p>
                <h3 className="mt-2 font-black text-[var(--text-primary)]">
                  <Link
                    className="hover:text-[var(--accent)] no-underline"
                    href={`/publicaciones/${post.slug}`}
                  >
                    {post.title}
                  </Link>
                </h3>
                <p className="mt-2 line-clamp-4 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {post.excerpt}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <Link
                    className="text-sm font-semibold text-[var(--accent)] hover:underline no-underline"
                    href={`/publicaciones/${post.slug}`}
                  >
                    {t("publications.viewAll")} →
                  </Link>
                  {post.linkedin_url && (
                    <a
                      className="text-sm font-semibold text-[var(--text-secondary)] hover:underline no-underline"
                      href={post.linkedin_url}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      LinkedIn →
                    </a>
                  )}
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
