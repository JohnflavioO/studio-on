// Leitura de repositórios públicos do GitHub, sem token.
// A API pública aceita 60 pedidos por hora por endereço de internet, então
// guardamos a resposta por 10 minutos nesta aba do navegador.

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

export const getRepoActivity = async (repo: string, force = false): Promise<RepoActivity> => {
  const key = `gh-activity:${repo}`;
  if (!force) {
    try {
      const cached = sessionStorage.getItem(key);
      if (cached) {
        const parsed = JSON.parse(cached) as RepoActivity;
        if (Date.now() - parsed.fetchedAt < CACHE_MS) return parsed;
      }
    } catch {
      // Cache ilegível: busca de novo.
    }
  }

  const [commits, pulls, runs] = await Promise.all([
    getJson<GhCommit[]>(`/repos/${repo}/commits?per_page=30`),
    getJson<unknown[]>(`/repos/${repo}/pulls?state=open&per_page=50`),
    getJson<{ workflow_runs: GhRun[] }>(`/repos/${repo}/actions/runs?per_page=1`),
  ]);

  const activity: RepoActivity = {
    commits: commits.map((c) => ({
      sha: c.sha,
      message: c.commit.message.split("\n")[0],
      author: c.author?.login ?? c.commit.author?.name ?? "—",
      date: c.commit.author?.date ?? "",
      url: c.html_url,
    })),
    openPulls: pulls.length,
    lastRun: runs.workflow_runs[0]
      ? {
          name: runs.workflow_runs[0].name,
          status: runs.workflow_runs[0].status,
          conclusion: runs.workflow_runs[0].conclusion,
          url: runs.workflow_runs[0].html_url,
          date: runs.workflow_runs[0].created_at,
        }
      : null,
    fetchedAt: Date.now(),
  };

  try {
    sessionStorage.setItem(key, JSON.stringify(activity));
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
