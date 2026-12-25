import type { NextPageContext } from "next";

import Head from "next/head";
import Link from "next/link";

import DefaultLayout from "@/layouts/default";
import { useT } from "@/hooks/useT";

export default function ErrorPage({ statusCode }: { statusCode?: number }) {
  const { t } = useT();
  const is404 = statusCode === 404;

  return (
    <DefaultLayout
      seo={{
        title: is404 ? t("meta.notFound.title") : t("meta.serverError.title"),
        description: is404
          ? t("meta.notFound.desc")
          : t("meta.serverError.desc"),
      }}
    >
      <Head>
        <meta content="noindex" name="robots" />
      </Head>
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <span
          aria-hidden="true"
          className="text-8xl font-black text-muted/60 select-none"
        >
          {statusCode ?? 404}
        </span>
        <h1 className="text-2xl font-bold text-foreground mt-4 mb-2">
          {is404 ? t("errors.notFoundHeader") : t("errors.serverErrorHeader")}
        </h1>
        <p className="text-sm text-muted max-w-md mb-8">
          {is404 ? t("errors.notFoundDetail") : t("errors.serverErrorDetail")}
        </p>
        <Link
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1d1d1f] dark:bg-white text-white dark:text-[#1d1d1f] font-semibold text-sm hover:opacity-90 transition-opacity no-underline"
          href="/"
        >
          {t("errors.goHome")}
        </Link>
      </div>
    </DefaultLayout>
  );
}

ErrorPage.getInitialProps = ({ res, err }: NextPageContext) => {
  const statusCode = res?.statusCode ?? err?.statusCode ?? 404;

  return { statusCode };
};
