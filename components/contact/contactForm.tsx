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

type FieldValues = Record<keyof FieldErrors, string>;

const inputClass = (hasError: boolean) =>
  `min-h-[3rem] w-full rounded-[var(--radius-lg)] border bg-[var(--bg-elevated)] px-4 py-3 text-[0.9375rem] text-[var(--text-primary)] shadow-sm transition-all placeholder:text-[var(--text-muted)] focus:outline-none disabled:opacity-60 ${
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/25"
      : "border-[var(--border-default)] hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/25"
  }`;

const SHEET_CLASS =
  "rounded-[var(--radius-2xl)] border border-[var(--border-default)] bg-[var(--bg-card)] p-6 shadow-sm sm:p-9";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;

  return (
    <p
      className="flex items-center gap-1.5 text-xs font-semibold text-[var(--state-danger-fg)]"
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

/** Cabecera numerada de cada paso del formulario (leyenda del fieldset). */
function StepLegend({
  step,
  children,
}: {
  step: string;
  children: React.ReactNode;
}) {
  return (
    <legend className="mb-4 text-base font-black tracking-[-0.01em] text-[var(--text-primary)]">
      <span className="mr-2.5 font-mono text-sm font-bold text-[var(--accent)]">
        {step}
      </span>
      {children}
    </legend>
  );
}

const labelClass = "mb-1.5 block text-sm font-bold text-[var(--text-primary)]";

export default function ContactForm() {
  const { t } = useT();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("job");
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
    { value: "job", label: t("contact.subjectJob") },
    { value: "project", label: t("contact.subjectProject") },
    { value: "consult", label: t("contact.subjectConsult") },
    { value: "collab", label: t("contact.subjectCollab") },
    { value: "other", label: t("contact.subjectOther") },
  ];
  const subjectLabel =
    subjectOptions.find((o) => o.value === subject)?.label ?? subject;

  const validateField = (
    field: keyof FieldErrors,
    values: FieldValues,
  ): string | undefined => {
    if (field === "name" && values.name.trim().length < NAME_MIN)
      return t("contact.errName");
    if (field === "email" && !EMAIL_RE.test(values.email.trim()))
      return t("contact.errEmail");
    if (
      field === "message" &&
      (values.message.trim().length < MESSAGE_MIN ||
        values.message.length > MESSAGE_MAX)
    )
      return t("contact.errMessage");

    return undefined;
  };

  const validateAll = (): FieldErrors => {
    const values: FieldValues = { name, email, message };
    const next: FieldErrors = {};

    (["name", "email", "message"] as const).forEach((field) => {
      const error = validateField(field, values);

      if (error) next[field] = error;
    });

    return next;
  };

  const handleBlur = (field: keyof FieldErrors) => {
    setErrors((prev) => ({
      ...prev,
      [field]: validateField(field, { name, email, message }),
    }));
  };

  /** Tras mostrar un error, revalidar al corregir (sin esperar al blur). */
  const revalidateAfterError = (field: keyof FieldErrors, value: string) => {
    if (!errors[field]) return;
    setErrors((prev) => ({
      ...prev,
      [field]: validateField(field, { name, email, message, [field]: value }),
    }));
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

    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    try {
      const timeout = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(
          () => reject(new Error("timeout")),
          SUBMIT_TIMEOUT_MS,
        );
      });

      await Promise.race([
        contactService.submit({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          subject: subjectLabel,
          website,
        }),
        timeout,
      ]);
      setSentSubject(subjectLabel);
      setStatus("success");
      setName("");
      setEmail("");
      setSubject("job");
      setMessage("");
      setWebsite("");
      setErrors({});
    } catch (err) {
      // El formulario conserva lo escrito: nunca se borra tras un error.
      setStatus("error");
      setErrorMsg(
        err instanceof ApiError &&
          err.message &&
          err.status >= 400 &&
          err.status < 600
          ? err.message
          : t("contact.errNetwork"),
      );
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  };

  const mailtoLink = () =>
    `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(
      `${t("contact.mailSubject")} — ${sentSubject || subjectLabel}`,
    )}&body=${encodeURIComponent(message || t("contact.formBody"))}`;

  if (status === "success") {
    return (
      <div className={SHEET_CLASS}>
        <div
          className="flex flex-col items-center space-y-4 py-8 text-center"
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
          <h2 className="text-2xl font-black tracking-[-0.02em] text-[var(--text-primary)]">
            {t("contact.successTitle")}
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            {t("contact.successDesc", { subject: sentSubject })}
          </p>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button
              className="ds-btn-primary min-h-[3rem] px-6"
              type="button"
              onClick={() => setStatus("idle")}
            >
              {t("contact.sendAnother")}
            </button>
            <a
              className="inline-flex min-h-[3rem] items-center justify-center rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-card)] px-6 text-sm font-bold text-[var(--text-primary)] no-underline transition-colors hover:border-[var(--border-hover)] hover:text-[var(--accent)]"
              href={mailtoLink()}
            >
              {t("contact.openEmailBtn")}
            </a>
          </div>
        </div>
      </div>
    );
  }

  const sending = status === "sending";

  return (
    <div className={SHEET_CLASS}>
      <div className="mb-8 flex items-start justify-between gap-4 border-b border-[var(--border-default)] pb-5">
        <div>
          <h2 className="text-2xl font-black tracking-[-0.02em] text-[var(--text-primary)]">
            {t("contact.formTitle")}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
            {t("contact.formSubtitle")}
          </p>
        </div>
        <span className="hidden flex-shrink-0 pt-1 text-right text-xs leading-snug text-[var(--text-muted)] md:block">
          {t("contact.requiredNote")}
        </span>
      </div>

      {status === "error" && (
        <div
          className="mb-6 flex items-start gap-2.5 rounded-[var(--radius-lg)] border border-[var(--state-danger-border)] bg-[var(--state-danger-bg)] p-4 text-sm font-semibold leading-relaxed text-[var(--state-danger-fg)]"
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

      <form noValidate className="space-y-8" onSubmit={handleSubmit}>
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

        <fieldset disabled={sending}>
          <StepLegend step="01">{t("contact.subject")}</StepLegend>
          <div className="flex flex-wrap gap-2">
            {subjectOptions.map((option) => (
              <label key={option.value} className="cursor-pointer">
                <input
                  checked={subject === option.value}
                  className="peer sr-only"
                  name="contact-subject"
                  type="radio"
                  value={option.value}
                  onChange={(e) => setSubject(e.target.value)}
                />
                <span className="inline-flex min-h-[2.75rem] items-center rounded-full border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-semibold text-[var(--text-secondary)] transition-all hover:border-[var(--border-hover)] peer-checked:border-[var(--accent)] peer-checked:bg-[var(--accent)] peer-checked:text-[var(--text-interactive)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--accent)] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[var(--bg-card)] peer-disabled:opacity-50">
                  {option.label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-5" disabled={sending}>
          <StepLegend step="02">{t("contact.stepData")}</StepLegend>

          <div>
            <label className={labelClass} htmlFor="contact-name">
              {t("contact.name")} *
            </label>
            <input
              ref={nameRef}
              required
              aria-describedby={errors.name ? "contact-name-error" : undefined}
              aria-invalid={Boolean(errors.name)}
              aria-required="true"
              autoComplete="name"
              className={inputClass(Boolean(errors.name))}
              id="contact-name"
              name="name"
              placeholder={t("contact.namePlaceholder")}
              type="text"
              value={name}
              onBlur={() => handleBlur("name")}
              onChange={(e) => {
                setName(e.target.value);
                revalidateAfterError("name", e.target.value);
              }}
            />
            <div className="mt-1.5">
              <FieldError id="contact-name-error" message={errors.name} />
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="contact-email">
              {t("contact.email")} *
            </label>
            <input
              ref={emailRef}
              required
              aria-describedby={
                errors.email ? "contact-email-error" : undefined
              }
              aria-invalid={Boolean(errors.email)}
              aria-required="true"
              autoComplete="email"
              className={inputClass(Boolean(errors.email))}
              id="contact-email"
              inputMode="email"
              name="email"
              placeholder={t("contact.emailPlaceholder")}
              type="email"
              value={email}
              onBlur={() => handleBlur("email")}
              onChange={(e) => {
                setEmail(e.target.value);
                revalidateAfterError("email", e.target.value);
              }}
            />
            <div className="mt-1.5">
              <FieldError id="contact-email-error" message={errors.email} />
            </div>
          </div>
        </fieldset>

        <fieldset disabled={sending}>
          <StepLegend step="03">{t("contact.message")}</StepLegend>
          <label className="sr-only" htmlFor="contact-message">
            {t("contact.message")} *
          </label>
          <textarea
            ref={messageRef}
            required
            aria-describedby={
              errors.message
                ? "contact-message-error contact-message-hint"
                : "contact-message-hint"
            }
            aria-invalid={Boolean(errors.message)}
            aria-required="true"
            className={`${inputClass(Boolean(errors.message))} min-h-[9rem] resize-y leading-relaxed`}
            id="contact-message"
            name="message"
            placeholder={t("contact.messagePlaceholder")}
            rows={6}
            value={message}
            onBlur={() => handleBlur("message")}
            onChange={(e) => {
              setMessage(e.target.value);
              revalidateAfterError("message", e.target.value);
            }}
          />
          <div className="mt-1.5 flex items-start justify-between gap-3">
            <span className="min-w-0 space-y-1">
              <FieldError id="contact-message-error" message={errors.message} />
              <span
                className="block text-xs text-[var(--text-muted)]"
                id="contact-message-hint"
              >
                {t("contact.messageHint")}
              </span>
            </span>
            <span
              aria-live="polite"
              className={`flex-shrink-0 text-xs tabular-nums ${
                message.length > MESSAGE_MAX
                  ? "font-bold text-[var(--state-danger-fg)]"
                  : "text-[var(--text-muted)]"
              }`}
            >
              {message.length}/{MESSAGE_MAX}
            </span>
          </div>
        </fieldset>

        <div className="space-y-4 border-t border-[var(--border-default)] pt-6">
          <button
            aria-busy={sending}
            className="ds-btn-primary min-h-[3rem] w-full justify-center px-7 text-[0.9375rem] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            disabled={sending}
            type="submit"
          >
            {sending ? (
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
                {t("contact.sendBtn")}
                <svg
                  aria-hidden="true"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M5 12h14M13 6l6 6-6 6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                  />
                </svg>
              </span>
            )}
          </button>

          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {t("contact.orWriteDirect")}{" "}
            <a
              className="break-all font-bold text-[var(--accent)] underline decoration-[var(--border-hover)] underline-offset-4 transition-colors hover:text-[var(--accent-hover)] hover:decoration-[var(--accent)]"
              href={mailtoLink()}
            >
              {siteConfig.contact.email}
            </a>
          </p>

          <p className="flex items-start gap-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
            <svg
              aria-hidden="true"
              className="mt-0.5 h-3.5 w-3.5 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </svg>
            <span>{t("contact.privacyNote")}</span>
          </p>
        </div>
      </form>
    </div>
  );
}
