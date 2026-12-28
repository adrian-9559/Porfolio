"use client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

import { optimizedSrcSet } from "@/lib/publications";

const components = {
  h2: ({ children }: { children?: React.ReactNode }) => (
    <h2 className="mt-8 mb-3 text-2xl font-black text-[var(--text-primary)]">
      {children}
    </h2>
  ),
  h3: ({ children }: { children?: React.ReactNode }) => (
    <h3 className="mt-6 mb-2 text-xl font-bold text-[var(--text-primary)]">
      {children}
    </h3>
  ),
  h4: ({ children }: { children?: React.ReactNode }) => (
    <h4 className="mt-5 mb-2 font-bold text-[var(--text-primary)]">
      {children}
    </h4>
  ),
  p: ({ children }: { children?: React.ReactNode }) => (
    <p className="my-3 leading-relaxed text-[var(--text-secondary)]">
      {children}
    </p>
  ),
  ul: ({ children }: { children?: React.ReactNode }) => (
    <ul className="my-3 list-disc space-y-1.5 pl-6 text-[var(--text-secondary)]">
      {children}
    </ul>
  ),
  ol: ({ children }: { children?: React.ReactNode }) => (
    <ol className="my-3 list-decimal space-y-1.5 pl-6 text-[var(--text-secondary)]">
      {children}
    </ol>
  ),
  li: ({ children }: { children?: React.ReactNode }) => (
    <li className="leading-relaxed">{children}</li>
  ),
  a: ({ href, children }: { href?: string; children?: React.ReactNode }) => (
    <a
      className="font-semibold text-[var(--accent)] underline decoration-2 underline-offset-2 hover:opacity-80"
      href={href}
      rel="noopener noreferrer"
      target={href?.startsWith("http") ? "_blank" : undefined}
    >
      {children}
    </a>
  ),
  blockquote: ({ children }: { children?: React.ReactNode }) => (
    <blockquote className="my-4 border-l-4 border-[var(--accent)] bg-[var(--bg-surface)] px-4 py-3 italic text-[var(--text-secondary)]">
      {children}
    </blockquote>
  ),
  pre: ({ children }: { children?: React.ReactNode }) => (
    <pre className="my-4 overflow-x-auto rounded-xl bg-[#0d1117] p-4 text-sm leading-relaxed text-[#e6edf3]">
      {children}
    </pre>
  ),
  code: ({
    children,
    className,
  }: {
    children?: React.ReactNode;
    className?: string;
  }) =>
    className ? (
      <code className={className}>{children}</code>
    ) : (
      <code className="rounded bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[0.9em] text-[var(--accent)]">
        {children}
      </code>
    ),
  table: ({ children }: { children?: React.ReactNode }) => (
    <div className="my-4 overflow-x-auto">
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  ),
  th: ({ children }: { children?: React.ReactNode }) => (
    <th className="border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2 text-left font-bold text-[var(--text-primary)]">
      {children}
    </th>
  ),
  td: ({ children }: { children?: React.ReactNode }) => (
    <td className="border border-[var(--border-default)] px-3 py-2 text-[var(--text-secondary)]">
      {children}
    </td>
  ),
  img: ({ src, alt }: React.ImgHTMLAttributes<HTMLImageElement>) =>
    typeof src === "string" && src ? (
      <img
        alt={alt ?? ""}
        className="mx-auto my-6 block w-full max-w-2xl rounded-xl"
        loading="lazy"
        sizes="(max-width: 768px) 92vw, 672px"
        src={src}
        srcSet={optimizedSrcSet(src)}
      />
    ) : null,
  hr: () => <hr className="my-6 border-[var(--border-default)]" />,
};

export default function PublicationMarkdown({ body }: { body: string }) {
  return (
    <div className="publication-markdown">
      <ReactMarkdown
        components={components}
        rehypePlugins={[rehypeHighlight]}
        remarkPlugins={[remarkGfm]}
      >
        {body}
      </ReactMarkdown>
    </div>
  );
}
