import { Button } from "@/components/ui/button";
import { ArrowRight, BarChart3, Users, Star, Repeat, Gift, TrendingUp, Target, Zap, Wallet, PieChart, MessageSquare, Bot, Share2, ClipboardCheck } from "lucide-react";

const products = [
  {
    name: "PRO CRM",
    tagline: "Sistema comercial inteligente",
    desc: "Organize vendas, acompanhe propostas e gerencie todo o funil comercial da sua empresa em um único sistema profissional.",
    color: "from-primary to-primary/60",
    benefits: [
      { icon: BarChart3, text: "Funil de vendas visual" },
      { icon: Users, text: "Gestão de clientes e leads" },
      { icon: Target, text: "Propostas e follow-ups" },
      { icon: TrendingUp, text: "Relatórios e métricas" },
    ],
    audience: "Para equipes comerciais e empresas que precisam organizar processos de venda.",
    cta: "Conhecer PRO CRM",
  },
  {
    name: "FlowChat IA",
    tagline: "Atendimento Inteligente para Empresas Modernas",
    desc: "Sua empresa operando 24/7 com inteligência artificial de ponta. Automatize, qualifique e distribua leads sem perder o toque humano.",
    color: "from-blue-500 to-cyan-400",
    link: "https://flowchat-ia.lovable.app",
    benefits: [
      { icon: Bot, text: "IA atende instantaneamente 24h" },
      { icon: ClipboardCheck, text: "Qualificação inteligente" },
      { icon: Share2, text: "Distribuição para sua equipe" },
      { icon: MessageSquare, text: "Toque humano preservado" },
    ],
    audience: "Para empresas que buscam automatizar o atendimento e qualificar leads com IA.",
    cta: "Conhecer FlowChat",
  },
  {
    name: "Kontas",
    tagline: "Gestão financeira inteligente",
    desc: "Controle total do seu fluxo de caixa, contas a pagar e receber, e gestão financeira completa para o seu negócio.",
    color: "from-emerald-500 to-teal-400",
    link: "https://kontas.lovable.app",
    benefits: [
      { icon: Wallet, text: "Gestão de caixa" },
      { icon: PieChart, text: "Contas a pagar/receber" },
      { icon: TrendingUp, text: "Relatórios financeiros" },
      { icon: Target, text: "Metas de economia" },
    ],
    audience: "Para empresas que buscam controle financeiro profissional e automatizado.",
    cta: "Conhecer Kontas",
  },
];

const ProductsSection = () => {
  return (
    <section id="produtos" className="py-16 sm:py-24 lg:py-32 relative">
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] sm:w-[600px] h-[400px] sm:h-[600px] rounded-full bg-primary/3 blur-[150px]" />
      </div>
      <div className="container mx-auto px-5 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-16">
          <span className="text-primary text-xs sm:text-sm font-semibold uppercase tracking-widest">Produtos SaaS</span>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mt-3 sm:mt-4 mb-4 sm:mb-6">
            Nossas <span className="text-gradient">soluções próprias</span>
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg">
            Sistemas comerciais prontos para usar, desenvolvidos pela Studio On Design para escalar resultados do seu negócio.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {products.map((p) => (
            <div key={p.name} className="group glass rounded-2xl sm:rounded-3xl overflow-hidden hover:border-primary/30 transition-all duration-500 hover:-translate-y-2 flex flex-col">
              {/* Gradient bar */}
              <div className={`h-1 bg-gradient-to-r ${p.color}`} />
              
              <div className="p-5 sm:p-8 flex-1 flex flex-col">
                <div className="mb-4 sm:mb-6">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="font-display text-xl sm:text-2xl font-bold">{p.name}</h3>
                    {p.name === "Em Breve" && (
                      <span className="text-[10px] uppercase tracking-wider bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold shrink-0">
                        Em Breve
                      </span>
                    )}
                  </div>
                  <p className="text-primary font-medium text-xs sm:text-sm">{p.tagline}</p>
                </div>

                <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mb-6 sm:mb-8 flex-1">{p.desc}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8">
                  {p.benefits.map((b) => (
                    <div key={b.text} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <b.icon className="w-4 h-4 text-primary" />
                      </div>
                      <span className="text-xs sm:text-sm font-medium">{b.text}</span>
                    </div>
                  ))}
                </div>

                <div className="bg-secondary/50 rounded-xl p-3.5 sm:p-4 mb-6 sm:mb-8">
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    <span className="font-semibold text-foreground text-xs sm:text-sm">Ideal para:</span> {p.audience}
                  </p>
                </div>

                <div className="flex flex-col gap-3 mt-auto">
                  <Button variant="hero" size="lg" className="w-full min-h-[48px]" asChild>
                    <a href={p.link || `https://wa.me/5585999132494?text=Olá, quero saber mais sobre o ${p.name}`} target="_blank" rel="noopener">
                      {p.cta}
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </Button>
                  {p.cta !== "Em Breve" && (
                    <Button variant="hero-outline" size="lg" className="w-full min-h-[48px]" asChild>
                      <a href={p.link || `https://wa.me/5585999132494?text=Olá, gostaria de uma demonstração do ${p.name}`} target="_blank" rel="noopener">
                        Demonstração
                      </a>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProductsSection;
