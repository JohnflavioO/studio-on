import { Button } from "@/components/ui/button";
import { Palette, Globe, TrendingUp, Cpu, ArrowRight } from "lucide-react";

const services = [
  {
    icon: Palette,
    title: "Identidade Visual",
    desc: "Logotipos, paletas, tipografia e manual de marca completo. Construímos a personalidade visual que faz sua empresa ser lembrada.",
    features: ["Logotipo profissional", "Manual de marca", "Papelaria digital", "Redes sociais"],
  },
  {
    icon: Globe,
    title: "Criação de Sites",
    desc: "Sites institucionais, landing pages e e-commerces com design premium, otimizados para conversão e performance.",
    features: ["Design responsivo", "SEO otimizado", "Alta performance", "Painel administrativo"],
  },
  {
    icon: TrendingUp,
    title: "Tráfego Pago",
    desc: "Campanhas estratégicas no Google Ads e Meta Ads para atrair clientes qualificados e aumentar suas vendas.",
    features: ["Google Ads", "Meta Ads", "Remarketing", "Relatórios mensais"],
  },
  {
    icon: Cpu,
    title: "Soluções Digitais",
    desc: "Automações, CRM, sistemas de fidelização e ferramentas digitais sob medida para escalar seu negócio.",
    features: ["Automação", "CRM comercial", "Fidelização", "Integrações"],
  },
];

const ServicesSection = () => {
  return (
    <section id="servicos" className="py-16 sm:py-24 lg:py-32 relative">
      <div className="absolute inset-0">
        <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] rounded-full bg-primary/3 blur-[150px]" />
      </div>
      <div className="container mx-auto px-5 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-16">
          <span className="text-primary text-xs sm:text-sm font-semibold uppercase tracking-widest">Serviços</span>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mt-3 sm:mt-4 mb-4 sm:mb-6">
            O que <span className="text-gradient">fazemos por você</span>
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg">
            Soluções completas para posicionar, vender e escalar sua presença digital.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {services.map((s) => (
            <div
              key={s.title}
              className="group glass rounded-2xl p-5 sm:p-8 hover:border-primary/30 transition-all duration-300 hover:-translate-y-1"
            >
              <div className="flex items-start gap-4 sm:gap-5">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-primary flex items-center justify-center shrink-0">
                  <s.icon className="w-6 h-6 sm:w-7 sm:h-7 text-primary-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display text-lg sm:text-xl font-bold mb-2 sm:mb-3">{s.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-3 sm:mb-4">{s.desc}</p>
                  <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-4 sm:mb-5">
                    {s.features.map((f) => (
                      <span key={f} className="text-[11px] sm:text-xs px-2.5 sm:px-3 py-1 rounded-full bg-primary/10 text-primary font-medium">
                        {f}
                      </span>
                    ))}
                  </div>
                  <Button variant="ghost" size="sm" className="text-primary hover:text-primary p-0 h-auto min-h-[44px] sm:min-h-0" asChild>
                    <a href="#contato">
                      Solicitar orçamento <ArrowRight className="w-4 h-4" />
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

export default ServicesSection;
