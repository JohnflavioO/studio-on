import { withLogin } from "@/lib/studioOnApi";

// Dados do monitoramento 24 h (Lambda studio-on-monitor), que testa os sites a cada 10 minutos.

export type MonitoredSite = {
  name: string;
  url: string;
  up: boolean;
  /** Código HTTP; null quando o site nem respondeu. */
  code: number | null;
  ms: number;
  reason: string | null;
  since: string;
  cert_expires: string | null;
  domain_expires: string | null;
  uptime_30d: number | null;
  avg_ms_30d: number | null;
};

export type Incident = {
  sk: string;
  site: string;
  name: string;
  url: string;
  reason: string | null;
  started_at: string;
  ended_at: string | null;
};

export type MonitorData = {
  checked_at: string | null;
  /** Chave: nome do produto ou "site:<id>". */
  sites: Record<string, MonitoredSite>;
  incidents: Incident[];
};

export const fetchMonitor = () => withLogin<MonitorData>("GET", "/monitor");

const STALE_MS = 35 * 60 * 1000;

/** true quando o monitor deixou de gravar (três rodadas perdidas). */
export const isMonitorStale = (m: MonitorData) => !m.checked_at || Date.now() - new Date(m.checked_at).getTime() > STALE_MS;

export const daysUntil = (iso: string) => Math.floor((new Date(iso).getTime() - Date.now()) / 86_400_000);

/** Só diz 100% quando não houve nenhuma falha. */
export const formatUptime = (pct: number) =>
  `${(pct === 100 ? 100 : Math.min(Math.floor(pct * 100) / 100, 99.99)).toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%`;

export const formatDuration = (start: string, end: string | null) => {
  const min = Math.max(1, Math.round(((end ? new Date(end).getTime() : Date.now()) - new Date(start).getTime()) / 60_000));
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  return h < 48 ? `${h} h ${min % 60} min` : `${Math.floor(h / 24)} dias`;
};
