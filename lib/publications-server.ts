import type { Publication, PublicationDetail } from "@/lib/publications";

/**
 * Fetch server-side (build/ISR) contra el backend, con reintentos para el
 * cold start de Render (free): la instancia tarda 30-90 s en despertar, así
 * que un primer intento puede agotar el timeout mientras despierta.
 * Solo lo usan getStaticProps/getStaticPaths (nunca en el navegador).
 */

const BACKEND = (
  process.env.BACKEND_API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:3001"
).replace(/\/$/, "");
const API_KEY = process.env.BACKEND_API_KEY ?? process.env.API_KEY ?? "";

interface Envelope<T> {
  success: boolean;
  data: T;
  error: string | null;
}

async function fetchBackend<T>(
  path: string,
  opts: { attempts?: number; timeoutMs?: number } = {},
): Promise<{ status: number; data: T | null }> {
  const attempts = opts.attempts ?? 3;
  const timeoutMs = opts.timeoutMs ?? 18_000;
  let lastStatus = 0;

  for (let attempt = 0; attempt < attempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(`${BACKEND}${path}`, {
        headers: API_KEY ? { "X-API-Key": API_KEY } : {},
        signal: controller.signal,
      });

      lastStatus = res.status;
      const json = (await res.json().catch(() => null)) as Envelope<T> | null;

      if (res.ok && json?.success)
        return { status: res.status, data: json.data };
      // 404 y otros 4xx definitivos: no reintentar.
      if (res.status >= 400 && res.status < 500)
        return { status: res.status, data: null };
      // 5xx (502/503 del BFF o del backend dormido): reintentar.
    } catch {
      // timeout/red durante el cold start: reintentar.
    } finally {
      clearTimeout(timer);
    }
    if (attempt < attempts - 1)
      await new Promise((r) => setTimeout(r, 2000 + attempt * 1500));
  }

  return { status: lastStatus, data: null };
}

export async function fetchPublishedPublications(): Promise<
  Publication[] | null
> {
  const { data } = await fetchBackend<Publication[]>("/publications", {
    attempts: 2,
    timeoutMs: 15_000,
  });

  return data;
}

export async function fetchPublishedByTag(
  tag: string,
): Promise<Publication[] | null> {
  const { data } = await fetchBackend<Publication[]>(
    `/publications?tag=${encodeURIComponent(tag)}`,
  );

  return data;
}

export async function fetchPublicationDetail(
  slug: string,
): Promise<PublicationDetail | null> {
  const { data } = await fetchBackend<PublicationDetail>(
    `/publications/${encodeURIComponent(slug)}`,
  );

  return data;
}
