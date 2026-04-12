import { Button } from "@/components/ui/button";
import { ArrowRight, BarChart3, Users, Star, Repeat, Gift, TrendingUp, Target, Zap } from "lucide-react";

const products = [
  {
    name: "PRO CRM",
    tagline: "Sistema comercial inteligente",
    desc: "Organize vendas, acompanhe propostas e gerencie todo o funil comercial da sua empresa em um único sistema profissional.",
    color: "from-blue-500 to-cyan-400",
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
    name: "FidelizaPRO",
    tagline: "Plataforma de fidelização de clientes",
    desc: "Crie programas de pontos, clube de vantagens e campanhas de recompra para transformar clientes em fãs da sua marca.",
    color: "from-violet-500 to-purple-400",
    benefits: [
      { icon: Star, text: "Programa de pontos" },
      { icon: Gift, text: "Clube de vantagens" },
      { icon: Repeat, text: "Campanhas de recompra" },
      { icon: Zap, text: "Automação de relacionamento" },
    ],
    audience: "Para empresas que querem aumentar retenção, recompra e fidelização de clientes.",
    cta: "Conhecer FidelizaPRO",
  },
];

const ProductsSection = () => {
  return (
    <section id="produtos" className="py-24 lg:py-32 relative">
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/3 blur-[150px]" />
      </div>
      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-primary text-sm font-semibold uppercase tracking-widest">Produtos SaaS</span>
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold mt-4 mb-6">
            Nossas <span className="text-gradient">soluções próprias</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Sistemas comerciais prontos para usar, desenvolvidos pela Studio On Design para escalar resultados do seu negócio.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {products.map((p) => (
            <div key={p.name} className="group glass rounded-3xl overflow-hidden hover:border-primary/30 transition-all duration-500 hover:-translate-y-2">
              {/* Gradient bar */}
              <div className={`h-1 bg-gradient-to-r ${p.color}`} />
              
              <div className="p-8 lg:p-10">
                <div className="mb-6">
                  <h3 className="font-display text-2xl md:text-3xl font-bold mb-2">{p.name}</h3>
                  <p className="text-primary font-medium text-sm">{p.tagline}</p>
                </div>

                <p className="text-muted-foreground leading-relaxed mb-8">{p.desc}</p>

                <div className="grid grid-cols-2 gap-4 mb-8">
                  {p.benefits.map((b) => (
                    <div key={b.text} className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <b.icon className="w-4 h-4 text-primary" />
                      </div>
                      <span className="text-sm font-medium">{b.text}</span>
                    </div>
                  ))}
                </div>

                <div className="bg-secondary/50 rounded-xl p-4 mb-8">
                  <p className="text-sm text-muted-foreground">
                    <span className="font-semibold text-foreground">Ideal para:</span> {p.audience}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button variant="hero" size="lg" className="flex-1" asChild>
                    <a href="https://wa.me/5585999132494?text=Olá, quero saber mais sobre o {p.name}" target="_blank" rel="noopener">
                      {p.cta}
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </Button>
                  <Button variant="hero-outline" size="lg" asChild>
                    <a href="https://wa.me/5585999132494?text=Olá, gostaria de uma demonstração do {p.name}" target="_blank" rel="noopener">
                      Demonstração
                    </a>
                  </Button>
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
