// Logos de las tecnologías/apps que usa cada documento (mosaico de portada).
// Servidos en local desde public/images/logos/tech/<tech>.svg
// (devicon + simple-icons descargados; sin CDN en runtime).

export const TECH_LABELS: Record<string, string> = {
  supabase: "Supabase",
  postgresql: "PostgreSQL",
  mysql: "MySQL",
  mongodb: "MongoDB",
  redis: "Redis",
  sqlite: "SQLite",
  prisma: "Prisma",
  docker: "Docker",
  kubernetes: "Kubernetes",
  terraform: "Terraform",
  github: "GitHub",
  gitlab: "GitLab",
  git: "Git",
  react: "React",
  nextjs: "Next.js",
  nodejs: "Node.js",
  express: "Express",
  nestjs: "NestJS",
  typescript: "TypeScript",
  javascript: "JavaScript",
  html5: "HTML5",
  css3: "CSS3",
  tailwindcss: "Tailwind CSS",
  sass: "Sass",
  vite: "Vite",
  vitest: "Vitest",
  playwright: "Playwright",
  angular: "Angular",
  vuejs: "Vue.js",
  python: "Python",
  django: "Django",
  fastapi: "FastAPI",
  java: "Java",
  spring: "Spring",
  go: "Go",
  rust: "Rust",
  c: "C",
  cplusplus: "C++",
  linux: "Linux",
  nginx: "Nginx",
  vscode: "VS Code",
  figma: "Figma",
  graphql: "GraphQL",
  firebase: "Firebase",
  bash: "Terminal",
  npm: "npm",
  anthropic: "Anthropic",
  claude: "Claude",
  ollama: "Ollama",
  langchain: "LangChain",
  huggingface: "Hugging Face",
  vercel: "Vercel",
  cloudflare: "Cloudflare",
  netlify: "Netlify",
  render: "Render",
};

export function techLogo(tech: string): string {
  return `/images/logos/tech/${tech}.svg`;
}

// Reglas ordenadas: la primera que casa manda (se acumulan sin duplicar).
const RULES: [RegExp, string[]][] = [
  [/supabase/, ["supabase", "postgresql", "prisma", "docker"]],
  [/postgres/, ["postgresql", "supabase", "docker", "redis"]],
  [/mysql|maria/, ["mysql", "docker", "sqlite", "postgresql"]],
  [/mongo/, ["mongodb", "redis", "docker", "nodejs"]],
  [
    /sql-vs-nosql|database-intro/,
    ["postgresql", "mongodb", "redis", "mysql", "sqlite"],
  ],
  [/sql-basics|sql-builder/, ["postgresql", "mysql", "sqlite", "supabase"]],
  [
    /^database$/,
    ["supabase", "mysql", "postgresql", "mongodb", "redis", "sqlite"],
  ],
  [/frontend-hosting/, ["vercel", "cloudflare", "netlify", "nextjs", "vite"]],
  [/backend-hosting/, ["render", "docker", "nodejs", "postgresql", "linux"]],
  [/c-lang/, ["c", "linux", "git"]],
  [/cpp/, ["cplusplus", "linux", "git"]],
  [/typescript/, ["typescript", "javascript", "nodejs", "npm"]],
  [/javascript/, ["javascript", "html5", "css3", "nodejs"]],
  [/python/, ["python", "django", "fastapi"]],
  [/spring/, ["java", "spring", "postgresql", "docker"]],
  [/\bjava\b/, ["java", "spring", "mysql", "git"]],
  [/html-css|css-avanzado/, ["html5", "css3", "tailwindcss", "sass"]],
  [/tailwind/, ["tailwindcss", "css3", "html5", "figma"]],
  [
    /react-framework|estado-global/,
    ["react", "javascript", "typescript", "vite"],
  ],
  [/nextjs/, ["nextjs", "react", "vercel", "nodejs"]],
  [/angular/, ["angular", "typescript", "javascript", "npm"]],
  [/vue/, ["vuejs", "javascript", "vite", "npm"]],
  [/node-express|express/, ["nodejs", "express", "javascript", "npm"]],
  [/nestjs/, ["nestjs", "typescript", "nodejs", "postgresql"]],
  [/^go$|go-lang/, ["go", "docker", "linux"]],
  [/rust/, ["rust", "linux", "git"]],
  [/\bgit\b/, ["git", "github", "gitlab"]],
  [/docker/, ["docker", "linux", "kubernetes"]],
  [/kubernetes/, ["kubernetes", "docker", "linux"]],
  [/ci-cd|github actions/, ["github", "gitlab", "docker", "linux"]],
  [/terraform/, ["terraform", "docker", "kubernetes", "github"]],
  [/monitoring|observabilidad/, ["docker", "linux", "github", "nginx"]],
  [/testing/, ["vitest", "playwright", "react", "javascript"]],
  [/rendimiento/, ["vite", "react", "typescript", "javascript"]],
  [/accesibilidad/, ["html5", "css3", "javascript", "figma"]],
  [/vscode/, ["vscode", "github", "git"]],
  [/\bsvg\b/, ["figma", "html5", "css3"]],
  [/ollama/, ["ollama", "python", "docker"]],
  [/rag/, ["ollama", "python", "postgresql", "langchain"]],
  [
    /frameworks-agentes|langchain|crewai/,
    ["langchain", "python", "anthropic", "huggingface"],
  ],
  [
    /opencode-models|modelos de ia/,
    ["anthropic", "claude", "ollama", "github"],
  ],
  [/mcp/, ["anthropic", "claude", "nodejs", "typescript"]],
  [/opencode|skills|agentes/, ["bash", "github", "vscode", "anthropic"]],
  [
    /plugins-ia-editor|clientes-mcp/,
    ["vscode", "github", "anthropic", "claude"],
  ],
];

