import { supabase } from "@/integrations/supabase/client";
import { ACTIVE_CLIENTS, MIGRATIONS, type MigrationStep, type StepStatus } from "@/lib/platforms";
import { StudioOnApiError, requestStudioOnApi, type HttpMethod } from "@/lib/studioOnApi";

// Sites de clientes ficam na API AWS (Lambda studio-on-api, rota /client-sites, tabela studio-on-sites).
// Além da chave da API, a rota exige o login do painel: mandamos o token da sessão.

export type SiteStage = "active" | "migration";

export type ClientSiteRow = {
  id: string;
  name: string;
  segment: string | null;
  url: string | null;
  repo: string | null;
  private_repo: boolean;
  hosting: string[];
  note: string | null;
  stage: SiteStage;
  steps: Partial<Record<MigrationStep, StepStatus>>;
  sort_order: number;
};

export type ClientSiteInput = Omit<ClientSiteRow, "id">;

export type ClientSitesResult = {
  /** null quando a leitura falhou. */
  rows: ClientSiteRow[] | null;
  /** true quando a rota /client-sites ainda não foi ligada na Lambda. */
  missing: boolean;
  message: string | null;
};

export const withLogin = async <T>(method: HttpMethod, path: string, body?: unknown) => {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Sessão expirada: entre de novo no painel.");
  return requestStudioOnApi<T>(method, path, body, { Authorization: `Bearer ${token}` });
};

const sitePath = (id: string) => `/client-sites/${encodeURIComponent(id)}`;

// A API devolve todos os campos guardados; o painel usa só estes.
const toRow = (r: Record<string, unknown>): ClientSiteRow => ({
  id: String(r.id),
  name: String(r.name ?? ""),
  segment: (r.segment as string | null) ?? null,
  url: (r.url as string | null) ?? null,
  repo: (r.repo as string | null) ?? null,
  private_repo: r.private_repo === true,
  hosting: Array.isArray(r.hosting) ? (r.hosting as string[]) : [],
  note: (r.note as string | null) ?? null,
  stage: r.stage === "migration" ? "migration" : "active",
  steps: (r.steps as ClientSiteRow["steps"]) ?? {},
  sort_order: Number(r.sort_order ?? 0),
});

export const listClientSites = async (): Promise<ClientSitesResult> => {
  try {
    const data = await withLogin<Record<string, unknown>[]>("GET", "/client-sites");
    const rows = (data ?? []).map(toRow).sort((x, y) => x.sort_order - y.sort_order || x.name.localeCompare(y.name));
    return { rows, missing: false, message: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    // 404 "rota desconhecida": a Lambda ainda é a versão antiga.
    // 500/502: a rota existe mas a tabela studio-on-sites ainda não foi criada (ou a Lambda não tem permissão nela).
    // TypeError: o navegador bloqueou a chamada porque a Lambda antiga não aceita o cabeçalho de login.
    const missing =
      (err instanceof StudioOnApiError && (err.status === 404 || err.status >= 500)) || err instanceof TypeError;
    return { rows: null, missing, message };
  }
};

export const createClientSite = async (input: ClientSiteInput) => {
  await withLogin("POST", "/client-sites", input);
};

export const updateClientSite = async (id: string, patch: Partial<ClientSiteInput>) => {
  await withLogin("PUT", sitePath(id), patch);
};

export const deleteClientSite = async (id: string) => {
  await withLogin("DELETE", sitePath(id));
};

// Sites que estavam escritos no código, usados para preencher a tabela na primeira vez
// e para mostrar algo enquanto a tabela não existe.
export const DEFAULT_SITES: ClientSiteInput[] = [
  ...ACTIVE_CLIENTS.map((c, i) => ({
    name: c.name,
    segment: c.segment,
    url: c.url,
    repo: c.repo,
    private_repo: Boolean(c.privateRepo),
    hosting: c.hosting,
    note: c.note ?? null,
    stage: "active" as const,
    steps: {},
    sort_order: i,
  })),
  ...MIGRATIONS.map((m, i) => ({
    name: m.name,
    segment: m.segment,
    url: m.url,
    repo: m.repo,
    private_repo: Boolean(m.privateRepo),
    hosting: m.hosting,
    note: m.note ?? null,
    stage: "migration" as const,
    steps: m.steps,
    sort_order: ACTIVE_CLIENTS.length + i,
  })),
];

export const importDefaultSites = async () => {
  for (const site of DEFAULT_SITES) await createClientSite(site);
};
