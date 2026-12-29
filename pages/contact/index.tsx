"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import ContactForm from "@/components/contact/contactForm";
import Seo from "@/components/Seo";
import DefaultLayout from "@/layouts/default";
import { useT } from "@/hooks/useT";
import { siteConfig } from "@/config/site";
import ScrollReveal from "@/components/ui/ScrollReveal";

const EMAIL = siteConfig.contact.email;

function ArrowUpRight({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        d="M7 17L17 7M8 7h9v9"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
      />
    </svg>
  );
}

function CopyEmailButton() {
  const { t } = useT();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Sin acceso al portapapeles: el enlace mailto de la fila sigue visible.
    }
  };

  return (
    <button
      className="mt-3 inline-flex min-h-[2.75rem] items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-bold text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
      type="button"
      onClick={copyEmail}
    >
      {copied ? (
        <svg
          aria-hidden="true"
          className="h-3.5 w-3.5 text-[var(--accent)]"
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
      ) : (
        <svg
          aria-hidden="true"
          className="h-3.5 w-3.5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            d="M8 7v-2a2 2 0 012-2h6a2 2 0 012 2v6h-2M5 9h9a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2v-9a2 2 0 012-2z"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
          />
        </svg>
      )}
      {copied ? t("contact.copiedEmail") : t("contact.copyEmail")}
      <span aria-live="polite" className="sr-only">
        {copied ? t("contact.copiedEmail") : ""}
      </span>
    </button>
  );
}

interface ChannelRowProps {
  index: string;
  label: string;
  value: string;
  description: string;
  href: string;
  external?: boolean;
  children?: React.ReactNode;
}

function ChannelRow({
  index,
  label,
  value,
  description,
  href,
  external = false,
  children,
}: ChannelRowProps) {
  return (
    <li className="border-t border-[var(--border-default)]">
      <div className="group flex items-start gap-4 px-1 py-5 transition-colors sm:px-3 sm:-mx-3 rounded-[var(--radius-lg)] hover:bg-[var(--bg-hover)]">
        <span className="pt-1 font-mono text-xs font-bold text-[var(--accent)]">
          {index}
        </span>
        <div className="min-w-0 flex-1">
          <Link
            className="flex items-start justify-between gap-3 no-underline"
            href={href}
            rel={external ? "noopener noreferrer" : undefined}
            target={external ? "_blank" : undefined}
          >
            <span className="min-w-0">
              <span className="block font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                {label}
              </span>
              <span className="mt-1 block break-all text-base font-bold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
                {value}
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-[var(--text-secondary)]">
                {description}
              </span>
            </span>
            <ArrowUpRight className="mt-1 h-4 w-4 flex-shrink-0 text-[var(--text-muted)] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
          </Link>
          {children}
        </div>
      </div>
    </li>
  );
}

const socials = [
  { name: "GitHub", href: siteConfig.links.github },
  { name: "Instagram", href: siteConfig.links.instagram },
];

export default function ContactPage() {
  const { t } = useT();

  return (
    <DefaultLayout>
      <Seo
        description="Contacta con Adrián Escribano: email, LinkedIn, GitHub e Instagram. Busca empleo junior full-stack, híbrido/remoto desde Coslada (Madrid)."
        title="Contacto"
      />
      <div className="space-y-12 md:space-y-16">
        {/* Cabecera editorial */}
        <ScrollReveal>
          <header>
            <div className="flex items-baseline justify-between gap-4">
              <span className="ds-section-label">{t("contact.title")}</span>
              <span
                aria-hidden="true"
                className="hidden font-mono text-xs text-[var(--text-muted)] sm:block"
              >
                /contact
              </span>
            </div>
            <h1 className="mt-4 text-[clamp(2.75rem,6vw,4.5rem)] font-black leading-[0.95] tracking-[-0.04em] text-[var(--text-primary)]">
              {t("contact.header")}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--text-secondary)]">
              {t("contact.intro")}
            </p>
          </header>
        </ScrollReveal>

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Canales directos — índice, sin tarjetas */}
          <aside className="order-2 lg:order-1 lg:col-span-5 lg:sticky lg:top-24">
            <ScrollReveal direction="left">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                {t("contact.findMe")}
              </h2>
            </ScrollReveal>

            <ScrollReveal delay={100} direction="left">
              <ul className="mt-2">
                <ChannelRow
                  description={t("contact.emailMethodDesc")}
                  href={`mailto:${EMAIL}`}
                  index="01"
                  label={t("contact.emailMethod")}
                  value={EMAIL}
                >
                  <CopyEmailButton />
                </ChannelRow>
                <ChannelRow
                  external
                  description={t("contact.linkedinMethodDesc")}
                  href={siteConfig.links.linkedin}
                  index="02"
                  label="LinkedIn"
                  value="adrián-escribano-pérez"
                />
                <ChannelRow
                  external
                  description={t("contact.locationMethodDesc")}
                  href={siteConfig.links.maps}
                  index="03"
                  label={t("contact.locationMethod")}
                  value={t("contact.locationMethodValue")}
                />
              </ul>
            </ScrollReveal>

            <ScrollReveal delay={200} direction="left">
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--border-default)] pt-5">
                <span className="font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  {t("contact.socialLabel")}
                </span>
                {socials.map((s) => (
                  <Link
                    key={s.name}
                    className="group inline-flex items-center gap-1 text-sm font-semibold text-[var(--text-secondary)] no-underline transition-colors hover:text-[var(--accent)]"
                    href={s.href}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {s.name}
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                ))}
              </div>

              <div className="mt-8 rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--accent-light)] p-5">
                <p className="flex items-start gap-2.5 text-sm font-bold leading-snug text-[var(--text-primary)]">
                  <span className="relative mt-1 flex h-2.5 w-2.5 flex-shrink-0">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-60 motion-reduce:animate-none" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
                  </span>
                  {t("contact.availabilityValue")}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {t("contact.responseTime")}
                </p>
              </div>
            </ScrollReveal>
          </aside>

          {/* Formulario como carta en tres pasos */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <ScrollReveal direction="right">
              <ContactForm />
            </ScrollReveal>
          </div>
        </div>
      </div>
    </DefaultLayout>
  );
}
