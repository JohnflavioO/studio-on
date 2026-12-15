import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Boxes,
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
  XCircle,
} from "lucide-react";
import AdminNav from "@/components/admin/AdminNav";
import AdminStats from "@/components/admin/AdminStats";
import { Button } from "@/components/ui/button";
import { useAdminTheme } from "@/hooks/useAdminTheme";
import {
  ACTIVE_CLIENTS,
  AI_TOOLS,
  MIGRATIONS,
  MIGRATION_STEPS,
  PLATFORMS,
  migrationProgress,
  type ClientSite,
  type Migration,
  type Platform,
} from "@/lib/platforms";
import { getRepoActivity, timeAgo, type RepoActivity } from "@/lib/github";

const GithubIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
  </svg>
);

type Uptime = { state: "checking" } | { state: "up"; ms: number } | { state: "down" };

// Só dá para saber se o endereço respondeu (o navegador esconde o código de resposta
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
      <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/10 px-2.5 py-1 text-[11px] font-semibold text-destructive">
        <span className="h-2 w-2 rounded-full bg-destructive" /> Fora do ar
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-600">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:hidden" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
      </span>
      No ar · {uptime.ms} ms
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

const SectionLabel = ({ label, hint }: { label: string; hint: string }) => (
  <div className="flex items-center gap-3">
    <span className="rounded-full bg-foreground px-3 py-1 text-xs font-semibold text-background">{label}</span>
    <span className="h-px flex-1 bg-border" />
    <span className="text-xs text-muted-foreground">{hint}</span>
  </div>
);

