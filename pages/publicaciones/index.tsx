import type { GetStaticProps } from "next";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";

import Seo from "@/components/Seo";
import DefaultLayout from "@/layouts/default";
import { useT } from "@/hooks/useT";
import {
  fetchPublications,
  sortByPublishedDesc,
  type Publication,
} from "@/lib/publications";
import { fetchPublishedPublications } from "@/lib/publications-server";
import ScrollReveal from "@/components/ui/ScrollReveal";
import PublicationCard from "@/components/PublicationCard";

export default function PublicacionesPage({
  initialPosts,
}: {
  initialPosts: Publication[] | null;
}) {
  const { t } = useT();
  const router = useRouter();
  const [posts, setPosts] = useState<Publication[]>(initialPosts ?? []);
  const [loading, setLoading] = useState(!initialPosts);
  const [error, setError] = useState(false);
  const activeTag =
    typeof router.query.tag === "string" ? router.query.tag : "";

  useEffect(() => {
    if (initialPosts) return;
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

  const tags = useMemo(() => {
    const set = new Set<string>();

    posts.forEach((p) => p.tags.forEach((tg) => set.add(tg)));

    return [...set].sort();
  }, [posts]);

  const visible = sortByPublishedDesc(
    activeTag ? posts.filter((p) => p.tags.includes(activeTag)) : posts,
  );

  const chipCls = (active: boolean) =>
    `rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors no-underline ${
      active
        ? "bg-[var(--accent)] text-[var(--text-interactive)]"
        : "border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--accent)]"
    }`;

  return (
    <DefaultLayout>
      <Seo
        description={t("publications.subtitle")}
        title={t("publications.badge")}
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-14 md:py-20">
        <ScrollReveal>
          <div className="space-y-3 text-center">
            <span className="ds-badge ds-badge-accent">
              {t("publications.badge")}
            </span>
            <h1
              className="text-4xl font-black text-[var(--text-primary)] md:text-5xl"
              style={{ letterSpacing: "-0.03em" }}
            >
              {t("publications.title")}
            </h1>
            <p className="mx-auto max-w-2xl leading-relaxed text-[var(--text-secondary)]">
              {t("publications.subtitle")}
            </p>
            <p>
              <a
                className="text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--accent)] no-underline"
                href="/publicaciones/guia"
              >
                {t("publications.guideLink")} →
              </a>
            </p>
          </div>
        </ScrollReveal>

        {tags.length > 0 && (
          <div className="mt-10 flex flex-wrap justify-center gap-2">
            <a className={chipCls(!activeTag)} href="/publicaciones">
              {t("publications.allTags")}
            </a>
            {tags.map((tag) => (
              <a
                key={tag}
                className={chipCls(activeTag === tag)}
                href={`/publicaciones/etiqueta/${encodeURIComponent(tag)}`}
              >
                {tag}
              </a>
            ))}
          </div>
        )}

        <div className="mt-10">
          {loading && (
            <div
              aria-busy="true"
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {[0, 1, 2].map((i) => (
                <div key={i} className="ds-card animate-pulse overflow-hidden">
                  <div className="aspect-[16/9] w-full bg-[var(--bg-surface)]" />
                  <div className="p-6">
                    <div className="h-4 w-1/3 rounded bg-[var(--bg-surface)]" />
                    <div className="mt-3 h-5 w-4/5 rounded bg-[var(--bg-surface)]" />
                    <div className="mt-3 h-4 w-full rounded bg-[var(--bg-surface)]" />
                    <div className="mt-2 h-4 w-2/3 rounded bg-[var(--bg-surface)]" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && error && (
            <div className="ds-card space-y-4 p-6 text-center">
              <p className="text-sm text-[var(--text-secondary)]">
                {t("publications.errorLoad")}
              </p>
              <button
                className="ds-btn-primary rounded-full px-5 py-2.5 text-sm font-bold"
                type="button"
                onClick={() => window.location.reload()}
              >
                {t("publications.retry")}
              </button>
            </div>
          )}

          {!loading && !error && visible.length === 0 && (
            <p className="ds-card p-8 text-center text-sm text-[var(--text-secondary)]">
              {t("publications.empty")}
            </p>
          )}

          {!loading && !error && visible.length > 0 && (
            <>
              {!activeTag && visible[0] && (
                <ScrollReveal>
                  <PublicationCard post={visible[0]} variant="featured" />
                </ScrollReveal>
              )}
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {(activeTag ? visible : visible.slice(1)).map((post, i) => (
                  <ScrollReveal key={post.id} delay={Math.min(i * 80, 240)}>
                    <PublicationCard post={post} />
                  </ScrollReveal>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </DefaultLayout>
  );
}

export const getStaticProps: GetStaticProps<{
  initialPosts: Publication[] | null;
}> = async () => ({
  props: { initialPosts: await fetchPublishedPublications() },
  revalidate: 60,
});
