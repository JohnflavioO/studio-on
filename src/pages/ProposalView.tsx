import { useParams, useNavigate } from "react-router-dom";
import { getProposalBySlug, trackProposalView, trackProposalEvent, Proposal } from "@/lib/proposals";
import { Button } from "@/components/ui/button";
import { Check, MessageCircle, ArrowRight, Download, Copy, Calendar, Info, Target, Layout, ShieldCheck, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const ProposalView = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setHasSession(!!session);
    });
  }, []);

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

  const logoUrl = "https://rmetppilvfrxosvxzhgj.supabase.co/storage/v1/object/public/message-attachments/3e1d0f68-ae64-48e7-9c04-34eb6dc6a30d/1776024336566_zeobqk_Logomarca_Studio_On_site.png";

  return (
    <div className={`min-h-screen bg-background text-foreground transition-opacity duration-1000 ${isLoaded ? 'opacity-100' : 'opacity-0'} print:bg-white print:text-black`}>
      <style>
        {`
          @media print {
            @page {
              margin: 0;
              size: A4 portrait;
            }
            html, body {
              background: white !important;
              color: black !important;
              margin: 0;
              padding: 0;
              font-family: 'Inter', sans-serif !important;
            }
            .font-display {
              font-family: 'Space Grotesk', sans-serif !important;
            }
            .no-print {
              display: none !important;
            }
            .print-only {
              display: block !important;
            }
            .page {
              padding: 1.5cm;
              width: 210mm;
              min-height: 297mm;
              position: relative;
              page-break-after: always;
              box-sizing: border-box;
              display: flex;
              flex-direction: column;
              background-color: white !important;
              color: black !important;
            }
            .page:last-child {
              page-break-after: auto;
              min-height: 0;
              height: auto;
            }
            .content-block {
              break-inside: avoid;
              margin-bottom: 2rem;
            }
            .text-gradient {
              background: none !important;
              -webkit-text-fill-color: initial !important;
              color: black !important;
              font-weight: bold;
            }
            h1, h2, h3 {
              page-break-after: avoid;
            }
            .grid {
              display: grid !important;
            }
          }
          .print-only {
            display: none;
          }
        `},search:
      </style>

      {/* Glow effects - Hidden in print */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none no-print">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full" />
        <div className="absolute top-[40%] -right-[10%] w-[30%] h-[50%] bg-accent/10 blur-[100px] rounded-full" />
      </div>

      {/* Floating Actions - Hidden in print */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-3 no-print z-50">
        <Button size="icon" variant="secondary" title="Copiar link" className="rounded-full glass-strong glow-border shadow-lg" onClick={copyLink}>
          <Copy className="w-5 h-5" />
        </Button>
        <Button size="icon" variant="secondary" title="Exportar PDF" className="rounded-full glass-strong glow-border shadow-lg" onClick={downloadPDF}>
          <Download className="w-5 h-5" />
        </Button>
      </div>

      <div className="no-print">
        <header className="container mx-auto py-8 flex flex-col md:flex-row justify-between items-center gap-6 border-b border-border/50 px-6">
          <div className="flex items-center gap-4">
            {hasSession && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="gap-2 text-muted-foreground hover:text-primary transition-colors no-print"
                onClick={() => navigate('/admin/propostas')}
              >
                <ArrowLeft className="w-4 h-4" />
                Voltar ao Dashboard
              </Button>
            )}
            <img 
              src={logoUrl} 
              alt="Studio On Design"
              className="h-10 w-auto"
            />
          </div>
          <div className="flex flex-col items-center md:items-end gap-1">
            <div className="text-xs font-medium px-3 py-1 bg-primary/10 text-primary border border-primary/20 rounded-full uppercase tracking-wider">
              Proposta Exclusiva
            </div>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-1 opacity-70">
              <Calendar className="w-3 h-3" />
              {new Date(proposal.created_at).toLocaleDateString('pt-BR')}
            </div>
          </div>
        </header>

        <main className="container mx-auto px-6 py-12 md:py-20 max-w-5xl">
          {/* ... existing main content ... */}
          <div className="space-y-6 mb-16 animate-fade-in">
            <p className="text-primary font-medium tracking-[0.2em] uppercase">Preparado para {proposal.client_name}</p>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-tight">
              Proposta de <span className="text-gradient">{proposal.service_type}</span>
            </h1>
            {proposal.short_summary && (
              <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl leading-relaxed italic border-l-4 border-primary pl-6 py-2">
                {proposal.short_summary}
              </p>
            )}
          </div>

          {proposal.project_images && proposal.project_images.length > 0 && (
            <section className="space-y-8 mb-20">
              <h3 className="text-2xl font-bold flex items-center gap-3">
                <Layout className="w-6 h-6 text-primary" />
                Prévia visual do projeto
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-4 lg:col-span-3 aspect-video md:aspect-[21/9] rounded-2xl overflow-hidden shadow-2xl group border border-border/50">
                  <img 
                    src={proposal.project_images[0]} 
                    alt="Principal" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-1 gap-4 lg:col-span-1">
                  {proposal.project_images.slice(1, 5).map((img, idx) => (
                    <div key={idx} className="aspect-square rounded-xl overflow-hidden border border-border/50 shadow-lg group">
                      <img 
                        src={img} 
                        alt={`Secundária ${idx + 1}`} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="md:col-span-2 space-y-16">
              {proposal.project_objective && (
                <section className="space-y-6">
                  <h3 className="text-2xl font-bold flex items-center gap-3">
                    <Target className="w-6 h-6 text-primary" />
                    Objetivo do projeto
                  </h3>
                  <div className="glass p-8 rounded-2xl border-l-4 border-primary">
                    <p className="text-lg leading-relaxed text-muted-foreground whitespace-pre-wrap">
                      {proposal.project_objective}
                    </p>
                  </div>
                </section>
              )}

              {proposal.detailed_description && (
                <section className="space-y-6">
                  <h3 className="text-2xl font-bold flex items-center gap-3">
                    <Info className="w-6 h-6 text-primary" />
                    Descrição detalhada
                  </h3>
                  <div className="prose prose-invert max-w-none text-muted-foreground">
                    <p className="text-lg leading-relaxed whitespace-pre-wrap">
                      {proposal.detailed_description}
                    </p>
                  </div>
                </section>
              )}

              <section className="space-y-8">
                <h3 className="text-2xl font-bold flex items-center gap-3">
                  <ShieldCheck className="w-6 h-6 text-primary" />
                  O que está incluso
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {proposal.items.map((item) => (
                    <div key={item.id} className={`flex items-start gap-4 p-5 rounded-2xl border transition-all duration-300 ${item.included ? 'bg-card/30 border-border/50 hover:border-primary/30' : 'opacity-40 grayscale border-transparent no-print'}`}>
                      <div className={`mt-1 w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${item.included ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
                        <Check className="w-4 h-4" />
                      </div>
                      <div>
                        <p className={`font-bold ${item.included ? 'text-foreground' : 'text-muted-foreground line-through'}`}>{item.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {(proposal.additional_notes || proposal.observations) && (
                <section className="space-y-6">
                  <h3 className="text-2xl font-bold flex items-center gap-3">
                    <Info className="w-6 h-6 text-primary" />
                    Observações importantes
                  </h3>
                  <div className="glass-strong p-8 rounded-2xl border border-primary/20 bg-primary/5">
                    <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                      {proposal.additional_notes || proposal.observations}
                    </p>
                  </div>
                </section>
              )}
            </div>

            <div className="space-y-8">
              <div className="glass-strong p-8 rounded-3xl glow-border-lg border-primary/20 sticky top-12 shadow-2xl">
                <h3 className="text-xl font-bold mb-8 border-b border-border/50 pb-4">Investimento</h3>
                <div className="space-y-8">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs text-muted-foreground uppercase tracking-widest font-bold">
                      <span>Implantação</span>
                      <span className="bg-primary/10 text-primary px-2 py-0.5 rounded">Pagamento Único</span>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-primary">R$</span>
                      <span className="text-5xl font-extrabold tracking-tighter">{proposal.setup_fee}</span>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-border/50 space-y-2">
                    <div className="flex justify-between items-center text-xs text-muted-foreground uppercase tracking-widest font-bold">
                      <span>Mensalidade</span>
                      <span className="bg-primary/10 text-primary px-2 py-0.5 rounded">Recorrente</span>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-primary">R$</span>
                      <span className="text-5xl font-extrabold tracking-tighter">{proposal.monthly_fee}</span>
                    </div>
                  </div>

                  <div className="space-y-4 pt-4">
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
                </div>
              </div>
            </div>
          </div>
        </main>

        <footer className="container mx-auto py-12 px-6 border-t border-border/50 text-center mt-20">
          <div className="flex flex-col items-center gap-4">
            <img src={logoUrl} alt="Studio On" className="h-6 w-auto opacity-50 grayscale" />
            <p className="text-muted-foreground text-sm">© {new Date().getFullYear()} Studio On - Todos os direitos reservados.</p>
          </div>
        </footer>
      </div>

      {/* Dedicated Print Layout */}
      <div className="print-only">
        {/* Página 1: Capa */}
        <div className="page justify-center text-center">
          <div className="absolute top-12 left-1/2 -translate-x-1/2">
            <img src={logoUrl} alt="Studio On" className="h-12 w-auto brightness-0" />
          </div>
          <div className="space-y-8">
            <p className="text-sm font-bold tracking-[0.3em] uppercase opacity-60">Proposta Comercial</p>
            <h1 className="text-6xl font-display font-bold tracking-tighter leading-[0.9] uppercase">
              {proposal.service_type}
            </h1>
            <div className="w-24 h-1 bg-black mx-auto"></div>
            <div className="space-y-2">
              <p className="text-xl font-medium">Preparado exclusivamente para:</p>
              <p className="text-4xl font-bold">{proposal.client_name}</p>
            </div>
            {proposal.short_summary && (
              <p className="text-lg text-gray-600 max-w-xl mx-auto mt-12 leading-relaxed">
                {proposal.short_summary}
              </p>
            )}
          </div>
          <div className="absolute bottom-12 left-12 right-12 flex justify-between items-end border-t border-gray-100 pt-8">
            <div className="text-left text-xs space-y-1">
              <p className="font-bold">STUDIO ON DESIGN</p>
              <p>Comercial: +55 (11) 9....</p>
            </div>
            <div className="text-right text-xs">
              <p>{new Date(proposal.created_at).toLocaleDateString('pt-BR')}</p>
            </div>
          </div>
        </div>

        {/* Página 2: Imagens */}
        {proposal.project_images && proposal.project_images.length > 0 && (
          <div className="page">
            <h2 className="text-2xl font-display font-bold mb-8 uppercase tracking-widest border-b-2 border-black pb-4">Conceito Visual</h2>
            <div className="grid grid-cols-2 gap-4 flex-grow content-start">
              <div className="col-span-2 aspect-[16/7] overflow-hidden rounded-sm bg-gray-50 border border-gray-100">
                <img src={proposal.project_images[0]} alt="Ref 1" className="w-full h-full object-cover" />
              </div>
              {proposal.project_images.slice(1, 5).map((img, idx) => (
                <div key={idx} className="aspect-[4/3] overflow-hidden rounded-sm bg-gray-50 border border-gray-100">
                  <img src={img} alt={`Ref ${idx + 2}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
            <div className="mt-8 text-xs text-gray-400 italic">
              * Imagens de referência para visualização do potencial estético e funcional do projeto.
            </div>
          </div>
        )}

        {/* Página 3: Objetivo + Recebíveis */}
        {(proposal.project_objective || proposal.detailed_description) && (
          <div className="page">
            <h2 className="text-2xl font-display font-bold mb-10 uppercase tracking-widest border-b-2 border-black pb-4">Estratégia & Entrega</h2>
            
            <div className="space-y-12">
              {proposal.project_objective && (
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500">Objetivo Estratégico</h3>
                  <p className="text-xl leading-relaxed font-medium font-display">
                    {proposal.project_objective}
                  </p>
                </div>
              )}

              {proposal.detailed_description && (
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500">O que você vai receber</h3>
                  <div className="grid grid-cols-1 gap-6">
                    <div className="bg-gray-50 p-8 border-l-4 border-black">
                      <p className="whitespace-pre-wrap leading-relaxed">
                        {proposal.detailed_description}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Página 4: Inclusos + Obs */}
        {(proposal.items.some(i => i.included) || proposal.additional_notes || proposal.observations) && (
          <div className="page">
            <h2 className="text-2xl font-display font-bold mb-10 uppercase tracking-widest border-b-2 border-black pb-4">Escopo do Projeto</h2>
            
            <div className="flex-grow">
              <div className="grid grid-cols-2 gap-x-12 gap-y-6">
                {proposal.items.filter(i => i.included).map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3 border-b border-gray-100 pb-3">
                    <Check className="w-4 h-4 mt-1 flex-shrink-0" />
                    <span className="font-medium text-sm">{item.text}</span>
                  </div>
                ))}
              </div>

              {(proposal.additional_notes || proposal.observations) && (
                <div className="mt-16 space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500">Observações Importantes</h3>
                  <div className="text-sm bg-gray-50 p-6 rounded-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {proposal.additional_notes || proposal.observations}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Página 5: Investimento */}
        <div className="page justify-center items-center text-center">
          <div className="space-y-16 w-full max-w-2xl">
            <h2 className="text-3xl font-display font-bold uppercase tracking-[0.2em]">Investimento</h2>
            
            <div className="grid grid-cols-1 gap-12">
              <div className="p-12 border-2 border-black rounded-3xl relative overflow-hidden bg-white">
                <div className="absolute top-0 right-0 bg-black text-white px-6 py-2 text-xs font-bold uppercase tracking-widest">
                  Setup
                </div>
                <p className="text-sm font-bold uppercase tracking-widest mb-4 opacity-60">Implantação Única</p>
                <div className="flex justify-center items-baseline gap-2">
                  <span className="text-3xl font-bold font-display">R$</span>
                  <span className="text-7xl font-display font-black tracking-tighter">{proposal.setup_fee}</span>
                </div>
              </div>

              <div className="p-12 border-2 border-gray-100 rounded-3xl relative overflow-hidden bg-gray-50">
                <div className="absolute top-0 right-0 bg-gray-200 text-black px-6 py-2 text-xs font-bold uppercase tracking-widest">
                  Recorrente
                </div>
                <p className="text-sm font-bold uppercase tracking-widest mb-4 opacity-60">Manutenção & Suporte</p>
                <div className="flex justify-center items-baseline gap-2">
                  <span className="text-3xl font-bold font-display">R$</span>
                  <span className="text-7xl font-display font-black tracking-tighter">{proposal.monthly_fee}</span>
                  <span className="text-xl font-bold text-gray-400">/mês</span>
                </div>
                
                <div className="mt-8 flex justify-center gap-8 text-xs font-bold uppercase opacity-60">
                  <span className="flex items-center gap-1"><Check className="w-3 h-3" /> Hospedagem</span>
                  <span className="flex items-center gap-1"><Check className="w-3 h-3" /> Suporte</span>
                  <span className="flex items-center gap-1"><Check className="w-3 h-3" /> Evolução</span>
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-12">
              <p className="text-lg font-bold">Próximos passos:</p>
              <p className="text-sm text-gray-500 max-w-md mx-auto">
                Para iniciar o projeto, confirme o aceite desta proposta via WhatsApp. 
                O faturamento será realizado após a confirmação.
              </p>
            </div>
          </div>
          
          <div className="absolute bottom-12 text-xs font-bold tracking-widest opacity-40">
            STUDIO ON DESIGN — PROPOSTA DE {proposal.service_type.toUpperCase()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProposalView;
