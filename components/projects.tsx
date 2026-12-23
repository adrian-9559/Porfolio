"use client";
import { useMemo, useState } from "react";
import { LogoGithub, ArrowUpRightFromSquare } from "@gravity-ui/icons";
import Image from "next/image";
import Link from "next/link";

import { useT } from "@/hooks/useT";
import ScrollReveal from "@/components/ui/ScrollReveal";
import {
  PROJECT_CATEGORIES,
  getFeaturedProjects,
  projects,
  type ProjectCategory,
  type ProjectMeta,
} from "@/data/projects";

function CoverImage({ project }: { project: ProjectMeta }) {
  const { cover } = project;

  if (cover.kind === "illustration") {
    // Portada SVG diseñada: se sirve tal cual, sin optimizar como raster.
    return (
      <img
        alt={cover.alt}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        loading="lazy"
        src={cover.src}
      />
    );
  }

  return (
    <Image
      fill
      alt={cover.alt}
      className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      src={cover.src}
    />
  );
}

function ProjectCard({ project, idx }: { project: ProjectMeta; idx: number }) {
  const { t } = useT();

  return (
    <ScrollReveal delay={idx * 80}>
      <article className="group ds-card ds-card-compact ds-card-interactive flex h-full flex-col overflow-hidden !p-0">
        <Link
          aria-label={`${t("projects.viewCase")}: ${project.title}`}
          className="relative block aspect-[3/2] overflow-hidden no-underline"
          href={`/projects/${project.slug}`}
        >
          <CoverImage project={project} />
          <span className="absolute right-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
            {project.cover.kind === "screenshot"
              ? t("projects.screenshot")
              : t("projects.illustration")}
          </span>
          <span className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </Link>

        <div className="flex flex-1 flex-col p-5">
          <div className="mb-2 flex items-start justify-between gap-2">
            <Link
              className="text-lg font-bold text-[var(--text-primary)] transition-colors hover:text-[var(--accent)] no-underline"
              href={`/projects/${project.slug}`}
              style={{ letterSpacing: "-0.02em" }}
            >
              {project.title}
            </Link>
            <div className="flex flex-shrink-0 gap-1.5 pt-0.5">
              {project.github && (
                <Link
                  aria-label={`${t("sections.projects.githubLink")} — ${project.title}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] no-underline"
                  href={project.github}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <LogoGithub className="h-3.5 w-3.5" />
                </Link>
              )}
              {project.demo && (
                <Link
                  aria-label={`${t("sections.projects.demoLink")} — ${project.title}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] no-underline"
                  href={project.demo}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <ArrowUpRightFromSquare className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>

          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {project.role} · {project.yearLabel}
          </p>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">
            {project.tagline}
          </p>

          <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[var(--border-default)] pt-4">
            {project.stack.slice(0, 5).map((tag) => (
              <span key={tag} className="ds-badge">
                {tag}
              </span>
            ))}
          </div>

          <Link
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[var(--accent)] transition-all hover:gap-2.5 no-underline"
            href={`/projects/${project.slug}`}
          >
            {t("projects.viewCase")}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </article>
    </ScrollReveal>
  );
}

export default function Projects({
  onlyFeatured = false,
}: {
  onlyFeatured?: boolean;
}) {
  const { t } = useT();
  const [filter, setFilter] = useState<ProjectCategory | "all">("all");

  const base = useMemo(
    () => (onlyFeatured ? getFeaturedProjects() : projects),
    [onlyFeatured],
  );
  const filtered = useMemo(
    () => (filter === "all" ? base : base.filter((p) => p.category === filter)),
    [base, filter],
  );

  return (
    <section className="relative w-full scroll-mt-28" id="projects">
      <div className="space-y-10">
        <ScrollReveal>
          <div className="space-y-2 text-center">
            <p className="ds-section-label">{t("sections.projects.badge")}</p>
            <h2
              className="text-3xl font-black md:text-4xl"
              style={{ letterSpacing: "-0.03em", color: "var(--text-primary)" }}
            >
              {t("sections.projects.title")}
            </h2>
            <p
              className="mx-auto max-w-xl text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              {t("sections.projects.desc")}
            </p>
          </div>
        </ScrollReveal>

        {!onlyFeatured && (
          <ScrollReveal delay={100}>
            <div
              aria-label={t("sections.projects.badge")}
              className="flex flex-wrap gap-2"
              role="tablist"
            >
              {PROJECT_CATEGORIES.map((f) => (
                <button
                  key={f.id}
                  aria-pressed={filter === f.id}
                  className={`ds-tab ${filter === f.id ? "ds-tab-active" : ""}`}
                  type="button"
                  onClick={() => setFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </ScrollReveal>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((project, idx) => (
            <ProjectCard key={project.slug} idx={idx} project={project} />
          ))}
        </div>

        <ScrollReveal>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link className="ds-btn-primary no-underline" href="/projects">
              {t("projects.viewAllInPortfolio")}
            </Link>
            <Link
              className="ds-btn-primary no-underline"
              href="https://github.com/adrian-9559"
              rel="noopener noreferrer"
              target="_blank"
            >
              <LogoGithub className="h-4 w-4" />
              {t("sections.projects.viewAll")}
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
