import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Save, Code, Megaphone } from "lucide-react";

const SiteSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [headerScripts, setHeaderScripts] = useState("");
  const [footerScripts, setFooterScripts] = useState("");
  const [popupActive, setPopupActive] = useState(true);
  const [popupTitle, setPopupTitle] = useState("");
  const [popupDescription, setPopupDescription] = useState("");
  const [popupDiscountText, setPopupDiscountText] = useState("");
  const [popupButtonText, setPopupButtonText] = useState("");
  const [popupWhatsappLink, setPopupWhatsappLink] = useState("");

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .maybeSingle(); // Use maybeSingle to avoid PGRST116 error log

      if (error) throw error;

      if (data) {
        setHeaderScripts(data.header_scripts || "");
        setFooterScripts(data.footer_scripts || "");
        setPopupActive(data.popup_active ?? true);
        setPopupTitle(data.popup_title || "");
        setPopupDescription(data.popup_description || "");
        setPopupDiscountText(data.popup_discount_text || "");
        setPopupButtonText(data.popup_button_text || "");
        setPopupWhatsappLink(data.popup_whatsapp_link || "");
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
          popup_active: popupActive,
          popup_title: popupTitle,
          popup_description: popupDescription,
          popup_discount_text: popupDiscountText,
          popup_button_text: popupButtonText,
          popup_whatsapp_link: popupWhatsappLink,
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

      <div className="glass p-6 rounded-2xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-bold">Gerenciamento de Popup</h2>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="popup_active" className="font-semibold">Ativar Popup</Label>
            <Switch
              id="popup_active"
              checked={popupActive}
              onCheckedChange={setPopupActive}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="popup_title">Título do Popup</Label>
            <Input
              id="popup_title"
              value={popupTitle}
              onChange={(e) => setPopupTitle(e.target.value)}
              placeholder="Ex: Espere! Tem desconto pra você 🎁"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="popup_discount_text">Texto de Destaque (Badge)</Label>
            <Input
              id="popup_discount_text"
              value={popupDiscountText}
              onChange={(e) => setPopupDiscountText(e.target.value)}
              placeholder="Ex: 10% OFF"
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="popup_description">Descrição do Popup</Label>
            <Textarea
              id="popup_description"
              value={popupDescription}
              onChange={(e) => setPopupDescription(e.target.value)}
              placeholder="Ex: Ganhe 10% de desconto em qualquer serviço..."
              className="min-h-[100px]"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="popup_button_text">Texto do Botão</Label>
            <Input
              id="popup_button_text"
              value={popupButtonText}
              onChange={(e) => setPopupButtonText(e.target.value)}
              placeholder="Ex: Quero meu desconto!"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="popup_whatsapp_link">Link do WhatsApp</Label>
            <Input
              id="popup_whatsapp_link"
              value={popupWhatsappLink}
              onChange={(e) => setPopupWhatsappLink(e.target.value)}
              placeholder="Ex: https://wa.me/55..."
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SiteSettings;
