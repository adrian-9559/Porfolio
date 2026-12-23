import type { GetServerSideProps } from "next";

import { siteConfig } from "@/config/site";

const Rss = () => null;

interface RssPublication {
  slug: string;
  title: string;
  excerpt: string;
  published_at: string;
  image_url: string | null;
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const backend = (process.env.BACKEND_API_URL ?? "http://localhost:3001").replace(/\/$/, "");
  const key = process.env.BACKEND_API_KEY ?? process.env.API_KEY ?? "";
  let posts: RssPublication[] = [];
  try {
    const r = await fetch(`${backend}/publications`, {
      headers: key ? { "X-API-Key": key } : {},
    });
    const json = (await r.json().catch(() => null)) as { data?: RssPublication[] } | null;
    posts = json?.data ?? [];
  } catch {}

  const items = posts
    .map((p) => {
      const link = `${siteConfig.url}/publicaciones/${p.slug}`;
      const enclosure = p.image_url
        ? `\n      <enclosure url="${esc(p.image_url)}" type="image/webp"/>`
        : "";
      return `    <item>
      <title>${esc(p.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${new Date(p.published_at).toUTCString()}</pubDate>
      <description>${esc(p.excerpt)}</description>${enclosure}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Publicaciones — Adrián Escribano</title>
    <link>${siteConfig.url}/publicaciones</link>
    <description>${esc(siteConfig.description)}</description>
    <language>es</language>
    <atom:link href="${siteConfig.url}/rss.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>`;

  res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
  res.write(xml);
  res.end();

  return { props: {} };
};

export default Rss;
