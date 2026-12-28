"use client";
import { useMemo, useState } from "react";

import PublicationMarkdown from "@/components/PublicationMarkdown";
import { optimizedSrcSet } from "@/lib/publications";

/**
 * Cuerpo de publicación = Markdown (GFM + código resaltado) + componentes
 * tipo JSX de una whitelist cerrada. Muse/autores escriben en el `body`:
 *
 *   <Callout type="info" title="Idea">Texto en **Markdown**</Callout>
 *   <Gallery caption="...">https://… | alt | pie</Gallery>
 *
 * Seguridad: solo se renderizan los componentes de la whitelist, las URLs
 * han de ser https:// o rutas del sitio (/…), y el interior de CodeBlock y
 * Gallery se trata como texto literal (nunca como markup).
 */

type CompProps = Record<string, string | boolean>;

type BodyNode =
  | { type: "text"; value: string }
  | {
      type: "component";
      name: string;
      props: CompProps;
      children: BodyNode[];
      raw?: string;
    };

const WHITELIST = new Set([
  "Callout",
  "CodeBlock",
  "Gallery",
  "ImageBlock",
  "HeroBlock",
  "Stats",
  "Stat",
  "Bars",
  "Bar",
  "Steps",
  "Step",
  "Timeline",
  "TimelineItem",
  "Quote",
  "ButtonLink",
  "Columns",
  "Column",
]);

/** Componentes cuyo contenido es texto literal (código / líneas de galería). */
const RAW_COMPONENTS = new Set(["CodeBlock", "Gallery"]);

