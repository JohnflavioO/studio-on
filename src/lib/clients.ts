import { updateClientSite, type ClientSiteRow } from "@/lib/clientSites";
import type { Proposal } from "@/lib/proposals";
import type { Receipt } from "@/lib/receipts";
import { normalizeTimestamp, updateProposal, updateReceipt, withLogin } from "@/lib/studioOnApi";

// Fichas de clientes: API AWS (Lambda studio-on-api, rota /clients, tabela studio-on-clientes).

export type ClientStatus = "active" | "paused" | "ended";

export const CLIENT_STATUS_LABEL: Record<ClientStatus, string> = { active: "Ativo", paused: "Pausado", ended: "Encerrado" };

export type Client = {
  id: string;
  name: string;
  company_name: string | null;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  document: string | null;
  city: string | null;
  state: string | null;
  domain: string | null;
  registrar: string | null;
  status: ClientStatus;
  plan_name: string | null;
  monthly_fee: number | null;
  due_day: number | null;
  since: string | null;
  notes: string | null;
  created_at: string;
};

export type ClientInput = Omit<Client, "id" | "created_at">;

export const EMPTY_CLIENT: ClientInput = {
  name: "",
  company_name: null,
  contact_name: null,
  email: null,
  phone: null,
  document: null,
  city: null,
  state: null,
  domain: null,
  registrar: null,
  status: "active",
  plan_name: null,
  monthly_fee: null,
  due_day: null,
  since: null,
  notes: null,
};

const clientPath = (id: string) => `/clients/${encodeURIComponent(id)}`;
const toClient = (row: Client): Client => ({ ...row, created_at: normalizeTimestamp(row.created_at) });

export const listClients = async () =>
  (await withLogin<Client[]>("GET", "/clients")).map(toClient).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
export const createClient = async (input: ClientInput) => toClient(await withLogin<Client>("POST", "/clients", input));
export const updateClient = async (id: string, input: ClientInput) => toClient(await withLogin<Client>("PUT", clientPath(id), input));
export const deleteClient = (id: string) => withLogin<unknown>("DELETE", clientPath(id));

// --- Vínculos ----------------------------------------------------------------

/** O que pode pertencer a um cliente: sites, propostas e recibos. */
export type Records = { sites: ClientSiteRow[]; proposals: Proposal[]; receipts: Receipt[] };

type Linkable = { client_id?: string | null };

export const normalizeName = (value: string | null | undefined) =>
  (value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/**
 * Ficha dona de um registro. Vale o vínculo salvo; sem ele, o nome igual ao do cliente ou da
 * empresa, desde que só uma ficha tenha esse nome.
 */
export const ownerId = (record: Linkable, names: (string | null | undefined)[], clients: Client[]): string | null => {
  if (record.client_id && clients.some((c) => c.id === record.client_id)) return record.client_id;
  const wanted = names.map(normalizeName).filter(Boolean);
  const matches = clients.filter((c) => [c.name, c.company_name].some((n) => wanted.includes(normalizeName(n))));
  return matches.length === 1 ? matches[0].id : null;
};

export const siteOwner = (s: ClientSiteRow, clients: Client[]) => ownerId(s, [s.name], clients);
export const proposalOwner = (p: Proposal, clients: Client[]) => ownerId(p, [p.client_name, p.client_company_name], clients);
export const receiptOwner = (r: Receipt, clients: Client[]) => ownerId(r, [r.client_name], clients);

/** Registros de uma ficha; com null, os que não têm ficha. */
export const recordsOf = (clientId: string | null, records: Records, clients: Client[]): Records => ({
  sites: records.sites.filter((s) => siteOwner(s, clients) === clientId),
  proposals: records.proposals.filter((p) => proposalOwner(p, clients) === clientId),
  receipts: records.receipts.filter((r) => receiptOwner(r, clients) === clientId),
});

export type Suggestion = { key: string; name: string; records: Records };

/** Nomes que aparecem em sites, propostas ou recibos e ainda não têm ficha. */
export const suggestClients = (records: Records, clients: Client[]): Suggestion[] => {
  const free = recordsOf(null, records, clients);
  const groups = new Map<string, Suggestion>();
  const group = (name: string) => {
    const key = normalizeName(name);
    if (!groups.has(key)) groups.set(key, { key, name: name.trim(), records: { sites: [], proposals: [], receipts: [] } });
    return groups.get(key)!.records;
  };
  free.sites.forEach((s) => group(s.name).sites.push(s));
  free.proposals.forEach((p) => group(p.client_name).proposals.push(p));
  free.receipts.forEach((r) => group(r.client_name).receipts.push(r));
  return [...groups.values()].filter((g) => g.key).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
};

/** Dados da ficha que já dá para preencher com o que existe. */
export const prefill = ({ name, records }: Suggestion): ClientInput => {
  const from = (key: "document" | "city" | "state") => records.receipts.map((r) => r[key]?.trim()).find(Boolean) ?? null;
  const company = records.proposals.map((p) => p.client_company_name?.trim()).find(Boolean) ?? null;
  return {
    ...EMPTY_CLIENT,
    name,
    company_name: company && normalizeName(company) !== normalizeName(name) ? company : null,
    document: from("document"),
    city: from("city"),
    state: from("state"),
  };
};

/** Grava o vínculo (ou o desfaz, com null) nos registros que ainda não o têm. */
export const linkRecords = async (records: Records, clientId: string | null) => {
  const pending = <T extends Linkable>(list: T[]) => list.filter((r) => (r.client_id ?? null) !== clientId);
  const results = await Promise.allSettled([
    ...pending(records.sites).map((s) => updateClientSite(s.id, { client_id: clientId })),
    ...pending(records.proposals).map((p) => updateProposal(p.id, { client_id: clientId })),
    ...pending(records.receipts).map((r) => updateReceipt(r.id, { client_id: clientId })),
  ]);
  const failed = results.filter((r) => r.status === "rejected").length;
  if (failed) throw new Error(`${failed} registro(s) não foram vinculados. Tente de novo.`);
};

// --- Exibição ----------------------------------------------------------------

/** Link do WhatsApp; número brasileiro sem o 55 ganha o código do país. */
export const whatsappUrl = (phone: string | null) => {
  const digits = (phone ?? "").replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length < 10) return null;
  return `https://wa.me/${digits.length <= 11 ? `55${digits}` : digits}`;
};

export const formatMoney = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** "2026-05-04" sem passar por fuso, que mostraria o dia anterior. */
export const formatDay = (value: string | null | undefined) => {
  const m = (value ?? "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : "";
};
