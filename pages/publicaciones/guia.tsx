"use client";
import { useState } from "react";

import Seo from "@/components/Seo";
import DefaultLayout from "@/layouts/default";
import PublicationBody, {
  FULL_POST_TEMPLATE,
  PUBLICATION_COMPONENTS,
} from "@/components/publications/PublicationBody";
import ScrollReveal from "@/components/ui/ScrollReveal";

function CopyButton({
  text,
  label = "Copiar",
}: {
  text: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      className="rounded-full border border-[var(--border-default)] bg-[var(--bg-card)] px-3.5 py-1.5 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--border-hover)]"
      type="button"
      onClick={() => {
        void navigator.clipboard
          ?.writeText(text)
          .then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          })
          .catch(() => undefined);
      }}
    >
      {copied ? "¡Copiado!" : label}
    </button>
  );
}

function CodeBlock({ code, title }: { code: string; title?: string }) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-[var(--border-default)]">
      <div className="flex items-center justify-between gap-3 bg-[var(--bg-surface)] px-4 py-2.5">
        <span className="truncate font-mono text-xs font-semibold text-[var(--text-secondary)]">
          {title ?? "código"}
        </span>
        <CopyButton text={code} />
      </div>
      <pre className="overflow-x-auto bg-[#0d1117] p-4 font-mono text-[13px] leading-relaxed text-[#e6edf3]">
        <code>{code}</code>
      </pre>
    </figure>
  );
}

const API_EXAMPLE = `curl -X POST https://adrianescribano.vercel.app/api/publications \\
  -H "Authorization: Bearer <token pat_ del autor>" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: mi-clave-unica-v1" \\
  -d '{
    "title": "Título de la publicación",
    "body": "Markdown + componentes (ver catálogo abajo)",
    "excerpt": "Resumen de una línea para tarjetas y SEO",
    "image_url": "https://…/portada.webp",
    "image_srcset": "https://…-480.webp 480w, https://…-960.webp 960w",
    "tags": ["programación", "portfolio"],
    "sources": [{ "title": "Fuente", "url": "https://example.com" }],
    "status": "published",
    "pinned": false
  }'`;

const API_FIELDS: {
  name: string;
  type: string;
  required?: boolean;
  desc: string;
}[] = [
  {
    name: "title",
    type: "string ≤200",
    required: true,
    desc: "Titular. El slug se genera desde aquí si no se pasa.",
  },
  {
    name: "body",
    type: "string ≤200.000",
    required: true,
    desc: "Markdown GFM + componentes del catálogo (ver abajo).",
  },
  {
    name: "excerpt",
    type: "string ≤400",
    desc: "Resumen para tarjetas, SEO y Open Graph. Si se omite, se genera del cuerpo.",
  },
  {
    name: "title_en",
    type: "string ≤200",
    desc: "Titular en inglés. Si falta, la web en inglés muestra el español.",
  },
  {
    name: "body_en",
    type: "string ≤200.000",
    desc: "Cuerpo en inglés, misma sintaxis de componentes que body.",
  },
  {
    name: "excerpt_en",
    type: "string ≤400",
    desc: "Resumen en inglés; si falta y hay body_en, se genera de él.",
  },
  {
    name: "image_url",
    type: "URL",
    desc: "Portada: se muestra en tarjetas, home y cabecera del artículo.",
  },
  {
    name: "image_srcset",
    type: "string ≤2.000",
    desc: "Srcset de la portada (lo genera la subida de imagen).",
  },
  {
    name: "linkedin_url",
    type: "URL",
    desc: "Enlace al post de LinkedIn («Leer en LinkedIn»).",
  },
  {
    name: "slug",
    type: "kebab-case ≤100",
    desc: "URL final /publicaciones/<slug>. Por defecto, del título.",
  },
  {
    name: "tags",
    type: "string[] ≤10",
    desc: "Etiquetas con página propia /publicaciones/etiqueta/<tag>.",
  },
  {
    name: "sources",
    type: "{title,url}[] ≤15",
    desc: "Fuentes enlazadas al final del artículo.",
  },
  {
    name: "series",
    type: "string ≤80",
    desc: "Nombre de la serie (activa anterior/siguiente).",
  },
  {
    name: "status",
    type: "draft | published",
    desc: "Borrador (solo visible con sesión de autor) o publicado.",
  },
  {
    name: "pinned",
    type: "boolean",
    desc: "Fijada: abre el listado y se marca en la home.",
  },
  {
    name: "published_at",
    type: "ISO 8601",
    desc: "Fecha de publicación (por defecto, ahora).",
  },
  {
    name: "idempotency_key",
    type: "string ≤200",
    desc: "Dedupe: reenviar la misma clave no duplica la publicación.",
  },
];

