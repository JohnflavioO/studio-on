import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, CalendarClock, Check, ChevronLeft, ChevronRight, Loader2, MessageCircle, Undo2, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import AdminNav from "@/components/admin/AdminNav";
import AdminStats from "@/components/admin/AdminStats";
import ChargeBadge from "@/components/admin/ChargeBadge";
import PayChargeDialog from "@/components/admin/PayChargeDialog";
import { Button } from "@/components/ui/button";
import { useAdminTheme } from "@/hooks/useAdminTheme";
import {
  addMonths,
  chargeNote,
  chargeState,
  listCharges,
  monthLabel,
  payCharge,
  reminderUrl,
  reopenCharge,
  summarize,
  todayIso,
  waiveCharge,
  type Charge,
  type Payment,
} from "@/lib/charges";
import { formatMoney, listClients, receiptOwner, type Client } from "@/lib/clients";
import { getReceipts, type Receipt } from "@/lib/receipts";

type Data = { charges: Charge[]; clients: Client[]; receipts: Receipt[] };

const FinanceAdmin = () => {
  useAdminTheme();
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [month, setMonth] = useState(() => todayIso().slice(0, 7));
  const [paying, setPaying] = useState<Charge | null>(null);
  const [busy, setBusy] = useState(false);

  const reload = useCallback(async () => {
    try {
      const [charges, clients, receipts] = await Promise.all([listCharges(), listClients(), getReceipts()]);
      setData({ charges, clients, receipts: receipts.data });
      setError(receipts.apiError);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível carregar o financeiro.");
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const charges = useMemo(() => data?.charges ?? [], [data]);
  const clients = useMemo(() => new Map((data?.clients ?? []).map((c) => [c.id, c])), [data]);
  const nameOf = (c: Charge) => clients.get(c.client_id)?.name ?? c.client_name;

  const thisMonth = todayIso().slice(0, 7);
  const months = [...charges.map((c) => c.month), thisMonth].sort();
  const totals = summarize(charges, month);
  const inMonth = charges.filter((c) => c.month === month);
  const lateElsewhere = charges.filter((c) => c.month !== month && chargeState(c) === "late");
  const incomplete = (data?.clients ?? []).filter((c) => c.status === "active" && Boolean(c.monthly_fee) !== Boolean(c.due_day));

  const freeReceipts = useMemo(() => {
    if (!paying || !data) return [];
    const used = new Set(data.charges.map((c) => c.receipt_id));
    return data.receipts.filter((r) => !used.has(r.id) && receiptOwner(r, data.clients) === paying.client_id);
  }, [paying, data]);

  const pay = async (charge: Charge, payment: Payment) => {
    const paid = await payCharge(charge.id, payment);
    toast.success(paid.receipt_created ? `Pagamento registrado. Recibo ${paid.receipt_number} gerado.` : "Pagamento registrado.");
    await reload();
  };

  const run = async (task: () => Promise<unknown>, done: string) => {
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

  const waive = (c: Charge) => {
    if (window.confirm(`Dispensar a mensalidade de ${nameOf(c)} (${monthLabel(c.month)})? Ela sai das somas, e dá para desfazer.`))
      run(() => waiveCharge(c.id), "Mensalidade dispensada.");
  };

  const reopen = (c: Charge) => {
    const warning = c.receipt_created ? ` O recibo ${c.receipt_number} será apagado.` : "";
    if (window.confirm(`Voltar a mensalidade de ${nameOf(c)} (${monthLabel(c.month)}) para em aberto?${warning}`))
      run(() => reopenCharge(c.id), "Mensalidade em aberto de novo.");
  };

  const row = (c: Charge, showMonth = false) => {
    const state = chargeState(c);
    const reminder = c.status === "open" ? reminderUrl(c, clients.get(c.client_id)) : null;
    return (
      <li key={c.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
        <div className="min-w-0 flex-1 basis-60">
          <p className="flex flex-wrap items-center gap-2 font-medium">
            {clients.has(c.client_id) ? (
              <Link to={`/admin/clientes/${c.client_id}`} className="hover:underline">
                {nameOf(c)}
              </Link>
            ) : (
              nameOf(c)
            )}
            <ChargeBadge state={state} />
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {showMonth && `${monthLabel(c.month)} · `}
            {chargeNote(c)}
          </p>
        </div>
        <p className={`font-heading text-lg font-extrabold ${c.status === "waived" ? "text-muted-foreground line-through" : ""}`}>
          {formatMoney(c.status === "paid" ? (c.paid_amount ?? c.amount) : c.amount)}
        </p>
        <div className="flex flex-wrap gap-2">
          {c.status === "open" ? (
            <>
              {reminder && (
                <Button asChild variant="outline" size="sm" className="gap-2">
                  <a href={reminder} target="_blank" rel="noopener noreferrer" aria-label={`Lembrar ${nameOf(c)} no WhatsApp`}>
                    <MessageCircle className="h-4 w-4" /> Lembrar
                  </a>
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={() => waive(c)} disabled={busy}>
                Dispensar
              </Button>
              <Button size="sm" className="gap-2" onClick={() => setPaying({ ...c, client_name: nameOf(c) })} disabled={busy}>
                <Check className="h-4 w-4" /> Recebi
              </Button>
            </>
          ) : (
            <Button variant="ghost" size="sm" className="gap-2" onClick={() => reopen(c)} disabled={busy}>
              <Undo2 className="h-4 w-4" /> Desfazer
            </Button>
          )}
        </div>
      </li>
    );
  };

  const stats = [
    { label: "Previsto no mês", value: formatMoney(totals.expected), hint: `${totals.count} mensalidade${totals.count === 1 ? "" : "s"}`, icon: CalendarClock },
    { label: "Recebido", value: formatMoney(totals.received), hint: `${totals.paidCount} paga${totals.paidCount === 1 ? "" : "s"}`, icon: Check },
    { label: "Falta receber", value: formatMoney(totals.open), hint: "no mês escolhido", icon: Wallet },
    { label: "Atrasado", value: formatMoney(totals.late), hint: `${totals.lateCount} em todos os meses`, icon: AlertTriangle },
  ];

  return (
    <div className="min-h-screen bg-background p-4 text-foreground md:p-12 lg:pl-[calc(16rem+3rem)]">
      <div className="mx-auto max-w-6xl space-y-8">
        <AdminNav subtitle="Mensalidades dos clientes, mês a mês" />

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
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" aria-label="Mês anterior" disabled={month <= months[0]} onClick={() => setMonth(addMonths(month, -1))}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <p className="min-w-44 text-center font-heading text-lg font-extrabold first-letter:uppercase" aria-live="polite">
                {monthLabel(month)}
              </p>
              <Button
                variant="outline"
                size="icon"
                aria-label="Próximo mês"
                disabled={month >= addMonths(thisMonth, 1)}
                onClick={() => setMonth(addMonths(month, 1))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            <AdminStats stats={stats} />

            {incomplete.length > 0 && (
              <p className="rounded-xl bg-amber-500/10 px-4 py-3 text-sm text-amber-600">
                Sem cobrança por falta de valor ou de dia do vencimento na ficha:{" "}
                {incomplete.map((c, i) => (
                  <span key={c.id}>
                    {i > 0 && ", "}
                    <Link to={`/admin/clientes/${c.id}`} className="font-semibold underline">
                      {c.name}
                    </Link>
                  </span>
                ))}
              </p>
            )}

            {lateElsewhere.length > 0 && (
              <section className="rounded-3xl border border-destructive/40 bg-card p-6">
                <h2 className="font-heading text-xl font-extrabold tracking-tight">Atrasadas de outros meses</h2>
                <ul className="mt-2 divide-y divide-border">{lateElsewhere.map((c) => row(c, true))}</ul>
              </section>
            )}

            <section className="rounded-3xl border border-border bg-card p-6">
              <h2 className="font-heading text-xl font-extrabold tracking-tight">Mensalidades do mês</h2>
              {inMonth.length > 0 ? (
                <ul className="mt-2 divide-y divide-border">{inMonth.map((c) => row(c))}</ul>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">
                  Nenhuma mensalidade neste mês. Elas aparecem sozinhas para cada{" "}
                  <Link to="/admin/clientes" className="font-medium text-foreground underline">
                    cliente
                  </Link>{" "}
                  ativo com mensalidade e dia do vencimento na ficha.
                </p>
              )}
            </section>
          </>
        )}
      </div>
      <PayChargeDialog charge={paying} receipts={freeReceipts} onClose={() => setPaying(null)} onPay={pay} />
    </div>
  );
};

export default FinanceAdmin;
