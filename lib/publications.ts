export interface SourceLink {
  title: string;
  url: string;
}

export interface Publication {
  id: string;
  slug: string;
  title: string;
  body: string;
  excerpt: string;
  title_en: string | null;
  body_en: string | null;
  excerpt_en: string | null;
  linkedin_url: string | null;
  image_url: string | null;
  image_srcset: string | null;
  tags: string[];
  sources: SourceLink[];
  series: string | null;
  status: "draft" | "published";
  pinned: boolean;
  views: number;
  reading_minutes: number;
  published_at: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface PublicationInput {
  title: string;
  body: string;
  excerpt?: string;
  title_en?: string;
  body_en?: string;
  excerpt_en?: string;
  linkedin_url?: string;
  image_url?: string;
  image_srcset?: string;
  slug?: string;
  tags?: string[];
  sources?: SourceLink[];
  series?: string;
  status?: "draft" | "published";
  pinned?: boolean;
  published_at?: string;
}

/**
 * srcset vía el optimizador de imágenes de Next (/_next/image) para URLs
 * externas sin variantes generadas (posts creados por API con image_url de
 * GitHub/Supabase): en móvil se descarga la variante ~640w en vez del
 * original de 1200px+. Devuelve undefined para URLs locales/no-https.
 */
export function optimizedSrcSet(
  url: string | null | undefined,
): string | undefined {
  if (!url || !/^https:\/\//.test(url)) return undefined;

  return [640, 1080, 1920]
    .map((w) => `/_next/image?url=${encodeURIComponent(url)}&w=${w}&q=75 ${w}w`)
    .join(", ");
}

/** Textos visibles según idioma: EN si existe versión en inglés, si no ES. */
export function localizedPublication(
  post: Publication,
  locale: string,
): { title: string; body: string; excerpt: string } {
  const en = locale === "en";

  return {
    title: en && post.title_en?.trim() ? post.title_en : post.title,
    body: en && post.body_en?.trim() ? post.body_en : post.body,
    excerpt: en && post.excerpt_en?.trim() ? post.excerpt_en : post.excerpt,
  };
}

/**
 * Cuerpo sin la primera imagen cuando es la portada: la cabecera del
 * artículo ya la muestra, repetirla al principio del texto sobra y la
 * imagen siguiente queda mejor en su sitio. Si la primera imagen no es
 * la portada, el cuerpo se devuelve intacto.
 */
export function removeCoverFirstImage(
  body: string,
  coverUrl: string | null | undefined,
): string {
  const cover = coverUrl?.trim();

  if (!cover) return body;

  interface ImageSpot {
    start: number;
    end: number;
    url: string;
  }

  const spots: ImageSpot[] = [];
  const markdown = /!\[[^\]]*\]\(\s*([^\s)]+)[^)]*\)/.exec(body);

  if (markdown) {
    spots.push({
      start: markdown.index,
      end: markdown.index + markdown[0].length,
      url: markdown[1],
    });
  }

  const blockTag =
    /<(?:HeroBlock|ImageBlock)\b(?:[^>'"]|"[^"]*"|'[^']*')*?\/?>/.exec(body);

  // Solo bloques autocerrados: son la forma del catálogo y quitar la
  // etiqueta de apertura de uno con hijos dejaría el pie huérfano.
  if (blockTag && blockTag[0].endsWith("/>")) {
    const src = /\b(?:src|image)\s*=\s*(?:"([^"]*)"|'([^']*)')/.exec(
      blockTag[0],
    );

    if (src) {
      spots.push({
        start: blockTag.index,
        end: blockTag.index + blockTag[0].length,
        url: src[1] ?? src[2] ?? "",
      });
    }
  }

  const gallery =
    /(<Gallery\b(?:[^>'"]|"[^"]*"|'[^']*')*>)([\s\S]*?)<\/Gallery>/.exec(body);

  // Galería en formato de líneas (la del catálogo); la forma JSX
  // images={…} no se toca.
  if (gallery && !gallery[1].includes("images=")) {
    let offset = gallery.index + gallery[1].length;

    for (const rawLine of gallery[2].split("\n")) {
      const line = rawLine.trim();

      if (line) {
        spots.push({
          start: offset,
          end: offset + rawLine.length,
          url: line.split("|")[0].trim(),
        });
        break;
      }
      offset += rawLine.length + 1;
    }
  }

  spots.sort((a, b) => a.start - b.start);
  const first = spots[0];

  if (!first || first.url !== cover) return body;

  return `${body.slice(0, first.start)}${body.slice(first.end)}`;
}

export interface PublicationDetail {
  publication: Publication;
  prev: Publication | null;
  next: Publication | null;
}

export interface UploadedImage {
  url: string;
  srcset: string;
  width: number;
  height: number;
}

export interface ApiToken {
  id: string;
  token?: string;
  name: string;
  created_at: string;
  last_used_at: string | null;
}

export interface MeUser {
  id: string;
  email: string;
  roles: string[];
}

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  error: string | null;
}

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function fetchWithTimeout(
  input: string,
  init: RequestInit,
  ms: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  const onOuterAbort = () => controller.abort();

  if (init.signal) {
    if (init.signal.aborted) controller.abort();
    else init.signal.addEventListener("abort", onOuterAbort, { once: true });
  }
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
    init.signal?.removeEventListener("abort", onOuterAbort);
  }
}

