import { getAccessToken } from "@/lib/auth";

// Acesso à API AWS (Lambda studio-on-api) para propostas e recibos.
// Leitura e escrita passam por aqui.

const API_URL = (import.meta.env.VITE_STUDIO_ON_API_URL as string | undefined)?.replace(/\/+$/, "");

// Chave da API: vai no pacote do site, então não é segredo. Quem protege os dados é o login (withLogin).
const API_KEY = import.meta.env.VITE_STUDIO_ON_API_KEY as string | undefined;

const REQUEST_TIMEOUT_MS = 10_000;

// Linha crua como a API devolve; cada módulo converte para o seu tipo.
export type ApiRow = Record<string, unknown>;

export const STUDIO_ON_API_ERROR_MESSAGE =
  "Não foi possível carregar os dados da API AWS. Atualize a página para tentar de novo.";

export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

// Erro da API com o código HTTP, para quem chama saber se foi 404, 401 etc.
export class StudioOnApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export const requestStudioOnApi = async <T>(
  method: HttpMethod,
  path: string,
  body?: unknown,
  extraHeaders?: Record<string, string>,
): Promise<T> => {
  if (!API_URL) throw new Error("VITE_STUDIO_ON_API_URL não configurada");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const headers: Record<string, string> = { ...extraHeaders };
    if (API_KEY) headers["x-api-key"] = API_KEY;
    if (body !== undefined) headers["content-type"] = "application/json";

    const response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });

    const text = await response.text();
    let payload: unknown = null;
    try {
      payload = text ? JSON.parse(text) : null;
    } catch {
      payload = null;
    }

    if (!response.ok) {
      const apiMessage =
        payload && typeof payload === "object" && "error" in payload
          ? String((payload as { error: unknown }).error)
          : null;
      throw new StudioOnApiError(
        apiMessage ? `API AWS: ${apiMessage}` : `API AWS respondeu ${response.status}`,
        response.status,
      );
    }
    return payload as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error("API AWS não respondeu a tempo");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
};

// Toda rota do painel exige o token da sessão; só a proposta pública e a leitura dos scripts do site dispensam.
export const withLogin = async <T>(method: HttpMethod, path: string, body?: unknown) => {
  const token = await getAccessToken();
  if (!token) throw new Error("Sessão expirada: entre de novo no painel.");
  return requestStudioOnApi<T>(method, path, body, { Authorization: `Bearer ${token}` });
};

export const fetchStudioOnApi = <T>(path: string): Promise<T> => withLogin<T>("GET", path);

// Página pública da proposta: uma só, pelo endereço do link.
export const fetchPublicProposal = (slug: string) =>
  requestStudioOnApi<ApiRow>("GET", `/public-proposal?${new URLSearchParams({ slug })}`);

export type ProposalEvent = "view" | "click_whatsapp" | "click_stripe";

export const sendProposalEvent = (slug: string, type: ProposalEvent) =>
  requestStudioOnApi<unknown>("POST", "/public-proposal", { slug, type });

// --- Usuário, scripts do site e imagens --------------------------------------

export type PanelUser = { company_id: string | null; email?: string | null; name?: string | null };

export const fetchMe = () => withLogin<PanelUser>("GET", "/me");

export type SiteScripts = { header_scripts: string; footer_scripts: string };

export const fetchSiteScripts = () => requestStudioOnApi<SiteScripts>("GET", "/site-settings");
export const saveSiteScripts = (scripts: SiteScripts) => withLogin<SiteScripts>("PUT", "/site-settings", scripts);

// A API autoriza o envio e o navegador manda o arquivo direto para o S3.
export const uploadProposalImage = async (file: File): Promise<string> => {
  const target = await withLogin<{ url: string; fields: Record<string, string>; public_url: string }>("POST", "/uploads", {
    content_type: file.type,
  });
  const form = new FormData();
  Object.entries(target.fields).forEach(([name, value]) => form.append(name, value));
  form.append("file", file);
  const res = await fetch(target.url, { method: "POST", body: form });
  if (!res.ok) throw new Error(res.status === 400 ? "a imagem passa de 10 MB" : `o S3 respondeu ${res.status}`);
  return target.public_url;
};

const itemPath = (collection: "proposals" | "receipts", id: string) =>
  `/${collection}/${encodeURIComponent(id)}`;

// --- Propostas ---------------------------------------------------------------

export const createProposal = (data: ApiRow) => withLogin<ApiRow>("POST", "/proposals", data);

export const updateProposal = (id: string, data: ApiRow) =>
  withLogin<ApiRow>("PUT", itemPath("proposals", id), data);

export const deleteProposal = (id: string) => withLogin<ApiRow>("DELETE", itemPath("proposals", id));

// --- Recibos -----------------------------------------------------------------

export const createReceipt = (data: ApiRow) => withLogin<ApiRow>("POST", "/receipts", data);

export const updateReceipt = (id: string, data: ApiRow) =>
  withLogin<ApiRow>("PUT", itemPath("receipts", id), data);

export const deleteReceipt = (id: string) => withLogin<ApiRow>("DELETE", itemPath("receipts", id));

// --- Conversões --------------------------------------------------------------

// A API devolve "2026-05-04 13:43:37.560259+00"; o formulário espera
// "2026-05-04T13:43:37.560259+00:00". Normaliza para ISO, que todo navegador entende.
export const normalizeTimestamp = (value: unknown): string => {
  if (typeof value !== "string") return "";
  return value
    .replace(/^(\d{4}-\d{2}-\d{2}) (\d)/, "$1T$2")
    .replace(/(T\d{2}:\d{2}:\d{2}(?:\.\d+)?)([+-]\d{2})$/, "$1$2:00");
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

// Texto digitado no formulário ("5.000,00", "497,00", "997", "97.9") para número, como a API guarda.
// Vazio vira null; texto que não é número gera erro, para não salvar valor errado.
export const parseMoneyText = (value: unknown): number | null => {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (value == null) return null;

  let text = String(value).trim().replace(/^R\$\s*/i, "").replace(/\s/g, "");
  if (text === "") return null;

  if (text.includes(",")) {
    text = text.replace(/\./g, "").replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(text)) {
    text = text.replace(/\./g, "");
  }

  const parsed = Number(text);
  if (!Number.isFinite(parsed)) throw new Error(`Valor inválido: "${value}"`);
  return parsed;
};
