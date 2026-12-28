import type { GetStaticPaths, GetStaticProps } from "next";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

import Seo from "@/components/Seo";
import DefaultLayout from "@/layouts/default";
import { useT } from "@/hooks/useT";
import {
  ApiError,
  fetchPublicationBySlug,
  firstBodyImageUrl,
  localizedPublication,
  optimizedSrcSet,
  registerView,
  type PublicationDetail,
} from "@/lib/publications";
import {
  fetchPublicationDetail,
  fetchPublishedPublications,
} from "@/lib/publications-server";
import PublicationBody, {
  cleanPublicationText,
} from "@/components/publications/PublicationBody";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { siteConfig } from "@/config/site";

export default function PublicacionPage({
  initialDetail,
}: {
  initialDetail: PublicationDetail | null;
}) {
  const { t, locale } = useT();
  const router = useRouter();
  const slug = typeof router.query.slug === "string" ? router.query.slug : "";
  const [detail, setDetail] = useState<PublicationDetail | null>(initialDetail);
  const [loading, setLoading] = useState(!initialDetail);
  const [errorKind, setErrorKind] = useState<"notfound" | "network" | null>(
    null,
  );
  const viewedRef = useRef<string>("");

  const load = useCallback(async (slugToLoad: string) => {
    setLoading(true);
    setErrorKind(null);
    try {
      const d = await fetchPublicationBySlug(slugToLoad);

      setDetail(d);
      if (viewedRef.current !== slugToLoad) {
        viewedRef.current = slugToLoad;
        void registerView(slugToLoad);
      }
    } catch (err) {
      setErrorKind(
        err instanceof ApiError && err.status === 404 ? "notfound" : "network",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Con ISR el detalle ya viene generado de servidor; el fetch en cliente solo
  // cubre borradores (preview) o generaciones fallidas por cold start.
  useEffect(() => {
    if (!slug || initialDetail) return;
    void load(slug);
  }, [slug, initialDetail, load]);

  useEffect(() => {
    if (!initialDetail || !slug || viewedRef.current === slug) return;
    viewedRef.current = slug;
    void registerView(slug);
  }, [initialDetail, slug]);

  const post = detail?.publication ?? null;
  const loc = post ? localizedPublication(post, locale) : null;
  // Si la portada es la primera imagen del cuerpo, la cabecera no la
  // repite: allí el recorte 21:9 la corta y en el cuerpo se ve entera.
  const coverIsFirstBodyImage =
    !!post?.image_url &&
    !!loc &&
    firstBodyImageUrl(loc.body) === post.image_url.trim();
  const lead = loc ? cleanPublicationText(loc.excerpt) : "";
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
        headline: loc?.title,
        description: loc?.excerpt,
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
        description={loc?.excerpt ?? t("publications.subtitle")}
        jsonLd={jsonLd}
        ogImage={post?.image_url ?? undefined}
        ogType="article"
        title={loc?.title ?? t("publications.badge")}
      />
      <div className="mx-auto w-full max-w-4xl px-4 py-14 md:py-20">
        {loading && (
          <div aria-busy="true" className="animate-pulse space-y-4">
            <div className="h-8 w-2/3 rounded bg-[var(--bg-surface)]" />
            <div className="h-4 w-1/3 rounded bg-[var(--bg-surface)]" />
            <div className="h-4 w-full rounded bg-[var(--bg-surface)]" />
            <div className="h-4 w-5/6 rounded bg-[var(--bg-surface)]" />
          </div>
        )}

        {!loading && !post && errorKind === "network" && (
          <div className="ds-card p-8 text-center">
            <p className="text-sm text-[var(--text-secondary)]">
              {t("publications.errorLoad")}
            </p>
            <button
              className="ds-btn-primary mt-4 !py-2 !text-sm"
              type="button"
              onClick={() => void load(slug)}
            >
              {t("publications.retry")}
            </button>
          </div>
        )}

        {!loading && !post && errorKind !== "network" && (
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
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                  className="text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--accent)] no-underline"
                  href="/publicaciones"
                >
                  ← {t("publications.backToList")}
                </Link>
                {post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {post.tags.map((tag) => (
                      <Link
                        key={tag}
                        className="ds-badge border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--accent)] no-underline"
                        href={`/publicaciones/etiqueta/${encodeURIComponent(tag)}`}
                      >
                        {tag}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <h1
                className="mt-6 text-3xl font-black leading-tight text-[var(--text-primary)] md:text-5xl"
                style={{ letterSpacing: "-0.03em" }}
              >
                {loc?.title}
              </h1>

              {lead && (
                <p className="mt-4 text-lg leading-relaxed text-[var(--text-secondary)]">
                  {lead}
                </p>
              )}
              {updated && (
                <p className="mt-2 text-xs text-[var(--text-secondary)]">
                  {t("publications.updatedOn", { date: updated })}
                </p>
              )}

              <div className="ds-card mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 text-sm text-[var(--text-secondary)]">
                <span>
                  <strong className="font-bold text-[var(--text-primary)]">
                    {dateFmt.format(new Date(post.published_at))}
                  </strong>
                </span>
                <span>
                  {t("publications.minutesRead", { n: post.reading_minutes })}
                </span>
                {post.status === "draft" && (
                  <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    {t("publications.statusDraft")}
                  </span>
                )}
              </div>

              {post.image_url && !coverIsFirstBodyImage && (
                <figure className="mt-8">
                  <img
                    alt={loc?.title}
                    className="aspect-[21/9] w-full rounded-3xl border border-[var(--border-default)] object-cover"
                    sizes="(max-width: 768px) 100vw, 896px"
                    src={post.image_url}
                    srcSet={
                      post.image_srcset ?? optimizedSrcSet(post.image_url)
                    }
                  />
                </figure>
              )}
            </ScrollReveal>

            <ScrollReveal delay={100}>
              <div className="mt-8">
                <PublicationBody body={loc?.body ?? post.body} />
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

            <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
              <Link
                className="inline-block text-sm font-semibold text-[var(--accent)] hover:underline no-underline"
                href="/publicaciones"
              >
                ← {t("publications.backToList")}
              </Link>
              <Link
                className="inline-block text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--accent)] no-underline"
                href="/publicaciones/guia"
              >
                {t("publications.guideLink")} →
              </Link>
            </div>
          </>
        )}
      </div>
    </DefaultLayout>
  );
}

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await fetchPublishedPublications();

  return {
    paths: (posts ?? []).map((p) => ({ params: { slug: p.slug } })),
    // Publicaciones futuras: se generan en la primera visita y luego se
    // sirven desde CDN (ISR), sin depender del cold start en cada lectura.
    fallback: "blocking",
  };
};

export const getStaticProps: GetStaticProps<{
  initialDetail: PublicationDetail | null;
}> = async ({ params }) => {
  const slug = typeof params?.slug === "string" ? params.slug : "";
  const detail = slug ? await fetchPublicationDetail(slug) : null;

  return {
    props: { initialDetail: detail },
    revalidate: 60,
  };
};
