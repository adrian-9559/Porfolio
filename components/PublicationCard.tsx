"use client";
import Link from "next/link";

import { localizedPublication, type Publication } from "@/lib/publications";
import { cleanPublicationText } from "@/components/publications/PublicationBody";
import { useT } from "@/hooks/useT";

function CoverPlaceholder({ title }: { title: string }) {
  const initial = (title.trim()[0] ?? "P").toUpperCase();

  return (
    <div
      aria-hidden="true"
      className="flex aspect-[16/9] w-full items-center justify-center bg-[var(--bg-surface)]"
    >
      <span className="text-6xl font-black text-[var(--text-muted)] opacity-40">
        {initial}
      </span>
    </div>
  );
}

export default function PublicationCard({
  post,
  variant = "default",
}: {
  post: Publication;
  variant?: "default" | "featured";
}) {
  const { t, locale } = useT();
  const dateFmt = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const href = `/publicaciones/${post.slug}`;
  const featured = variant === "featured";
  const loc = localizedPublication(post, locale);
  const excerpt = cleanPublicationText(loc.excerpt);

  const cover = post.image_url ? (
    <Link
      className={`block shrink-0 ${featured ? "md:w-2/5" : ""}`}
      href={href}
    >
      <img
        alt={loc.title}
        className={
          featured
            ? "h-56 w-full object-cover md:h-full md:min-h-72"
            : "aspect-[16/9] w-full object-cover"
        }
        loading="lazy"
        sizes={
          featured
            ? "(max-width: 768px) 100vw, 40vw"
            : "(max-width: 768px) 100vw, 400px"
        }
        src={post.image_url}
        srcSet={post.image_srcset ?? undefined}
      />
    </Link>
  ) : featured ? (
    <div className="shrink-0 md:w-2/5">
      <CoverPlaceholder title={loc.title} />
    </div>
  ) : (
    <CoverPlaceholder title={loc.title} />
  );

  return (
    <article
      className={`ds-card ds-card-interactive flex h-full flex-col overflow-hidden ${
        featured ? "md:flex-row" : ""
      }`}
    >
      {cover}
      <div
        className={`flex flex-1 flex-col p-6 ${featured ? "md:justify-center md:p-8" : ""}`}
      >
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
          <span>{dateFmt.format(new Date(post.published_at))}</span>
          <span aria-hidden>·</span>
          <span>
            {t("publications.minutesRead", { n: post.reading_minutes })}
          </span>
          {post.pinned && (
            <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-[var(--text-interactive)]">
              {t("publications.pinned")}
            </span>
          )}
          {post.status === "draft" && (
            <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
              {t("publications.statusDraft")}
            </span>
          )}
        </div>

        <h2
          className={`mt-2.5 font-black text-[var(--text-primary)] ${
            featured ? "text-2xl md:text-3xl" : "text-lg"
          }`}
          style={{ letterSpacing: "-0.02em" }}
        >
          <Link
            className="line-clamp-2 hover:text-[var(--accent)] no-underline"
            href={href}
          >
            {loc.title}
          </Link>
        </h2>

        {excerpt && (
          <p
            className={`mt-2 text-sm leading-relaxed text-[var(--text-secondary)] ${
              featured ? "line-clamp-4" : "line-clamp-3"
            }`}
          >
            {excerpt}
          </p>
        )}

        {post.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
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

        <div className="mt-auto flex flex-wrap items-center gap-4 pt-5">
          <Link
            className="text-sm font-bold text-[var(--accent)] hover:underline no-underline"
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