function parseAttrs(raw: string): CompProps {
  const props: CompProps = {};
  const re = /([A-Za-z_][\w-]*)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s/>]+))?/g;
  let m: RegExpExecArray | null;

  while ((m = re.exec(raw))) {
    const name = m[1];
    const value = m[2];

    if (value === undefined) props[name] = true;
    else props[name] = value.replace(/^["']|["']$/g, "");
  }

  return props;
}

interface TagParse {
  name: string;
  props: CompProps;
  selfClosing: boolean;
  contentStart: number;
}

function parseTagAt(input: string, start: number): TagParse | null {
  const m = /^<([A-Z][A-Za-z0-9]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/.exec(
    input.slice(start),
  );

  if (!m) return null;
  const attrsRaw = m[2].replace(/\s+$/, "");
  const selfClosing = /\/\s*$/.test(attrsRaw);
  const props = parseAttrs(attrsRaw.replace(/\/\s*$/, ""));

  // Gallery estilo JSX: images={{src:"…"}} o images=[{src:"…"},…] puede
  // llevar espacios y URLs con "/"; el parser genérico cortaría el valor.
  // Se extrae el bloque completo respetando comillas y anidamiento.
  const imgIdx = m[2].indexOf("images=");

  if (imgIdx !== -1) {
    const braceStart = m[2].indexOf("{", imgIdx);
    const bracketStart = m[2].indexOf("[", imgIdx);
    const isArray =
      bracketStart !== -1 && (braceStart === -1 || bracketStart < braceStart);
    const start = isArray ? bracketStart : braceStart;

    if (start !== -1) {
      let braceDepth = 0;
      let bracketDepth = 0;
      let inQuote = false;

      for (let j = start; j < m[2].length; j++) {
        const ch = m[2][j];

        if (ch === '"') inQuote = !inQuote;
        if (inQuote) continue;
        if (ch === "{") braceDepth += 1;
        if (ch === "}") braceDepth -= 1;
        if (ch === "[") bracketDepth += 1;
        if (ch === "]") {
          bracketDepth -= 1;
          if (isArray && bracketDepth === 0) {
            const firstBrace = m[2].indexOf("{", imgIdx);

            props.images = m[2].slice(firstBrace, j + 1);
            break;
          }
        }
        if (!isArray && braceDepth === 0 && ch === "}") {
          props.images = m[2].slice(braceStart, j + 1);
          break;
        }
      }
    }
  }

  return {
    name: m[1],
    props,
    selfClosing,
    contentStart: start + m[0].length,
  };
}

function findClose(
  input: string,
  from: number,
  name: string,
): { start: number; end: number } | null {
  const re = /<\/?([A-Z][A-Za-z0-9]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;

  re.lastIndex = from;
  let depth = 1;
  let m: RegExpExecArray | null;

  while ((m = re.exec(input))) {
    if (m[1] !== name) continue;
    const isClose = m[0].startsWith("</");
    const selfClosing = /\/\s*>$/.test(m[0]);

    if (isClose) {
      depth -= 1;
      if (depth === 0) return { start: m.index, end: m.index + m[0].length };
    } else if (!selfClosing) {
      depth += 1;
    }
  }

  return null;
}

function parseNodes(input: string): BodyNode[] {
  const nodes: BodyNode[] = [];
  let textStart = 0;
  let i = 0;

  const flushText = (end: number) => {
    if (end > textStart)
      nodes.push({ type: "text", value: input.slice(textStart, end) });
  };

  while (i < input.length) {
    const lt = input.indexOf("<", i);

    if (lt === -1) break;
    const tag = parseTagAt(input, lt);

    if (!tag || !WHITELIST.has(tag.name)) {
      i = lt + 1;
      continue;
    }

    if (tag.selfClosing) {
      flushText(lt);
      nodes.push({
        type: "component",
        name: tag.name,
        props: tag.props,
        children: [],
      });
      i = tag.contentStart;
      textStart = i;
      continue;
    }

    const close = findClose(input, tag.contentStart, tag.name);

    if (!close) {
      i = tag.contentStart;
      continue;
    }

    flushText(lt);
    const inner = input.slice(tag.contentStart, close.start);

    nodes.push({
      type: "component",
      name: tag.name,
      props: tag.props,
      children: RAW_COMPONENTS.has(tag.name) ? [] : parseNodes(inner),
      raw: RAW_COMPONENTS.has(tag.name) ? inner : undefined,
    });
    i = close.end;
    textStart = i;
  }

  flushText(input.length);

  return nodes;
}

// ── Helpers de render ─────────────────────────────────────────────────────────

function strProp(props: CompProps, key: string, fallback = ""): string {
  const v = props[key];

  return typeof v === "string" ? v : fallback;
}

function safeUrl(url: string): string | null {
  const u = url.trim();

  if (/^https?:\/\//i.test(u)) return u;
  if (/^\/(?!\/)/.test(u)) return u;

  return null;
}

/** Texto limpio (sin sintaxis de componentes ni markdown) para extractos. */
export function cleanPublicationText(input: string): string {
  let s = input;

  s = s.replace(/<([A-Z][A-Za-z0-9]*)(\s[^>]*)?\/>/g, " ");
  s = s.replace(/<([A-Z][A-Za-z0-9]*)(\s[^>]*)?>([\s\S]*?)<\/\1>/g, " $3 ");
  s = s.replace(/<[^>]+>/g, " ");
  s = s.replace(/!\[([^\]]*)\]\([^)]*\)/g, " $1 ");
  s = s.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
  s = s.replace(/[#>*_`~|]/g, " ");

  return s.replace(/\s+/g, " ").trim();
}

function CopyCodeButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      className="rounded-md border border-white/20 px-2.5 py-1 text-[11px] font-semibold text-white/80 transition-colors hover:bg-white/10 hover:text-white"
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
      {copied ? "¡Copiado!" : "Copiar"}
    </button>
  );
}

const CALLOUT_STYLES: Record<string, { color: string; icon: React.ReactNode }> =
  {
    info: {
      color: "var(--accent)",
      icon: (
        <>
          <circle cx="12" cy="12" r="9" strokeWidth={1.8} />
          <path d="M12 11v5M12 8h.01" strokeLinecap="round" strokeWidth={2} />
        </>
      ),
    },
    success: {
      color: "var(--color-success)",
      icon: (
        <path
          d="M5 13l4 4L19 7"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
        />
      ),
    },
    warning: {
      color: "var(--color-warning)",
      icon: (
        <path
          d="M12 8v4m0 4h.01M10.3 3.9L2.6 17a2 2 0 001.7 3h15.4a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.8}
        />
      ),
    },
    error: {
      color: "var(--color-danger)",
      icon: (
        <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" strokeWidth={2} />
      ),
    },
  };

function plainText(nodes: BodyNode[]): string {
  return nodes
    .map((n) => (n.type === "text" ? n.value : plainText(n.children)))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseGalleryProp(
  raw: string,
): { src: string; alt: string; caption: string }[] {
  const out: { src: string; alt: string; caption: string }[] = [];
  const re = /\{([^}]*)\}/g;
  let m: RegExpExecArray | null;

  while ((m = re.exec(raw))) {
    const obj: Record<string, string> = {};
    const kv = /"?(\w+)"?\s*:\s*"([^"]*)"/g;
    let q: RegExpExecArray | null;

    while ((q = kv.exec(m[1]))) obj[q[1]] = q[2];
    const src = safeUrl(obj.src || obj.url || "");

    if (src) out.push({ src, alt: obj.alt || "", caption: obj.caption || "" });
  }

  return out;
}

