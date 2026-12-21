"use client";
import { useRef, useState } from "react";

import { useT } from "@/hooks/useT";
import { contactService } from "@/services/notificationService";
import { ApiError } from "@/services/apiClient";
import { siteConfig } from "@/config/site";

// ── Constantes alineadas con el schema del backend (contact.controller) ───────
const NAME_MIN = 2;
const MESSAGE_MIN = 10;
const MESSAGE_MAX = 2000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SUBMIT_TIMEOUT_MS = 20_000;

type Status = "idle" | "sending" | "success" | "error";

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

const inputClass = (hasError: boolean) =>
  `w-full rounded-xl border bg-[var(--bg-elevated)] px-4 py-3 text-sm text-[var(--text-primary)] shadow-sm transition-all placeholder:text-[var(--text-muted)] focus:outline-none ${
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/25"
      : "border-[var(--border-default)] hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/25"
  }`;

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;

  return (
    <p
      className="flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
      id={id}
      role="alert"
    >
      <svg
        aria-hidden="true"
        className="h-3.5 w-3.5 flex-shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
        />
      </svg>
      {message}
    </p>
  );
}

export default function ContactForm() {
  const { t } = useT();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("project");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot anti-spam
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [sentSubject, setSentSubject] = useState("");

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const subjectOptions = [
    { value: "project", label: t("contact.subjectProject") },
    { value: "consult", label: t("contact.subjectConsult") },
    { value: "collab", label: t("contact.subjectCollab") },
    { value: "other", label: t("contact.subjectOther") },
  ];
  const subjectLabel =
    subjectOptions.find((o) => o.value === subject)?.label ?? subject;

  const validateField = (field: keyof FieldErrors): string | undefined => {
    if (field === "name" && name.trim().length < NAME_MIN)
      return t("contact.errName");
    if (field === "email" && !EMAIL_RE.test(email.trim()))
      return t("contact.errEmail");
    if (
      field === "message" &&
      (message.trim().length < MESSAGE_MIN || message.length > MESSAGE_MAX)
    )
      return t("contact.errMessage");

    return undefined;
  };

  const validateAll = (): FieldErrors => {
    const next: FieldErrors = {};

    (["name", "email", "message"] as const).forEach((field) => {
      const error = validateField(field);

      if (error) next[field] = error;
    });

    return next;
  };

  const handleBlur = (field: keyof FieldErrors) => {
    setErrors((prev) => ({ ...prev, [field]: validateField(field) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validateAll();

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const firstInvalid = nextErrors.name
        ? nameRef.current
        : nextErrors.email
          ? emailRef.current
          : messageRef.current;

      firstInvalid?.focus();

      return;
    }

    setStatus("sending");
    setErrorMsg("");

    try {
      const request = contactService.submit({
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
        subject: subjectLabel,
        website,
      });
      const timeout = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("timeout")), SUBMIT_TIMEOUT_MS),
      );

      await Promise.race([request, timeout]);
      setSentSubject(subjectLabel);
      setStatus("success");
      setName("");
      setEmail("");
      setSubject("project");
      setMessage("");
      setWebsite("");
      setErrors({});
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        err instanceof ApiError &&
          err.message &&
          err.status >= 400 &&
          err.status < 600
          ? err.message
          : t("contact.errNetwork"),
      );
    }
  };

  const mailtoLink = () =>
    `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(
      `${t("contact.mailSubject")} — ${sentSubject || subjectLabel}`,
    )}&body=${encodeURIComponent(message || t("contact.formBody"))}`;

  if (status === "success") {
    return (
      <div className="relative overflow-hidden rounded-3xl border border-[var(--border-default)] bg-[var(--bg-card)] p-8 shadow-sm sm:p-10">
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-[var(--accent)]"
        />
        <div
          className="flex flex-col items-center space-y-4 py-6 text-center"
          role="status"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent-light)]">
            <svg
              aria-hidden="true"
              className="h-8 w-8 text-[var(--accent)]"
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
          </span>
          <h2
            className="text-2xl font-black text-[var(--text-primary)]"
            style={{ letterSpacing: "-0.02em" }}
          >
            {t("contact.successTitle")}
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            {t("contact.successDesc", { subject: sentSubject })}
          </p>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button
              className="ds-btn-primary"
              type="button"
              onClick={() => setStatus("idle")}
            >
              {t("contact.sendAnother")}
            </button>
            <a
              className="inline-flex items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--bg-card)] px-6 py-3 text-sm font-bold text-[var(--text-primary)] no-underline transition-colors hover:border-[var(--border-hover)]"
              href={mailtoLink()}
            >
              {t("contact.openEmailBtn")}
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[var(--border-default)] bg-[var(--bg-card)] p-6 shadow-sm sm:p-8">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-[var(--accent)]"
      />

      <div className="mb-7 flex items-start gap-4">
        <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-light)]">
          <svg
            aria-hidden="true"
            className="h-6 w-6 text-[var(--accent)]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
            />
          </svg>
        </span>
        <div>
          <h2
            className="text-xl font-black text-[var(--text-primary)]"
            style={{ letterSpacing: "-0.02em" }}
          >
            {t("contact.formTitle")}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {t("contact.formSubtitle")}
          </p>
        </div>
      </div>

      {status === "error" && (
        <div
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700 dark:border-red-800/50 dark:bg-red-950/30 dark:text-red-400"
          role="alert"
        >
          <svg
            aria-hidden="true"
            className="mt-0.5 h-5 w-5 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
            />
          </svg>
          <span>{errorMsg}</span>
        </div>
      )}

      <form noValidate className="space-y-5" onSubmit={handleSubmit}>
        {/* Honeypot: invisible para humanos, trampa para bots */}
        <div
          aria-hidden="true"
          className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden"
        >
          <label>
            Website
            <input
              autoComplete="off"
              tabIndex={-1}
              type="text"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
              htmlFor="contact-name"
            >
              {t("contact.name")} *
            </label>
            <input
              ref={nameRef}
              aria-describedby={errors.name ? "contact-name-error" : undefined}
              aria-invalid={Boolean(errors.name)}
              autoComplete="name"
              className={inputClass(Boolean(errors.name))}
              disabled={status === "sending"}
              id="contact-name"
              placeholder={t("contact.namePlaceholder")}
              type="text"
              value={name}
              onBlur={() => handleBlur("name")}
              onChange={(e) => setName(e.target.value)}
            />
            <FieldError id="contact-name-error" message={errors.name} />
          </div>

          <div className="space-y-1.5">
            <label
              className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
              htmlFor="contact-email"
            >
              {t("contact.email")} *
            </label>
            <input
              ref={emailRef}
              aria-describedby={
                errors.email ? "contact-email-error" : undefined
              }
              aria-invalid={Boolean(errors.email)}
              autoComplete="email"
              className={inputClass(Boolean(errors.email))}
              disabled={status === "sending"}
              id="contact-email"
              placeholder={t("contact.emailPlaceholder")}
              type="email"
              value={email}
              onBlur={() => handleBlur("email")}
              onChange={(e) => setEmail(e.target.value)}
            />
            <FieldError id="contact-email-error" message={errors.email} />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
            htmlFor="contact-subject"
          >
            {t("contact.subject")} *
          </label>
          <div className="relative">
            <select
              aria-label={t("contact.subject")}
              className={`${inputClass(false)} appearance-none pr-10 font-medium [color-scheme:light_dark]`}
              disabled={status === "sending"}
              id="contact-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            >
              {subjectOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M6 9l6 6 6-6"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </svg>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
            htmlFor="contact-message"
          >
            {t("contact.message")} *
          </label>
          <textarea
            ref={messageRef}
            aria-describedby={
              errors.message ? "contact-message-error" : "contact-message-hint"
            }
            aria-invalid={Boolean(errors.message)}
            className={`${inputClass(Boolean(errors.message))} min-h-[140px] resize-y leading-relaxed`}
            disabled={status === "sending"}
            id="contact-message"
            placeholder={t("contact.messagePlaceholder")}
            value={message}
            onBlur={() => handleBlur("message")}
            onChange={(e) => setMessage(e.target.value)}
          />
          <div className="flex items-start justify-between gap-3">
            <FieldError id="contact-message-error" message={errors.message} />
            {!errors.message && (
              <span
                className="text-xs text-[var(--text-muted)]"
                id="contact-message-hint"
              >
                {t("contact.errMessage")}
              </span>
            )}
            <span
              aria-live="polite"
              className={`ml-auto flex-shrink-0 text-xs tabular-nums ${
                message.length > MESSAGE_MAX
                  ? "font-bold text-red-600 dark:text-red-400"
                  : "text-[var(--text-muted)]"
              }`}
            >
              {message.length}/{MESSAGE_MAX}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
          <button
            className="ds-btn-primary justify-center disabled:cursor-not-allowed disabled:opacity-60"
            disabled={status === "sending"}
            type="submit"
          >
            {status === "sending" ? (
              <span className="flex items-center gap-2">
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    fill="currentColor"
                  />
                </svg>
                {t("contact.sending")}
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <svg
                  aria-hidden="true"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                  />
                </svg>
                {t("contact.sendBtn")}
              </span>
            )}
          </button>
          <a
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border-default)] bg-transparent px-6 py-3 text-sm font-bold text-[var(--text-secondary)] no-underline transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
            href={mailtoLink()}
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </svg>
            {t("contact.openEmailBtn")}
          </a>
        </div>

        <p className="text-xs leading-relaxed text-[var(--text-muted)]">
          {t("contact.privacyNote")}
        </p>
      </form>
    </div>
  );
}