const RepoLine = ({ site, activity }: { site: ClientSite; activity?: RepoActivity }) => {
  if (!site.repo) return <p className="text-xs text-muted-foreground">Repositório não vinculado.</p>;
  if (site.privateRepo)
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

const SiteLinks = ({ site }: { site: ClientSite }) => (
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

const ClientCard = ({ site, uptime, activity, children }: { site: ClientSite; uptime?: Uptime; activity?: RepoActivity; children?: React.ReactNode }) => (
  <article className="flex flex-col rounded-3xl border border-border bg-card p-6">
    <div className="flex items-start justify-between gap-3">
      <div>
        <h3 className="font-heading text-lg font-extrabold tracking-tight">{site.name}</h3>
        <p className="text-xs text-muted-foreground">{site.segment}</p>
      </div>
      {site.url ? (
        <UptimeBadge uptime={uptime} />
      ) : (
        <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">Sem endereço</span>
      )}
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

const MigrationProgress = ({ m }: { m: Migration }) => {
  const pct = migrationProgress(m);
  return (
    <div className="mt-5">
      <div className="flex items-baseline justify-between">
        <p className="text-xs font-medium text-muted-foreground">Progresso da migração</p>
        <p className="font-heading text-2xl font-extrabold">{pct}%</p>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
      </div>
      <ol className="mt-4 space-y-2">
        {MIGRATION_STEPS.map((step, i) => {
          const st = stepStyle[m.steps[step] ?? "pendente"];
          const Icon = st.icon;
          return (
            <li key={step} className="flex items-center gap-3 text-sm">
              <Icon className={`h-4 w-4 shrink-0 ${st.color}`} />
              <span className="flex-1">
                <span className="text-muted-foreground">{i + 1}.</span> {step}
              </span>
              <span className={`text-[11px] font-semibold ${st.color}`}>{st.label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

const CLIENT_SITES: ClientSite[] = [...ACTIVE_CLIENTS, ...MIGRATIONS];
const PUBLIC_CLIENT_REPOS = CLIENT_SITES.filter((c) => c.repo && !c.privateRepo);

const PlatformsAdmin = () => {
  useAdminTheme();
  const [uptime, setUptime] = useState<Record<string, Uptime>>({});
  const [activity, setActivity] = useState<Record<string, RepoActivity>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (force = false) => {
    setRefreshing(true);
    setUptime(Object.fromEntries([...PLATFORMS, ...CLIENT_SITES].map((p) => [p.name, { state: "checking" } as Uptime])));
    if (force) setActivity({});
    setErrors({});
    await Promise.all(
      PLATFORMS.map(async (p) => {
        const [up, act] = await Promise.allSettled([checkUptime(p.checkUrl), getRepoActivity(p.repo, force)]);
        setUptime((u) => ({ ...u, [p.name]: up.status === "fulfilled" ? up.value : { state: "down" } }));
        if (act.status === "fulfilled") setActivity((a) => ({ ...a, [p.name]: act.value }));
        else setErrors((e) => ({ ...e, [p.name]: act.reason instanceof Error ? act.reason.message : "Erro ao ler o GitHub." }));
      }),
    );
    await Promise.all([
      ...CLIENT_SITES.filter((c) => c.url).map(async (c) => {
        const up = await checkUptime(c.url as string);
        setUptime((u) => ({ ...u, [c.name]: up }));
      }),
      ...PUBLIC_CLIENT_REPOS.map(async (c) => {
        try {
          const act = await getRepoActivity(c.repo as string, force);
          setActivity((a) => ({ ...a, [c.name]: act }));
        } catch {
          // Sem dados do GitHub para este cliente: o cartão mostra "Lendo…".
        }
      }),
    ]);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const monitored = [...PLATFORMS.map((p) => p.name), ...CLIENT_SITES.filter((c) => c.url).map((c) => c.name)];
  const online = monitored.filter((n) => uptime[n]?.state === "up").length;
  const checked = monitored.filter((n) => uptime[n] && uptime[n].state !== "checking").length;
  const avgMigration = MIGRATIONS.length
    ? Math.round(MIGRATIONS.reduce((acc, m) => acc + migrationProgress(m), 0) / MIGRATIONS.length)
    : 0;
  const weekCommits = PLATFORMS.reduce((acc, p) => acc + commitsThisWeek(activity[p.name]), 0);
  const openPulls = PLATFORMS.reduce((acc, p) => acc + (activity[p.name]?.openPulls ?? 0), 0);

  const stats = [
    { label: "Produtos e clientes", value: `${PLATFORMS.length} + ${ACTIVE_CLIENTS.length}`, hint: "produtos próprios + sites ativos", icon: Boxes },
    { label: "Em migração", value: String(MIGRATIONS.length), hint: `média de ${avgMigration}% concluído`, icon: Hammer },
    { label: "No ar", value: checked === monitored.length ? `${online}/${monitored.length}` : "…", hint: "sites verificados agora", icon: Activity },
    { label: "Commits na semana", value: String(weekCommits), hint: `${openPulls} PRs abertos nos produtos`, icon: GitCommitHorizontal },
  ];

  const feedSources = [
    ...PLATFORMS.map((p) => ({ name: p.name, repo: p.repo, accent: p.accent })),
    ...PUBLIC_CLIENT_REPOS.map((c) => ({ name: c.name, repo: c.repo as string, accent: "#A1A1AA" })),
  ];
  const feed = feedSources.flatMap((p) => (activity[p.name]?.commits ?? []).slice(0, 8).map((c) => ({ ...c, product: p })))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 12);

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-12 lg:pl-[calc(16rem+3rem)]">
      <div className="max-w-6xl mx-auto space-y-10">
        <AdminNav
          subtitle="Produtos desenvolvidos pela Studio On"
          extraActions={
            <Button variant="outline" size="sm" className="gap-2" onClick={() => load(true)} disabled={refreshing}>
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

        <section className="space-y-5">
          <SectionLabel label="Clientes ativos" hint="sites no ar" />
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {ACTIVE_CLIENTS.map((c) => (
              <ClientCard key={c.name} site={c} uptime={uptime[c.name]} activity={activity[c.name]} />
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <SectionLabel label="Em migração" hint="sites em construção" />
          <div className="grid gap-5 md:grid-cols-2">
            {MIGRATIONS.map((m) => (
              <ClientCard key={m.name} site={m} uptime={uptime[m.name]} activity={activity[m.name]}>
                <MigrationProgress m={m} />
              </ClientCard>
            ))}
          </div>
        </section>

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
      </div>
    </div>
  );
};

export default PlatformsAdmin;
