/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "raw.githubusercontent.com" },
      { protocol: "https", hostname: "*.supabase.co" },
      { protocol: "https", hostname: "adrianescribano.vercel.app" },
      // Logotipos de empresa en /ofertas (respaldo: monograma)
      {
        protocol: "https",
        hostname: "www.google.com",
        pathname: "/s2/favicons",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/server-sitemap.xml",
        destination: "/sitemap.xml",
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/notifications",
        destination: "/dashboard?section=notifications",
        permanent: false,
      },
      // ── Herramientas (antes /blog/herramientas) ──────────────────────────
      { source: "/blog/herramientas", destination: "/tools", permanent: true },
      {
        source: "/blog/herramientas/:path*",
        destination: "/tools/:path*",
        permanent: true,
      },
      // ── Documentación: guías (antes /blog/tutoriales/guias y /campus/cursos)
      {
        source: "/blog/tutoriales/guias/:path*",
        destination: "/docs/guias/:path*",
        permanent: true,
      },
      {
        source: "/campus/cursos/:path*",
        destination: "/docs/guias/:path*",
        permanent: true,
      },
      // ── Documentación: documentos sueltos ────────────────────────────────
      {
        source: "/blog/tutoriales/:path*",
        destination: "/docs/:path*",
        permanent: true,
      },
      {
        source: "/blog/articulos/:path*",
        destination: "/docs/:path*",
        permanent: true,
      },
      { source: "/blog/articulos", destination: "/docs", permanent: true },
      {
        source: "/campus/tutoriales/:path*",
        destination: "/docs/:path*",
        permanent: true,
      },
      // ── Índices antiguos → /docs ─────────────────────────────────────────
      { source: "/blog", destination: "/docs", permanent: true },
      { source: "/blog/tutoriales", destination: "/docs", permanent: true },
      { source: "/campus", destination: "/docs", permanent: true },
      { source: "/campus/cursos", destination: "/docs", permanent: true },
      { source: "/campus/tutoriales", destination: "/docs", permanent: true },
      { source: "/campus/plan-de-estudio", destination: "/docs", permanent: true },
      {
        source: "/campus/plan-de-estudio/:path*",
        destination: "/docs",
        permanent: true,
      },
      { source: "/campus/retos", destination: "/docs", permanent: true },
      {
        source: "/campus/retos/:path*",
        destination: "/docs",
        permanent: true,
      },
      { source: "/campus/certificados", destination: "/docs", permanent: true },
      {
        source: "/campus/certificados/:path*",
        destination: "/docs",
        permanent: true,
      },
      // Catch-all final de campus (debe ir el último)
      { source: "/campus/:path*", destination: "/docs", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ];
  },
};

export default nextConfig;
