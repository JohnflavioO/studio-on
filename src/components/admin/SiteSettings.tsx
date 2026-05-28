import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Save, Code, Copy, Check, MessageSquare } from "lucide-react";

interface SiteSettingsProps {
  companyId?: string | null;
}

const SiteSettings = ({ companyId }: SiteSettingsProps) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [headerScripts, setHeaderScripts] = useState("");
  const [footerScripts, setFooterScripts] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setHeaderScripts(data.header_scripts || "");
        setFooterScripts(data.footer_scripts || "");
      }
    } catch (error: any) {
      console.error("Error fetching settings:", error);
      toast.error("Erro ao carregar configurações.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('site_settings')
        .upsert({
          id: '00000000-0000-0000-0000-000000000001',
          header_scripts: headerScripts,
          footer_scripts: footerScripts,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;
      toast.success("Configurações salvas com sucesso!");
    } catch (error: any) {
      console.error("Error saving settings:", error);
      toast.error("Erro ao salvar configurações: " + error.message);
    } finally {
      setSaving(false);
    }
  };

  const baseUrl = window.location.origin;
  const widgetScript = `<script 
  src="${baseUrl}/widget.js" 
  data-company-id="${companyId || '7881f9ac-909c-4ce3-bfb8-464376da7d17'}" 
  async
></script>`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(widgetScript);
    setCopied(true);
    toast.success("Código copiado para a área de transferência!");
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Code className="w-6 h-6 text-primary" /> Configurações do Site
        </h2>
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Salvar Alterações
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <div className="glass p-6 rounded-2xl border-2 border-primary/20 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary" />
              <Label className="text-lg font-semibold">Instalação do Widget de Chat</Label>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={copyToClipboard}
              className="gap-2"
            >
              {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
              {copied ? "Copiado!" : "Copiar Código"}
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Copie e cole este código antes do fechamento da tag <code className="bg-muted px-1 rounded">&lt;/body&gt;</code> do seu site externo para ativar o chat.
          </p>
          <div className="bg-black/50 p-4 rounded-xl overflow-x-auto">
            <pre className="text-xs font-mono text-primary-foreground whitespace-pre-wrap">
              {widgetScript}
            </pre>
          </div>
        </div>

        <div className="glass p-6 rounded-2xl space-y-4">
          <div className="space-y-2">
            <Label htmlFor="header_scripts" className="text-lg font-semibold">Scripts do Cabeçalho (Head)</Label>
            <p className="text-sm text-muted-foreground">
              Estes scripts serão inseridos dentro da tag &lt;head&gt;. Ideal para scripts de rastreamento (GTM, Meta Pixel).
            </p>
            <Textarea
              id="header_scripts"
              placeholder="<!-- Cole aqui seus scripts de cabeçalho -->"
              className="min-h-[200px] font-mono text-xs"
              value={headerScripts}
              onChange={(e) => setHeaderScripts(e.target.value)}
            />
          </div>
        </div>

        <div className="glass p-6 rounded-2xl space-y-4">
          <div className="space-y-2">
            <Label htmlFor="footer_scripts" className="text-lg font-semibold">Scripts do Rodapé (Antes do Body)</Label>
            <p className="text-sm text-muted-foreground">
              Estes scripts serão inseridos antes do fechamento da tag &lt;/body&gt;. Ideal para widgets de chat e scripts que não devem bloquear o carregamento.
            </p>
            <Textarea
              id="footer_scripts"
              placeholder="<!-- Cole aqui seus scripts de rodapé -->"
              className="min-h-[200px] font-mono text-xs"
              value={footerScripts}
              onChange={(e) => setFooterScripts(e.target.value)}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SiteSettings;