const STACK: { piece: string; tech: string; use: string }[] = [
  {
    piece: "Rutas y BFF",
    tech: "Next.js 16.3 (Pages Router) en Vercel",
    use: "/publicaciones, /publicaciones/[slug] y el proxy /api/* que inyecta la clave del backend",
  },
  {
    piece: "UI",
    tech: "React 19.2 + TypeScript 5.6",
    use: "Componentes, tarjetas con portada y el render del cuerpo",
  },
  {
    piece: "Estilos",
    tech: "Tailwind CSS 4.1 + tokens ds-*",
    use: "bg-[var(--bg-surface)], bordes y radios de los componentes del registro",
  },
  {
    piece: "Componentes base",
    tech: "HeroUI 3.1 (botones/tooltips)",
    use: "Botones primarios (ds-btn-primary) y patrones de interfaz existentes",
  },
  {
    piece: "Markdown",
    tech: "react-markdown 10 + remark-gfm + rehype-highlight",
    use: "Encabezados, listas, tablas, código resaltado y citas del cuerpo",
  },
  {
    piece: "Iconos",
    tech: "@gravity-ui/icons + SVG propios (components/ui/Icons.tsx)",
    use: "Iconografía de la interfaz (sin emojis)",
  },
  {
    piece: "Backend",
    tech: "Express 4.21 + Node en Render",
    use: "API /publications, validación, dedupe por Idempotency-Key y tokens pat_",
  },
  {
    piece: "Datos e imágenes",
    tech: "Supabase (Postgres, Auth, Storage) + sharp",
    use: "Tabla publications, sesión del autor y portadas WebP con srcset 480/960/1100",
  },
  {
    piece: "Estado global",
    tech: "Zustand",
    use: "Tema e idioma del sitio (los posts heredan ambos)",
  },
];

const sectionTitleCls =
  "mt-14 text-2xl font-black tracking-tight text-[var(--text-primary)]";

