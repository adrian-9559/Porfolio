"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

import { useT } from "@/hooks/useT";
import {
  fetchPublications,
  sortByPublishedDesc,
  type Publication,
} from "@/lib/publications";
import PublicationCard from "@/components/PublicationCard";
import ScrollReveal from "@/components/ui/ScrollReveal";

export default function PublicationsPreview({
  initialPosts,
}: {
  /** Publicaciones del prerender SSR/ISR de la home; null = el servidor no
      pudo obtenerlas y se reintentan en cliente. */
  initialPosts?: Publication[] | null;
}) {
  const { t } = useT();
  const [posts, setPosts] = useState<Publication[]>(() =>
    initialPosts ? sortByPublishedDesc(initialPosts).slice(0, 3) : [],
  );

  useEffect(() => {
    if (initialPosts) return;
    let alive = true;

    fetchPublications()
      .then((data) => {
        if (alive) setPosts(sortByPublishedDesc(data).slice(0, 3));
      })
      .catch(() => {});

    return () => {
      alive = false;
    };
  }, [initialPosts]);

  if (posts.length === 0) return null;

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

        <div className="grid gap-6 md:grid-cols-3">
          {posts.map((post, i) => (
            <ScrollReveal key={post.id} delay={i * 100}>
              <PublicationCard post={post} />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
