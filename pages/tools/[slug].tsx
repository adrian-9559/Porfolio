import Head from "next/head";
import Link from "next/link";

import DefaultLayout from "@/layouts/default";
import { useT } from "@/hooks/useT";
import {
  getContentBySlug,
  getContentByType,
  type ContentMeta,
} from "@/lib/blog/registry";
import { TOOL_GROUPS } from "@/lib/blog/toolGroups";
import { getToolIcon } from "@/components/blog/tools/ToolIcons";
import { ToolRenderer } from "@/components/blog/tools/ToolRenderer";
import ToolCard from "@/components/tools/ToolCard";

export async function getStaticPaths() {
  const tools = getContentByType("tool");

  return {
    paths: tools.map((t) => ({ params: { slug: t.slug } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }: { params: { slug: string } }) {
  try {
    const meta = getContentBySlug(params.slug);

    if (!meta || meta.type !== "tool") return { notFound: true };

    // Relacionadas: mismo grupo primero, luego misma categoría
    const allTools = getContentByType("tool");
    const group = TOOL_GROUPS.find((g) => g.toolIds.includes(params.slug));
    const relatedTools = [
      ...allTools.filter(
        (tool) =>
          tool.slug !== params.slug && group?.toolIds.includes(tool.slug),
      ),
      ...allTools.filter(
        (tool) =>
          tool.slug !== params.slug &&
          !group?.toolIds.includes(tool.slug) &&
          tool.categoryId === meta.categoryId,
      ),
    ].slice(0, 3);

    return { props: { meta, relatedTools } };
  } catch (error) {
    console.error("getStaticProps error for tool:", params.slug, error);

    return { notFound: true };
  }
}

export default function ToolPage({
  meta,
  relatedTools = [],
}: {
  meta: {
    slug: string;
    title: string;
    description: string;
    category: string;
    readTime: string;
    tags?: string[];
  };
  relatedTools?: ContentMeta[];
}) {
  const { t } = useT();
  const Icon = getToolIcon(meta.slug);

  return (
    <DefaultLayout>
      <Head>
        <title>{meta.title} | Herramientas</title>
        <meta content={meta.description} name="description" />
        <meta content={meta.title} property="og:title" />
        <meta content={meta.description} property="og:description" />
      </Head>

      <div className="max-w-5xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-[var(--text-muted)] mb-6">
          <Link
            className="hover:text-[var(--accent)] transition-colors no-underline text-[var(--text-muted)]"
            href="/tools"
          >
            {t("tools.header")}
          </Link>
          <span>/</span>
          <span className="text-[var(--text-primary)]">{meta.title}</span>
        </nav>

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          {Icon && (
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--color-brand-from)] to-[var(--color-brand-via)] flex items-center justify-center text-white">
              <Icon className="w-6 h-6" />
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">
              {meta.title}
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              {meta.description}
            </p>
          </div>
        </div>

        {/* Tags */}
        {meta.tags && meta.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {meta.tags.map((tag) => (
              <span key={tag} className="ds-badge">
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Tool content */}
        <ToolRenderer slug={meta.slug} />

        {/* Relacionadas: mismas tarjetas uniformes que en el índice */}
        {relatedTools.length > 0 && (
          <section
            aria-label={t("tools.relatedTitle")}
            className="mt-14 border-t border-[var(--border-default)] pt-8"
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2
                className="text-lg font-black text-[var(--text-primary)]"
                style={{ letterSpacing: "-0.02em" }}
              >
                {t("tools.relatedTitle")}
              </h2>
              <Link
                className="text-sm font-bold text-[var(--accent)] no-underline transition-colors hover:text-[var(--accent-hover)]"
                href="/tools"
              >
                {t("tools.backToTools")} →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedTools.map((tool) => (
                <ToolCard key={tool.slug} tool={tool} />
              ))}
            </div>
          </section>
        )}
      </div>
    </DefaultLayout>
  );
}
