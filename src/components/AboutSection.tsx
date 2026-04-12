import { Target, Lightbulb, Rocket, Shield } from "lucide-react";

const pillars = [
  { icon: Target, title: "Estratégia", desc: "Cada projeto começa com diagnóstico e planejamento focado nos objetivos do seu negócio." },
  { icon: Lightbulb, title: "Design", desc: "Identidade visual e interfaces que comunicam profissionalismo e geram confiança." },
  { icon: Rocket, title: "Tecnologia", desc: "Desenvolvimento com ferramentas modernas e soluções escaláveis para o seu crescimento." },
  { icon: Shield, title: "Resultado", desc: "Foco em conversão, performance e retorno real para cada investimento." },
];

const AboutSection = () => {
  return (
    <section id="sobre" className="py-24 lg:py-32 relative">
      <div className="absolute inset-0">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-primary/3 blur-[120px]" />
      </div>
      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <span className="text-primary text-sm font-semibold uppercase tracking-widest">Quem Somos</span>
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold mt-4 mb-6 leading-tight">
              Design, posicionamento e{" "}
              <span className="text-gradient">soluções que funcionam</span>
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-6">
              A Studio On Design é uma marca digital que une criatividade, tecnologia e visão comercial. Atuamos desde 2013 construindo marcas, sites e ferramentas digitais para empresas que querem se destacar no mercado.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Mais do que entregar design, criamos experiências digitais completas — do posicionamento de marca até sistemas SaaS próprios para potencializar vendas e fidelização de clientes. Nosso diferencial é pensar em cada projeto como uma solução real de negócio.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {pillars.map((p, i) => (
              <div
                key={p.title}
                className="group glass rounded-2xl p-6 hover:border-primary/30 transition-all duration-300 hover:-translate-y-1"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <p.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">{p.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
