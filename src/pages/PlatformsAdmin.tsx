import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Boxes,
  Pencil,
  Plus,
  Download,
  AlertTriangle,
  Briefcase,
  Hammer,
  Lock,
  CheckCircle2,
  CircleDashed,
  GitBranch,
  GitCommitHorizontal,
  GitPullRequest,
  Loader2,
  RefreshCw,
  Sparkles,
  Cloud,
  XCircle,
} from "lucide-react";
import AdminNav from "@/components/admin/AdminNav";
import AdminStats from "@/components/admin/AdminStats";
import { Button } from "@/components/ui/button";
import { useAdminTheme } from "@/hooks/useAdminTheme";
import { toast } from "sonner";
import MonitorCard from "@/components/admin/MonitorCard";
import SiteEditDialog from "@/components/admin/SiteEditDialog";
import {
  AI_TOOLS,
  AWS_FREE_PLAN_UNTIL,
  AWS_SITES,
  MIGRATION_STEPS,
  PLATFORMS,
  migrationProgress,
  type MigrationStep,
  type Platform,
  type StepStatus,
} from "@/lib/platforms";
import {
  DEFAULT_SITES,
  createClientSite,
  deleteClientSite,
  importDefaultSites,
  listClientSites,
  updateClientSite,
  type ClientSiteInput,
  type ClientSiteRow,
  type SiteStage,
} from "@/lib/clientSites";
import { fetchMonitor, formatUptime, isMonitorStale, type MonitorData, type MonitoredSite } from "@/lib/monitor";
import { getRepoActivity, timeAgo, type RepoActivity } from "@/lib/github";

const GithubIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
  </svg>
);

type Uptime =
  | { state: "checking" }
  | { state: "up"; ms: number; uptime30d?: number | null; restricted?: boolean }
  | { state: "down"; reason?: string | null };

const fromMonitor = (s: MonitoredSite): Uptime =>
  s.up ? { state: "up", ms: s.ms, uptime30d: s.uptime_30d, restricted: s.code === 401 } : { state: "down", reason: s.reason };

// Reserva para site que o monitor ainda não testou (recém-cadastrado). Só dá para saber se o endereço respondeu (o navegador esconde o código de resposta
// de outros sites). Se respondeu em até 10 s, consideramos no ar.
const checkUptime = async (url: string): Promise<Uptime> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  const start = performance.now();
  try {
    await fetch(url, { mode: "no-cors", cache: "no-store", signal: controller.signal });
    return { state: "up", ms: Math.round(performance.now() - start) };
  } catch {
    return { state: "down" };
  } finally {
    clearTimeout(timer);
  }
};

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const commitsThisWeek = (a?: RepoActivity) =>
  a ? a.commits.filter((c) => Date.now() - new Date(c.date).getTime() < WEEK_MS).length : 0;

const UptimeBadge = ({ uptime }: { uptime?: Uptime }) => {
  if (!uptime || uptime.state === "checking") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
        <Loader2 className="h-3 w-3 animate-spin" /> Verificando
      </span>
    );
  }
  if (uptime.state === "down") {
    return (
      <span
        title={uptime.reason ?? undefined}
        className="inline-flex items-center gap-1.5 rounded-full bg-destructive/10 px-2.5 py-1 text-[11px] font-semibold text-destructive"
      >
        <span className="h-2 w-2 rounded-full bg-destructive" /> Fora do ar
      </span>
    );
  }
  if (uptime.restricted) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-600">
        <Lock className="h-3 w-3" /> Pede login
      </span>
    );
  }
  return (
    <span
      title={uptime.uptime30d == null ? undefined : `Respondeu em ${uptime.ms} ms · disponibilidade nos últimos 30 dias`}
      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-600"
    >
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:hidden" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
      </span>
      No ar · {uptime.uptime30d == null ? `${uptime.ms} ms` : formatUptime(uptime.uptime30d)}
    </span>
  );
};

