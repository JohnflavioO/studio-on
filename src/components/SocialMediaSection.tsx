import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Check, ArrowUpRight, MessageCircle, Zap, Palette, Layout, Link2, Bot, Headphones, Info } from "lucide-react";
import { whatsappLink } from "@/lib/site";

// ── Fácil de atualizar ─────────────────────────────────────────────────────
const WHATSAPP_MSG = "Olá, quero contratar o plano de Social Media Design";

const STRIPE_LINKS = {
  basic: "#", // Trocar pelo link de pagamento Stripe do Basic Digital
  pro: "#", // Trocar pelo link de pagamento Stripe do Pro Digital
  automation: "#", // Trocar pelo link de pagamento Stripe da Automação na DM
  implantacao: "#", // Trocar pelo link de pagamento Stripe da implantação opcional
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
  const whatsappUrl = whatsappLink(WHATSAPP_MSG);

  return (
    <TooltipProvider delayDuration={150}>
      <section id="social-media" className="border-t border-border bg-card/50 py-20 sm:py-28 lg:py-36">
        <div className="site-container">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end mb-12 sm:mb-16">
            <div className="lg:col-span-7" data-reveal>
              <p className="site-eyebrow">Social Media Design</p>
              <h2 className="site-h2 mt-5">
                Seu perfil com <span className="site-accent">cara de marca.</span>
              </h2>
            </div>
            <p className="lg:col-span-5 text-base sm:text-lg leading-relaxed text-muted-foreground" data-reveal>
              Planos mensais para fortalecer sua presença digital com identidade, consistência e estratégia visual
              profissional.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {plans.map((plan, i) => {
              const dark = plan.featured;
              return (
                <article
                  key={plan.name}
                  className={`relative flex flex-col rounded-[1.75rem] border p-7 sm:p-10 ${
                    dark ? "border-transparent bg-[hsl(240_10%_8%)] text-white" : "border-border bg-card"
                  }`}
                  data-reveal
                  style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}
                >
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight">{plan.name}</h3>
                    {plan.badge && (
                      <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white">{plan.badge}</span>
                    )}
                  </div>

                  <div className="mt-8 flex items-baseline gap-1">
                    <span className={`text-sm ${dark ? "text-white/60" : "text-muted-foreground"}`}>R$</span>
                    <span className="font-heading text-6xl sm:text-7xl font-extrabold tracking-[-0.05em]">{plan.price}</span>
                    <span className={`text-sm ${dark ? "text-white/60" : "text-muted-foreground"}`}>,00 / mês</span>
                  </div>

                  <div
                    className={`mt-4 inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs ${
                      dark ? "bg-white/10 text-white/75" : "bg-secondary text-muted-foreground"
                    }`}
                  >
                    Implantação (opcional): <span className="font-semibold">R$ {plan.implantacao},00</span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          aria-label="Saiba mais sobre a implantação"
                          className="inline-flex items-center justify-center rounded-full opacity-70 hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                        >
                          <Info className="h-3.5 w-3.5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-[260px] text-xs leading-relaxed">
                        {IMPLANTACAO_TOOLTIP}
                      </TooltipContent>
                    </Tooltip>
                  </div>

                  <div className={`mt-8 grid gap-8 border-t pt-8 sm:grid-cols-2 ${dark ? "border-white/10" : "border-border"}`}>
                    <div>
                      <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${dark ? "text-white/50" : "text-muted-foreground"}`}>
                        Entregas semanais
                      </p>
                      <ul className="mt-4 space-y-3">
                        {plan.deliverables.map((d) => (
                          <li key={d.text} className="flex items-center gap-3 text-sm font-medium">
                            <d.icon className={`h-4 w-4 shrink-0 ${dark ? "text-[hsl(239_100%_78%)]" : "text-primary"}`} />
                            {d.text}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${dark ? "text-white/50" : "text-muted-foreground"}`}>
                        Implantação inclusa
                      </p>
                      <ul className="mt-4 space-y-3">
                        {plan.setup.map((s) => (
                          <li key={s.text} className={`flex items-center gap-3 text-sm ${dark ? "text-white/75" : "text-muted-foreground"}`}>
                            <s.icon className={`h-4 w-4 shrink-0 ${dark ? "text-[hsl(239_100%_78%)]" : "text-primary"}`} />
                            {s.text}
                          </li>
                        ))}
                        {plan.support && (
                          <li className={`flex items-center gap-3 text-sm ${dark ? "text-white/75" : "text-muted-foreground"}`}>
                            <Headphones className={`h-4 w-4 shrink-0 ${dark ? "text-[hsl(239_100%_78%)]" : "text-primary"}`} />
                            Suporte incluso
                          </li>
                        )}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-10 flex flex-col gap-3 sm:mt-auto sm:pt-10">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={
                        dark
                          ? "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-[hsl(240_10%_8%)] transition-transform hover:-translate-y-0.5"
                          : "btn-ink !min-h-[52px]"
                      }
                    >
                      <MessageCircle className="h-4 w-4" />
                      Falar com atendimento
                    </a>
                    <a
                      href={STRIPE_LINKS.implantacao}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`text-center text-sm underline-offset-4 hover:underline ${dark ? "text-white/60" : "text-muted-foreground"}`}
                    >
                      + Adicionar implantação (opcional)
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Complemento: automação */}
          <div
            className="mt-5 flex flex-col gap-5 rounded-[1.75rem] border border-border bg-card p-6 sm:flex-row sm:items-center sm:p-8"
            data-reveal
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-white">
              <Bot className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="font-heading text-xl font-bold">Automação na DM</h3>
                <span className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-semibold text-primary">+ R$ 99,00/mês</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Adicione automação no direct para agilizar respostas, capturar oportunidades e melhorar o atendimento do seu
                perfil.
              </p>
            </div>
            <a href={STRIPE_LINKS.automation} target="_blank" rel="noopener noreferrer" className="btn-line shrink-0">
              Adicionar automação
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>
    </TooltipProvider>
  );
};

export default SocialMediaSection;
