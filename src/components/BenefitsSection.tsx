import { Crosshair, TrendingUp, Briefcase, HeartHandshake, Cpu, Layers } from "lucide-react";

const benefits = [
  { icon: Crosshair, title: "Design Estratégico", desc: "Cada elemento visual é pensado para comunicar e converter, não apenas enfeitar." },
  { icon: TrendingUp, title: "Foco em Conversão", desc: "Sites e materiais otimizados para gerar leads, vendas e resultados mensuráveis." },
  { icon: Briefcase, title: "Soluções Reais", desc: "Entregamos projetos que resolvem problemas reais do seu negócio." },
  { icon: HeartHandshake, title: "Atendimento Próximo", desc: "Comunicação direta e acompanhamento dedicado em cada etapa do projeto." },
  { icon: Cpu, title: "Tecnologia Aplicada", desc: "Ferramentas modernas, automações e infraestrutura na AWS que aceleram seus processos." },
  { icon: Layers, title: "Produtos Escaláveis", desc: "Sistemas SaaS próprios prontos para potencializar seus resultados comerciais." },
];

const BenefitsSection = () => {
  return (
    <section className="py-16 sm:py-24 lg:py-32 relative">
      <div className="container mx-auto px-5 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-16">
          <span className="text-primary text-xs sm:text-sm font-semibold uppercase tracking-widest">Diferenciais</span>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mt-3 sm:mt-4 mb-4 sm:mb-6">
            Por que escolher a{" "}
            <span className="text-gradient">Studio On?</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {benefits.map((b) => (
            <div
              key={b.title}
              className="group text-center glass rounded-2xl p-6 sm:p-8 hover:border-primary/30 transition-all duration-300 hover:-translate-y-1"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 sm:mb-5 group-hover:bg-primary/20 transition-colors">
                <b.icon className="w-7 h-7 sm:w-8 sm:h-8 text-primary" />
              </div>
              <h3 className="font-display font-bold text-base sm:text-lg mb-2 sm:mb-3">{b.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{b.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BenefitsSection;
