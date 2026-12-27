import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CLIENT_STATUS_LABEL, type ClientInput, type ClientStatus } from "@/lib/clients";
import { formatMoneyText, parseMoneyText } from "@/lib/studioOnApi";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  initial: ClientInput;
  onSave: (input: ClientInput) => Promise<void>;
};

type TextKey = Exclude<keyof ClientInput, "status" | "monthly_fee" | "due_day">;

const ClientEditDialog = ({ open, onOpenChange, title, initial, onSave }: Props) => {
  const [form, setForm] = useState<ClientInput>(initial);
  const [fee, setFee] = useState("");
  const [dueDay, setDueDay] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setForm(initial);
    setFee(formatMoneyText(initial.monthly_fee));
    setDueDay(initial.due_day ? String(initial.due_day) : "");
    setError(null);
  }, [open, initial]);

  const field = (key: TextKey, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div className="grid gap-2">
      <Label htmlFor={`client-${key}`}>{label}</Label>
      <Input
        id={`client-${key}`}
        value={form[key] ?? ""}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
        {...props}
      />
    </div>
  );

  const handleSave = async () => {
    setError(null);
    if (!form.name.trim()) return setError("Informe o nome do cliente.");
    let monthly_fee: number | null;
    try {
      monthly_fee = parseMoneyText(fee);
    } catch {
      return setError("Mensalidade inválida. Exemplo: 297,00");
    }
    if (monthly_fee !== null && monthly_fee < 0) return setError("A mensalidade não pode ser negativa.");
    const due_day = dueDay.trim() ? Number(dueDay) : null;
    if (due_day !== null && (!Number.isInteger(due_day) || due_day < 1 || due_day > 31)) return setError("O vencimento é um dia de 1 a 31.");

    setSaving(true);
    try {
      await onSave({ ...form, name: form.name.trim(), since: form.since || null, monthly_fee, due_day });
      onOpenChange(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível salvar.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl font-extrabold tracking-tight">{title}</DialogTitle>
          <DialogDescription>Só o nome é obrigatório. O resto pode ser preenchido depois.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2 sm:grid-cols-2">
          {field("name", "Nome", { maxLength: 120 })}
          {field("company_name", "Empresa", { maxLength: 160 })}
          {field("contact_name", "Pessoa de contato", { maxLength: 120 })}
          {field("phone", "WhatsApp", { maxLength: 40, type: "tel", placeholder: "(85) 99999-0000" })}
          {field("email", "E-mail", { maxLength: 160, type: "email" })}
          {field("document", "CPF ou CNPJ", { maxLength: 30 })}
          {field("city", "Cidade", { maxLength: 80 })}
          {field("state", "Estado", { maxLength: 40 })}

          <div className="grid gap-2 sm:col-span-2">
            <Label>Situação</Label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(CLIENT_STATUS_LABEL) as ClientStatus[]).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={form.status === value}
                  onClick={() => setForm((f) => ({ ...f, status: value }))}
                  className={`rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                    form.status === value ? "border-foreground bg-foreground text-background" : "border-border hover:bg-secondary"
                  }`}
                >
                  {CLIENT_STATUS_LABEL[value]}
                </button>
              ))}
            </div>
          </div>

          {field("plan_name", "Plano", { maxLength: 120, placeholder: "Ex: Manutenção do site" })}
          <div className="grid gap-2">
            <Label htmlFor="client-fee">Mensalidade (R$)</Label>
            <Input id="client-fee" inputMode="decimal" value={fee} onChange={(e) => setFee(e.target.value)} placeholder="297,00" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="client-due">Dia do vencimento</Label>
            <Input id="client-due" inputMode="numeric" maxLength={2} value={dueDay} onChange={(e) => setDueDay(e.target.value)} placeholder="10" />
          </div>
          {field("since", "Cliente desde", { type: "date" })}
          {field("domain", "Domínio", { maxLength: 200, placeholder: "cliente.com.br" })}
          {field("registrar", "Onde o domínio está registrado", { maxLength: 80, placeholder: "Ex: Registro.br" })}

          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="client-notes">Observações</Label>
            <Textarea
              id="client-notes"
              rows={4}
              maxLength={3000}
              value={form.notes ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            />
            <p className="text-xs text-muted-foreground">Não guarde senhas aqui. Use um gerenciador de senhas.</p>
          </div>
          {error && (
            <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive sm:col-span-2">
              {error}
            </p>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={saving} className="gap-2">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />} Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ClientEditDialog;