async function apiJson<T>(path: string, init?: RequestInit): Promise<T> {
  // GETs con reintentos: si el backend (Render free) estaba dormido, el primer
  // intento puede agotar el timeout de la función BFF (502) mientras la
  // instancia despierta; los siguientes ya la encuentran caliente. Este bucle
  // es el que cubre a TODAS las rutas de publicaciones (presentes y futuras).
  const isGet = !init?.method || init.method === "GET";
  const attempts = isGet ? 3 : 1;
  const backoffs = [1500, 4000];
  let lastError: unknown;

  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      const res = await fetchWithTimeout(
        `/api${path}`,
        {
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          ...init,
        },
        65_000,
      );
      const json = (await res
        .json()
        .catch(() => null)) as ApiEnvelope<T> | null;

      if (!res.ok || !json?.success) {
        throw new ApiError(json?.error ?? `HTTP ${res.status}`, res.status);
      }

      return json.data;
    } catch (err) {
      lastError = err;
      // Un 404 es definitivo: no reintentar.
      if (err instanceof ApiError && err.status === 404) throw err;
      if (attempt < attempts - 1) {
        await new Promise((r) => setTimeout(r, backoffs[attempt] ?? 1500));
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new ApiError("Error de red al cargar publicaciones");
}

/** Orden editorial del sitio: más reciente arriba, sin fijadas privilegiadas. */
export function sortByPublishedDesc(posts: Publication[]): Publication[] {
  return [...posts].sort(
    (a, b) =>
      new Date(b.published_at).getTime() - new Date(a.published_at).getTime(),
  );
}

export async function fetchPublications(opts?: {
  tag?: string;
  series?: string;
  status?: string;
}): Promise<Publication[]> {
  const qs = new URLSearchParams();

  if (opts?.tag) qs.set("tag", opts.tag);
  if (opts?.series) qs.set("series", opts.series);
  if (opts?.status) qs.set("status", opts.status);
  const suffix = qs.toString() ? `?${qs.toString()}` : "";

  return apiJson<Publication[]>(`/publications${suffix}`);
}

export async function fetchPublicationBySlug(
  slug: string,
): Promise<PublicationDetail> {
  return apiJson<PublicationDetail>(
    `/publications/${encodeURIComponent(slug)}`,
  );
}

export async function registerView(slug: string): Promise<void> {
  try {
    await apiJson(`/publications/${encodeURIComponent(slug)}/view`, {
      method: "POST",
    });
  } catch {}
}

export async function loginPublisher(
  email: string,
  password: string,
): Promise<void> {
  await apiJson<unknown>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function fetchMe(): Promise<MeUser | null> {
  try {
    const data = await apiJson<Record<string, unknown>>("/auth/me");
    const user = (data.user ?? data) as Record<string, unknown>;
    const roles = (user.roles ?? data.roles ?? []) as string[];

    return {
      id: String(user.id ?? ""),
      email: String(user.email ?? ""),
      roles,
    };
  } catch {
    return null;
  }
}

export async function createPublication(
  input: PublicationInput,
): Promise<Publication> {
  return apiJson<Publication>("/publications", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updatePublication(
  id: string,
  input: Partial<PublicationInput>,
): Promise<Publication> {
  return apiJson<Publication>(`/publications/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export async function deletePublication(id: string): Promise<void> {
  await apiJson<{ deleted: boolean }>(`/publications/${id}`, {
    method: "DELETE",
  });
}

export async function uploadCover(file: File): Promise<UploadedImage> {
  const form = new FormData();

  form.append("image", file);
  const res = await fetch("/api/publications/upload", {
    method: "POST",
    credentials: "include",
    body: form,
  });
  const json = (await res
    .json()
    .catch(() => null)) as ApiEnvelope<UploadedImage> | null;

  if (!res.ok || !json?.success) {
    throw new Error(json?.error ?? `HTTP ${res.status}`);
  }

  return json.data;
}

export async function createApiToken(name: string): Promise<ApiToken> {
  return apiJson<ApiToken>("/publications/tokens", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export async function listApiTokens(): Promise<ApiToken[]> {
  return apiJson<ApiToken[]>("/publications/tokens");
}

export async function revokeApiToken(id: string): Promise<void> {
  await apiJson(`/publications/tokens/${id}`, { method: "DELETE" });
}

export function canPublish(me: MeUser | null): boolean {
  return !!me && (me.roles.includes("publisher") || me.roles.includes("admin"));
}

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
