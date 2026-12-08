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
    <section aria-labelledby="por-que" className="pb-20 sm:pb-28 lg:pb-36">
      <div className="site-container">
        <h2 id="por-que" className="site-eyebrow" data-reveal>
          Por que escolher a Studio On
        </h2>
        <ul className="mt-8 grid border-t border-foreground/15 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((b, i) => (
            <li
              key={b.title}
              className="flex gap-4 border-b border-foreground/15 py-7 sm:pr-8"
              data-reveal
              style={{ ["--reveal-delay" as string]: `${(i % 3) * 70}ms` }}
            >
              <b.icon className="mt-1 h-5 w-5 shrink-0 text-primary" />
              <div>
                <h3 className="font-heading text-lg font-bold tracking-tight">{b.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{b.desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default BenefitsSection;
