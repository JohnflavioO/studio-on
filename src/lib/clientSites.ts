import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { ACTIVE_CLIENTS, MIGRATIONS, type MigrationStep, type StepStatus } from "@/lib/platforms";

// A tabela client_sites é nova e ainda não está nos tipos gerados do Supabase.
const db = supabase as unknown as SupabaseClient;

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
  /** true quando a tabela ainda não foi criada no Supabase. */
  missing: boolean;
  message: string | null;
};

const COLUMNS = "id,name,segment,url,repo,private_repo,hosting,note,stage,steps,sort_order";

export const listClientSites = async (): Promise<ClientSitesResult> => {
  const { data, error } = await db.from("client_sites").select(COLUMNS).order("sort_order").order("created_at");
  if (error) {
    const missing = error.code === "42P01" || error.code === "PGRST205" || /client_sites/.test(error.message ?? "");
    return { rows: null, missing, message: error.message };
  }
  return { rows: (data ?? []) as ClientSiteRow[], missing: false, message: null };
};

export const createClientSite = async (input: ClientSiteInput) => {
  const { error } = await db.from("client_sites").insert(input);
  if (error) throw new Error(error.message);
};

export const updateClientSite = async (id: string, patch: Partial<ClientSiteInput>) => {
  const { error } = await db.from("client_sites").update(patch).eq("id", id);
  if (error) throw new Error(error.message);
};

export const deleteClientSite = async (id: string) => {
  const { error } = await db.from("client_sites").delete().eq("id", id);
  if (error) throw new Error(error.message);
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
  const { error } = await db.from("client_sites").insert(DEFAULT_SITES);
  if (error) throw new Error(error.message);
};