const RunStatus = ({ activity }: { activity?: RepoActivity }) => {
  const run = activity?.lastRun;
  if (!run) return <span className="text-muted-foreground">Sem testes automáticos</span>;
  const running = run.status !== "completed";
  const ok = run.conclusion === "success";
  const Icon = running ? CircleDashed : ok ? CheckCircle2 : XCircle;
  const color = running ? "text-amber-500" : ok ? "text-emerald-600" : "text-destructive";
  const label = running ? "rodando" : ok ? "passou" : "falhou";
  return (
    <a href={run.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:underline">
      <Icon className={`h-4 w-4 ${color}`} />
      <span>
        {run.name}: <strong className={color}>{label}</strong> · {timeAgo(run.date)}
      </span>
    </a>
  );
};

const PlatformCard = ({ p, uptime, activity, error }: { p: Platform; uptime?: Uptime; activity?: RepoActivity; error?: string }) => {
  const last = activity?.commits[0];
  return (
    <article className="flex flex-col rounded-3xl border border-border bg-card p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl font-heading text-lg font-extrabold text-white" style={{ background: p.accent }}>
            {p.name.charAt(0)}
          </span>
          <div>
            <h3 className="font-heading text-xl font-extrabold tracking-tight">{p.name}</h3>
            <p className="text-xs text-muted-foreground">{p.description}</p>
          </div>
        </div>
        <UptimeBadge uptime={uptime} />
      </div>

      <ul className="mt-4 flex flex-wrap gap-1.5">
        {p.stack.map((s) => (
          <li key={s} className="rounded-full border border-border px-2.5 py-0.5 text-[11px] text-muted-foreground">
            {s}
          </li>
        ))}
      </ul>

      <div className="mt-5 space-y-3 border-t border-border pt-5 text-sm">
        {error ? (
          <p className="text-destructive">{error}</p>
        ) : !activity ? (
          <p className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Lendo o GitHub…
          </p>
        ) : (
          <>
            {last && (
              <a href={last.url} target="_blank" rel="noopener noreferrer" className="group block">
                <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Último commit · {timeAgo(last.date)}</p>
                <p className="mt-1 line-clamp-2 font-medium group-hover:underline">{last.message}</p>
                <p className="text-xs text-muted-foreground">por {last.author}</p>
              </a>
            )}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-secondary/60 px-3 py-2">
                <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <GitCommitHorizontal className="h-3.5 w-3.5" /> Commits (7 dias)
                </p>
                <p className="font-heading text-xl font-extrabold">{commitsThisWeek(activity)}{commitsThisWeek(activity) >= 30 ? "+" : ""}</p>
              </div>
              <a
                href={`https://github.com/${p.repo}/pulls`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-secondary/60 px-3 py-2 transition-colors hover:bg-secondary"
              >
                <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <GitPullRequest className="h-3.5 w-3.5" /> PRs abertos
                </p>
                <p className="font-heading text-xl font-extrabold">{activity.openPulls}</p>
              </a>
            </div>
            <div className="text-xs">
              <RunStatus activity={activity} />
              {activity.stale && (
                <p className="mt-1 text-xs text-muted-foreground">
                  GitHub indisponível · dados de {timeAgo(new Date(activity.fetchedAt).toISOString())}
                </p>
              )}
            </div>
          </>
        )}
      </div>

      <div className="mt-auto flex gap-2 pt-5">
        <a href={p.url} target="_blank" rel="noopener noreferrer" className="btn-ink flex-1 !px-4 !py-2.5 text-sm">
          Abrir <ArrowUpRight className="h-4 w-4" />
        </a>
        <a href={`https://github.com/${p.repo}`} target="_blank" rel="noopener noreferrer" className="btn-line flex-1 !px-4 !py-2.5 text-sm">
          <GithubIcon className="h-4 w-4" /> GitHub
        </a>
      </div>
    </article>
  );
};

const SectionLabel = ({ label, hint, action }: { label: string; hint: string; action?: React.ReactNode }) => (
  <div className="flex items-center gap-3">
    <span className="rounded-full bg-foreground px-3 py-1 text-xs font-semibold text-background">{label}</span>
    <span className="h-px flex-1 bg-border" />
    <span className="text-xs text-muted-foreground">{hint}</span>
    {action}
  </div>
);

const RepoLine = ({ site, activity }: { site: ClientSiteRow; activity?: RepoActivity }) => {
  if (!site.repo) return <p className="text-xs text-muted-foreground">Repositório não vinculado.</p>;
  if (site.private_repo)
    return (
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Lock className="h-3.5 w-3.5" /> Repositório privado: commits aparecem quando o token do GitHub for ligado.
      </p>
    );
  const last = activity?.commits[0];
  if (!last) return <p className="text-xs text-muted-foreground">Lendo o GitHub…</p>;
  return (
    <a href={last.url} target="_blank" rel="noopener noreferrer" className="group block">
      <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
        Último commit · {timeAgo(last.date)} · {commitsThisWeek(activity)} na semana
      </p>
      <p className="mt-1 line-clamp-1 text-sm font-medium group-hover:underline">{last.message}</p>
    </a>
  );
};

const SiteLinks = ({ site }: { site: ClientSiteRow }) => (
  <div className="mt-auto flex gap-2 pt-5">
    {site.url ? (
      <a href={site.url} target="_blank" rel="noopener noreferrer" className="btn-ink flex-1 !px-4 !py-2.5 text-sm">
        Abrir <ArrowUpRight className="h-4 w-4" />
      </a>
    ) : (
      <span className="btn-line flex-1 !px-4 !py-2.5 text-sm opacity-50">Sem endereço</span>
    )}
    {site.repo && (
      <a href={`https://github.com/${site.repo}`} target="_blank" rel="noopener noreferrer" className="btn-line flex-1 !px-4 !py-2.5 text-sm">
        <GithubIcon className="h-4 w-4" /> GitHub
      </a>
    )}
  </div>
);

type ClientCardProps = {
  site: ClientSiteRow;
  uptime?: Uptime;
  activity?: RepoActivity;
  onEdit?: () => void;
  children?: React.ReactNode;
};

const ClientCard = ({ site, uptime, activity, onEdit, children }: ClientCardProps) => (
  <article className="flex flex-col rounded-3xl border border-border bg-card p-6">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="font-heading text-lg font-extrabold tracking-tight">{site.name}</h3>
        {site.segment && <p className="text-xs text-muted-foreground">{site.segment}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        {site.url ? (
          <UptimeBadge uptime={uptime} />
        ) : (
          <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">Sem endereço</span>
        )}
        {onEdit && (
          <button
            onClick={onEdit}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            aria-label={`Editar ${site.name}`}
            title="Editar"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
    {site.hosting.length > 0 && (
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {site.hosting.map((h) => (
          <li key={h} className="rounded-full border border-border px-2.5 py-0.5 text-[11px] text-muted-foreground">
            {h}
          </li>
        ))}
      </ul>
    )}
    {site.note && (
      <p className="mt-4 flex items-start gap-2 rounded-xl bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-600">
        <CircleDashed className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {site.note}
      </p>
    )}
    {children}
    <div className="mt-4 border-t border-border pt-4">
      <RepoLine site={site} activity={activity} />
    </div>
    <SiteLinks site={site} />
  </article>
);

const stepStyle = {
  feito: { icon: CheckCircle2, color: "text-emerald-600", label: "Feito" },
  andamento: { icon: CircleDashed, color: "text-amber-500", label: "Em andamento" },
  pendente: { icon: CircleDashed, color: "text-muted-foreground/50", label: "Pendente" },
} as const;

const NEXT_STATUS: Record<StepStatus, StepStatus> = { pendente: "andamento", andamento: "feito", feito: "pendente" };

type MigrationProgressProps = {
  steps: ClientSiteRow["steps"];
  onChange?: (step: MigrationStep, status: StepStatus) => void;
  onFinish?: () => void;
};

const MigrationProgress = ({ steps, onChange, onFinish }: MigrationProgressProps) => {
  const pct = migrationProgress({ steps });
  return (
    <div className="mt-5">
      <div className="flex items-baseline justify-between">
        <p className="text-xs font-medium text-muted-foreground">Progresso da migração</p>
        <p className="font-heading text-2xl font-extrabold">{pct}%</p>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
      </div>
      <ol className="mt-4 space-y-1">
        {MIGRATION_STEPS.map((step, i) => {
          const status = steps[step] ?? "pendente";
          const st = stepStyle[status];
          const Icon = st.icon;
          const content = (
            <>
              <Icon className={`h-4 w-4 shrink-0 ${st.color}`} />
              <span className="flex-1 text-left">
                <span className="text-muted-foreground">{i + 1}.</span> {step}
              </span>
              <span className={`text-[11px] font-semibold ${st.color}`}>{st.label}</span>
            </>
          );
          return (
            <li key={step}>
              {onChange ? (
                <button
                  type="button"
                  onClick={() => onChange(step, NEXT_STATUS[status])}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-secondary/70"
                  title="Clique para mudar a situação"
                >
                  {content}
                </button>
              ) : (
                <div className="flex items-center gap-3 px-2 py-1.5 text-sm">{content}</div>
              )}
            </li>
          );
        })}
      </ol>
      {onChange && <p className="mt-2 px-2 text-[11px] text-muted-foreground">Clique numa etapa para mudar: pendente → em andamento → feito.</p>}
      {onFinish && pct === 100 && (
        <Button size="sm" className="mt-3 w-full gap-2" onClick={onFinish}>
          <CheckCircle2 className="h-4 w-4" /> Concluir e mover para clientes ativos
        </Button>
      )}
    </div>
  );
};

const AwsCard = () => {
  const days = Math.ceil((new Date(AWS_FREE_PLAN_UNTIL + "T23:59:59").getTime() - Date.now()) / 86_400_000);
  const tone = days <= 0 ? "bg-red-500/10 text-red-600" : days <= 30 ? "bg-amber-500/10 text-amber-600" : "bg-emerald-500/10 text-emerald-600";
  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-heading text-xl font-extrabold tracking-tight">
            <Cloud className="h-5 w-5 text-primary" /> Hospedagem AWS
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">Sites hospedados na conta AWS da Studio On.</p>
        </div>
        <div className={`rounded-2xl px-4 py-2 text-right ${tone}`}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em]">Plano grátis</p>
          <p className="font-heading text-lg font-extrabold">
            {days > 0 ? `${days} dias restantes` : "Encerrado"}
          </p>
          <p className="text-[11px]">até {new Date(AWS_FREE_PLAN_UNTIL + "T12:00:00").toLocaleDateString("pt-BR")}</p>
        </div>
      </div>
      {days <= 30 && (
        <p className="mt-4 rounded-xl bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-600">
          {days > 0
            ? "O plano grátis está acabando: confira o faturamento da AWS antes que os serviços parem."
            : "O plano grátis acabou: confira o faturamento da AWS."}
        </p>
      )}
      <ul className="mt-5 divide-y divide-border">
        {AWS_SITES.map((s) => (
          <li key={s.name} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium hover:underline">
                {s.name}
              </a>
              <ul className="mt-1.5 flex flex-wrap gap-1.5">
                {s.services.map((svc) => (
                  <li key={svc} className="rounded-full border border-border px-2.5 py-0.5 text-[11px] text-muted-foreground">
                    {svc}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
      <a
        href="https://us-east-1.console.aws.amazon.com/billing/home"
        target="_blank"
        rel="noopener noreferrer"
        className="btn-line mt-4 inline-flex !px-4 !py-2.5 text-sm"
      >
        Ver créditos e faturamento <ArrowUpRight className="h-4 w-4" />
      </a>
    </section>
  );
};

const siteKey = (s: ClientSiteRow) => `site:${s.id}`;
const DEFAULT_ROWS: ClientSiteRow[] = DEFAULT_SITES.map((site, i) => ({ ...site, id: `default-${i}` }));

type SitesMode = "loading" | "db" | "empty" | "missing" | "error";

const PlatformsAdmin = () => {
  useAdminTheme();
  const [liveUptime, setLiveUptime] = useState<Record<string, Uptime>>({});
  const [monitor, setMonitor] = useState<MonitorData | null>(null);
  const [monitorError, setMonitorError] = useState<string | null>(null);
  const [monitorLoaded, setMonitorLoaded] = useState(false);
  const [activity, setActivity] = useState<Record<string, RepoActivity>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [refreshing, setRefreshing] = useState(false);
  const [sites, setSites] = useState<ClientSiteRow[]>([]);
  const [sitesMode, setSitesMode] = useState<SitesMode>("loading");
  const [sitesError, setSitesError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [dialog, setDialog] = useState<{ open: boolean; site: ClientSiteRow | null; stage: SiteStage }>({
    open: false,
    site: null,
    stage: "active",
  });
  const editable = sitesMode === "db" || sitesMode === "empty";

  const loadPlatforms = useCallback(async (force = false) => {
    if (force) setActivity((a) => Object.fromEntries(Object.entries(a).filter(([k]) => k.startsWith("site:"))));
    setErrors({});
    await Promise.all(
      PLATFORMS.map(async (p) => {
        try {
          const act = await getRepoActivity(p.repo, force);
          setActivity((a) => ({ ...a, [p.name]: act }));
        } catch (err) {
          setErrors((e) => ({ ...e, [p.name]: err instanceof Error ? err.message : "Erro ao ler o GitHub." }));
        }
      }),
    );
  }, []);

  const loadMonitor = useCallback(async () => {
    try {
      setMonitor(await fetchMonitor());
      setMonitorError(null);
    } catch (err) {
      setMonitorError(err instanceof Error ? err.message : "Não foi possível ler o monitoramento.");
    } finally {
      setMonitorLoaded(true);
    }
  }, []);

  const checkSites = useCallback(async (list: ClientSiteRow[], force = false) => {
    await Promise.all(
      list
        .filter((s) => s.repo && !s.private_repo)
        .map(async (s) => {
          try {
            const act = await getRepoActivity(s.repo as string, force);
            setActivity((a) => ({ ...a, [siteKey(s)]: act }));
          } catch {
            // Sem dados do GitHub para este site: o cartão mostra "Lendo…".
          }
        }),
    );
  }, []);

  const loadSites = useCallback(async () => {
    const res = await listClientSites();
    if (res.rows) {
      setSites(res.rows);
      setSitesMode(res.rows.length ? "db" : "empty");
      setSitesError(null);
    } else {
      // Enquanto a tabela não existe, mostra os sites que estavam no código, sem edição.
      setSites(DEFAULT_ROWS);
      setSitesMode(res.missing ? "missing" : "error");
      setSitesError(res.message);
    }
  }, []);

  useEffect(() => {
    loadPlatforms();
    loadSites();
    loadMonitor();
    const timer = setInterval(loadMonitor, 5 * 60 * 1000);
    return () => clearInterval(timer);
  }, [loadPlatforms, loadSites, loadMonitor]);

  // Verifica endereço e GitHub só quando endereço ou repositório mudam (não ao mudar uma etapa).
  const sitesRef = useRef(sites);
  sitesRef.current = sites;
  const sitesSignature = useMemo(() => sites.map((s) => `${s.id}|${s.url}|${s.repo}|${s.private_repo}`).join(","), [sites]);
  useEffect(() => {
    if (sitesSignature) checkSites(sitesRef.current);
  }, [sitesSignature, checkSites]);

  // O monitor é a fonte principal. Só testa pelo navegador o que ele ainda não tem (site novo,
  // endereço trocado) ou se ele parou de gravar.
  const monitored = useMemo(
    () => [
      ...PLATFORMS.map((p) => ({ key: p.name, url: p.checkUrl })),
      ...sites.filter((s) => s.url).map((s) => ({ key: siteKey(s), url: s.url as string })),
    ],
    [sites],
  );
  const uptime = useMemo(() => {
    const result: Record<string, Uptime> = {};
    const usable = monitor && !isMonitorStale(monitor) ? monitor.sites : {};
    for (const { key, url } of monitored) {
      const site = usable[key];
      result[key] = site && site.url === url ? fromMonitor(site) : (liveUptime[`${key}|${url}`] ?? { state: "checking" });
    }
    return result;
  }, [monitor, monitored, liveUptime]);
  const liveStarted = useRef(new Set<string>());
  useEffect(() => {
    if (!monitorLoaded) return;
    for (const { key, url } of monitored) {
      const id = `${key}|${url}`;
      if (uptime[key]?.state !== "checking" || liveStarted.current.has(id)) continue;
      liveStarted.current.add(id);
      checkUptime(url).then((up) => setLiveUptime((u) => ({ ...u, [id]: up })));
    }
  }, [monitorLoaded, monitored, uptime]);

  const refreshAll = async () => {
    setRefreshing(true);
    await Promise.all([loadPlatforms(true), checkSites(sitesRef.current, true), loadMonitor()]);
    setRefreshing(false);
  };

  const saveSite = async (input: ClientSiteInput, id?: string) => {
    if (id) await updateClientSite(id, input);
    else await createClientSite(input);
    await loadSites();
    toast.success(id ? "Site atualizado." : "Site adicionado.");
  };

  const removeSite = async (id: string) => {
    await deleteClientSite(id);
    await loadSites();
    toast.success("Site excluído do painel.");
  };

  const changeStep = async (site: ClientSiteRow, step: MigrationStep, status: StepStatus) => {
    const steps = { ...site.steps, [step]: status };
    setSites((list) => list.map((s) => (s.id === site.id ? { ...s, steps } : s)));
    try {
      await updateClientSite(site.id, { steps });
    } catch (e) {
      toast.error("Não foi possível salvar a etapa: " + (e instanceof Error ? e.message : String(e)));
      loadSites();
    }
  };

  const finishMigration = async (site: ClientSiteRow) => {
    try {
      await updateClientSite(site.id, { stage: "active" });
      await loadSites();
      toast.success(`${site.name} agora está em clientes ativos.`);
    } catch (e) {
      toast.error("Não foi possível mover: " + (e instanceof Error ? e.message : String(e)));
    }
  };

  const runImport = async () => {
    setImporting(true);
    try {
      await importDefaultSites();
      await loadSites();
      toast.success("Sites importados.");
    } catch (e) {
      toast.error("Não foi possível importar: " + (e instanceof Error ? e.message : String(e)));
    } finally {
      setImporting(false);
    }
  };

  const openNew = (stage: SiteStage) => setDialog({ open: true, site: null, stage });
  const openEdit = (site: ClientSiteRow) => setDialog({ open: true, site, stage: site.stage });

  const activeSites = sites.filter((s) => s.stage === "active");
  const migrationSites = sites.filter((s) => s.stage === "migration");
  const nextOrder = sites.reduce((max, s) => Math.max(max, s.sort_order), -1) + 1;

  const online = monitored.filter(({ key }) => uptime[key].state === "up").length;
  const checked = monitored.filter(({ key }) => uptime[key].state !== "checking").length;
  const avgMigration = migrationSites.length
    ? Math.round(migrationSites.reduce((acc, m) => acc + migrationProgress(m), 0) / migrationSites.length)
    : 0;
  const weekCommits = PLATFORMS.reduce((acc, p) => acc + commitsThisWeek(activity[p.name]), 0);
  const openPulls = PLATFORMS.reduce((acc, p) => acc + (activity[p.name]?.openPulls ?? 0), 0);

  const hasActivity = PLATFORMS.some((p) => activity[p.name]);

  const stats = [
    { label: "Produtos e clientes", value: `${PLATFORMS.length} + ${activeSites.length}`, hint: "produtos próprios + sites ativos", icon: Boxes },
    { label: "Em migração", value: String(migrationSites.length), hint: `média de ${avgMigration}% concluído`, icon: Hammer },
    { label: "No ar", value: checked === monitored.length ? `${online}/${monitored.length}` : "…", hint: monitor?.checked_at && !isMonitorStale(monitor) ? `verificado ${timeAgo(monitor.checked_at)}` : "sites verificados agora", icon: Activity },
    { label: "Commits na semana", value: hasActivity ? String(weekCommits) : "—", hint: hasActivity ? `${openPulls} PRs abertos nos produtos` : "sem dados do GitHub", icon: GitCommitHorizontal },
  ];

  const feedSources = [
    ...PLATFORMS.map((p) => ({ key: p.name, name: p.name, repo: p.repo, accent: p.accent })),
    ...sites
      .filter((s) => s.repo && !s.private_repo)
      .map((s) => ({ key: siteKey(s), name: s.name, repo: s.repo as string, accent: "#A1A1AA" })),
  ];
  const feed = feedSources
    .flatMap((p) => (activity[p.key]?.commits ?? []).slice(0, 8).map((c) => ({ ...c, product: p })))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 12);

  const addButton = (stage: SiteStage) =>
    editable ? (
      <Button size="sm" variant="outline" className="h-8 gap-1.5 rounded-full" onClick={() => openNew(stage)}>
        <Plus className="h-3.5 w-3.5" /> Adicionar
      </Button>
    ) : null;

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-12 lg:pl-[calc(16rem+3rem)]">
      <div className="max-w-6xl mx-auto space-y-10">
        <AdminNav
          subtitle="Produtos desenvolvidos pela Studio On"
          extraActions={
            <Button variant="outline" size="sm" className="gap-2" onClick={refreshAll} disabled={refreshing}>
              <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} /> Atualizar
            </Button>
          }
        />

        <AdminStats stats={stats} />

        <section className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-foreground px-3 py-1 text-xs font-semibold text-background">Studio On</span>
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">desenvolve e mantém</span>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {PLATFORMS.map((p) => (
              <PlatformCard key={p.name} p={p} uptime={uptime[p.name]} activity={activity[p.name]} error={errors[p.name]} />
            ))}
          </div>
        </section>

        {(sitesMode === "missing" || sitesMode === "error") && (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">
                {sitesMode === "missing" ? "A edição de sites ainda não está ligada na AWS." : "Não foi possível ler os sites da API AWS."}
              </p>
              <p className="mt-1 text-muted-foreground">
                {sitesMode === "missing"
                  ? "Por enquanto os sites abaixo vêm do código e não podem ser editados. Depois de criar a tabela studio-on-sites e atualizar a Lambda, recarregue a página."
                  : sitesError}
              </p>
            </div>
          </div>
        )}

        {sitesMode === "empty" && (
          <div className="flex flex-col gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">Tabela pronta e vazia.</p>
              <p className="text-muted-foreground">Importe os sites que já estavam no painel (IPR, Lamil, Cinee, Jermute e Megacar) para começar a editar.</p>
            </div>
            <Button className="shrink-0 gap-2" onClick={runImport} disabled={importing}>
              {importing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Importar sites atuais
            </Button>
          </div>
        )}

        <section className="space-y-5">
          <SectionLabel label="Clientes ativos" hint="sites no ar" action={addButton("active")} />
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {activeSites.map((c) => (
              <ClientCard
                key={c.id}
                site={c}
                uptime={uptime[siteKey(c)]}
                activity={activity[siteKey(c)]}
                onEdit={editable ? () => openEdit(c) : undefined}
              />
            ))}
            {sitesMode !== "loading" && activeSites.length === 0 && (
              <p className="col-span-full rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                Nenhum cliente ativo cadastrado.
              </p>
            )}
          </div>
        </section>

        <section className="space-y-5">
          <SectionLabel label="Em migração" hint="sites em construção" action={addButton("migration")} />
          <div className="grid gap-5 md:grid-cols-2">
            {migrationSites.map((m) => (
              <ClientCard
                key={m.id}
                site={m}
                uptime={uptime[siteKey(m)]}
                activity={activity[siteKey(m)]}
                onEdit={editable ? () => openEdit(m) : undefined}
              >
                <MigrationProgress
                  steps={m.steps}
                  onChange={editable ? (step, status) => changeStep(m, step, status) : undefined}
                  onFinish={editable ? () => finishMigration(m) : undefined}
                />
              </ClientCard>
            ))}
            {sitesMode !== "loading" && migrationSites.length === 0 && (
              <p className="col-span-full rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                Nenhum site em migração.
              </p>
            )}
          </div>
        </section>

        <SiteEditDialog
          open={dialog.open}
          onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
          site={dialog.site}
          defaultStage={dialog.stage}
          nextOrder={nextOrder}
          onSave={saveSite}
          onDelete={removeSite}
        />

        <div className="grid gap-5 lg:grid-cols-5">
          <section className="rounded-3xl border border-border bg-card p-6 lg:col-span-3">
            <h2 className="flex items-center gap-2 font-heading text-xl font-extrabold tracking-tight">
              <GitBranch className="h-5 w-5 text-primary" /> Atividade recente
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">Últimos commits dos produtos e dos sites com repositório público.</p>
            <ol className="mt-5 space-y-1">
              {feed.length === 0 && <li className="py-6 text-center text-sm text-muted-foreground">Carregando…</li>}
              {feed.map((c) => (
                <li key={`${c.product.repo}-${c.sha}`}>
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-secondary/60"
                  >
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: c.product.accent }} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{c.message}</span>
                      <span className="block text-xs text-muted-foreground">
                        {c.product.name} · {c.author} · {timeAgo(c.date)}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-3xl border border-border bg-card p-6 lg:col-span-2">
            <h2 className="flex items-center gap-2 font-heading text-xl font-extrabold tracking-tight">
              <Sparkles className="h-5 w-5 text-primary" /> Ferramentas de IA
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">Assinaturas em uso pela Studio On.</p>
            <ul className="mt-5 divide-y divide-border">
              {AI_TOOLS.map((t) => (
                <li key={t.name} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-medium">{t.name}</p>
                    {t.use && <p className="text-xs text-muted-foreground">{t.use}</p>}
                  </div>
                  <div className="text-right">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        t.plan === "Pago" ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      {t.plan}
                    </span>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {t.monthlyCost == null
                        ? t.plan === "Grátis"
                          ? "R$ 0"
                          : "valor a informar"
                        : t.monthlyCost.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) + "/mês"}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex items-center justify-between border-t border-border pt-4">
              <p className="text-sm font-semibold">Total por mês</p>
              <p className="font-heading text-xl font-extrabold">
                {AI_TOOLS.reduce((acc, t) => acc + (t.monthlyCost ?? 0), 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              </p>
            </div>
          </section>
        </div>

        <MonitorCard data={monitor} error={monitorError} inProgress={migrationSites.map(siteKey)} />

        <AwsCard />
      </div>
    </div>
  );
};

export default PlatformsAdmin;