function renderComponent(
  node: Extract<BodyNode, { type: "component" }>,
  key: string,
  renderNodes: (nodes: BodyNode[], prefix: string) => React.ReactNode,
): React.ReactNode {
  const { props } = node;
  const children = renderNodes(node.children, `${key}-hijos`);

  switch (node.name) {
    case "Callout": {
      const type = strProp(props, "type", "info");
      const style = CALLOUT_STYLES[type] ?? CALLOUT_STYLES.info;
      const title = strProp(props, "title");

      return (
        <aside
          key={key}
          className="my-6 flex gap-3 rounded-r-2xl border border-[var(--border-default)] border-l-4 bg-[var(--bg-surface)] px-5 py-4"
          style={{ borderLeftColor: style.color }}
        >
          <svg
            aria-hidden="true"
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--text-primary)]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {style.icon}
          </svg>
          <div className="min-w-0">
            {title && (
              <p className="font-bold text-[var(--text-primary)]">{title}</p>
            )}
            <div>{children}</div>
          </div>
        </aside>
      );
    }

    case "CodeBlock": {
      const raw = (node.raw ?? "").replace(/^\n+|\n+$/g, "");
      const title = strProp(props, "title", strProp(props, "lang"));

      return (
        <figure
          key={key}
          className="my-6 overflow-hidden rounded-2xl border border-[var(--border-default)]"
        >
          <div className="flex items-center justify-between gap-3 bg-[var(--bg-surface)] px-4 py-2.5">
            <span className="truncate font-mono text-xs font-semibold text-[var(--text-secondary)]">
              {title || "code"}
            </span>
            <CopyCodeButton text={raw} />
          </div>
          <pre className="overflow-x-auto bg-[#0d1117] p-4 text-sm leading-relaxed text-[#e6edf3]">
            <code>{raw}</code>
          </pre>
        </figure>
      );
    }

    case "ImageBlock": {
      const src = safeUrl(strProp(props, "src", strProp(props, "image")));

      if (!src) return null;
      const caption = strProp(props, "caption");
      const sizeRaw = strProp(props, "size", strProp(props, "width", "md"));
      const size = sizeRaw === "wide" ? "lg" : sizeRaw;
      const widthCls =
        size === "sm"
          ? "max-w-md"
          : size === "lg" || size === "full"
            ? "max-w-none"
            : "max-w-2xl";

      return (
        <figure key={key} className={`mx-auto my-6 w-full ${widthCls}`}>
          <img
            alt={strProp(props, "alt")}
            className="max-h-[560px] w-full rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] object-contain"
            loading="lazy"
            sizes="(max-width: 768px) 92vw, 880px"
            src={src}
            srcSet={optimizedSrcSet(src)}
          />
          {(caption || node.children.length > 0) && (
            <figcaption className="mt-2 text-center text-xs leading-relaxed text-[var(--text-muted)]">
              {caption ? caption : children}
            </figcaption>
          )}
        </figure>
      );
    }

    case "HeroBlock": {
      const src = safeUrl(strProp(props, "src", strProp(props, "image")));
      const title = strProp(props, "title");
      const subtitle = strProp(props, "subtitle");

      return (
        <figure key={key} className="my-8">
          {src && (
            <img
              alt={strProp(props, "alt")}
              className="aspect-[21/9] w-full rounded-3xl border border-[var(--border-default)] object-cover"
              loading="lazy"
              sizes="(max-width: 768px) 100vw, 896px"
              src={src}
              srcSet={optimizedSrcSet(src)}
            />
          )}
          {title && (
            <h3 className="mt-4 text-2xl font-black text-[var(--text-primary)]">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">
              {subtitle}
            </p>
          )}
        </figure>
      );
    }

    case "Gallery": {
      const fromLines = (node.raw ?? "")
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l) => {
          const [srcRaw, alt = "", caption = ""] = l
            .split("|")
            .map((p) => p.trim());

          return { src: safeUrl(srcRaw), alt, caption };
        })
        .filter((i) => i.src);
      const fromProp = strProp(props, "images")
        ? parseGalleryProp(strProp(props, "images"))
        : [];
      const lines = fromProp.length > 0 ? fromProp : fromLines;

      if (lines.length === 0) return null;
      const caption = strProp(props, "caption");
      const colsRaw = strProp(props, "columns").replace(/[{}]/g, "").trim();
      const gridCls =
        colsRaw === "2"
          ? "sm:grid-cols-2 lg:grid-cols-2"
          : colsRaw === "4"
            ? "sm:grid-cols-2 lg:grid-cols-4"
            : "sm:grid-cols-2 lg:grid-cols-3";

      return (
        <figure key={key} className="my-6">
          <div className={`grid grid-cols-1 gap-4 ${gridCls}`}>
            {lines.map((img, i) => (
              <figure key={`${img.src}-${i}`}>
                <img
                  alt={img.alt}
                  className="aspect-[4/3] w-full rounded-2xl border border-[var(--border-default)] object-cover"
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                  src={img.src as string}
                  srcSet={optimizedSrcSet(img.src as string)}
                />
                {img.caption && (
                  <figcaption className="mt-1.5 text-center text-xs text-[var(--text-muted)]">
                    {img.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
          {caption && (
            <figcaption className="mt-2 text-center text-xs text-[var(--text-muted)]">
              {caption}
            </figcaption>
          )}
        </figure>
      );
    }

    case "Stats": {
      const items = node.children.filter(
        (c): c is Extract<BodyNode, { type: "component" }> =>
          c.type === "component" && c.name === "Stat",
      );

      if (items.length === 0) return null;
      const cols =
        items.length >= 4
          ? "grid-cols-2 lg:grid-cols-4"
          : items.length === 3
            ? "grid-cols-2 sm:grid-cols-3"
            : "grid-cols-2";

      return (
        <div key={key} className={`my-6 grid gap-3 ${cols}`}>
          {items.map((s, i) => (
            <div
              key={i}
              className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4"
            >
              <p className="text-2xl font-black leading-tight tracking-tight text-[var(--text-primary)] [overflow-wrap:anywhere] md:text-3xl">
                {strProp(s.props, "value")}
              </p>
              <p className="mt-1 text-sm font-semibold text-[var(--text-secondary)]">
                {strProp(s.props, "label")}
              </p>
              {strProp(s.props, "sub", strProp(s.props, "hint")) && (
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {strProp(s.props, "sub", strProp(s.props, "hint"))}
                </p>
              )}
            </div>
          ))}
        </div>
      );
    }

    case "Bars": {
      const items = node.children.filter(
        (c): c is Extract<BodyNode, { type: "component" }> =>
          c.type === "component" && c.name === "Bar",
      );

      if (items.length === 0) return null;
      const title = strProp(props, "title");

      return (
        <figure
          key={key}
          className="my-6 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-5"
        >
          {title && (
            <p className="mb-4 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              {title}
            </p>
          )}
          <ul className="space-y-4">
            {items.map((b, i) => {
              const label = strProp(b.props, "label");
              const rawValue = strProp(b.props, "value");
              const num = Number.parseFloat(rawValue.replace(",", "."));
              const maxRaw = Number.parseFloat(
                strProp(b.props, "max", "100").replace(",", "."),
              );
              const max = Number.isFinite(maxRaw) && maxRaw > 0 ? maxRaw : 100;
              const pct = Number.isFinite(num)
                ? Math.min(100, Math.max(0, (num / max) * 100))
                : 0;
              const display =
                strProp(b.props, "display") ||
                `${rawValue}${strProp(b.props, "suffix")}`;
              const note = strProp(b.props, "note", strProp(b.props, "sub"));

              return (
                <li key={i}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      {label}
                    </span>
                    <span className="shrink-0 font-mono text-sm font-bold text-[var(--accent)]">
                      {display}
                    </span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[var(--bg-surface)]"
                  >
                    <div
                      className="h-full rounded-full bg-[var(--accent)]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {note && (
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {note}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </figure>
      );
    }

    case "Steps": {
      const items = node.children.filter(
        (c): c is Extract<BodyNode, { type: "component" }> =>
          c.type === "component" && c.name === "Step",
      );

      if (items.length === 0) return null;

      return (
        <ol key={key} className="my-6 space-y-5">
          {items.map((s, i) => (
            <li key={i} className="flex gap-4">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] text-sm font-black text-[var(--text-primary)]"
              >
                {i + 1}
              </span>
              <div className="min-w-0 pt-1">
                {strProp(s.props, "title") && (
                  <p className="font-bold text-[var(--text-primary)]">
                    {strProp(s.props, "title")}
                  </p>
                )}
                {renderNodes(s.children, `${key}-paso-${i}`)}
              </div>
            </li>
          ))}
        </ol>
      );
    }

    case "Timeline": {
      const items = node.children.filter(
        (c): c is Extract<BodyNode, { type: "component" }> =>
          c.type === "component" && c.name === "TimelineItem",
      );

      if (items.length === 0) return null;

      return (
        <div
          key={key}
          className="relative my-6 ml-2 space-y-6 border-l-2 border-[var(--border-default)] pl-6"
        >
          {items.map((s, i) => (
            <div key={i} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-[var(--bg-card)] bg-[var(--text-primary)]"
              />
              {strProp(s.props, "date") && (
                <p className="font-mono text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
                  {strProp(s.props, "date")}
                </p>
              )}
              {strProp(s.props, "title") && (
                <p className="mt-0.5 font-bold text-[var(--text-primary)]">
                  {strProp(s.props, "title")}
                </p>
              )}
              {renderNodes(s.children, `${key}-hito-${i}`)}
            </div>
          ))}
        </div>
      );
    }

    case "Quote": {
      const cite = strProp(props, "cite");

      return (
        <blockquote
          key={key}
          className="my-6 border-l-4 border-[var(--accent)] bg-[var(--bg-surface)] px-6 py-5"
        >
          <div className="text-lg italic leading-relaxed text-[var(--text-primary)]">
            {children}
          </div>
          {cite && (
            <footer className="mt-2 text-sm font-semibold not-italic text-[var(--text-muted)]">
              — {cite}
            </footer>
          )}
        </blockquote>
      );
    }

    case "ButtonLink": {
      const href = safeUrl(strProp(props, "href"));

      if (!href) return null;
      const external = /^https?:\/\//i.test(href);
      const label = strProp(props, "label") || plainText(node.children);

      if (!label) return null;
      const secondary = strProp(props, "variant") === "secondary";

      return (
        <a
          key={key}
          className={
            secondary
              ? "ds-btn-secondary inline-flex rounded-full px-6 py-3 text-sm font-bold text-[var(--text-primary)] no-underline"
              : "ds-btn-primary inline-flex rounded-full px-6 py-3 text-sm font-bold no-underline"
          }
          href={href}
          rel={external ? "noopener noreferrer" : undefined}
          target={external ? "_blank" : undefined}
        >
          <span>{label} →</span>
        </a>
      );
    }

    case "Columns": {
      const cols = node.children.filter(
        (c): c is Extract<BodyNode, { type: "component" }> =>
          c.type === "component" && c.name === "Column",
      );

      if (cols.length === 0) return <div key={key}>{children}</div>;

      return (
        <div key={key} className="my-6 grid gap-6 md:grid-cols-2">
          {cols.map((c, i) => (
            <div key={i} className="min-w-0">
              {renderNodes(c.children, `${key}-col-${i}`)}
            </div>
          ))}
        </div>
      );
    }

    default:
      return null;
  }
}

export default function PublicationBody({ body }: { body: string }) {
  const nodes = useMemo(() => parseNodes(body), [body]);

  const renderNodes = (list: BodyNode[], prefix: string): React.ReactNode => {
    const out: React.ReactNode[] = [];
    let i = 0;

    while (i < list.length) {
      const node = list[i];
      const key = `${prefix}-${i}`;

      if (node.type === "component" && node.name === "ButtonLink") {
        const group: React.ReactNode[] = [];

        for (;;) {
          group.push(
            renderComponent(
              list[i] as Extract<BodyNode, { type: "component" }>,
              `${prefix}-${i}`,
              renderNodes,
            ),
          );
          i += 1;

          // Saltar el whitespace entre botones para agruparlos en una fila
          let j = i;

          while (
            j < list.length &&
            list[j].type === "text" &&
            !(list[j] as Extract<BodyNode, { type: "text" }>).value.trim()
          ) {
            j += 1;
          }
          if (
            j < list.length &&
            list[j].type === "component" &&
            (list[j] as Extract<BodyNode, { type: "component" }>).name ===
              "ButtonLink"
          ) {
            i = j;
            continue;
          }
          break;
        }
        out.push(
          <div key={key} className="my-6 flex flex-wrap gap-3">
            {group}
          </div>,
        );
        continue;
      }

      if (node.type === "text") {
        if (node.value.trim()) {
          out.push(<PublicationMarkdown key={key} body={node.value} />);
        }
        i += 1;
        continue;
      }

      out.push(renderComponent(node, key, renderNodes));
      i += 1;
    }

    return out;
  };

  return <div className="publication-body">{renderNodes(nodes, "nodo")}</div>;
}

// ── Catálogo para la guía y la consola de autor ─────────────────────────────

export interface PublicationComponentDoc {
  name: string;
  description: string;
  snippet: string;
  example: string;
  props: {
    name: string;
    type: string;
    required?: boolean;
    description: string;
  }[];
}

const SAMPLE_IMG = "/images/projects/partimos/collage-cover.jpg";

export const PUBLICATION_COMPONENTS: PublicationComponentDoc[] = [
  {
    name: "Callout",
    description:
      "Aviso destacado con borde de color y título opcional. Útil para ideas clave, avisos y conclusiones.",
    snippet:
      '<Callout type="info" title="Idea principal">\nEscribe aquí el texto en **Markdown**.\n</Callout>',
    example:
      '<Callout type="success" title="Ejemplo">Este aviso usa el tipo <code>success</code> y admite Markdown.</Callout>',
    props: [
      {
        name: "type",
        type: "info | success | warning | error",
        description: "Tono del aviso (defecto: info).",
      },
      {
        name: "title",
        type: "string",
        description: "Título en negrita sobre el texto.",
      },
    ],
  },
  {
    name: "CodeBlock",
    description:
      "Bloque de código con cabecera, título y botón de copiar. El contenido es texto literal (puede contener <, > y comillas).",
    snippet:
      '<CodeBlock title="main.ts">\nconst saludo = "hola";\nconsole.log(saludo);\n</CodeBlock>',
    example:
      '<CodeBlock title="hola.ts">\nconst saludo = "hola mundo";\nconsole.log(saludo);\n</CodeBlock>',
    props: [
      {
        name: "title",
        type: "string",
        description: "Etiqueta de la cabecera (o usa lang).",
      },
      {
        name: "lang",
        type: "string",
        description: "Etiqueta alternativa de lenguaje.",
      },
    ],
  },
  {
    name: "ImageBlock",
    description:
      "Imagen suelta con pie de foto. Acepta URL https://… o ruta del sitio (/images/…).",
    snippet: `<ImageBlock src="${SAMPLE_IMG}" alt="Descripción" caption="Pie de foto" size="md" />`,
    example: `<ImageBlock src="${SAMPLE_IMG}" alt="Captura de ejemplo" caption="Imagen de ejemplo con pie de foto" size="sm" />`,
    props: [
      {
        name: "src",
        type: "string (URL)",
        required: true,
        description: "URL de la imagen (alias aceptado: image).",
      },
      {
        name: "alt",
        type: "string",
        description: "Texto alternativo accesible.",
      },
      {
        name: "caption",
        type: "string",
        description: "Pie de foto (o escríbelo como hijo).",
      },
      {
        name: "size",
        type: "sm | md | lg | full",
        description: "Ancho máximo (defecto: md).",
      },
    ],
  },
  {
    name: "HeroBlock",
    description:
      "Imagen panorámica de cabecera dentro del cuerpo, con título y subtítulo debajo (sin texto sobre la imagen).",
    snippet: `<HeroBlock src="${SAMPLE_IMG}" alt="Portada" title="Título del bloque" subtitle="Subtítulo descriptivo" />`,
    example: `<HeroBlock src="${SAMPLE_IMG}" alt="Portada de ejemplo" title="Bloque héroe" subtitle="Imagen panorámica con título y subtítulo debajo." />`,
    props: [
      {
        name: "src",
        type: "string (URL)",
        required: true,
        description: "URL de la imagen (mejor 21:9). Alias aceptado: image.",
      },
      { name: "title", type: "string", description: "Titular bajo la imagen." },
      {
        name: "subtitle",
        type: "string",
        description: "Texto secundario bajo el titular.",
      },
      { name: "alt", type: "string", description: "Texto alternativo." },
    ],
  },
  {
    name: "Gallery",
    description:
      "Galería en rejilla (2-3 columnas). Una imagen por línea, con el formato: URL | alt | pie. Las líneas sin URL válida se ignoran.",
    snippet: `<Gallery caption="Galería del proyecto">\n${SAMPLE_IMG} | Portada | Captura principal\nhttps://…/otra.jpg | Detalle | Segunda imagen\n</Gallery>`,
    example: `<Gallery caption="Galería de ejemplo">\n${SAMPLE_IMG} | Ejemplo 1 | Primera imagen\n${SAMPLE_IMG} | Ejemplo 2 | Segunda imagen\n${SAMPLE_IMG} | Ejemplo 3 | Tercera imagen\n</Gallery>`,
    props: [
      {
        name: "caption",
        type: "string",
        description: "Pie general bajo la galería.",
      },
      {
        name: "images",
        type: "objeto[] (alternativo)",
        description:
          'JSX: images={{src:"…",alt:"…",caption:"…"}} en vez de líneas de hijos.',
      },
      {
        name: "columns",
        type: "2 | 3 | 4",
        description: "Columnas en escritorio (defecto: 3).",
      },
    ],
  },
  {
    name: "Stats + Stat",
    description:
      "Fila de cifras grandes (KPIs). Dentro de Stats, un Stat por dato: value, label y sub opcionales.",
    snippet:
      '<Stats>\n  <Stat value="23" label="ofertas" sub="esta semana" />\n  <Stat value="54" label="candidaturas" />\n</Stats>',
    example:
      '<Stats><Stat value="23" label="ofertas" sub="esta semana" /><Stat value="54" label="candidaturas" /><Stat value="6" label="chips activos" /></Stats>',
    props: [
      {
        name: "value",
        type: "string",
        required: true,
        description: "La cifra grande (Stat).",
      },
      {
        name: "label",
        type: "string",
        required: true,
        description: "Qué mide la cifra (Stat).",
      },
      {
        name: "sub",
        type: "string",
        description: "Contexto breve bajo la etiqueta (Stat).",
      },
    ],
  },
  {
    name: "Bars + Bar",
    description:
      "Gráfico de barras horizontales etiquetado. Cada Bar lleva label, value numérico, max opcional (defecto 100), suffix/display para el valor visible y note como pie. Los datos quedan también en texto, no solo en color.",
    snippet:
      '<Bars title="Rendimiento · nota sobre 100">\n  <Bar label="Modelo A" value="65,6" note="descarga ~7 GB" />\n  <Bar label="Modelo B" value="72" note="descarga ~8 GB" />\n</Bars>',
    example:
      '<Bars title="Ejemplo · nota sobre 100"><Bar label="Modelo A" value="65,6" note="16 GB · descarga ~7 GB" /><Bar label="Modelo B" value="72" note="16 GB · descarga ~8 GB" /><Bar label="Modelo C" value="90,3" note="24 GB VRAM · descarga ~18 GB" /></Bars>',
    props: [
      {
        name: "title",
        type: "string",
        description: "Título del gráfico en mono (Bars).",
      },
      {
        name: "label",
        type: "string",
        required: true,
        description: "Nombre de la serie (Bar).",
      },
      {
        name: "value",
        type: "string numérico",
        required: true,
        description:
          "Valor para el ancho de la barra (admite coma decimal). Para rangos, el punto medio.",
      },
      {
        name: "max",
        type: "string numérico",
        description: "Escala máxima de la barra (defecto: 100).",
      },
      {
        name: "display",
        type: "string",
        description:
          "Texto visible del valor si difiere del numérico (p. ej. un rango). Si falta, se usa value + suffix.",
      },
      {
        name: "suffix",
        type: "string",
        description: 'Sufijo del valor visible (p. ej. " GB" o " %").',
      },
      {
        name: "note",
        type: "string",
        description: "Pie breve bajo la barra (alias: sub).",
      },
    ],
  },
  {
    name: "Steps + Step",
    description:
      "Lista numerada de pasos con círculos. Cada Step lleva título y su contenido en Markdown.",
    snippet:
      '<Steps>\n  <Step title="Primer paso">Explica el paso con **Markdown**.</Step>\n  <Step title="Segundo paso">Añade el detalle.</Step>\n</Steps>',
    example:
      '<Steps><Step title="Prepara el entorno">Instala las dependencias del proyecto.</Step><Step title="Ejecuta">Lanza el servidor de desarrollo.</Step></Steps>',
    props: [
      { name: "title", type: "string", description: "Título del paso (Step)." },
    ],
  },
  {
    name: "Timeline + TimelineItem",
    description:
      "Línea vertical de hitos con fecha. Cada TimelineItem lleva date, title y contenido Markdown.",
    snippet:
      '<Timeline>\n  <TimelineItem date="2026-09" title="Lanzamiento">Texto del hito.</TimelineItem>\n</Timeline>',
    example:
      '<Timeline><TimelineItem date="2026-09" title="V1">Primera versión completa.</TimelineItem><TimelineItem date="2026-12" title="V4">Rediseño por tokens.</TimelineItem></Timeline>',
    props: [
      {
        name: "date",
        type: "string",
        description: "Fecha o etiqueta del hito (TimelineItem).",
      },
      {
        name: "title",
        type: "string",
        description: "Titular del hito (TimelineItem).",
      },
    ],
  },
  {
    name: "Quote",
    description: "Cita destacada con autor opcional.",
    snippet:
      '<Quote cite="Nombre Apellido">La frase que quieres destacar, en Markdown.</Quote>',
    example:
      '<Quote cite="Refrán popular">Jerarquía visual: primero el contenido, luego el adorno.</Quote>',
    props: [{ name: "cite", type: "string", description: "Autor de la cita." }],
  },
  {
    name: "ButtonLink",
    description:
      "Botón único de acción (primario y redondeado) hacia una URL interna o externa.",
    snippet:
      '<ButtonLink href="https://example.com" label="Visitar el sitio" />',
    example:
      '<ButtonLink href="/publicaciones" label="Volver a publicaciones" />',
    props: [
      {
        name: "href",
        type: "string (URL)",
        required: true,
        description: "Destino (https://… o /ruta).",
      },
      {
        name: "label",
        type: "string",
        description: "Texto del botón (o como hijo).",
      },
      {
        name: "variant",
        type: "primary | secondary",
        description: "Secundario = contorno neutro (defecto: primary sólido).",
      },
    ],
  },
  {
    name: "Columns + Column",
    description:
      "Dos columnas en escritorio (apiladas en móvil). Cada Column contiene su Markdown; úsalo para comparar opciones.",
    snippet:
      "<Columns>\n  <Column>Contenido de la izquierda.</Column>\n  <Column>Contenido de la derecha.</Column>\n</Columns>",
    example:
      "<Columns><Column>### Opción A\nVentajas de la primera opción.</Column><Column>### Opción B\nVentajas de la segunda opción.</Column></Columns>",
    props: [],
  },
];

export const FULL_POST_TEMPLATE = `# Título del artículo

Escribe aquí la entradilla en Markdown. Puedes usar **negrita**, listas y enlaces.

<HeroBlock src="${SAMPLE_IMG}" alt="Portada interior" title="Imagen destacada" subtitle="Opcional: qué se ve en la imagen" />

## Primera sección

<Callout type="info" title="Idea clave">
Resume aquí la idea principal del apartado.
</Callout>

<Stats>
  <Stat value="3" label="datos" sub="ejemplo" />
  <Stat value="2" label="cifras" />
</Stats>

<Bars title="Comparativa · nota sobre 100">
  <Bar label="Opción A" value="65" note="descarga ~7 GB" />
  <Bar label="Opción B" value="90" note="descarga ~18 GB" />
</Bars>

## Segunda sección

<Steps>
  <Step title="Paso 1">Describe el primer paso.</Step>
  <Step title="Paso 2">Describe el segundo paso.</Step>
</Steps>

<CodeBlock title="ejemplo.ts">
// tu código
</CodeBlock>

<Quote cite="Autor">La frase para cerrar.</Quote>

<ButtonLink href="https://example.com" label="Saber más" />`;
