import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Check, ArrowRight, MessageCircle, Zap, Palette, Layout, Link2, Bot, Headphones, Info, Sparkles } from "lucide-react";

// ── Easy-to-update config ──────────────────────────────────────────────
const WHATSAPP_NUMBER = "5585999132494";
const WHATSAPP_MSG = "Olá, quero contratar o plano de Social Media Design";

const STRIPE_LINKS = {
  basic: "#", // Replace with Stripe payment link for Basic Digital
  pro: "#",   // Replace with Stripe payment link for Pro Digital
  automation: "#", // Replace with Stripe payment link for Automação DM
  implantacao: "#", // Replace with Stripe payment link for optional Implantação add-on
};

const IMPLANTACAO_TOOLTIP =
  "A implantação inclui a estruturação completa do perfil, com bio estratégica, links organizados e padronização visual.";

const plans = [
  {
    name: "Basic Digital",
    price: "299",
    badge: null,
    featured: false,
    implantacao: "249",
    deliverables: [
      { icon: Palette, text: "3 artes por semana" },
      { icon: Layout, text: "4 stories por semana" },
    ],
    setup: [
      { icon: Check, text: "Integração no portal" },
      { icon: Check, text: "Identidade visual no perfil" },
      { icon: Link2, text: "BIO com links estratégicos" },
    ],
    support: true,
    stripeLink: STRIPE_LINKS.basic,
  },
  {
    name: "Pro Digital",
    price: "369",
    badge: "Mais completo",
    featured: true,
    implantacao: "249",
    deliverables: [
      { icon: Palette, text: "4 artes por semana" },
      { icon: Layout, text: "5 stories por semana" },
    ],
    setup: [
      { icon: Check, text: "Integração no portal" },
      { icon: Check, text: "Identidade visual no perfil" },
      { icon: Link2, text: "BIO com links estratégicos" },
      { icon: Zap, text: "Mini site personalizado de links" },
    ],
    support: true,
    stripeLink: STRIPE_LINKS.pro,
  },
];

