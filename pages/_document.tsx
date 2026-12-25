import clsx from "clsx";
import { Head, Html, Main, NextScript } from "next/document";

import { fontSans } from "@/config/fonts";

export default function Document() {
  return (
    <Html data-scroll-behavior="smooth" lang="es">
      <Head>
        <link
          href="/apple-touch-icon.png"
          rel="apple-touch-icon"
          sizes="180x180"
        />
        <link
          href="/favicon-32.png"
          rel="icon"
          sizes="32x32"
          type="image/png"
        />
        <link
          href="/icon-192.png"
          rel="icon"
          sizes="192x192"
          type="image/png"
        />
        <link
          href="/icon-512.png"
          rel="icon"
          sizes="512x512"
          type="image/png"
        />
        <link href="/manifest.json" rel="manifest" />
        <meta content="#7C3AED" name="theme-color" />
        <meta content="yes" name="mobile-web-app-capable" />
        <meta content="yes" name="apple-mobile-web-app-capable" />
        <meta content="Adrián Escribano" name="apple-mobile-web-app-title" />
        <meta content="default" name="apple-mobile-web-app-status-bar-style" />
        <link
          href="/rss.xml"
          rel="alternate"
          title="Publicaciones — Adrián Escribano"
          type="application/rss+xml"
        />
      </Head>
      <body
        className={clsx(
          "min-h-screen bg-background font-sans antialiased",
          fontSans.variable,
        )}
      >
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
