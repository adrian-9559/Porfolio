export interface Publication {
  id: string;
  title: string;
  body: string;
  linkedin_url: string | null;
  image_url: string | null;
  published_at: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface PublicationInput {
  title: string;
  body: string;
  linkedin_url?: string;
  image_url?: string;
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

async function apiJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  const json = (await res.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!res.ok || !json?.success) {
    throw new Error(json?.error ?? `HTTP ${res.status}`);
  }

  return json.data;
}

export async function fetchPublications(): Promise<Publication[]> {
  return apiJson<Publication[]>("/publications");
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

export async function deletePublication(id: string): Promise<void> {
  await apiJson<{ deleted: boolean }>(`/publications/${id}`, {
    method: "DELETE",
  });
}

export function canPublish(me: MeUser | null): boolean {
  return !!me && (me.roles.includes("publisher") || me.roles.includes("admin"));
}
