"use client";
import { useEffect, useRef } from "react";

import { useT } from "@/hooks/useT";
import { useCookieConsentStore } from "@/store/cookieConsentStore";

export const CV_ES_URL = "/cv/Adrian_Escribano_CV.pdf";
export const CV_EN_URL = "/cv/Adrian_Escribano_CV_EN.pdf";

export default function CvDownloadModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t } = useT();
  const analyticsConsent = useCookieConsentStore((s) => s.analytics);
  const firstRef = useRef<HTMLAnchorElement | null>(null);

  // Registra la descarga como visita a la ruta del PDF (solo con consentimiento)
  const trackDownload = (href: string) => {
    if (!analyticsConsent) return;
    try {
      const visitorId = localStorage.getItem("analytics_visitor_id");
      const sessionId = sessionStorage.getItem("analytics_session_id");

      if (!visitorId || !sessionId) return;
      void fetch("/api/analytics/track", {
        body: JSON.stringify({
          visitor_id: visitorId,
          session_id: sessionId,
          page_path: href,
          page_title: "CV PDF download",
          referrer: document.referrer || undefined,
          user_agent: navigator.userAgent,
          language: navigator.language,
        }),
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        method: "POST",
      }).catch(() => undefined);
    } catch {}
  };

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    firstRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const options = [
    {
      href: CV_ES_URL,
      filename: "CV-Adrian-Escribano-Perez.pdf",
      label: t("hero.cvSpanish"),
      ref: firstRef,
    },
    {
      href: CV_EN_URL,
      filename: "CV-Adrian-Escribano-Perez-EN.pdf",
      label: t("hero.cvEnglish"),
      ref: undefined,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        aria-label={t("hero.cvCancel")}
        className="absolute inset-0 h-full w-full cursor-default bg-black/60 backdrop-blur-sm"
        type="button"
        onClick={onClose}
      />
      <div
        aria-labelledby="cv-modal-title"
        aria-modal="true"
        className="ds-card relative w-full max-w-md p-6 shadow-2xl"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              className="text-xl font-black text-[var(--text-primary)]"
              id="cv-modal-title"
            >
              {t("hero.downloadCV")}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
              {t("hero.cvModalDesc")}
            </p>
          </div>
          <button
            aria-label={t("hero.cvCancel")}
            className="shrink-0 rounded-full border border-[var(--border-default)] px-2.5 py-1 text-sm font-bold text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            type="button"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="mt-5 space-y-2.5">
          {options.map((opt) => (
            <a
              key={opt.href}
              ref={opt.ref}
              className="group flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-5 py-4 no-underline transition-colors hover:border-[var(--border-hover)]"
              download={opt.filename}
              href={opt.href}
              onClick={() => {
                trackDownload(opt.href);
                onClose();
              }}
            >
              <span className="min-w-0">
                <span className="block text-base font-bold text-[var(--text-primary)]">
                  {opt.label}
                </span>
                <span className="mt-0.5 block truncate font-mono text-xs text-[var(--text-muted)]">
                  {opt.filename}
                </span>
              </span>
              <svg
                aria-hidden="true"
                className="h-5 w-5 shrink-0 text-[var(--text-muted)] transition-colors group-hover:text-[var(--text-primary)]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M12 3v12m0 0l-4-4m4 4l4-4M4 21h16"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </a>
          ))}
        </div>

        <button
          className="ds-btn-secondary mt-4 w-full rounded-full px-5 py-2.5 text-sm font-semibold"
          type="button"
          onClick={onClose}
        >
          {t("hero.cvCancel")}
        </button>
      </div>
    </div>
  );
}
