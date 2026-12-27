import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, FileCheck, FileText, Globe, Link2, Link2Off, Loader2, Mail, MessageCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import AdminNav from "@/components/admin/AdminNav";
import ChargeBadge from "@/components/admin/ChargeBadge";
import ClientEditDialog from "@/components/admin/ClientEditDialog";
import ClientStatusBadge from "@/components/admin/ClientStatusBadge";
import { Button } from "@/components/ui/button";
import { useAdminTheme } from "@/hooks/useAdminTheme";
import { useClientData } from "@/hooks/useClientData";
import { chargeNote, chargeState, listCharges, monthLabel, type Charge } from "@/lib/charges";
import {
  EMPTY_CLIENT,
  deleteClient,
  formatDay,
  formatMoney,
  linkRecords,
  recordsOf,
  updateClient,
  whatsappUrl,
  type ClientInput,
  type Records,
} from "@/lib/clients";
import { fetchMonitor, formatUptime, isMonitorStale, type MonitorData } from "@/lib/monitor";

const PROPOSAL_STATUS: Record<string, string> = { draft: "Rascunho", sent: "Enviada", accepted: "Aceita" };
const NONE: Records = { sites: [], proposals: [], receipts: [] };

const only = (kind: keyof Records, id: string, from: Records): Records => ({
  sites: kind === "sites" ? from.sites.filter((r) => r.id === id) : [],
  proposals: kind === "proposals" ? from.proposals.filter((r) => r.id === id) : [],
  receipts: kind === "receipts" ? from.receipts.filter((r) => r.id === id) : [],
});

