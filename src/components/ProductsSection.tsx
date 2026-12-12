import { ArrowUpRight, BarChart3, Users, Target, TrendingUp, Zap, MessageSquare, Share2, Bot, CalendarCheck, Plug, ShieldCheck, Store, CreditCard, Package, Smartphone } from "lucide-react";
import { whatsappLink } from "@/lib/site";

const products = [
  {
    name: "TendiDesk",
    tagline: "Atendimento e agendamento com IA",
    desc: "WhatsApp, Instagram e chat em uma única caixa de entrada. A IA responde às dúvidas dos clientes e sua equipe marca horários sem sair da conversa.",
    accent: "#38BDF8",
    link: "https://tendidesk.com.br",
    benefits: [
      { icon: MessageSquare, text: "Caixa de entrada omnichannel" },
      { icon: Bot, text: "Agente de IA 24/7" },
      { icon: CalendarCheck, text: "Agendamento integrado" },
      { icon: Users, text: "CRM de clientes" },
    ],
    audience: "Barbearias, clínicas, salões e outros negócios de serviços.",
    cta: "Conhecer a TendiDesk",
  },
  {
    name: "Shopconect",
    tagline: "Loja online por assinatura",
    desc: "Sua loja virtual pronta para vender, sem investimento inicial em desenvolvimento. Você paga uma assinatura mensal e a gente cuida da plataforma, hospedagem e atualizações.",
    accent: "#F472B6",
    link: "https://shopconect.com.br",
    benefits: [
      { icon: Store, text: "Loja online com a sua marca" },
      { icon: Package, text: "Catálogo, estoque e pedidos" },
      { icon: CreditCard, text: "Pagamentos integrados" },
      { icon: Smartphone, text: "Pronta para o celular" },
    ],
    audience: "Lojistas, marcas e pequenos negócios que querem vender online pagando uma mensalidade.",
    cta: "Conhecer o Shopconect",
  },
  {
    name: "On Connect",
    tagline: "Conexão WhatsApp por API",
    desc: "Integre o WhatsApp ao seu sistema, CRM ou plataforma de atendimento por API, com vários números por empresa e eventos em tempo real.",
    accent: "#34D399",
    link: "https://onconnect.tendidesk.com.br",
    benefits: [
      { icon: Plug, text: "API para integradores" },
      { icon: Share2, text: "Vários números por empresa" },
      { icon: Zap, text: "Webhooks em tempo real" },
      { icon: ShieldCheck, text: "Multiempresa e seguro" },
    ],
    audience: "Software houses, CRMs e plataformas de atendimento que precisam integrar o WhatsApp.",
    cta: "Conhecer o On Connect",
  },
  {
    name: "PRO CRM",
    tagline: "Sistema comercial inteligente",
    desc: "Organize vendas, acompanhe propostas e gerencie todo o funil comercial da sua empresa em um único sistema profissional.",
    accent: "#8B89FF",
    benefits: [
      { icon: BarChart3, text: "Funil de vendas visual" },
      { icon: Users, text: "Gestão de clientes e leads" },
      { icon: Target, text: "Propostas e follow-ups" },
      { icon: TrendingUp, text: "Relatórios e métricas" },
    ],
    audience: "Equipes comerciais e empresas que precisam organizar processos de venda.",
    cta: "Falar sobre o PRO CRM",
  },
];

const ProductsSection = () => {
  return (
    <section id="produtos" className="relative bg-[hsl(240_10%_8%)] text-white py-20 sm:py-28 lg:py-36 overflow-hidden">
      <div
        className="pointer-events-none absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-[hsl(239_100%_73%)] opacity-[0.16] blur-[140px]"
        aria-hidden
      />
      <div className="site-container relative">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end mb-12 sm:mb-16">
          <div className="lg:col-span-7" data-reveal>
            <p className="site-eyebrow !text-white/55">Produtos · Ecossistema Studio On</p>
            <h2 className="site-h2 mt-5">
              Software que a gente <span className="site-accent !text-[hsl(239_100%_78%)]">cria e mantém.</span>
            </h2>
          </div>
          <p className="lg:col-span-5 text-base sm:text-lg leading-relaxed text-white/60" data-reveal>
            Plataformas prontas para usar, desenvolvidas pela Studio On Design para atender, vender, integrar e colocar o seu
            negócio no e-commerce.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {products.map((p, i) => {
            const href = p.link || whatsappLink(`Olá, quero saber mais sobre o ${p.name}`);
            return (
              <article
                key={p.name}
                className="group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-7 sm:p-8 transition-colors duration-500 hover:bg-white/[0.07]"
                data-reveal
                style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}
              >
                <div
                  className="absolute inset-x-0 top-0 h-1 origin-left scale-x-[0.25] transition-transform duration-500 group-hover:scale-x-100"
                  style={{ backgroundColor: p.accent }}
                  aria-hidden
                />
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em]" style={{ color: p.accent }}>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: p.accent }} />
                  {p.tagline}
                </div>
                <h3 className="mt-4 font-heading text-4xl sm:text-[2.6rem] font-extrabold tracking-[-0.04em]">{p.name}</h3>
                <p className="mt-4 text-[15px] leading-relaxed text-white/65">{p.desc}</p>

                <ul className="mt-7 grid gap-3 border-t border-white/10 pt-6">
                  {p.benefits.map((b) => (
                    <li key={b.text} className="flex items-center gap-3 text-sm text-white/85">
                      <b.icon className="h-4 w-4 shrink-0 text-white/45" />
                      {b.text}
                    </li>
                  ))}
                </ul>

                <p className="mt-7 text-sm text-white/50">
                  <span className="font-semibold text-white/80">Ideal para:</span> {p.audience}
                </p>

                <a
                  href={href}
                  target="_blank"
                  rel="noopener"
                  className="mt-8 inline-flex min-h-[48px] items-center justify-between gap-2 rounded-full bg-white px-6 text-sm font-semibold text-[hsl(240_10%_8%)] transition-transform duration-300 hover:-translate-y-0.5"
                >
                  {p.cta}
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ProductsSection;
