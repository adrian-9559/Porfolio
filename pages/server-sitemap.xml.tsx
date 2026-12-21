import { GetServerSideProps } from "next";

import { allContent, contentHref, getGuides } from "@/lib/blog/registry";
import { getProjectSlugs } from "@/data/projects";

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
  ];

  const docPages = allContent.map((c) => contentHref(c.type, c.slug));

  // Las guías no viven en allContent (no cubiertas por contentHref) → se añaden
  // sus URLs manualmente.
  const guidePages = getGuides().map((g) => `/docs/guias/${g.slug}`);
  const projectPages = getProjectSlugs().map((slug) => `/projects/${slug}`);

  const allUrls = [...staticPages, ...docPages, ...guidePages, ...projectPages];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
	${allUrls
    .map(
      (url) => `
	<url>
		<loc>https://porfolio.dev${url}</loc>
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