const Card = ({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) => (
  <section className="rounded-3xl border border-border bg-card p-6">
    <div className="flex min-h-9 flex-wrap items-center justify-between gap-3">
      <h2 className="font-heading text-lg font-extrabold tracking-tight">{title}</h2>
      {action}
    </div>
    <div className="mt-3">{children}</div>
  </section>
);

const Info = ({ rows }: { rows: [string, React.ReactNode][] }) => (
  <dl className="divide-y divide-border">
    {rows.map(([label, value]) => (
      <div key={label} className="flex justify-between gap-4 py-2.5 text-sm">
        <dt className="shrink-0 text-muted-foreground">{label}</dt>
        <dd className="min-w-0 break-words text-right font-medium">{value || <span className="font-normal text-muted-foreground">—</span>}</dd>
      </div>
    ))}
  </dl>
);

const Empty = ({ children }: { children: React.ReactNode }) => <p className="text-sm text-muted-foreground">{children}</p>;

const ClientDetail = () => {
  useAdminTheme();
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data, error, reload } = useClientData();
  const [monitor, setMonitor] = useState<MonitorData | null>(null);
  const [charges, setCharges] = useState<Charge[]>([]);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    // Só complementa a ficha: sem o monitor, os sites aparecem sem o selo.
    fetchMonitor().then(setMonitor, () => setMonitor(null));
  }, []);

  useEffect(() => {
    // Recarrega junto com a ficha: mudar plano ou situação muda as mensalidades.
    if (!data) return;
    let current = true;
    listCharges().then(
      (all) => current && setCharges(all.filter((c) => c.client_id === id).reverse()),
      () => current && setCharges([]),
    );
    return () => {
      current = false;
    };
  }, [data, id]);

  const client = data?.clients.find((c) => c.id === id) ?? null;
  const records = useMemo(() => (data ? recordsOf(id, data.records, data.clients) : NONE), [data, id]);
  const free = useMemo(() => (data ? recordsOf(null, data.records, data.clients) : NONE), [data]);
  const initial = useMemo<ClientInput>(() => {
    if (!client) return EMPTY_CLIENT;
    const { id: _id, created_at: _createdAt, ...input } = client;
    return input;
  }, [client]);

  const run = async (task: () => Promise<void>, done: string) => {
    setBusy(true);
    try {
      await task();
      toast.success(done);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível concluir.");
    } finally {
      await reload();
      setBusy(false);
    }
  };

  const save = async (input: ClientInput) => {
    // Quem está ligado só pelo nome ganha vínculo salvo antes, para não se soltar se o nome mudar.
    await linkRecords(records, id);
    await updateClient(id, input);
    await reload();
    toast.success("Ficha atualizada.");
  };

  const remove = async () => {
    if (!client || !window.confirm(`Excluir a ficha de ${client.name}? Sites, propostas, recibos e mensalidades pagas continuam no painel; as em aberto são apagadas. Essa ação não pode ser desfeita.`)) return;
    setBusy(true);
    try {
      await deleteClient(id);
      toast.success("Ficha excluída.");
      navigate("/admin/clientes");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível excluir.");
      setBusy(false);
    }
  };

  const unlink = (kind: keyof Records, recordId: string, clientId: string | null | undefined) =>
    // Ligado só pelo nome não tem vínculo para desfazer.
    clientId === id && (
      <button
        type="button"
        disabled={busy}
        onClick={() => run(() => linkRecords(only(kind, recordId, records), null), "Vínculo desfeito.")}
        className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        title="Desvincular desta ficha"
        aria-label="Desvincular desta ficha"
      >
        <Link2Off className="h-4 w-4" />
      </button>
    );

  const options: { kind: keyof Records; id: string; label: string }[] = [
    ...free.sites.map((s) => ({ kind: "sites" as const, id: s.id, label: `Site · ${s.name}` })),
    ...free.proposals.map((p) => ({ kind: "proposals" as const, id: p.id, label: `Proposta · ${p.client_name} · ${p.service_type}` })),
    ...free.receipts.map((r) => ({ kind: "receipts" as const, id: r.id, label: `Recibo ${r.receipt_number} · ${r.client_name}` })),
  ];

  const whatsapp = whatsappUrl(client?.phone ?? null);
  const received = records.receipts.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

  return (
    <div className="min-h-screen bg-background p-4 text-foreground md:p-12 lg:pl-[calc(16rem+3rem)]">
      <div className="mx-auto max-w-6xl space-y-8">
        <AdminNav />
        <Link to="/admin/clientes" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Todos os clientes
        </Link>

        {error && (
          <div role="alert" className="rounded-xl border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        )}
        {!data && !error && (
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}
        {data && !client && <Empty>Esta ficha não existe mais.</Empty>}

        {client && (
          <>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">{client.name}</h2>
                  <ClientStatusBadge status={client.status} />
                </div>
                {client.company_name && <p className="mt-1 text-sm text-muted-foreground">{client.company_name}</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                {whatsapp && (
                  <Button asChild size="sm" className="gap-2">
                    <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="h-4 w-4" /> WhatsApp
                    </a>
                  </Button>
                )}
                {client.email && (
                  <Button asChild variant="outline" size="sm" className="gap-2">
                    <a href={`mailto:${client.email}`}>
                      <Mail className="h-4 w-4" /> E-mail
                    </a>
                  </Button>
                )}
                <Button variant="outline" size="sm" className="gap-2" onClick={() => setEditing(true)} disabled={busy}>
                  <Pencil className="h-4 w-4" /> Editar
                </Button>
              </div>
            </div>

            <div className="grid items-start gap-6 lg:grid-cols-2">
              <Card title="Contato">
                <Info
                  rows={[
                    ["Pessoa de contato", client.contact_name],
                    ["WhatsApp", client.phone],
                    ["E-mail", client.email],
                    ["CPF ou CNPJ", client.document],
                    ["Cidade", [client.city, client.state].filter(Boolean).join(" / ")],
                  ]}
                />
              </Card>
              <Card title="Plano">
                <Info
                  rows={[
                    ["Plano", client.plan_name],
                    ["Mensalidade", client.monthly_fee ? formatMoney(client.monthly_fee) : null],
                    ["Vencimento", client.due_day ? `todo dia ${client.due_day}` : null],
                    ["Cliente desde", formatDay(client.since)],
                    ["Total recebido", records.receipts.length ? formatMoney(received) : null],
                  ]}
                />
              </Card>

              <Card title="Sites e domínio">
                <Info
                  rows={[
                    ["Domínio", client.domain],
                    ["Registrado em", client.registrar],
                  ]}
                />
                {records.sites.length === 0 ? (
                  <div className="border-t border-border pt-3">
                    <Empty>Nenhum site vinculado.</Empty>
                  </div>
                ) : (
                  <ul className="divide-y divide-border border-t border-border">
                    {records.sites.map((s) => {
                      const m = monitor && !isMonitorStale(monitor) ? monitor.sites[`site:${s.id}`] : undefined;
                      return (
                        <li key={s.id} className="flex items-center justify-between gap-3 py-3">
                          <div className="min-w-0">
                            <p className="flex items-center gap-2 font-medium">
                              <Globe className="h-4 w-4 shrink-0 text-primary" /> <span className="truncate">{s.name}</span>
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {s.stage === "migration" ? "Em andamento" : "Site ativo"}
                              {m && (
                                <>
                                  {" · "}
                                  <span className={m.up ? "" : "font-semibold text-destructive"}>
                                    {!m.up ? "fora do ar" : m.code === 401 ? "pede login" : "no ar"}
                                  </span>
                                  {m.uptime_30d != null && ` · ${formatUptime(m.uptime_30d)} em 30 dias`}
                                  {m.domain_expires && ` · domínio vence em ${formatDay(m.domain_expires)}`}
                                </>
                              )}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center">
                            {s.url && (
                              <a
                                href={s.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
                                aria-label={`Abrir ${s.name}`}
                              >
                                <ArrowUpRight className="h-4 w-4" />
                              </a>
                            )}
                            {unlink("sites", s.id, s.client_id)}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Card>

              <Card title="Observações">
                {client.notes ? <p className="whitespace-pre-wrap break-words text-sm">{client.notes}</p> : <Empty>Nenhuma observação.</Empty>}
              </Card>

              <Card
                title="Propostas"
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() =>
                      navigate("/admin/propostas", {
                        state: { fromClient: { client_id: id, client_name: client.name, client_company_name: client.company_name ?? "" } },
                      })
                    }
                  >
                    <Plus className="h-4 w-4" /> Nova proposta
                  </Button>
                }
              >
                {records.proposals.length === 0 ? (
                  <Empty>Nenhuma proposta vinculada.</Empty>
                ) : (
                  <ul className="divide-y divide-border">
                    {records.proposals.map((p) => (
                      <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="flex items-center gap-2 font-medium">
                            <FileText className="h-4 w-4 shrink-0 text-primary" /> <span className="truncate">{p.service_type}</span>
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {formatDay(p.created_at)} · {PROPOSAL_STATUS[p.status] ?? p.status}
                            {p.setup_fee && ` · implantação R$ ${p.setup_fee}`}
                            {p.monthly_fee && ` · mensal R$ ${p.monthly_fee}`}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center">
                          <a
                            href={`#/proposta/${p.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
                            aria-label={`Abrir proposta ${p.service_type}`}
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </a>
                          {unlink("proposals", p.id, p.client_id)}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              <Card
                title="Recibos"
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() =>
                      navigate("/admin/recibos", {
                        state: {
                          fromProposal: {
                            client_id: id,
                            client_name: client.name,
                            amount: client.monthly_fee,
                            description: client.monthly_fee ? `Mensalidade${client.plan_name ? ` · ${client.plan_name}` : ""}` : "",
                            document: client.document,
                            city: client.city,
                            state: client.state,
                          },
                        },
                      })
                    }
                  >
                    <Plus className="h-4 w-4" /> Novo recibo
                  </Button>
                }
              >
                {records.receipts.length === 0 ? (
                  <Empty>Nenhum recibo vinculado.</Empty>
                ) : (
                  <ul className="divide-y divide-border">
                    {records.receipts.map((r) => (
                      <li key={r.id} className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="flex items-center gap-2 font-medium">
                            <FileCheck className="h-4 w-4 shrink-0 text-primary" /> {r.receipt_number} · {formatMoney(Number(r.amount) || 0)}
                          </p>
                          <p className="mt-1 truncate text-xs text-muted-foreground">
                            {formatDay(r.payment_date)} · {r.payment_method} · {r.description}
                          </p>
                        </div>
                        {unlink("receipts", r.id, r.client_id)}
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>

            {charges.length > 0 && (
              <Card
                title="Mensalidades"
                action={
                  <Button asChild variant="outline" size="sm">
                    <Link to="/admin/financeiro">Abrir o financeiro</Link>
                  </Button>
                }
              >
                <ul className="max-h-80 divide-y divide-border overflow-y-auto">
                  {charges.map((c) => (
                    <li key={c.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="font-medium first-letter:uppercase">
                          {monthLabel(c.month)} · {formatMoney(c.status === "paid" ? (c.paid_amount ?? c.amount) : c.amount)}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">{chargeNote(c)}</p>
                      </div>
                      <ChargeBadge state={chargeState(c)} />
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            {options.length > 0 && (
              <Card title="Vincular a esta ficha">
                <label className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-2">
                    <Link2 className="h-4 w-4" /> Registros sem ficha:
                  </span>
                  <select
                    value=""
                    disabled={busy}
                    onChange={(e) => {
                      const option = options.find((o) => `${o.kind}:${o.id}` === e.target.value);
                      if (option) run(() => linkRecords(only(option.kind, option.id, free), id), "Vinculado à ficha.");
                    }}
                    className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-foreground"
                  >
                    <option value="">Escolha um site, proposta ou recibo</option>
                    {options.map((o) => (
                      <option key={`${o.kind}:${o.id}`} value={`${o.kind}:${o.id}`}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
              </Card>
            )}

            <Button variant="ghost" size="sm" className="gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={remove} disabled={busy}>
              <Trash2 className="h-4 w-4" /> Excluir ficha
            </Button>

            <ClientEditDialog open={editing} onOpenChange={setEditing} title={`Editar ${client.name}`} initial={initial} onSave={save} />
          </>
        )}
      </div>
    </div>
  );
};

export default ClientDetail;
