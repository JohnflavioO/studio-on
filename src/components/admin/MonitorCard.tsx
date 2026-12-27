import { AlertTriangle, CheckCircle2, Radar } from "lucide-react";
import { timeAgo } from "@/lib/github";
import { daysUntil, formatDuration, isMonitorStale, type MonitorData } from "@/lib/monitor";

const CERT_DAYS = 14;
const DOMAIN_DAYS = 30;

const when = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

type MonitorCardProps = {
  data: MonitorData | null;
  error: string | null;
  /** Chaves dos sites em andamento: neles, pedir login é o esperado. */
  inProgress: string[];
};

const MonitorCard = ({ data, error, inProgress }: MonitorCardProps) => {
  const warnings = data
    ? Object.entries(data.sites).flatMap(([key, s]) => {
        const list: { key: string; text: string }[] = [];
        if (s.up && s.code === 401 && !inProgress.includes(key))
          list.push({ key: `${key}-401`, text: `${s.name}: o site está no ar, mas pede login a quem visita.` });
        if (s.cert_expires && daysUntil(s.cert_expires) <= CERT_DAYS)
          list.push({ key: `${key}-ssl`, text: `${s.name}: certificado SSL vence em ${Math.max(0, daysUntil(s.cert_expires))} dias.` });
        if (s.domain_expires && daysUntil(s.domain_expires) <= DOMAIN_DAYS)
          list.push({ key: `${key}-dominio`, text: `${s.name}: domínio vence em ${Math.max(0, daysUntil(s.domain_expires))} dias.` });
        return list;
      })
    : [];
  const stale = data && isMonitorStale(data);

  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-heading text-xl font-extrabold tracking-tight">
            <Radar className="h-5 w-5 text-primary" /> Monitoramento 24 h
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">Teste a cada 10 minutos, com aviso por e-mail quando um site cai ou volta.</p>
        </div>
        {data?.checked_at && (
          <p className={`text-xs ${stale ? "font-semibold text-amber-600" : "text-muted-foreground"}`}>
            Última verificação: {timeAgo(data.checked_at)}
          </p>
        )}
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">{error}</p>}
      {stale && (
        <p className="mt-4 rounded-xl bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-600">
          O monitor está sem gravar dados. Confira a função studio-on-monitor na AWS.
        </p>
      )}
      {warnings.length > 0 && (
        <ul className="mt-4 space-y-2">
          {warnings.map((w) => (
            <li key={w.key} className="flex items-start gap-2 rounded-xl bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-600">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {w.text}
            </li>
          ))}
        </ul>
      )}

      {data && (
        <>
          <h3 className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Últimas quedas</h3>
          {data.incidents.length === 0 ? (
            <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Nenhuma queda registrada.
            </p>
          ) : (
            <ul className="mt-2 max-h-80 divide-y divide-border overflow-y-auto">
              {data.incidents.map((i) => (
                <li key={i.sk} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{i.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {when(i.started_at)} · {i.reason ?? "sem resposta"}
                    </p>
                  </div>
                  <p className={`shrink-0 text-xs font-semibold ${i.ended_at ? "text-muted-foreground" : "text-destructive"}`}>
                    {i.ended_at ? `durou ${formatDuration(i.started_at, i.ended_at)}` : `fora há ${formatDuration(i.started_at, null)}`}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
};

export default MonitorCard;
