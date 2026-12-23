"use client";
import type { Publication } from "@/lib/publications";

import Link from "next/link";

import { useT } from "@/hooks/useT";

export default function PublicationCard({ post }: { post: Publication }) {
  const { t, locale } = useT();
  const dateFmt = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const href = `/publicaciones/${post.slug}`;

  return (
    <article className="ds-card ds-card-interactive overflow-hidden">
      {post.image_url && (
        <Link className="block" href={href}>
          <img
            alt=""
            className="h-48 w-full object-cover"
            loading="lazy"
            sizes="(max-width: 768px) 100vw, 896px"
            src={post.image_url}
            srcSet={post.image_srcset ?? undefined}
          />
        </Link>
      )}
      <div className="p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          <span>{dateFmt.format(new Date(post.published_at))}</span>
          <span aria-hidden>·</span>
          <span>
            {t("publications.minutesRead", { n: post.reading_minutes })}
          </span>
          {post.pinned && (
            <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-white">
              {t("publications.pinned")}
            </span>
          )}
          {post.status === "draft" && (
            <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
              {t("publications.statusDraft")}
            </span>
          )}
        </div>
        <h2 className="mt-2 text-xl font-black text-[var(--text-primary)] md:text-2xl">
          <Link className="hover:text-[var(--accent)] no-underline" href={href}>
            {post.title}
          </Link>
        </h2>
        <p className="mt-2 leading-relaxed text-[var(--text-secondary)]">
          {post.excerpt}
        </p>
        {post.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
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
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <Link
            className="text-sm font-semibold text-[var(--accent)] hover:underline no-underline"
            href={href}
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
              {t("publications.readOnLinkedin")} →
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
