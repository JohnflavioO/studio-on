import { formatDay, formatMoney, whatsappUrl, type Client } from "@/lib/clients";
import { withLogin } from "@/lib/studioOnApi";

// Mensalidades: a API (rota /charges, tabela studio-on-mensalidades) cria uma por cliente e mês a partir da ficha.

export type Charge = {
  id: string;
  client_id: string;
  client_name: string;
  /** "AAAA-MM" */
  month: string;
  due_date: string;
  amount: number;
  plan_name: string | null;
  status: "open" | "paid" | "waived";
  paid_amount?: number;
  paid_at?: string;
  receipt_id?: string;
  receipt_number?: string;
  /** true quando o recibo foi gerado pelo pagamento (desfazer o apaga). */
  receipt_created?: boolean;
};

export type Payment = { amount: number; payment_date: string; payment_method: string } | { receipt_id: string };

export const PAYMENT_METHODS = ["Pix", "Cartão de Crédito", "Transferência", "Dinheiro"];

const action = (id: string, name: string, body: unknown = {}) => withLogin<Charge>("POST", `/charges/${encodeURIComponent(id)}/${name}`, body);

export const listCharges = () => withLogin<Charge[]>("GET", "/charges");
export const payCharge = (id: string, payment: Payment) => action(id, "pay", payment);
export const waiveCharge = (id: string) => action(id, "waive");
export const reopenCharge = (id: string) => action(id, "reopen");

/** Data de hoje no fuso do navegador, em "AAAA-MM-DD". */
export const todayIso = (now = new Date()) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

export const addMonths = (month: string, delta: number) => {
  const [y, m] = month.split("-").map(Number);
  const total = y * 12 + (m - 1) + delta;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}`;
};

export const monthLabel = (month: string) => {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
};

export type ChargeState = "paid" | "waived" | "late" | "today" | "open";

export const chargeState = (c: Charge, today = todayIso()): ChargeState => {
  if (c.status !== "open") return c.status;
  if (c.due_date < today) return "late";
  return c.due_date === today ? "today" : "open";
};

const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

export const chargeNote = (c: Charge, today = todayIso()) => {
  const state = chargeState(c, today);
  if (state === "paid") return `paga em ${formatDay(c.paid_at)}${c.receipt_number ? ` · ${c.receipt_number}` : ""}`;
  if (state === "waived") return `vencimento em ${formatDay(c.due_date)}`;
  if (state === "today") return "vence hoje";
  const n = Math.abs(days(c.due_date, today));
  const amount = `${n} ${n === 1 ? "dia" : "dias"}`;
  return state === "late" ? `venceu em ${formatDay(c.due_date)} · ${amount} de atraso` : `vence em ${formatDay(c.due_date)}`;
};

export const summarize = (charges: Charge[], month: string, today = todayIso()) => {
  const inMonth = charges.filter((c) => c.month === month && c.status !== "waived");
  const late = charges.filter((c) => chargeState(c, today) === "late");
  const sum = (list: Charge[], value: (c: Charge) => number) => list.reduce((acc, c) => acc + value(c), 0);
  return {
    expected: sum(inMonth, (c) => (c.status === "paid" ? (c.paid_amount ?? c.amount) : c.amount)),
    received: sum(inMonth.filter((c) => c.status === "paid"), (c) => c.paid_amount ?? c.amount),
    open: sum(inMonth.filter((c) => c.status === "open"), (c) => c.amount),
    late: sum(late, (c) => c.amount),
    lateCount: late.length,
    count: inMonth.length,
    paidCount: inMonth.filter((c) => c.status === "paid").length,
  };
};

/** WhatsApp do cliente com o lembrete escrito; quem envia é a pessoa. */
export const reminderUrl = (c: Charge, client: Client | undefined, today = todayIso()) => {
  const base = whatsappUrl(client?.phone ?? null);
  if (!base) return null;
  const who = client?.contact_name?.trim().split(/\s+/)[0];
  const state = chargeState(c, today);
  const when =
    state === "late" ? `venceu em ${formatDay(c.due_date)} e ainda consta em aberto` : state === "today" ? "vence hoje" : `vence em ${formatDay(c.due_date)}`;
  const text = `Olá${who ? `, ${who}` : ""}! Tudo bem? Passando para lembrar que a mensalidade${c.plan_name ? ` (${c.plan_name})` : ""} da Studio On, de ${formatMoney(c.amount)}, ${when}. Se já pagou, pode desconsiderar. Obrigado!`;
  return `${base}?text=${encodeURIComponent(text)}`;
};
