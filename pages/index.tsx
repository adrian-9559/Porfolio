import type { GetStaticProps } from "next";
import type { Publication } from "@/lib/publications";

import AboutPreview from "@/components/about-preview";
import DocsHighlights from "@/components/docs-highlights";
import CTA from "@/components/cta";
import Hero from "@/components/Hero";
import Projects from "@/components/projects";
import PublicationsPreview from "@/components/publications-preview";
import Seo from "@/components/Seo";
import ToolsPreview from "@/components/tools-preview";
import TrayectoriaPreview from "@/components/trayectoria-preview";
import DefaultLayout from "@/layouts/default";
import { useT } from "@/hooks/useT";
import { siteConfig } from "@/config/site";
import { fetchPublishedPublications } from "@/lib/publications-server";

export default function IndexPage({
  initialPublications,
}: {
  initialPublications: Publication[] | null;
}) {
  const { t } = useT();

  return (
    <DefaultLayout>
      <Seo
        title="Inicio"
        description={siteConfig.description}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: "Adrián Escribano Pérez",
          givenName: "Adrián",
          familyName: "Escribano Pérez",
          jobTitle: `${t("hero.title")} ${t("hero.titleAccent")}`,
          description: siteConfig.description,
          url: siteConfig.url,
          sameAs: [siteConfig.links.github, siteConfig.links.linkedin, siteConfig.links.instagram],
          email: siteConfig.contact.email,
          knowsAbout: ["React", "Next.js", "Node.js", "TypeScript", "JavaScript", "Supabase", "C", "C++"],
          alumniOf: "42 Madrid",
        }}
      />
      <div className="space-y-24 md:space-y-32">
        <Hero />
        <AboutPreview />
        <TrayectoriaPreview />
        <Projects onlyFeatured />
        <PublicationsPreview initialPosts={initialPublications} />
        <DocsHighlights />
        <ToolsPreview />
        <CTA />
      </div>
    </DefaultLayout>
  );
}

// Apartado de publicaciones en la home con ISR (60 s), igual que el listado
// /publicaciones: las 3 últimas ya vienen en el HTML. Si el backend no
// responde al generar, initialPublications es null y el componente reintenta
// en cliente.
export const getStaticProps: GetStaticProps<{
  initialPublications: Publication[] | null;
}> = async () => ({
  props: { initialPublications: await fetchPublishedPublications() },
  revalidate: 60,
});
