import type { GetStaticPaths, GetStaticProps } from "next";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

import Seo from "@/components/Seo";
import DefaultLayout from "@/layouts/default";
import { useT } from "@/hooks/useT";
import {
  fetchPublications,
  sortByPublishedDesc,
  type Publication,
} from "@/lib/publications";
import {
  fetchPublishedByTag,
  fetchPublishedPublications,
} from "@/lib/publications-server";
import ScrollReveal from "@/components/ui/ScrollReveal";
import PublicationCard from "@/components/PublicationCard";

export default function EtiquetaPage({
  initialPosts,
  tag: tagProp,
}: {
  initialPosts: Publication[] | null;
  tag: string;
}) {
  const { t } = useT();
  const router = useRouter();
  const tag =
    tagProp || (typeof router.query.tag === "string" ? router.query.tag : "");
  const [posts, setPosts] = useState<Publication[]>(initialPosts ?? []);
  const [loading, setLoading] = useState(!initialPosts);
  const [error, setError] = useState(false);

  const load = useCallback(async (tagToLoad: string) => {
    setLoading(true);
    setError(false);
    try {
      setPosts(await fetchPublications({ tag: tagToLoad }));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!tag || initialPosts) return;
    void load(tag);
  }, [tag, initialPosts, load]);

  return (
    <DefaultLayout>
      <Seo
        description={t("publications.subtitle")}
        title={`${t("publications.tagPage")} ${tag}`}
      />
      <div className="mx-auto w-full max-w-4xl px-4 py-14 md:py-20">
        <ScrollReveal>
          <div className="space-y-3 text-center">
            <span className="ds-badge ds-badge-accent">
              {t("publications.badge")}
            </span>
            <h1
              className="text-4xl font-black text-[var(--text-primary)] md:text-5xl"
              style={{ letterSpacing: "-0.03em" }}
            >
              {tag}
            </h1>
            <Link
              className="inline-block text-sm font-semibold text-[var(--accent)] hover:underline no-underline"
              href="/publicaciones"
            >
              ← {t("publications.backToList")}
            </Link>
          </div>
        </ScrollReveal>

        <div className="mt-10 space-y-6">
          {loading && (
            <div aria-busy="true" className="ds-card animate-pulse p-6">
              <div className="h-5 w-1/3 rounded bg-[var(--bg-surface)]" />
              <div className="mt-4 h-4 w-full rounded bg-[var(--bg-surface)]" />
            </div>
          )}
          {!loading && error && (
            <div className="ds-card space-y-4 p-6 text-center">
              <p className="text-sm text-[var(--text-secondary)]">
                {t("publications.errorLoad")}
              </p>
              <button
                className="ds-btn-primary !py-2 !text-sm"
                type="button"
                onClick={() => void load(tag)}
              >
                {t("publications.retry")}
              </button>
            </div>
          )}
          {!loading && !error && posts.length === 0 && (
            <p className="ds-card p-8 text-center text-sm text-[var(--text-secondary)]">
              {t("publications.empty")}
            </p>
          )}
          {sortByPublishedDesc(posts).map((post, i) => (
            <ScrollReveal key={post.id} delay={Math.min(i * 80, 240)}>
              <PublicationCard post={post} />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </DefaultLayout>
  );
}

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await fetchPublishedPublications();
  const tags = [...new Set((posts ?? []).flatMap((p) => p.tags))];

  return {
    paths: tags.map((tag) => ({ params: { tag } })),
    fallback: "blocking",
  };
};

export const getStaticProps: GetStaticProps<{
  initialPosts: Publication[] | null;
  tag: string;
}> = async ({ params }) => {
  const tag = typeof params?.tag === "string" ? params.tag : "";

  return {
    props: {
      initialPosts: tag ? await fetchPublishedByTag(tag) : null,
      tag,
    },
    revalidate: 60,
  };
};
