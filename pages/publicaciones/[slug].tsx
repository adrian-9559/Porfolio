"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

import Seo from "@/components/Seo";
import DefaultLayout from "@/layouts/default";
import { useT } from "@/hooks/useT";
import {
  fetchPublicationBySlug,
  registerView,
  type PublicationDetail,
} from "@/lib/publications";
import PublicationMarkdown from "@/components/PublicationMarkdown";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { siteConfig } from "@/config/site";

export default function PublicacionPage() {
  const { t, locale } = useT();
  const router = useRouter();
  const slug = typeof router.query.slug === "string" ? router.query.slug : "";
  const [detail, setDetail] = useState<PublicationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const viewedRef = useRef<string>("");

  useEffect(() => {
    if (!slug) return;
    let alive = true;

    setLoading(true);
    fetchPublicationBySlug(slug)
      .then((d) => {
        if (!alive) return;
        setDetail(d);
        if (viewedRef.current !== slug) {
          viewedRef.current = slug;
          void registerView(slug);
        }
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
  }, [slug]);

  const post = detail?.publication ?? null;
  const dateFmt = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const updated =
    post &&
    new Date(post.updated_at).getTime() >
      new Date(post.published_at).getTime() + 3600_000
      ? dateFmt.format(new Date(post.updated_at))
      : null;

  const jsonLd = post
    ? {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: post.title,
        description: post.excerpt,
        image: post.image_url ?? undefined,
        datePublished: post.published_at,
        dateModified: post.updated_at,
        author: {
          "@type": "Person",
          name: "Adrián Escribano Pérez",
          url: siteConfig.url,
        },
        publisher: { "@type": "Person", name: "Adrián Escribano Pérez" },
        mainEntityOfPage: `${siteConfig.url}/publicaciones/${post.slug}`,
      }
    : undefined;

  return (
    <DefaultLayout>
      <Seo
        canonical={
          post ? `${siteConfig.url}/publicaciones/${post.slug}` : undefined
        }
        description={post?.excerpt ?? t("publications.subtitle")}
        jsonLd={jsonLd}
        ogImage={post?.image_url ?? undefined}
        ogType="article"
        title={post?.title ?? t("publications.badge")}
      />
      <div className="mx-auto w-full max-w-3xl px-4 py-14 md:py-20">
        {loading && (
          <div aria-busy="true" className="animate-pulse space-y-4">
            <div className="h-8 w-2/3 rounded bg-[var(--bg-surface)]" />
            <div className="h-4 w-1/3 rounded bg-[var(--bg-surface)]" />
            <div className="h-4 w-full rounded bg-[var(--bg-surface)]" />
            <div className="h-4 w-5/6 rounded bg-[var(--bg-surface)]" />
          </div>
        )}

        {!loading && (error || !post) && (
          <div className="ds-card p-8 text-center">
            <p className="text-sm text-[var(--text-secondary)]">
              {t("publications.notFound")}
            </p>
            <Link
              className="mt-4 inline-block text-sm font-semibold text-[var(--accent)] hover:underline no-underline"
              href="/publicaciones"
            >
              ← {t("publications.backToList")}
            </Link>
          </div>
        )}

        {post && (
          <>
            <ScrollReveal>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                <span>{dateFmt.format(new Date(post.published_at))}</span>
                <span aria-hidden>·</span>
                <span>
                  {t("publications.minutesRead", { n: post.reading_minutes })}
                </span>
                {post.status === "draft" && (
                  <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
                    {t("publications.statusDraft")}
                  </span>
                )}
              </div>
              <h1
                className="mt-3 text-3xl font-black leading-tight text-[var(--text-primary)] md:text-5xl"
                style={{ letterSpacing: "-0.03em" }}
              >
                {post.title}
              </h1>
              {updated && (
                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  {t("publications.updatedOn", { date: updated })}
                </p>
              )}
              {post.image_url && (
                <img
                  alt=""
                  className="mt-6 w-full rounded-2xl object-cover"
                  sizes="(max-width: 768px) 100vw, 768px"
                  src={post.image_url}
                  srcSet={post.image_srcset ?? undefined}
                />
              )}
            </ScrollReveal>

            <ScrollReveal delay={100}>
              <div className="mt-8">
                <PublicationMarkdown body={post.body} />
              </div>
            </ScrollReveal>

            {post.sources.length > 0 && (
              <section className="ds-card mt-10 p-6">
                <h2 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)]">
                  {t("publications.sources")}
                </h2>
                <ul className="mt-3 space-y-2">
                  {post.sources.map((s, i) => (
                    <li key={i} className="text-sm">
                      <a
                        className="font-semibold text-[var(--accent)] hover:underline"
                        href={s.url}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        {s.title}
                      </a>{" "}
                      <span className="break-all text-[var(--text-muted)]">
                        ({s.url})
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {post.tags.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    className="ds-badge hover:text-[var(--accent)] no-underline"
                    href={`/publicaciones/etiqueta/${encodeURIComponent(tag)}`}
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            )}

            {post.linkedin_url && (
              <a
                className="ds-btn-primary mt-8 inline-flex px-6 py-3 text-sm font-semibold !rounded-full no-underline"
                href={post.linkedin_url}
                rel="noopener noreferrer"
                target="_blank"
              >
                {t("publications.linkedInPost")} →
              </a>
            )}

            {(detail?.prev || detail?.next) && (
              <nav className="mt-12 grid gap-4 border-t border-[var(--border-default)] pt-6 sm:grid-cols-2">
                {detail?.prev ? (
                  <Link
                    className="ds-card ds-card-interactive no-underline block p-5"
                    href={`/publicaciones/${detail.prev.slug}`}
                  >
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      ← {t("publications.prevPost")}
                    </span>
                    <span className="mt-1 block font-bold text-[var(--text-primary)]">
                      {detail.prev.title}
                    </span>
                  </Link>
                ) : (
                  <span />
                )}
                {detail?.next && (
                  <Link
                    className="ds-card ds-card-interactive no-underline block p-5 text-right"
                    href={`/publicaciones/${detail.next.slug}`}
                  >
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {t("publications.nextPost")} →
                    </span>
                    <span className="mt-1 block font-bold text-[var(--text-primary)]">
                      {detail.next.title}
                    </span>
                  </Link>
                )}
              </nav>
            )}

            <Link
              className="mt-10 inline-block text-sm font-semibold text-[var(--accent)] hover:underline no-underline"
              href="/publicaciones"
            >
              ← {t("publications.backToList")}
            </Link>
          </>
        )}
      </div>
    </DefaultLayout>
  );
}
