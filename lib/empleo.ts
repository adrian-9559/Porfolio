export interface JobOffer {
  id: string;
  title: string;
  company: string;
  location: string | null;
  remote: boolean;
  modality: string | null;
  salary: string | null;
  technologies: string[];
  languages: string[];
  experience: string | null;
  contract_type: string | null;
  published_date: string | null;
  status: "nueva" | "interesante" | "aplicada" | "descartada";
  source: string | null;
  url: string | null;
  fit: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
  existed?: boolean;
}

export interface JobApplication {
  id: string;
  company: string;
  role_title: string;
  applied_at: string | null;
  status:
    | "enviada"
    | "entrevista"
    | "prueba"
    | "oferta"
    | "rechazada"
    | "sin_respuesta";
  source: string | null;
  url: string | null;
  next_follow_up: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
  existed?: boolean;
}

export interface RecruiterContact {
  id: string;
  name: string;
  company: string;
  contacted_at: string | null;
  channel: string | null;
  request: string;
  notes: string;
  created_at: string;
  updated_at: string;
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

const post = (path: string, body: unknown) =>
  apiJson<JobOffer | JobApplication | RecruiterContact>(path, {
    method: "POST",
    body: JSON.stringify(body),
  });

const patch = (path: string, body: unknown) =>
  apiJson<JobOffer | JobApplication | RecruiterContact>(path, {
    method: "PATCH",
    body: JSON.stringify(body),
  });

const del = (path: string) =>
  apiJson<{ deleted: boolean }>(path, { method: "DELETE" });

export interface PublicJobOffer {
  id: string;
  company: string;
  title: string;
  url: string | null;
  /** Fecha de aplicación en YYYY-MM-DD; null si aún no he aplicado. */
  appliedAt?: string | null;
  location?: string | null;
  modality?: string | null;
  salary?: string | null;
  technologies?: string[];
  languages?: string[];
  experience?: string | null;
  contractType?: string | null;
  /** Logo extraído por el backend de la página de la oferta (bolsas); null si aún no está. */
  logoUrl?: string | null;
}

export const fetchPublicOffers = () =>
  apiJson<PublicJobOffer[]>("/empleo/ofertas-publicas");
export const fetchOffers = () => apiJson<JobOffer[]>("/empleo/ofertas");
export const createOffer = (input: Record<string, unknown>) =>
  post("/empleo/ofertas", input) as Promise<JobOffer>;
export const updateOffer = (id: string, input: Record<string, unknown>) =>
  patch(`/empleo/ofertas/${id}`, input) as Promise<JobOffer>;
export const deleteOffer = (id: string) => del(`/empleo/ofertas/${id}`);

export const fetchApplications = () =>
  apiJson<JobApplication[]>("/empleo/candidaturas");
export const createApplication = (input: Record<string, unknown>) =>
  post("/empleo/candidaturas", input) as Promise<JobApplication>;
export const updateApplication = (id: string, input: Record<string, unknown>) =>
  patch(`/empleo/candidaturas/${id}`, input) as Promise<JobApplication>;
export const deleteApplication = (id: string) =>
  del(`/empleo/candidaturas/${id}`);

export const fetchRecruiters = () =>
  apiJson<RecruiterContact[]>("/empleo/reclutadores");
export const createRecruiter = (input: Record<string, unknown>) =>
  post("/empleo/reclutadores", input) as Promise<RecruiterContact>;
export const updateRecruiter = (id: string, input: Record<string, unknown>) =>
  patch(`/empleo/reclutadores/${id}`, input) as Promise<RecruiterContact>;
export const deleteRecruiter = (id: string) =>
  del(`/empleo/reclutadores/${id}`);

export const MODALITIES = ["remoto", "hibrido", "presencial"] as const;
export const OFFER_STATUSES = [
  "nueva",
  "interesante",
  "aplicada",
  "descartada",
] as const;
export const APPLICATION_STATUSES = [
  "enviada",
  "entrevista",
  "prueba",
  "oferta",
  "rechazada",
  "sin_respuesta",
] as const;
export const SOURCE_SUGGESTIONS = [
  "LinkedIn",
  "Gmail",
  "InfoJobs",
  "Tecnoempleo",
  "KPMG",
  "Web empresa",
];

export interface EmpleoChip {
  id: string;
  name: string;
  created_at: string;
}

export const fetchChips = () => apiJson<EmpleoChip[]>("/empleo/chips");
export const createChip = (name: string) =>
  apiJson<EmpleoChip>("/empleo/chips", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
export const deleteChip = (id: string) => del(`/empleo/chips/${id}`);
