import { useParams } from "react-router-dom";
import { getProposalBySlug, trackProposalView, trackProposalEvent, Proposal } from "@/lib/proposals";
import { Button } from "@/components/ui/button";
import { Check, CreditCard, MessageCircle, ArrowRight, Download, Copy } from "lucide-react";
import { toast } from "sonner";
import { useEffect, useState } from "react";

const ProposalView = () => {
  const { slug } = useParams();
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchProposal = async () => {
      if (slug) {
        try {
          const data = await getProposalBySlug(slug);
          if (data) {
            setProposal(data as unknown as Proposal);
            setIsLoaded(true);
            trackProposalView(data.id);
          } else {
            setNotFound(true);
          }
        } catch (error) {
          console.error("Error fetching proposal:", error);
          setNotFound(true);
        }
      }
    };
    fetchProposal();
  }, [slug]);

  if (notFound) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold">404</h1>
          <p className="text-muted-foreground">Proposta não encontrada.</p>
          <Button variant="outline" onClick={() => window.location.href = '/'}>Voltar para o site</Button>
        </div>
      </div>
    );
  }

  if (!proposal) {
    return <div className="min-h-screen flex items-center justify-center">Carregando...</div>;
  }

  const copyLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    toast.success("Link copiado para a área de transferência!");
  };

  const downloadPDF = () => {
    window.print();
  };

  const handleAction = (type: string, url: string) => {
    trackProposalEvent(proposal.id, type);
    window.open(url, '_blank');
  };

  return (
    <div className={`min-h-screen bg-background text-foreground transition-opacity duration-1000 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}>
      {/* Glow effects */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full" />
        <div className="absolute top-[40%] -right-[10%] w-[30%] h-[50%] bg-accent/10 blur-[100px] rounded-full" />
      </div>

      {/* Floating Actions (Internal) */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-3 print:hidden">
        <Button size="icon" variant="secondary" className="rounded-full glass-strong glow-border shadow-lg" onClick={copyLink}>
          <Copy className="w-5 h-5" />
        </Button>
        <Button size="icon" variant="secondary" className="rounded-full glass-strong glow-border shadow-lg" onClick={downloadPDF}>
          <Download className="w-5 h-5" />
        </Button>
      </div>

      <header className="container mx-auto py-8 flex justify-between items-center border-b border-border/50 px-6">
        <div className="flex items-center gap-3">
          <img 
            src="https://rmetppilvfrxosvxzhgj.supabase.co/storage/v1/object/public/message-attachments/3e1d0f68-ae64-48e7-9c04-34eb6dc6a30d/1776024336566_zeobqk_Logomarca_Studio_On_site.png" 
            alt="Studio On Design"
            className="h-10 w-auto"
          />
        </div>
        <div className="text-xs font-medium px-3 py-1 bg-primary/10 text-primary border border-primary/20 rounded-full animate-pulse uppercase tracking-wider">
          Proposta Exclusiva
        </div>
      </header>

      <main className="container mx-auto px-6 py-16 md:py-24 max-w-5xl">
        {/* Hero Section */}
        <div className="space-y-6 mb-20 animate-fade-in">
          <p className="text-primary font-medium tracking-[0.2em] uppercase">Preparado para {proposal.client_name}</p>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-tight">
            Proposta de <span className="text-gradient">{proposal.service_type}</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl leading-relaxed">
            {proposal.description}
          </p>
        </div>

        {/* Content Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-12">
            {/* What's Included */}
            <section className="space-y-6">
              <h3 className="text-2xl font-bold flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-sm">01</span>
                O que está incluso
              </h3>
              <div className="grid grid-cols-1 gap-3">
                {proposal.items.map((item) => (
                  <div key={item.id} className={`flex items-start gap-4 p-4 rounded-xl border transition-all duration-300 ${item.included ? 'bg-card/50 border-border/50' : 'opacity-40 grayscale border-transparent'}`}>
                    <div className={`mt-1 w-5 h-5 rounded-full flex items-center justify-center ${item.included ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
                      <Check className="w-3 h-3" />
                    </div>
                    <div>
                      <p className={`font-medium ${item.included ? 'text-foreground' : 'text-muted-foreground line-through'}`}>{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Differential */}
            <section className="space-y-6">
              <h3 className="text-2xl font-bold flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-sm">02</span>
                Diferencial Estratégico
              </h3>
              <div className="glass p-8 rounded-2xl glow-border">
                <p className="text-lg leading-relaxed text-muted-foreground italic">
                  "Nosso foco não é apenas entregar um serviço, mas construir uma vantagem competitiva digital para a {proposal.client_company_name}. Utilizamos as mesmas tecnologias de gigantes do SaaS para garantir performance e escalabilidade."
                </p>
              </div>
            </section>

            {/* Observations */}
            {proposal.observations && (
              <section className="space-y-4">
                <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Observações Adicionais</h4>
                <p className="text-muted-foreground">{proposal.observations}</p>
              </section>
            )}
          </div>

          {/* Pricing Sidebar */}
          <div className="space-y-8">
            <div className="glass-strong p-8 rounded-3xl glow-border-lg border-primary/20 sticky top-12">
              <h3 className="text-xl font-bold mb-6">Investimento</h3>
              
              <div className="space-y-6">
                <div>
                  <p className="text-sm text-muted-foreground mb-1 uppercase tracking-wider">Implantação</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-primary">R$</span>
                    <span className="text-5xl font-extrabold tracking-tighter">{proposal.setup_fee}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">Pagamento único inicial</p>
                </div>

                <div className="pt-6 border-t border-border">
                  <p className="text-sm text-muted-foreground mb-1 uppercase tracking-wider">Mensalidade</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-primary">R$</span>
                    <span className="text-5xl font-extrabold tracking-tighter">{proposal.monthly_fee}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">Suporte e evolução contínua</p>
                </div>

                <div className="space-y-3 pt-8">
                  {proposal.stripe_link && (
                    <Button 
                      className="w-full h-14 text-lg font-bold bg-gradient-primary hover:shadow-lg hover:shadow-primary/20 transition-all group"
                      onClick={() => handleAction('click_stripe', proposal.stripe_link)}
                    >
                      Contratar agora
                      <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  )}
                  
                  <Button 
                    variant="outline" 
                    className="w-full h-14 text-lg font-bold border-border/50 hover:bg-secondary/50"
                    onClick={() => proposal.whatsapp_link && handleAction('click_whatsapp', proposal.whatsapp_link)}
                  >
                    <MessageCircle className="mr-2 w-5 h-5" />
                    Falar no WhatsApp
                  </Button>
                </div>

                {proposal.stripe_link && (
                  <div className="flex items-center justify-center gap-2 text-[10px] text-muted-foreground uppercase tracking-[0.2em] mt-4">
                    <CreditCard className="w-3 h-3" />
                    Pagamento Seguro via Stripe
                  </div>
                )}
              </div>
            </div>

            {/* Anchoring / Comparison */}
            <div className="bg-secondary/30 border border-border/50 p-6 rounded-2xl text-center">
              <p className="text-xs text-muted-foreground uppercase tracking-widest mb-2">Valor de Mercado Estimado</p>
              <p className="text-xl font-bold line-through opacity-40 mb-1">R$ {(parseFloat(proposal.setup_fee.replace('.','').replace(',','.')) * 1.8).toLocaleString('pt-BR')}</p>
              <p className="text-xs text-primary font-medium">Economia de 45% com Studio On</p>
            </div>
          </div>
        </div>
      </main>

      <footer className="container mx-auto py-12 px-6 border-t border-border/50 text-center mt-20">
        <p className="text-muted-foreground text-sm">
          © {new Date().getFullYear()} Studio On - Todos os direitos reservados.
        </p>
      </footer>
    </div>
  );
};

export default ProposalView;