const SocialMediaSection = () => {
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MSG)}`;

  return (
    <TooltipProvider delayDuration={150}>
    <section id="social-media" className="py-16 sm:py-24 lg:py-32 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] rounded-full bg-primary/[0.04] blur-[180px]" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-glow/[0.03] blur-[120px]" />
      </div>

      <div className="container mx-auto px-5 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <span className="text-primary text-xs sm:text-sm font-semibold uppercase tracking-widest">
            Social Media Design
          </span>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mt-3 sm:mt-4 mb-4 sm:mb-6">
            Planos de{" "}
            <span className="text-gradient">Social Media Design</span>
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">
            Soluções mensais para fortalecer sua presença digital com identidade,
            consistência e estratégia visual profissional.
          </p>
        </div>

        {/* Plans grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 max-w-5xl mx-auto mb-10 sm:mb-14">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl sm:rounded-3xl transition-all duration-500 hover:-translate-y-1 ${
                plan.featured
                  ? "glass-strong border-primary/30 glow-border"
                  : "glass hover:border-primary/20"
              }`}
            >
              {/* Featured badge */}
              {plan.badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20">
                  <span className="bg-gradient-primary text-primary-foreground text-xs font-bold px-5 py-1.5 rounded-full shadow-lg whitespace-nowrap">
                    {plan.badge}
                  </span>
                </div>
              )}

              {/* Gradient top bar */}
              {plan.featured && (
                <div className="h-[2px] bg-gradient-primary rounded-t-3xl" />
              )}

              <div className="p-6 sm:p-8 lg:p-10">
                {/* Plan name */}
                <h3 className="font-display text-xl sm:text-2xl font-bold mb-5 sm:mb-6">
                  {plan.name}
                </h3>

                {/* Price block */}
                <div className="mb-6 sm:mb-8">
                  <div className="flex items-baseline gap-1">
                    <span className="text-muted-foreground text-sm">R$</span>
                    <span className="font-display text-4xl sm:text-5xl font-extrabold text-gradient">
                      {plan.price}
                    </span>
                    <span className="text-muted-foreground text-sm">,00</span>
                    <span className="text-muted-foreground text-sm ml-1">/ mês</span>
                  </div>
                  <div className="mt-3 inline-flex items-center gap-1.5 text-xs sm:text-[13px] text-muted-foreground/80 bg-muted/30 border border-border/50 rounded-full px-3 py-1">
                    <span>
                      Implantação{" "}
                      <span className="text-muted-foreground/70">(opcional)</span>
                      :{" "}
                      <span className="font-medium text-foreground/80">
                        R$ {plan.implantacao},00
                      </span>
                    </span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          aria-label="Saiba mais sobre a implantação"
                          className="inline-flex items-center justify-center text-muted-foreground/70 hover:text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-full"
                        >
                          <Info className="w-3.5 h-3.5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-[260px] text-xs leading-relaxed">
                        {IMPLANTACAO_TOOLTIP}
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </div>

                {/* Divider */}
                <div className="h-px bg-border/60 mb-6 sm:mb-8" />

                {/* Deliverables */}
                <div className="mb-5 sm:mb-6">
                  <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-3">
                    Entregas semanais
                  </p>
                  <div className="space-y-3">
                    {plan.deliverables.map((d) => (
                      <div key={d.text} className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <d.icon className="w-4 h-4 text-primary" />
                        </div>
                        <span className="text-sm font-medium">{d.text}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Setup items */}
                <div className="mb-5 sm:mb-6">
                  <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-3">
                    Implantação inclusa
                  </p>
                  <div className="space-y-2.5">
                    {plan.setup.map((s) => (
                      <div key={s.text} className="flex items-center gap-3">
                        <s.icon className="w-4 h-4 text-primary shrink-0" />
                        <span className="text-sm text-muted-foreground">{s.text}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Support */}
                {plan.support && (
                  <div className="flex items-center gap-3 mb-8">
                    <Headphones className="w-4 h-4 text-primary shrink-0" />
                    <span className="text-sm text-muted-foreground">
                      Suporte incluso
                    </span>
                  </div>
                )}

                {/* CTAs */}
                <div className="flex flex-col gap-3">
                  <Button
                    variant={plan.featured ? "hero" : "glow"}
                    size="lg"
                    className="w-full min-h-[52px] text-base"
                    asChild
                  >
                    <a href={plan.stripeLink} target="_blank" rel="noopener noreferrer">
                      Contratar plano
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </Button>
                  <Button
                    variant="hero-outline"
                    size="lg"
                    className="w-full min-h-[52px]"
                    asChild
                  >
                    <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="w-4 h-4" />
                      Falar com atendimento
                    </a>
                  </Button>
                  <a
                    href={STRIPE_LINKS.implantacao}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-center text-xs sm:text-sm text-muted-foreground hover:text-primary transition-colors underline-offset-4 hover:underline"
                  >
                    + Adicionar implantação (opcional)
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Automation add-on */}
        <div className="max-w-3xl mx-auto">
          <div className="glass rounded-2xl p-5 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-8 hover:border-primary/20 transition-all duration-300">
            <div className="flex items-start gap-4 flex-1">
              <div className="w-12 h-12 rounded-2xl bg-gradient-primary flex items-center justify-center shrink-0">
                <Bot className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1.5 flex-wrap">
                  <h4 className="font-display text-lg font-bold">Automação na DM</h4>
                  <span className="text-xs font-semibold px-3 py-0.5 rounded-full bg-primary/10 text-primary">
                    + R$ 99,00/mês
                  </span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Adicione automação no direct para agilizar respostas, capturar
                  oportunidades e melhorar o atendimento do seu perfil.
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="lg"
              className="w-full sm:w-auto min-h-[48px] shrink-0"
              asChild
            >
              <a href={STRIPE_LINKS.automation} target="_blank" rel="noopener noreferrer">
                Adicionar automação
                <ArrowRight className="w-4 h-4" />
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
    </TooltipProvider>
  );
};

export default SocialMediaSection;
