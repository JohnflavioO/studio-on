// Leitura de propostas e recibos pela API AWS (Lambda studio-on-api).
// A escrita continua no Supabase nesta etapa.

const API_URL = (import.meta.env.VITE_STUDIO_ON_API_URL as string | undefined)?.replace(/\/+$/, "");

// Chave da API: só pela variável de ambiente, nunca no código.
const API_KEY = import.meta.env.VITE_STUDIO_ON_API_KEY as string | undefined;

const REQUEST_TIMEOUT_MS = 10_000;

// Linha crua como a API devolve; cada módulo converte para o seu tipo.
export type ApiRow = Record<string, unknown>;

export const STUDIO_ON_API_FALLBACK_MESSAGE =
  "Não foi possível carregar os dados da API AWS. Exibindo dados do Supabase.";

export const fetchStudioOnApi = async <T>(path: string): Promise<T> => {
  if (!API_URL) throw new Error("VITE_STUDIO_ON_API_URL não configurada");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const headers: Record<string, string> = {};
    if (API_KEY) headers["x-api-key"] = API_KEY;
    const response = await fetch(`${API_URL}${path}`, { headers, signal: controller.signal });
    if (!response.ok) throw new Error(`API AWS respondeu ${response.status}`);
    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
};

// A API devolve "2026-05-04 13:43:37.560259+00"; o Supabase devolvia
// "2026-05-04T13:43:37.560259+00:00". Normaliza para ISO, que todo navegador entende.
export const normalizeTimestamp = (value: unknown): string => {
  if (typeof value !== "string") return "";
  return value.replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00");
};

// Ordena por created_at, mais recente primeiro (mesma ordem do Supabase).
export const sortByCreatedAtDesc = <T extends { created_at: string }>(rows: T[]): T[] =>
  [...rows].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

// Valores numéricos da API (199 / 97.9) no formato que o Supabase guardava ("199,00" / "97,90").
export const formatMoneyText = (value: unknown): string => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  return value == null ? "" : String(value);
};