function FieldTable({
  rows,
}: {
  rows: {
    name: string;
    type: string;
    required?: boolean;
    desc?: string;
    description?: string;
  }[];
}) {
  return (
    <div className="ds-card mt-4 overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--border-default)]">
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Campo / prop
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Tipo
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Descripción
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.name}
              className="border-b border-[var(--border-default)] last:border-0"
            >
              <td className="px-4 py-2.5 font-mono text-[13px] font-semibold text-[var(--text-primary)]">
                {r.name}
                {r.required && (
                  <span className="ml-1.5 rounded-full bg-[var(--accent)] px-1.5 py-0.5 font-sans text-[10px] font-bold text-[var(--text-interactive)]">
                    req.
                  </span>
                )}
              </td>
              <td className="px-4 py-2.5 text-[13px] text-[var(--text-secondary)]">
                {r.type}
              </td>
              <td className="px-4 py-2.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                {r.desc ?? r.description}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function GuiaPublicacionesPage() {
  return (
    <DefaultLayout>
      <Seo
        noindex
        description="Guía para autores: tecnologías del portfolio, API de publicaciones y catálogo de componentes para componer posts a medida."
        title="Guía de componentes para publicaciones"
      />
      <div className="mx-auto w-full max-w-4xl px-4 py-14 md:py-20">
        <ScrollReveal>
          <span className="ds-badge ds-badge-accent">Para autores · Muse</span>
          <h1
            className="mt-4 text-3xl font-black leading-tight text-[var(--text-primary)] md:text-5xl"
            style={{ letterSpacing: "-0.03em" }}
          >
            Escribe publicaciones como componentes de la app
          </h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-[var(--text-secondary)]">
            El cuerpo de una publicación es Markdown (GFM, tablas y código
            resaltado) más un registro cerrado de componentes tipo JSX (Callout,
            Gallery, Stats…). Se escriben como texto en el campo{" "}
            <code className="font-mono text-[var(--accent)]">body</code> vía API
            o desde la consola, y la web los renderiza con los componentes
            reales de la casa. Los tags que no están en la whitelist se muestran
            como texto: no hay CSS ni JS libre.
          </p>
        </ScrollReveal>

        <ScrollReveal>
          <h2 className={sectionTitleCls}>1 · Publicar por API</h2>
          <p className="mt-3 leading-relaxed text-[var(--text-secondary)]">
            Base pública:{" "}
            <code className="font-mono text-[var(--accent)]">
              https://adrianescribano.vercel.app/api
            </code>{" "}
            con{" "}
            <code className="font-mono">
              Authorization: Bearer &lt;token pat_&gt;
            </code>
            . La portada se sube con{" "}
            <code className="font-mono">POST /publications/upload</code>{" "}
            (multipart, campo <code className="font-mono">image</code>) y
            devuelve <code className="font-mono">url + srcset</code> WebP listos
            para pegar en <code className="font-mono">image_url</code> e{" "}
            <code className="font-mono">image_srcset</code>.
          </p>
          <div className="mt-4">
            <CodeBlock code={API_EXAMPLE} title="POST /api/publications" />
          </div>
          <p className="mt-4 leading-relaxed text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">Bilingüe:</strong>{" "}
            rellena <code className="font-mono">title_en</code>,{" "}
            <code className="font-mono">body_en</code> y{" "}
            <code className="font-mono">excerpt_en</code> con la versión en
            inglés (misma sintaxis de componentes). La web en inglés muestra esa
            versión; lo que dejes vacío cae a la española. En la consola tienes
            una sección «Versión en inglés» con los tres campos.
          </p>
          <p className="mt-4 leading-relaxed text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">
              Borradores y programación:
            </strong>{" "}
            para que la publicación se revise antes de salir, créala con{" "}
            <code className="font-mono">
              &quot;status&quot;: &quot;draft&quot;
            </code>{" "}
            (borrador, invisible para el público). Para publicarla sola en una
            fecha, usa{" "}
            <code className="font-mono">
              &quot;status&quot;: &quot;published&quot;
            </code>{" "}
            con <code className="font-mono">&quot;published_at&quot;</code> en
            el futuro (ISO): no aparece hasta que llega la fecha. En la consola
            (<code className="font-mono">/publicaciones/nueva</code>) quedan en
            «Programadas» con su fecha y se pueden previsualizar; el autor (o
            quien revise) pulsa <strong>Publicar ahora</strong> para adelantar
            la publicación cuando esté lista.
          </p>
          <FieldTable rows={API_FIELDS} />
          <p className="mt-4 text-sm leading-relaxed text-[var(--text-muted)]">
            Endpoints: <code className="font-mono">POST /publications</code>,{" "}
            <code className="font-mono">PATCH /publications/:id</code>,{" "}
            <code className="font-mono">GET /publications</code> y{" "}
            <code className="font-mono">GET /publications/:slug</code>. Envía{" "}
            <code className="font-mono">Idempotency-Key</code> (cabecera o campo{" "}
            <code className="font-mono">idempotency_key</code>) para que un
            reintento no duplique la publicación.
          </p>
        </ScrollReveal>

        <ScrollReveal>
          <h2 className={sectionTitleCls}>2 · Tecnologías que usamos</h2>
          <div className="ds-card mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-default)]">
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Pieza
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Tecnología
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Qué aporta a las publicaciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {STACK.map((r) => (
                  <tr
                    key={r.piece}
                    className="border-b border-[var(--border-default)] last:border-0"
                  >
                    <td className="px-4 py-2.5 text-[13px] font-semibold text-[var(--text-primary)]">
                      {r.piece}
                    </td>
                    <td className="px-4 py-2.5 text-[13px] text-[var(--text-secondary)]">
                      {r.tech}
                    </td>
                    <td className="px-4 py-2.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                      {r.use}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ScrollReveal>

        <ScrollReveal>
          <h2 className={sectionTitleCls}>3 · Catálogo de componentes</h2>
          <p className="mt-3 leading-relaxed text-[var(--text-secondary)]">
            Sintaxis tipo JSX dentro del Markdown. Atributos entre comillas,
            hijos en Markdown salvo en{" "}
            <code className="font-mono">CodeBlock</code> y{" "}
            <code className="font-mono">Gallery</code> (texto literal). Las URLs
            han de ser <code className="font-mono">https://…</code> o rutas del
            sitio (<code className="font-mono">/images/…</code>).
          </p>
        </ScrollReveal>

        <div className="mt-6 space-y-6">
          {PUBLICATION_COMPONENTS.map((c) => (
            <ScrollReveal key={c.name}>
              <section className="ds-card p-6">
                <h3 className="font-mono text-lg font-black text-[var(--text-primary)]">
                  &lt;{c.name} /&gt;
                </h3>
                <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                  {c.description}
                </p>
                {c.props.length > 0 ? (
                  <FieldTable rows={c.props} />
                ) : (
                  <p className="mt-3 text-sm text-[var(--text-muted)]">
                    Sin props: se compone con dos{" "}
                    <code className="font-mono">&lt;Column&gt;</code> dentro.
                  </p>
                )}
                <div className="mt-4">
                  <CodeBlock code={c.snippet} title={c.name} />
                </div>
                <p className="mb-2 mt-5 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Ejemplo en vivo
                </p>
                <div className="rounded-2xl border border-dashed border-[var(--border-default)] bg-[var(--bg-surface)] px-5 py-2">
                  <PublicationBody body={c.example} />
                </div>
              </section>
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal>
          <h2 className={sectionTitleCls}>4 · Plantilla completa</h2>
          <p className="mt-3 leading-relaxed text-[var(--text-secondary)]">
            Esqueleto listo para rellenar y enviar tal cual en el campo{" "}
            <code className="font-mono">body</code>:
          </p>
          <div className="mt-4">
            <CodeBlock
              code={FULL_POST_TEMPLATE}
              title="Plantilla de publicación"
            />
          </div>
          <p className="mt-6 text-sm leading-relaxed text-[var(--text-muted)]">
            La portada (<code className="font-mono">image_url</code>) es la que
            se ve en las tarjetas del listado y de la home: sin ella se muestra
            un placeholder con la inicial del título. En la consola de
            publicación tienes los mismos componentes como botones «+ Nombre»
            que insertan la sintaxis en el cursor.
          </p>
        </ScrollReveal>
      </div>
    </DefaultLayout>
  );
}
