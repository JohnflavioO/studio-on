import { useEffect, useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ClientSiteInput, ClientSiteRow, SiteStage } from "@/lib/clientSites";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Site sendo editado; null para um site novo. */
  site: ClientSiteRow | null;
  defaultStage: SiteStage;
  nextOrder: number;
  onSave: (input: ClientSiteInput, id?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};

type Form = {
  name: string;
  segment: string;
  url: string;
  repo: string;
  privateRepo: boolean;
  hosting: string;
  note: string;
  stage: SiteStage;
};

const fromSite = (site: ClientSiteRow | null, stage: SiteStage): Form => ({
  name: site?.name ?? "",
  segment: site?.segment ?? "",
  url: site?.url ?? "",
  repo: site?.repo ?? "",
  privateRepo: site?.private_repo ?? false,
  hosting: site?.hosting.join(", ") ?? "",
  note: site?.note ?? "",
  stage: site?.stage ?? stage,
});

// Aceita "https://github.com/dono/repo" ou "dono/repo" e guarda "dono/repo".
const normalizeRepo = (value: string) =>
  value
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
    .replace(/\.git$/i, "")
    .replace(/\/+$/, "");

const normalizeUrl = (value: string) => {
  const v = value.trim();
  if (!v) return "";
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
};

const SiteEditDialog = ({ open, onOpenChange, site, defaultStage, nextOrder, onSave, onDelete }: Props) => {
  const [form, setForm] = useState<Form>(() => fromSite(site, defaultStage));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setForm(fromSite(site, defaultStage));
      setError(null);
    }
  }, [open, site, defaultStage]);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = async () => {
    if (!form.name.trim()) {
      setError("Informe o nome do site.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(
        {
          name: form.name.trim(),
          segment: form.segment.trim() || null,
          url: normalizeUrl(form.url) || null,
          repo: normalizeRepo(form.repo) || null,
          private_repo: form.privateRepo,
          hosting: form.hosting
            .split(",")
            .map((h) => h.trim())
            .filter(Boolean),
          note: form.note.trim() || null,
          stage: form.stage,
          steps: site?.steps ?? {},
          sort_order: site?.sort_order ?? nextOrder,
        },
        site?.id,
      );
      onOpenChange(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível salvar.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!site) return;
    if (!window.confirm(`Excluir ${site.name} do painel? Isso não mexe no site nem no repositório.`)) return;
    setSaving(true);
    try {
      await onDelete(site.id);
      onOpenChange(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível excluir.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl font-extrabold tracking-tight">
            {site ? `Editar ${site.name}` : "Adicionar site"}
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="site-name">Nome</Label>
            <Input id="site-name" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Ex: Megacar Auto Service" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="site-segment">Segmento</Label>
            <Input id="site-segment" value={form.segment} onChange={(e) => set("segment", e.target.value)} placeholder="Ex: Oficina · website" />
          </div>
          <div className="grid gap-2">
            <Label>Situação</Label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["active", "Cliente ativo"],
                  ["migration", "Em migração"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => set("stage", value)}
                  className={`rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                    form.stage === value ? "border-foreground bg-foreground text-background" : "border-border hover:bg-secondary"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="site-url">Endereço do site</Label>
            <Input id="site-url" value={form.url} onChange={(e) => set("url", e.target.value)} placeholder="Ex: megacar.com.br" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="site-repo">Repositório no GitHub</Label>
            <Input id="site-repo" value={form.repo} onChange={(e) => set("repo", e.target.value)} placeholder="Ex: JohnflavioO/megacar-site" />
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <Checkbox checked={form.privateRepo} onCheckedChange={(v) => set("privateRepo", v === true)} />
              Repositório privado
            </label>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="site-hosting">Hospedagem e serviços</Label>
            <Input id="site-hosting" value={form.hosting} onChange={(e) => set("hosting", e.target.value)} placeholder="Separe por vírgula. Ex: Vercel, Supabase" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="site-note">Aviso no cartão</Label>
            <Textarea
              id="site-note"
              value={form.note}
              maxLength={300}
              onChange={(e) => set("note", e.target.value)}
              placeholder="Ex: Falta configurar a forma de pagamento."
            />
          </div>
          {error && <p className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter className="gap-2 sm:justify-between">
          {site ? (
            <Button variant="ghost" className="gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={handleDelete} disabled={saving}>
              <Trash2 className="h-4 w-4" /> Excluir
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={saving} className="gap-2">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} Salvar
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SiteEditDialog;
