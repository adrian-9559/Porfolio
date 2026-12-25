import { GetServerSideProps } from "next";

import { allContent, contentHref, getGuides } from "@/lib/blog/registry";
import { getProjectSlugs } from "@/data/projects";
import { siteConfig } from "@/config/site";

const Sitemap = () => null;

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const staticPages = [
    "/",
    "/about",
    "/CV",
    "/contact",
    "/projects",
    "/docs",
    "/docs/esquema",
    "/tools",
    "/tools/git-repositories",
    "/privacidad",
    "/terminos",
  ];

  const docPages = allContent.map((c) => contentHref(c.type, c.slug));

  // Las guías no viven en allContent (no cubiertas por contentHref) → se añaden
  // sus URLs manualmente.
  const guidePages = getGuides().map((g) => `/docs/guias/${g.slug}`);
  const projectPages = getProjectSlugs().map((slug) => `/projects/${slug}`);

  const publicationPages: string[] = ["/publicaciones"];

  try {
    const backend = (
      process.env.BACKEND_API_URL ?? "http://localhost:3001"
    ).replace(/\/$/, "");
    const key = process.env.BACKEND_API_KEY ?? process.env.API_KEY ?? "";
    const r = await fetch(`${backend}/publications`, {
      headers: key ? { "X-API-Key": key } : {},
      signal: AbortSignal.timeout(10_000),
    });
    const json = (await r.json().catch(() => null)) as {
      data?: { slug: string; tags?: string[] }[];
    } | null;
    const tags = new Set<string>();

    for (const p of json?.data ?? []) {
      if (p.slug) publicationPages.push(`/publicaciones/${p.slug}`);
      (p.tags ?? []).forEach((tg) => tags.add(tg));
    }
    tags.forEach((tg) =>
      publicationPages.push(
        `/publicaciones/etiqueta/${encodeURIComponent(tg)}`,
      ),
    );
  } catch {}

  const allUrls = [
    ...new Set([
      ...staticPages,
      ...docPages,
      ...guidePages,
      ...projectPages,
      ...publicationPages,
    ]),
  ];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
	${allUrls
    .map(
      (url) => `
	<url>
		<loc>${siteConfig.url}${url}</loc>
		<lastmod>${new Date().toISOString().split("T")[0]}</lastmod>
		<changefreq>monthly</changefreq>
		<priority>${url === "/" ? "1.0" : "0.8"}</priority>
	</url>`,
    )
    .join("")}
</urlset>`;

  res.setHeader("Content-Type", "text/xml");
  res.write(sitemap);
  res.end();

  return { props: {} };
};

export default Sitemap;