const CATEGORY_FALLBACK: Record<string, string[]> = {
  c: ["c", "linux", "git"],
  cpp: ["cplusplus", "linux", "git"],
  typescript: ["typescript", "javascript", "nodejs"],
  javascript: ["javascript", "html5", "css3"],
  python: ["python", "django", "fastapi"],
  java: ["java", "spring", "mysql"],
  git: ["git", "github", "gitlab"],
  opencode: ["bash", "github", "vscode"],
  supabase: ["supabase", "postgresql", "docker"],
  sql: ["postgresql", "mysql", "sqlite", "supabase"],
  datos: ["postgresql", "mongodb", "redis", "mysql"],
  backend: ["nodejs", "postgresql", "supabase", "docker"],
  frontend: ["react", "html5", "css3", "tailwindcss"],
  resources: ["github", "vercel", "cloudflare", "figma"],
  devops: ["docker", "kubernetes", "terraform", "github"],
  ai: ["python", "huggingface", "ollama"],
};

interface LogoMeta {
  slug: string;
  title: string;
  tags?: string[];
  category?: string;
  categoryId?: string;
}

/** Tecnologías del mosaico de portada para un documento (máx. 9, sin duplicados). */
export function getDocLogos(meta: LogoMeta): string[] {
  const haystack =
    `${meta.slug} ${meta.title} ${(meta.tags ?? []).join(" ")} ${meta.category ?? ""}`.toLowerCase();
  const out: string[] = [];

  for (const [pattern, techs] of RULES) {
    if (pattern.test(haystack)) {
      techs.forEach((tech) => {
        if (!out.includes(tech)) out.push(tech);
      });
    }
    if (out.length >= 9) break;
  }

  if (out.length === 0 && meta.categoryId) {
    (CATEGORY_FALLBACK[meta.categoryId] ?? []).forEach((tech) => {
      if (!out.includes(tech)) out.push(tech);
    });
  }

  return out.slice(0, 9);
}

// Web oficial de cada tecnología (para enlazar las capturas del mosaico)
export const TECH_SITES: Record<string, string> = {
  supabase: "https://supabase.com",
  postgresql: "https://www.postgresql.org",
  mysql: "https://www.mysql.com",
  mongodb: "https://www.mongodb.com",
  redis: "https://redis.io",
  sqlite: "https://www.sqlite.org",
  prisma: "https://www.prisma.io",
  docker: "https://www.docker.com",
  kubernetes: "https://kubernetes.io",
  terraform: "https://developer.hashicorp.com/terraform",
  github: "https://github.com",
  gitlab: "https://gitlab.com",
  git: "https://git-scm.com",
  react: "https://react.dev",
  nextjs: "https://nextjs.org",
  nodejs: "https://nodejs.org",
  express: "https://expressjs.com",
  nestjs: "https://docs.nestjs.com",
  typescript: "https://www.typescriptlang.org",
  javascript: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
  html5: "https://developer.mozilla.org/en-US/docs/Web/HTML",
  css3: "https://developer.mozilla.org/en-US/docs/Web/CSS",
  tailwindcss: "https://tailwindcss.com",
  sass: "https://sass-lang.com",
  vite: "https://vite.dev",
  vitest: "https://vitest.dev",
  playwright: "https://playwright.dev",
  angular: "https://angular.dev",
  vuejs: "https://vuejs.org",
  python: "https://www.python.org",
  django: "https://www.djangoproject.com",
  fastapi: "https://fastapi.tiangolo.com",
  java: "https://dev.java",
  spring: "https://spring.io",
  go: "https://go.dev",
  rust: "https://www.rust-lang.org",
  c: "https://en.cppreference.com/w/c",
  cplusplus: "https://en.cppreference.com/w/cpp",
  linux: "https://www.kernel.org",
  nginx: "https://nginx.org",
  vscode: "https://code.visualstudio.com",
  figma: "https://www.figma.com",
  graphql: "https://graphql.org",
  firebase: "https://firebase.google.com",
  bash: "https://www.gnu.org/software/bash/",
  npm: "https://www.npmjs.com",
  anthropic: "https://www.anthropic.com",
  claude: "https://claude.ai",
  ollama: "https://ollama.com",
  langchain: "https://docs.langchain.com",
  huggingface: "https://huggingface.co",
  vercel: "https://vercel.com",
  cloudflare: "https://www.cloudflare.com",
  netlify: "https://www.netlify.com",
  render: "https://render.com",
};
TECH_LABELS.opencode = "OpenCode";
TECH_LABELS.mcp = "Model Context Protocol";
TECH_SITES.opencode = "https://opencode.ai";
TECH_SITES.mcp = "https://modelcontextprotocol.io";
