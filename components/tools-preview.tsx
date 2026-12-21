"use client";
import Link from "next/link";

import { useT } from "@/hooks/useT";
import ScrollReveal from "@/components/ui/ScrollReveal";
import ToolCard from "@/components/tools/ToolCard";
import { getContentByType } from "@/lib/blog/registry";

/**
 * Preview de herramientas en la home: las destacadas reales,
 * con la MISMA tarjeta uniforme que en /tools (nada de categorías falsas).
 */
export default function ToolsPreview() {
  const { t } = useT();
  const all = getContentByType("tool");
  const featured = [
    ...all.filter((tool) => tool.featured),
    ...all.filter((tool) => !tool.featured),
  ].slice(0, 8);

  return (
    <section className="relative w-full" id="tools-preview">
      <div className="space-y-8">
        <ScrollReveal>
          <div className="space-y-2 text-center">
            <p className="ds-section-label">{t("sections.tools.badge")}</p>
            <h2
              className="text-3xl font-black md:text-4xl"
              style={{ letterSpacing: "-0.03em", color: "var(--text-primary)" }}
            >
              {t("sections.tools.title")}
            </h2>
            <p
              className="mx-auto max-w-xl text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              {t("sections.tools.desc")}
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {featured.map((tool, idx) => (
            <ScrollReveal
              key={tool.slug}
              className="h-full"
              delay={(idx % 3) * 80}
            >
              <ToolCard tool={tool} />
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal>
          <div className="flex justify-center">
            <Link className="ds-btn-primary no-underline" href="/tools">
              {t("tools.viewAll")} →
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
