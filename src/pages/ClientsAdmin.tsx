import { useMemo, useState } from "react";
import { CalendarClock, FileCheck, FileText, Globe, Loader2, Plus, Repeat, Search, Users, Wallet } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import AdminNav from "@/components/admin/AdminNav";
import AdminStats from "@/components/admin/AdminStats";
import ClientEditDialog from "@/components/admin/ClientEditDialog";
import ClientStatusBadge from "@/components/admin/ClientStatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdminTheme } from "@/hooks/useAdminTheme";
import { useClientData } from "@/hooks/useClientData";
import {
  EMPTY_CLIENT,
  createClient,
  formatMoney,
  linkRecords,
  normalizeName,
  prefill,
  recordsOf,
  suggestClients,
  type ClientInput,
  type Records,
  type Suggestion,
} from "@/lib/clients";
import { formatBRL } from "@/lib/format";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const Counts = ({ records }: { records: Records }) => (
  <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
    <span className="inline-flex items-center gap-1.5">
      <Globe className="h-3.5 w-3.5" /> {plural(records.sites.length, "site", "sites")}
    </span>
    <span className="inline-flex items-center gap-1.5">
      <FileText className="h-3.5 w-3.5" /> {plural(records.proposals.length, "proposta", "propostas")}
    </span>
    <span className="inline-flex items-center gap-1.5">
      <FileCheck className="h-3.5 w-3.5" /> {plural(records.receipts.length, "recibo", "recibos")}
    </span>
  </p>
);

const ClientsAdmin = () => {
  useAdminTheme();
  const navigate = useNavigate();
  const { data, error, reload } = useClientData();
  const [search, setSearch] = useState("");
  const [dialog, setDialog] = useState<{ open: boolean; initial: ClientInput; from: Suggestion | null }>({
    open: false,
    initial: EMPTY_CLIENT,
    from: null,
  });

  const openNew = (from: Suggestion | null) => setDialog({ open: true, initial: from ? prefill(from) : EMPTY_CLIENT, from });

  const save = async (input: ClientInput) => {
    const created = await createClient(input);
    // A ficha já existe daqui em diante: falha no vínculo não pode fazer salvar de novo e duplicar.
    try {
      if (dialog.from) await linkRecords(dialog.from.records, created.id);
      toast.success("Ficha criada.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "A ficha foi criada, mas o vínculo falhou.");
    }
    if (dialog.from) await reload();
    else navigate(`/admin/clientes/${created.id}`);
  };

  const clients = useMemo(() => data?.clients ?? [], [data]);
  const rows = useMemo(
    () => (data ? data.clients.map((client) => ({ client, records: recordsOf(client.id, data.records, data.clients) })) : []),
    [data],
  );
  const suggestions = useMemo(() => (data ? suggestClients(data.records, data.clients) : []), [data]);

  const term = normalizeName(search);
  const visible = rows.filter(({ client: c }) => [c.name, c.company_name, c.contact_name, c.domain].some((v) => normalizeName(v).includes(term)));

  const active = clients.filter((c) => c.status === "active");
  const paying = active.filter((c) => c.monthly_fee);
  const monthly = paying.reduce((sum, c) => sum + (c.monthly_fee ?? 0), 0);
  const stats = [
    { label: "Clientes ativos", value: String(active.length), hint: `${clients.length} no total`, icon: Users },
    { label: "Receita mensal", value: formatBRL(monthly), hint: "mensalidades dos ativos", icon: Wallet },
    { label: "Com mensalidade", value: String(paying.length), hint: "clientes ativos", icon: Repeat },
    { label: "Sem ficha", value: String(suggestions.length), hint: "nomes encontrados no painel", icon: CalendarClock },
  ];

  return (
    <div className="min-h-screen bg-background p-4 text-foreground md:p-12 lg:pl-[calc(16rem+3rem)]">
      <div className="mx-auto max-w-6xl space-y-8">
        <AdminNav
          subtitle="Contato, plano, sites, propostas e recibos de cada cliente"
          extraActions={
            <Button size="sm" className="gap-2" onClick={() => openNew(null)}>
              <Plus className="h-4 w-4" /> Novo cliente
            </Button>
          }
        />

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

        {data && (
          <>
            <AdminStats stats={stats} />

            {suggestions.length > 0 && (
              <section className="rounded-3xl border border-border bg-card p-6">
                <h2 className="font-heading text-xl font-extrabold tracking-tight">Ainda sem ficha</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Nomes que já aparecem em sites, propostas e recibos. Se um deles for de um cliente que já tem ficha, abra a ficha e use "Vincular".
                </p>
                <ul className="mt-3 divide-y divide-border">
                  {suggestions.map((s) => (
                    <li key={s.key} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div className="min-w-0 space-y-1">
                        <p className="truncate font-medium">{s.name}</p>
                        <Counts records={s.records} />
                      </div>
                      <Button variant="outline" size="sm" onClick={() => openNew(s)} aria-label={`Criar ficha de ${s.name}`}>
                        Criar ficha
                      </Button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {clients.length === 0 ? (
              <p className="rounded-3xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                Nenhuma ficha ainda. Crie a primeira pelos nomes acima ou em "Novo cliente".
              </p>
            ) : (
              <section className="space-y-4">
                <div className="relative max-w-sm">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar cliente" aria-label="Buscar cliente" className="pl-9" />
                </div>
                {visible.length === 0 && <p className="text-sm text-muted-foreground">Nenhum cliente encontrado.</p>}
                <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {visible.map(({ client: c, records }) => (
                    <li key={c.id}>
                      <Link
                        to={`/admin/clientes/${c.id}`}
                        className="flex h-full flex-col gap-4 rounded-3xl border border-border bg-card p-5 transition-colors hover:border-foreground/40"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate font-heading text-lg font-extrabold tracking-tight">{c.name}</p>
                            <p className="truncate text-xs text-muted-foreground">{c.company_name ?? c.contact_name ?? c.domain ?? "Contato não informado"}</p>
                          </div>
                          <ClientStatusBadge status={c.status} />
                        </div>
                        <p className="text-sm">
                          {c.monthly_fee ? (
                            <>
                              <strong>{formatMoney(c.monthly_fee)}</strong> por mês{c.due_day && ` · vence dia ${c.due_day}`}
                            </>
                          ) : (
                            <span className="text-muted-foreground">Sem mensalidade</span>
                          )}
                        </p>
                        <div className="mt-auto">
                          <Counts records={records} />
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </div>

      <ClientEditDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
        title="Nova ficha de cliente"
        initial={dialog.initial}
        onSave={save}
      />
    </div>
  );
};

export default ClientsAdmin;
