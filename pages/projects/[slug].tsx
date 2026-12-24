"use client";
import type { GetStaticPaths, GetStaticProps } from "next";

import Image from "next/image";
import Link from "next/link";

import DefaultLayout from "@/layouts/default";
import Seo from "@/components/Seo";
import VersionTimeline from "@/components/projects/VersionTimeline";
import VersionTabs from "@/components/projects/VersionTabs";
import ScrollReveal from "@/components/ui/ScrollReveal";
import {
  getProjectBySlug,
  getProjectSlugs,
  projects,
  type ProjectMeta,
} from "@/data/projects";
import { useT } from "@/hooks/useT";
import { localizeProject } from "@/data/projectDetails";

interface Props {
  project: ProjectMeta;
  prevProject: { slug: string; title: string } | null;
  nextProject: { slug: string; title: string } | null;
}

export default function ProjectCasePage({
  project,
  prevProject,
  nextProject,
}: Props) {
  const { t, locale } = useT();
  const loc = localizeProject(project, locale);

  return (
    <DefaultLayout>
      <Seo
        description={loc.tagline}
        title={`${project.title} — ${t("sections.projects.badge")}`}
      />

      <article className="space-y-12">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]"
        >
          <Link
            className="no-underline transition-colors hover:text-[var(--text-primary)]"
            href="/"
          >
            {t("nav.home")}
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            className="no-underline transition-colors hover:text-[var(--text-primary)]"
            href="/projects"
          >
            {t("sections.projects.badge")}
          </Link>
          <span aria-hidden="true">/</span>
          <span
            aria-current="page"
            className="max-w-[260px] truncate font-medium text-[var(--text-secondary)]"
          >
            {project.title}
          </span>
        </nav>

        {/* Header */}
        <ScrollReveal>
          <header className="space-y-4">
            <p className="ds-section-label">{project.yearLabel}</p>
            <h1
              className="text-4xl font-black leading-tight text-[var(--text-primary)] md:text-5xl"
              style={{ letterSpacing: "-0.04em" }}
            >
              {project.title}
            </h1>
            <p className="max-w-2xl text-lg leading-relaxed text-[var(--text-secondary)]">
              {loc.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="rounded-full border border-[var(--border-hover)] bg-[var(--accent-light)] px-3 py-1 text-xs font-bold text-[var(--accent)]">
                {t("projects.roleLabel")}: {loc.role}
              </span>
              {project.github && (
                <a
                  className="ds-btn-primary !rounded-full px-4 py-2 text-xs no-underline"
                  href={project.github}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {t("sections.projects.githubLink")}
                </a>
              )}
              {project.demo && (
                <a
                  className="rounded-full border border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] no-underline transition-colors hover:border-[var(--border-hover)]"
                  href={project.demo}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {t("sections.projects.demoLink")}
                </a>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {project.stack.map((tag) => (
                <span key={tag} className="ds-badge">
                  {tag}
                </span>
              ))}
            </div>
          </header>
        </ScrollReveal>

        {/* Cover */}
        <ScrollReveal delay={100}>
          <figure className="overflow-hidden rounded-3xl border border-[var(--border-default)] shadow-lg">
            <div className="group relative aspect-[16/9] overflow-hidden">
              {project.cover.kind === "illustration" ? (
                <img
                  alt={project.cover.alt}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  src={project.cover.src}
                />
              ) : (
                <Image
                  fill
                  priority
                  alt={project.cover.alt}
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  sizes="(max-width: 1024px) 100vw, 896px"
                  src={project.cover.src}
                />
              )}
            </div>
            <figcaption className="border-t border-[var(--border-default)] bg-[var(--bg-surface)] px-5 py-3 text-xs text-[var(--text-muted)]">
              {project.cover.caption} ·{" "}
              {project.cover.kind === "screenshot"
                ? t("projects.screenshot")
                : t("projects.illustration")}
            </figcaption>
          </figure>
        </ScrollReveal>

        {/* Description */}
        <ScrollReveal>
          <section aria-label={t("projects.aboutTitle")} className="space-y-4">
            <h2
              className="text-2xl font-black text-[var(--text-primary)]"
              style={{ letterSpacing: "-0.03em" }}
            >
              {t("projects.aboutTitle")}
            </h2>
            {loc.description.map((paragraph) => (
              <p
                key={paragraph.slice(0, 32)}
                className="max-w-3xl leading-relaxed text-[var(--text-secondary)]"
              >
                {paragraph}
              </p>
            ))}
          </section>
        </ScrollReveal>

        {/* Problema que resuelve */}
        {loc.problem.length > 0 && (
          <ScrollReveal>
            <section
              aria-label={t("projects.problemTitle")}
              className="space-y-4"
            >
              <h2
                className="text-2xl font-black text-[var(--text-primary)]"
                style={{ letterSpacing: "-0.03em" }}
              >
                {t("projects.problemTitle")}
              </h2>
              {loc.problem.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 32)}
                  className="max-w-3xl leading-relaxed text-[var(--text-secondary)]"
                >
                  {paragraph}
                </p>
              ))}
            </section>
          </ScrollReveal>
        )}

        {/* Funcionalidades */}
        {loc.features.length > 0 && (
          <ScrollReveal>
            <section
              aria-label={t("projects.featuresTitle")}
              className="space-y-4"
            >
              <h2
                className="text-2xl font-black text-[var(--text-primary)]"
                style={{ letterSpacing: "-0.03em" }}
              >
                {t("projects.featuresTitle")}
              </h2>
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {loc.features.map((feature) => (
                  <li
                    key={feature.slice(0, 40)}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text-secondary)]"
                  >
                    <svg
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M5 13l4 4L19 7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                      />
                    </svg>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </section>
          </ScrollReveal>
        )}

        {/* Stack y arquitectura */}
        {loc.architecture.length > 0 && (
          <ScrollReveal>
            <section
              aria-label={t("projects.architectureTitle")}
              className="space-y-4"
            >
              <h2
                className="text-2xl font-black text-[var(--text-primary)]"
                style={{ letterSpacing: "-0.03em" }}
              >
                {t("projects.architectureTitle")}
              </h2>
              {loc.architecture.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 32)}
                  className="max-w-3xl leading-relaxed text-[var(--text-secondary)]"
                >
                  {paragraph}
                </p>
              ))}
            </section>
          </ScrollReveal>
        )}

        {/* Mi rol y decisiones técnicas */}
        {loc.decisions.length > 0 && (
          <ScrollReveal>
            <section
              aria-label={t("projects.roleDecisionsTitle")}
              className="space-y-4"
            >
              <h2
                className="text-2xl font-black text-[var(--text-primary)]"
                style={{ letterSpacing: "-0.03em" }}
              >
                {t("projects.roleDecisionsTitle")}
              </h2>
              <p className="text-sm font-bold text-[var(--text-primary)]">
                {t("projects.roleLabel")}: {loc.role}
              </p>
              <ul className="space-y-2.5">
                {loc.decisions.map((decision) => (
                  <li
                    key={decision.slice(0, 40)}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text-secondary)]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]"
                    />
                    <span>{decision}</span>
                  </li>
                ))}
              </ul>
            </section>
          </ScrollReveal>
        )}

        {/* Retos y cómo se resolvieron */}
        {loc.challenges.length > 0 && (
          <section
            aria-label={t("projects.challengesTitle")}
            className="space-y-5"
          >
            <ScrollReveal>
              <h2
                className="text-2xl font-black text-[var(--text-primary)]"
                style={{ letterSpacing: "-0.03em" }}
              >
                {t("projects.challengesTitle")}
              </h2>
            </ScrollReveal>
            <div className="grid gap-4 md:grid-cols-2">
              {loc.challenges.map((challenge, idx) => (
                <ScrollReveal key={challenge.title} delay={(idx % 2) * 80}>
                  <article className="ds-card h-full p-5">
                    <h3 className="font-black text-[var(--text-primary)]">
                      {challenge.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                      <strong className="font-bold text-[var(--text-primary)]">
                        {t("projects.challengeProblem")}:
                      </strong>{" "}
                      {challenge.problem}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                      <strong className="font-bold text-[var(--text-primary)]">
                        {t("projects.challengeResolution")}:
                      </strong>{" "}
                      {challenge.resolution}
                    </p>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </section>
        )}

        {/* Gallery */}
        {project.gallery.length > 0 && (
          <section
            aria-label={t("projects.galleryTitle")}
            className="space-y-5"
          >
            <ScrollReveal>
              <h2
                className="text-2xl font-black text-[var(--text-primary)]"
                style={{ letterSpacing: "-0.03em" }}
              >
                {t("projects.galleryTitle")}
              </h2>
            </ScrollReveal>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {project.gallery.map((image, idx) => (
                <ScrollReveal key={image.src} delay={(idx % 2) * 80}>
                  <figure className="group overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] transition-shadow hover:shadow-lg">
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <Image
                        fill
                        alt={image.alt}
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                        sizes="(max-width: 768px) 100vw, 448px"
                        src={image.src}
                      />
                    </div>
                    <figcaption className="px-4 py-3 text-xs leading-relaxed text-[var(--text-muted)]">
                      {image.caption}
                    </figcaption>
                  </figure>
                </ScrollReveal>
              ))}
            </div>
          </section>
        )}

        {/* Evolution */}
        <section aria-label={t("projects.versionsTitle")} className="space-y-5">
          <ScrollReveal>
            <div>
              <p className="ds-section-label">{t("projects.evolutionBadge")}</p>
              <h2
                className="mt-1 text-2xl font-black text-[var(--text-primary)]"
                style={{ letterSpacing: "-0.03em" }}
              >
                {t("projects.versionsTitle")}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
                {t("projects.versionsDesc")}
              </p>
            </div>
          </ScrollReveal>
          {project.versionTabs ? (
            <VersionTabs projectTitle={project.title} versions={loc.versions} />
          ) : (
            <VersionTimeline
              projectTitle={project.title}
              versions={loc.versions}
            />
          )}
        </section>

        {/* Lessons */}
        {loc.lessons.length > 0 && (
          <ScrollReveal>
            <section
              aria-label={t("projects.lessonsTitle")}
              className="rounded-2xl border border-[var(--border-default)] bg-[var(--accent-light)] p-6"
            >
              <h2
                className="text-lg font-black text-[var(--text-primary)]"
                style={{ letterSpacing: "-0.02em" }}
              >
                {t("projects.lessonsTitle")}
              </h2>
              <ul className="mt-3 space-y-2.5">
                {loc.lessons.map((lesson) => (
                  <li
                    key={lesson.slice(0, 32)}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text-secondary)]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-[var(--accent)]"
                    />
                    <span>{lesson}</span>
                  </li>
                ))}
              </ul>
            </section>
          </ScrollReveal>
        )}

        {/* Enlaces */}
        {(project.github || project.demo) && (
          <ScrollReveal>
            <section
              aria-label={t("projects.linksTitle")}
              className="space-y-4"
            >
              <h2
                className="text-2xl font-black text-[var(--text-primary)]"
                style={{ letterSpacing: "-0.03em" }}
              >
                {t("projects.linksTitle")}
              </h2>
              <div className="flex flex-wrap gap-3">
                {project.demo && (
                  <a
                    className="ds-btn-primary rounded-full px-6 py-3 text-sm font-bold no-underline"
                    href={project.demo}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {t("sections.projects.demoLink")} ↗
                  </a>
                )}
                {project.github && (
                  <a
                    className="ds-btn-secondary rounded-full px-6 py-3 text-sm font-bold no-underline"
                    href={project.github}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {t("sections.projects.githubLink")} ↗
                  </a>
                )}
                {loc.extraLinks.map((link) => (
                  <a
                    key={link.href}
                    className="ds-btn-secondary rounded-full px-5 py-2.5 text-xs font-bold no-underline"
                    href={link.href}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {link.label} ↗
                  </a>
                ))}
              </div>
            </section>
          </ScrollReveal>
        )}

        {/* Prev / next */}
        <nav
          aria-label={t("projects.otherProjects")}
          className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-default)] pt-6"
        >
          {prevProject ? (
            <Link
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)] no-underline"
              href={`/projects/${prevProject.slug}`}
            >
              <span aria-hidden="true">←</span> {prevProject.title}
            </Link>
          ) : (
            <span />
          )}
          <Link
            className="text-sm font-bold text-[var(--accent)] hover:underline no-underline"
            href="/projects"
          >
            {t("projects.viewAllInPortfolio")}
          </Link>
          {nextProject ? (
            <Link
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)] no-underline"
              href={`/projects/${nextProject.slug}`}
            >
              {nextProject.title} <span aria-hidden="true">→</span>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </article>
    </DefaultLayout>
  );
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: getProjectSlugs().map((slug) => ({ params: { slug } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const slug = params?.slug as string;
  const project = getProjectBySlug(slug);

  if (!project) return { notFound: true };

  const idx = projects.findIndex((p) => p.slug === slug);
  const prev = idx > 0 ? projects[idx - 1] : null;
  const next = idx < projects.length - 1 ? projects[idx + 1] : null;

  return {
    props: {
      project,
      prevProject: prev ? { slug: prev.slug, title: prev.title } : null,
      nextProject: next ? { slug: next.slug, title: next.title } : null,
    },
  };
};
