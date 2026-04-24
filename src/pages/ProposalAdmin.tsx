import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { saveProposal, Proposal, ProposalItem, getProposals } from "@/lib/proposals";
import { Plus, Trash2, Send, ExternalLink, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const ProposalAdmin = () => {
  const navigate = useNavigate();
  const [clientName, setClientName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [serviceType, setServiceType] = useState("Showroom Digital");
  const [description, setDescription] = useState("");
  const [setupFee, setSetupFee] = useState("");
  const [monthlyFee, setMonthlyFee] = useState("");
  const [observations, setObservations] = useState("");
  const [stripeLink, setStripeLink] = useState("");
  const [whatsappLink, setWhatsappLink] = useState("https://wa.me/55...");
  const [items, setItems] = useState<ProposalItem[]>([
    { id: "1", text: "Design Premium e Exclusivo", included: true },
    { id: "2", text: "Desenvolvimento Low-code de alta performance", included: true },
    { id: "3", text: "Integração com CRM", included: true },
    { id: "4", text: "Otimização SEO (Google)", included: true },
    { id: "5", text: "Suporte prioritário 24/7", included: false },
  ]);

  const toggleItem = (id: string) => {
    setItems(items.map(item => item.id === id ? { ...item, included: !item.included } : item));
  };

  const addItem = () => {
    const text = prompt("Nome do item:");
    if (text) {
      setItems([...items, { id: Date.now().toString(), text, included: true }]);
    }
  };

  const removeItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleGenerate = () => {
    if (!clientName || !companyName || !setupFee) {
      toast.error("Preencha os campos obrigatórios!");
      return;
    }

    const slug = `${clientName.toLowerCase().replace(/\s+/g, '-')}-${Math.random().toString(36).substring(2, 7)}`;
    const newProposal: Proposal = {
      id: Date.now().toString(),
      slug,
      clientName,
      companyName,
      serviceType,
      description,
      items,
      setupFee,
      monthlyFee,
      observations,
      stripeLink,
      whatsappLink,
      status: 'sent',
      createdAt: new Date().toISOString(),
    };

    saveProposal(newProposal);
    toast.success("Proposta gerada com sucesso!");
    navigate(`/proposta/${slug}`);
  };

  const proposals = getProposals();

  return (
    <div className="min-h-screen bg-background text-foreground p-6 md:p-12">
      <div className="max-w-4xl mx-auto space-y-12">
        <header className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Gerador de Propostas</h1>
            <p className="text-muted-foreground">Crie apresentações premium em segundos</p>
          </div>
          <Button variant="outline" onClick={() => window.location.href = '/'}>Sair</Button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6 glass p-8 rounded-2xl">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Send className="w-5 h-5 text-primary" />
              Dados do Cliente
            </h2>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Nome do Cliente</Label>
                <Input placeholder="Ex: João Silva" value={clientName} onChange={e => setClientName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Nome da Empresa</Label>
                <Input placeholder="Ex: Tech Solutions" value={companyName} onChange={e => setCompanyName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Tipo de Serviço</Label>
                <Input placeholder="Ex: Showroom Digital" value={serviceType} onChange={e => setServiceType(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Descrição Curta</Label>
                <Textarea placeholder="Descreva brevemente o projeto..." value={description} onChange={e => setDescription(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="space-y-6 glass p-8 rounded-2xl">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" />
              Itens da Proposta
            </h2>
            
            <div className="space-y-3">
              {items.map(item => (
                <div key={item.id} className="flex items-center gap-3 p-2 bg-secondary/30 rounded-lg">
                  <Checkbox checked={item.included} onCheckedChange={() => toggleItem(item.id)} />
                  <span className={`flex-1 text-sm ${item.included ? '' : 'text-muted-foreground line-through'}`}>{item.text}</span>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => removeItem(item.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              <Button variant="outline" className="w-full mt-4 border-dashed" onClick={addItem}>
                <Plus className="w-4 h-4 mr-2" /> Adicionar Item
              </Button>
            </div>
          </div>

          <div className="space-y-6 glass p-8 rounded-2xl">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <ExternalLink className="w-5 h-5 text-primary" />
              Links e Valores
            </h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Implantação (R$)</Label>
                <Input placeholder="5.000,00" value={setupFee} onChange={e => setSetupFee(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Mensal (R$)</Label>
                <Input placeholder="497,00" value={monthlyFee} onChange={e => setMonthlyFee(e.target.value)} />
              </div>
            </div>
            
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Link Stripe</Label>
                <Input placeholder="https://buy.stripe.com/..." value={stripeLink} onChange={e => setStripeLink(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Link WhatsApp</Label>
                <Input placeholder="https://wa.me/..." value={whatsappLink} onChange={e => setWhatsappLink(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Observações (opcional)</Label>
                <Textarea placeholder="Prazos, garantias, etc..." value={observations} onChange={e => setObservations(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-end">
            <Button size="lg" className="w-full h-20 text-xl font-bold bg-gradient-primary glow-border" onClick={handleGenerate}>
              GERAR PROPOSTA AGORA
              <ExternalLink className="ml-2 w-6 h-6" />
            </Button>
          </div>
        </div>

        {proposals.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Propostas Recentes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {proposals.slice().reverse().map(p => (
                <div key={p.id} className="glass p-6 rounded-xl space-y-3 relative group">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold">{p.clientName}</h4>
                      <p className="text-xs text-muted-foreground">{p.companyName}</p>
                    </div>
                    <div className="text-[10px] px-2 py-0.5 bg-primary/20 text-primary rounded-full uppercase">
                      {p.status}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" className="flex-1" onClick={() => navigate(`/proposta/${p.slug}`)}>
                      Ver
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1" onClick={() => {
                      navigator.clipboard.writeText(`${window.location.origin}/proposta/${p.slug}`);
                      toast.success("Link copiado!");
                    }}>
                      <Copy className="w-3 h-3 mr-1" /> Link
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProposalAdmin;
