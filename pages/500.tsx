import Head from "next/head";
import Link from "next/link";

import { useT } from "@/hooks/useT";

// Página ligera a propósito: sin DefaultLayout (navbar/analytics/modales),
// para que la ruta 500 se sirva sin renderizar el árbol completo de la app.
export default function Custom500() {
  const { t } = useT();

  return (
    <>
      <Head>
        <title>{t("meta.serverError.title")}</title>
        <meta content={t("meta.serverError.desc")} name="description" />
        <meta content="noindex" name="robots" />
      </Head>
      <main className="flex min-h-screen flex-col items-center justify-center px-6 py-24 text-center">
        <span
          aria-hidden="true"
          className="text-8xl font-black select-none"
          style={{ color: "var(--text-muted)" }}
        >
          500
        </span>
        <h1
          className="mt-4 mb-2 text-2xl font-bold"
          style={{ color: "var(--text-primary)" }}
        >
          {t("errors.serverErrorHeader")}
        </h1>
        <p
          className="mb-8 max-w-md text-sm"
          style={{ color: "var(--text-secondary)" }}
        >
          {t("errors.serverErrorDetail")}
        </p>
        <Link
          className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold no-underline"
          href="/"
          style={{
            backgroundColor: "var(--bg-interactive)",
            color: "var(--text-interactive)",
          }}
        >
          {t("errors.goHome")}
        </Link>
      </main>
    </>
  );
}
