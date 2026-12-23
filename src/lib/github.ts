// Atividade dos repositórios do GitHub, lida pela API AWS (rota /github da Lambda studio-on-api).
// Se ela falhar, usa a API pública e, por último, os dados salvos neste navegador.

import { withLogin } from "@/lib/clientSites";

const API = "https://api.github.com";
const CACHE_MS = 10 * 60 * 1000;

export type RepoCommit = {
  sha: string;
  message: string;
  author: string;
  date: string;
  url: string;
};

export type RepoRun = {
  name: string;
  status: string;
  conclusion: string | null;
  url: string;
  date: string;
};

export type RepoActivity = {
  commits: RepoCommit[];
  openPulls: number;
  lastRun: RepoRun | null;
  fetchedAt: number;
  /** true quando a leitura falhou e estes são os últimos dados salvos. */
  stale?: boolean;
};

type GhCommit = {
  sha: string;
  html_url: string;
  commit: { message: string; author: { name: string; date: string } | null };
  author: { login: string } | null;
};
type GhRun = { name: string; status: string; conclusion: string | null; html_url: string; created_at: string };

const getJson = async <T,>(path: string): Promise<T> => {
  const res = await fetch(`${API}${path}`, { headers: { Accept: "application/vnd.github+json" } });
  if (res.status === 403 || res.status === 429) {
    throw new Error("Limite da API do GitHub atingido. Tente de novo em alguns minutos.");
  }
  if (!res.ok) throw new Error(`GitHub respondeu ${res.status}.`);
  return res.json() as Promise<T>;
};

type RawActivity = { commits: GhCommit[]; pulls: number; runs: GhRun[]; fetchedAt: number };

// Caminho principal: a Lambda consulta o GitHub com token (5.000 pedidos por hora) e exige o login do painel.
const fromApi = async (repo: string, force: boolean): Promise<RawActivity> => {
  const query = new URLSearchParams({ repo, ...(force ? { refresh: "1" } : {}) });
  const res = await withLogin<{ commits: GhCommit[]; pulls: number; runs: GhRun[]; fetched_at: number }>(
    "GET",
    `/github?${query}`,
  );
  return { commits: res.commits, pulls: res.pulls, runs: res.runs, fetchedAt: res.fetched_at * 1000 };
};

// Reserva: API pública, 60 pedidos por hora por endereço de internet.
const fromPublicApi = async (repo: string): Promise<RawActivity> => {
  const [commits, pulls, runs] = await Promise.all([
    getJson<GhCommit[]>(`/repos/${repo}/commits?per_page=30`),
    getJson<unknown[]>(`/repos/${repo}/pulls?state=open&per_page=50`),
    getJson<{ workflow_runs: GhRun[] }>(`/repos/${repo}/actions/runs?per_page=1`),
  ]);
  return { commits, pulls: pulls.length, runs: runs.workflow_runs, fetchedAt: Date.now() };
};

const readCache = (key: string): RepoActivity | null => {
  try {
    const cached = localStorage.getItem(key);
    return cached ? (JSON.parse(cached) as RepoActivity) : null;
  } catch {
    return null; // Cache ilegível: busca de novo.
  }
};

export const getRepoActivity = async (repo: string, force = false): Promise<RepoActivity> => {
  const key = `gh-activity:${repo}`;
  const cached = readCache(key);
  if (!force && cached && Date.now() - cached.fetchedAt < CACHE_MS) return cached;

  let raw: RawActivity;
  try {
    raw = await fromApi(repo, force).catch(() => fromPublicApi(repo));
  } catch (err) {
    // As duas fontes falharam: mostra os últimos dados salvos, com a idade deles.
    if (cached) return { ...cached, stale: true };
    throw err;
  }

  const run = raw.runs[0];
  const activity: RepoActivity = {
    commits: raw.commits.map((c) => ({
      sha: c.sha,
      message: c.commit.message.split("\n")[0],
      author: c.author?.login ?? c.commit.author?.name ?? "—",
      date: c.commit.author?.date ?? "",
      url: c.html_url,
    })),
    openPulls: raw.pulls,
    lastRun: run
      ? { name: run.name, status: run.status, conclusion: run.conclusion, url: run.html_url, date: run.created_at }
      : null,
    fetchedAt: raw.fetchedAt,
  };

  try {
    localStorage.setItem(key, JSON.stringify(activity));
  } catch {
    // Sem espaço no armazenamento: segue sem cache.
  }
  return activity;
};

// "há 3 h", "há 2 dias"…
export const timeAgo = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diff)) return "";
  const min = Math.round(diff / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? "há 1 dia" : `há ${d} dias`;
};
