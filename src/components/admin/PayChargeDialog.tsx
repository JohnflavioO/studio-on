import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PAYMENT_METHODS, monthLabel, todayIso, type Charge, type Payment } from "@/lib/charges";
import { formatDay, formatMoney } from "@/lib/clients";
import type { Receipt } from "@/lib/receipts";
import { formatMoneyText, parseMoneyText } from "@/lib/studioOnApi";

type Props = {
  charge: Charge | null;
  /** Recibos do cliente que ainda não estão em nenhuma mensalidade. */
  receipts: Receipt[];
  onClose: () => void;
  onPay: (charge: Charge, payment: Payment) => Promise<void>;
};

const selectClass = "h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground";

const PayChargeDialog = ({ charge, receipts, onClose, onPay }: Props) => {
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [method, setMethod] = useState(PAYMENT_METHODS[0]);
  const [receiptId, setReceiptId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!charge) return;
    setAmount(formatMoneyText(charge.amount));
    setDate(todayIso());
    setMethod(PAYMENT_METHODS[0]);
    setReceiptId("");
    setError(null);
  }, [charge]);

  const submit = async () => {
    if (!charge) return;
    setError(null);
    let payment: Payment;
    if (receiptId) payment = { receipt_id: receiptId };
    else {
      let value: number | null = null;
      try {
        value = parseMoneyText(amount);
      } catch {
        // cai na mensagem abaixo
      }
      if (!value || value <= 0) return setError("Informe o valor recebido. Exemplo: 297,00");
      if (!date) return setError("Informe a data do pagamento.");
      payment = { amount: value, payment_date: date, payment_method: method };
    }
    setSaving(true);
    try {
      await onPay(charge, payment);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível registrar o pagamento.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={charge !== null} onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl font-extrabold tracking-tight">Registrar pagamento</DialogTitle>
          <DialogDescription>{charge && `${charge.client_name} · ${monthLabel(charge.month)}`}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          {receipts.length > 0 && (
            <div className="grid gap-2">
              <Label htmlFor="pay-receipt">Recibo</Label>
              <select id="pay-receipt" value={receiptId} onChange={(e) => setReceiptId(e.target.value)} className={selectClass}>
                <option value="">Gerar um recibo novo</option>
                {receipts.map((r) => (
                  <option key={r.id} value={r.id}>
                    Usar {r.receipt_number} · {formatMoney(Number(r.amount) || 0)} · {formatDay(r.payment_date)}
                  </option>
                ))}
              </select>
            </div>
          )}
          {!receiptId && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-2">
                  <Label htmlFor="pay-amount">Valor recebido (R$)</Label>
                  <Input id="pay-amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="pay-date">Data do pagamento</Label>
                  <Input id="pay-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="pay-method">Forma de pagamento</Label>
                <select id="pay-method" value={method} onChange={(e) => setMethod(e.target.value)} className={selectClass}>
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </div>
            </>
          )}
          {error && (
            <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button onClick={submit} disabled={saving} className="gap-2">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />} {receiptId ? "Marcar como paga" : "Pagar e gerar recibo"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PayChargeDialog;
