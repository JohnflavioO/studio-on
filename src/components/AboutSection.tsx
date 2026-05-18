import { Target, Lightbulb, Rocket, Shield } from "lucide-react";

const PHOTO_URL = "https://rmetppilvfrxosvxzhgj.supabase.co/storage/v1/object/public/message-attachments/3e1d0f68-ae64-48e7-9c04-34eb6dc6a30d/1776024005162_mjsbgt_John_site.png";

const pillars = [
  { icon: Target, title: "Estratégia", desc: "Cada projeto começa com diagnóstico e planejamento focado nos objetivos do seu negócio." },
  { icon: Lightbulb, title: "Design", desc: "Identidade visual e interfaces que comunicam profissionalismo e geram confiança." },
  { icon: Rocket, title: "Tecnologia", desc: "Desenvolvimento com ferramentas modernas e soluções escaláveis para o seu crescimento." },
  { icon: Shield, title: "Resultado", desc: "Foco em conversão, performance e retorno real para cada investimento." },
];

const AboutSection = () => {
  return (
    <section id="sobre" className="py-16 sm:py-24 lg:py-32 relative">
      <div className="absolute inset-0">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-primary/3 blur-[120px]" />
      </div>
      <div className="container mx-auto px-5 sm:px-6 lg:px-8 relative z-10">
        {/* Top: Photo + Text */}
        <div className="grid lg:grid-cols-5 gap-10 lg:gap-16 items-center mb-12 sm:mb-16">
          {/* Photo */}
          <div className="lg:col-span-2 flex justify-center">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-primary rounded-3xl opacity-20 blur-xl" />
              <div className="relative w-48 h-64 sm:w-64 sm:h-80 md:w-72 md:h-96 rounded-3xl overflow-hidden border-2 border-primary/20">
                <img
                  src={PHOTO_URL}
                  alt="John — Fundador da Studio On Design"
                  className="w-full h-full object-cover object-top"
                  loading="lazy"
                  width="288"
                  height="384"
                />
              </div>
              {/* Floating badge */}
              <div className="absolute -bottom-3 -right-3 sm:-bottom-4 sm:-right-4 glass rounded-2xl px-3 py-2 sm:px-4 sm:py-3 border-primary/20">
                <p className="text-[10px] sm:text-xs text-muted-foreground">Desde</p>
                <p className="font-display font-bold text-lg sm:text-xl text-gradient">2013</p>
              </div>
            </div>
          </div>

          {/* Text */}
          <div className="lg:col-span-3">
            <span className="text-primary text-xs sm:text-sm font-semibold uppercase tracking-widest">Quem Somos</span>
            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mt-3 sm:mt-4 mb-4 sm:mb-6 leading-tight">
              Design, posicionamento e{" "}
              <span className="text-gradient">soluções que funcionam</span>
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg leading-relaxed mb-4 sm:mb-6">
              A Studio On Design é uma empresa de tecnologia e design digital. Atuamos desde 2013 criando sites, aplicativos e sistemas comerciais para empresas que querem se destacar no mercado.
            </p>
            <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
              Além de desenvolver projetos sob medida, temos produtos SaaS próprios — como o PRO CRM e o FidelizaPRO — prontos para potencializar vendas e fidelização de clientes. Nosso diferencial é pensar em cada projeto como uma solução real de negócio.
            </p>
          </div>
        </div>

        {/* Bottom: Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {pillars.map((p, i) => (
            <div
              key={p.title}
              className="group glass rounded-2xl p-5 sm:p-6 hover:border-primary/30 transition-all duration-300 hover:-translate-y-1"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-3 sm:mb-4 group-hover:bg-primary/20 transition-colors">
                <p.icon className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-base sm:text-lg mb-2">{p.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
