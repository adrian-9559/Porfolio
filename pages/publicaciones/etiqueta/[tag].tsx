"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

import Seo from "@/components/Seo";
import DefaultLayout from "@/layouts/default";
import { useT } from "@/hooks/useT";
import { fetchPublications, type Publication } from "@/lib/publications";
import ScrollReveal from "@/components/ui/ScrollReveal";
import PublicationCard from "@/components/PublicationCard";

export default function EtiquetaPage() {
  const { t } = useT();
  const router = useRouter();
  const tag = typeof router.query.tag === "string" ? router.query.tag : "";
  const [posts, setPosts] = useState<Publication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!tag) return;
    let alive = true;

    setLoading(true);
    fetchPublications({ tag })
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
  }, [tag]);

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
              <PublicationCard post={post} />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </DefaultLayout>
  );
}
