import { Search, Compass, PenTool, Code2, Rocket } from "lucide-react";

const steps = [
  { icon: Search, title: "Diagnóstico", desc: "Entendemos seu negócio, objetivos, público e mercado para traçar o caminho certo." },
  { icon: Compass, title: "Estratégia", desc: "Definimos posicionamento, estrutura e direcionamento criativo do projeto." },
  { icon: PenTool, title: "Criação", desc: "Design, identidade visual, layouts e conteúdo com foco em resultado." },
  { icon: Code2, title: "Desenvolvimento", desc: "Implementação técnica com qualidade, performance e responsividade." },
  { icon: Rocket, title: "Entrega & Evolução", desc: "Lançamento, acompanhamento e otimização contínua do projeto." },
];

const ProcessSection = () => {
  return (
    <section id="processo" className="py-16 sm:py-24 lg:py-32 relative">
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>
      <div className="container mx-auto px-5 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-16">
          <span className="text-primary text-xs sm:text-sm font-semibold uppercase tracking-widest">Processo</span>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mt-3 sm:mt-4 mb-4 sm:mb-6">
            Como <span className="text-gradient">trabalhamos</span>
          </h2>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-primary/50 via-primary/20 to-transparent hidden md:block" />
            <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-primary/50 via-primary/20 to-transparent md:hidden" />

            <div className="space-y-6 sm:space-y-8 md:space-y-12">
              {steps.map((step, i) => (
                <div key={step.title} className={`relative flex items-start gap-4 sm:gap-6 md:gap-0 ${i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"}`}>
                  {/* Content */}
                  <div className={`flex-1 md:w-1/2 ${i % 2 === 0 ? "md:pr-12 md:text-right" : "md:pl-12"}`}>
                    <div className="glass rounded-2xl p-4 sm:p-6 hover:border-primary/30 transition-all duration-300 ml-10 sm:ml-14 md:ml-0">
                      <div className={`flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3 ${i % 2 === 0 ? "md:flex-row-reverse" : ""}`}>
                        <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-md">
                          0{i + 1}
                        </span>
                        <h3 className="font-display font-bold text-base sm:text-lg">{step.title}</h3>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
                    </div>
                  </div>

                  {/* Center dot - desktop */}
                  <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-gradient-primary items-center justify-center z-10">
                    <step.icon className="w-5 h-5 text-primary-foreground" />
                  </div>

                  {/* Left dot - mobile */}
                  <div className="md:hidden absolute left-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-primary flex items-center justify-center z-10">
                    <step.icon className="w-4 h-4 sm:w-5 sm:h-5 text-primary-foreground" />
                  </div>

                  {/* Spacer for other side */}
                  <div className="hidden md:block flex-1 md:w-1/2" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProcessSection;
