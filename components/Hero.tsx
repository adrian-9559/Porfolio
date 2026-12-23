"use client";
import { useEffect, useState, useRef, lazy, Suspense } from "react";
import { ArrowShapeDownToLine } from "@gravity-ui/icons";
import { Avatar, Button, Tooltip } from "@heroui/react";
import Link from "next/link";

import { useT } from "@/hooks/useT";
import { siteConfig } from "@/config/site";
import ScrollReveal from "@/components/ui/ScrollReveal";

const HeroScene = lazy(() =>
  import("./hero/HeroScene").then((m) => ({ default: m.HeroScene })),
);

const TITLES = [
  "Full Stack Developer",
  "Software Engineer",
  "React & Node.js",
  "Creative Coder",
];

export default function Hero() {
  const { t, locale } = useT();
  const [titleIdx, setTitleIdx] = useState(0);
  const [displayed, setDisplayed] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const mouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const glowRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");

    setReducedMotion(media.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);

    media.addEventListener("change", onChange);

    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setDisplayed(TITLES[0]);

      return;
    }
    const current = TITLES[titleIdx];
    let timeout: ReturnType<typeof setTimeout>;

    if (!isDeleting && displayed.length < current.length) {
      timeout = setTimeout(
        () => setDisplayed(current.slice(0, displayed.length + 1)),
        80,
      );
    } else if (!isDeleting && displayed.length === current.length) {
      timeout = setTimeout(() => setIsDeleting(true), 2000);
    } else if (isDeleting && displayed.length > 0) {
      timeout = setTimeout(
        () => setDisplayed(current.slice(0, displayed.length - 1)),
        40,
      );
    } else if (isDeleting && displayed.length === 0) {
      setIsDeleting(false);
      setTitleIdx((prev) => (prev + 1) % TITLES.length);
    }

    return () => clearTimeout(timeout);
  }, [displayed, isDeleting, titleIdx, reducedMotion]);

  useEffect(() => {
    const handleMouse = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
      if (glowRef.current) {
        glowRef.current.style.background = `radial-gradient(600px circle at ${e.clientX}px ${e.clientY}px, rgba(124,58,237,0.04), transparent 40%)`;
      }
    };

    window.addEventListener("mousemove", handleMouse);

    return () => window.removeEventListener("mousemove", handleMouse);
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleDownloadCV = async () => {
    let file = "/cv/Adrian_Escribano_CV.pdf";

    if (locale === "en") {
      try {
        const res = await fetch("/cv/Adrian_Escribano_CV_EN.pdf", {
          method: "HEAD",
        });

        if (res.ok) file = "/cv/Adrian_Escribano_CV_EN.pdf";
      } catch {}
    }
    const link = document.createElement("a");

    link.href = file;
    link.download = file.split("/").pop() ?? "Adrian_Escribano_CV.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const parallaxSlow = scrollY * 0.3;

  return (
    <section
      ref={sectionRef}
      className="relative w-full pt-10 pb-16 md:pt-16 md:pb-24"
    >
      <div
        ref={glowRef}
        className="fixed inset-0 -z-10 pointer-events-none transition-all duration-300"
      />

      {/* 3D Background (desactivado con movimiento reducido) */}
      {!reducedMotion && (
        <div
          className="absolute inset-0 -z-10"
          style={{ transform: `translateY(${parallaxSlow}px)` }}
        >
          <Suspense fallback={null}>
            <HeroScene />
          </Suspense>
        </div>
      )}

      {/* Content */}
      <div className="flex flex-col items-center text-center space-y-8">
        <ScrollReveal>
          <span className="ds-badge ds-badge-accent">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
            </span>
            {t("hero.available")}
          </span>
        </ScrollReveal>

        <ScrollReveal className="relative mx-auto" delay={100}>
          {/* Floating colored dots around photo */}
          <div
            aria-hidden
            className="absolute -inset-x-6 -inset-y-6 pointer-events-none"
          >
            <div
              className="absolute w-3 h-3 rounded-full animate-float-slow"
              style={{
                top: "0%",
                right: "20%",
                background: "#8b5cf6",
              }}
            />
            <div
              className="absolute w-2.5 h-2.5 rounded-full animate-float-slow animation-delay-2000"
              style={{
                top: "50%",
                right: "0%",
                background: "#06b6d4",
              }}
            />
            <div
              className="absolute w-3 h-3 rounded-full animate-float-slow animation-delay-4000"
              style={{
                bottom: "5%",
                left: "15%",
                background: "#ec4899",
              }}
            />
          </div>

          <div className="relative w-32 h-32 rounded-2xl overflow-hidden shadow-2xl rotate-1 hover:rotate-0 transition-transform duration-500 border border-[var(--border-default)]">
            <Avatar className="w-full h-full rounded-none">
              <Avatar.Image
                alt="Adrián Escribano"
                className="object-cover"
                src="/images/profile.png"
              />
              <Avatar.Fallback className="text-3xl font-black text-[var(--text-primary)] bg-[var(--bg-surface)] w-full h-full rounded-none">
                A
              </Avatar.Fallback>
            </Avatar>
          </div>
        </ScrollReveal>

        <ScrollReveal className="space-y-4 max-w-3xl" delay={200}>
          <p
            className="text-sm font-semibold tracking-widest uppercase"
            style={{ color: "var(--text-muted)" }}
          >
            {t("hero.greeting")}
          </p>
          <h1
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black"
            style={{
              letterSpacing: "-0.04em",
              lineHeight: 1.04,
              color: "var(--text-primary)",
            }}
          >
            <span className="block ds-gradient-text h-[2.08em]">
              {displayed}
              <span className="inline-block w-[3px] h-[0.9em] bg-current ml-0.5 animate-pulse align-middle" />
            </span>
          </h1>
          <p
            className="text-base md:text-lg leading-relaxed max-w-lg mx-auto"
            style={{ color: "var(--text-secondary)" }}
          >
            {t("hero.description")}
          </p>
        </ScrollReveal>

        <ScrollReveal
          className="flex flex-col sm:flex-row gap-3 items-center"
          delay={300}
        >
          <Link href="#projects">
            <button className="ds-btn-primary px-8 py-3.5 text-sm font-semibold !rounded-full">
              {t("hero.viewProjects")}
            </button>
          </Link>
          <Tooltip>
            <Tooltip.Trigger>
              <Button
                isIconOnly
                aria-label={t("hero.downloadCV")}
                className="ds-btn-icon !w-11 !h-11 !rounded-full"
                variant="ghost"
                onPress={handleDownloadCV}
              >
                <ArrowShapeDownToLine
                  className="w-4 h-4"
                  style={{ color: "var(--text-primary)" }}
                />
              </Button>
            </Tooltip.Trigger>
            <Tooltip.Content>
              <p className="text-xs font-medium">{t("hero.downloadCV")}</p>
            </Tooltip.Content>
          </Tooltip>
          <Tooltip>
            <Tooltip.Trigger>
              <a
                aria-label="GitHub"
                className="ds-btn-icon !w-11 !h-11 !rounded-full inline-flex items-center justify-center"
                href={siteConfig.links.github}
                rel="noopener noreferrer"
                target="_blank"
              >
                <svg
                  aria-hidden="true"
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                </svg>
              </a>
            </Tooltip.Trigger>
            <Tooltip.Content>
              <p className="text-xs font-medium">GitHub</p>
            </Tooltip.Content>
          </Tooltip>
        </ScrollReveal>

        <ScrollReveal
          className="flex flex-wrap justify-center gap-2 max-w-md pt-2"
          delay={400}
        >
          {[
            "React",
            "Next.js",
            "TypeScript",
            "Node.js",
            "Supabase",
            "Docker",
          ].map((tech) => (
            <span
              key={tech}
              className="px-3 py-1 text-xs font-medium text-[var(--text-muted)] border border-[var(--border-default)] rounded-full"
            >
              {tech}
            </span>
          ))}
        </ScrollReveal>

        <ScrollReveal className="pt-8" delay={500}>
          <Link
            className="inline-flex flex-col items-center gap-1 hover:opacity-80 transition-colors no-underline"
            href="#about-preview"
            style={{ color: "var(--text-muted)" }}
          >
            <span className="text-xs font-medium tracking-wide uppercase">
              Scroll
            </span>
            <svg
              className="w-5 h-5 animate-scroll-bounce"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M19 14l-7 7m0 0l-7-7m7 7V3"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </svg>
          </Link>
        </ScrollReveal>
      </div>
    </section>
  );
}
