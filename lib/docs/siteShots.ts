// Capturas locales de las webs oficiales (generado por script de captura).
export const SITE_SHOTS: string[] = ["angular", "anthropic", "bash", "c", "claude", "cloudflare", "cplusplus", "css3", "django", "docker", "express", "fastapi", "figma", "firebase", "git", "github", "gitlab", "go", "graphql", "html5", "huggingface", "java", "javascript", "kubernetes", "langchain", "linux", "mcp", "mongodb", "mysql", "nestjs", "netlify", "nextjs", "nginx", "nodejs", "npm", "ollama", "opencode", "playwright", "postgresql", "prisma", "python", "react", "redis", "render", "rust", "sass", "spring", "sqlite", "supabase", "tailwindcss", "terraform", "typescript", "vercel", "vite", "vitest", "vscode", "vuejs"];

export function siteShot(tech: string): string | null {
  return SITE_SHOTS.includes(tech) ? `/images/sites/${tech}.jpg` : null;
}
