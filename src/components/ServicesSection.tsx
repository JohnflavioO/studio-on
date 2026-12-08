import { ArrowUpRight, Globe, Smartphone, Cpu, Cloud } from "lucide-react";
import { whatsappLink } from "@/lib/site";

const services = [
  {
    icon: Globe,
    title: "Criação de Sites",
    desc: "Sites institucionais, landing pages e e-commerces com design premium, otimizados para conversão e performance.",
    features: ["Design responsivo", "SEO otimizado", "Alta performance", "Painel administrativo"],
  },
  {
    icon: Smartphone,
    title: "Desenvolvimento de Apps",
    desc: "Aplicativos mobile e web apps sob medida, com foco em usabilidade, performance e escalabilidade para o seu negócio.",
    features: ["Apps mobile", "Web apps", "UX/UI dedicado", "Integrações"],
  },
  {
    icon: Cpu,
    title: "Sistemas e SaaS",
    desc: "Sistemas comerciais, CRMs e plataformas sob medida, e produtos próprios prontos para escalar seus resultados.",
    features: ["TendiDesk", "On Connect", "CRM sob medida", "Integrações com WhatsApp"],
  },
  {
    icon: Cloud,
    title: "Hospedagem e Soluções AWS",
    desc: "Hospedagem, migração e infraestrutura na nuvem da Amazon (AWS) para sites, sistemas e APIs, com segurança, desempenho e custo sob controle.",
    features: ["Hospedagem de sites e apps", "Migração para a AWS", "APIs e bancos de dados", "Domínio, SSL e backups"],
  },
];

const ServicesSection = () => {
  return (
    <section id="servicos" className="py-20 sm:py-28 lg:py-36">
      <div className="site-container">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end mb-12 sm:mb-16">
          <div className="lg:col-span-7" data-reveal>
            <p className="site-eyebrow">Serviços</p>
            <h2 className="site-h2 mt-5">
              Do primeiro clique <span className="site-accent">ao servidor.</span>
            </h2>
          </div>
          <p className="lg:col-span-5 text-base sm:text-lg leading-relaxed text-muted-foreground" data-reveal>
            Um só time para criar, desenvolver e manter no ar: você não precisa juntar agência, programador e empresa de
            hospedagem.
          </p>
        </div>

        <ol className="border-t border-foreground/15">
          {services.map((s, i) => (
            <li key={s.title} data-reveal>
              <a
                href={whatsappLink(`Olá, vim do site e quero saber mais sobre ${s.title}`)}
                target="_blank"
                rel="noopener"
                className="group grid gap-5 border-b border-foreground/15 py-8 sm:py-10 transition-colors md:grid-cols-12 md:gap-8 hover:bg-card/70 md:px-4 md:-mx-4 rounded-none"
              >
                <span className="font-heading text-sm font-bold text-primary md:col-span-1 md:pt-2">0{i + 1}</span>

                <div className="md:col-span-5">
                  <h3 className="flex items-center gap-3 font-heading text-2xl sm:text-[2rem] font-bold tracking-[-0.03em]">
                    <s.icon className="h-6 w-6 shrink-0 text-foreground/40 transition-colors group-hover:text-primary" />
                    {s.title}
                  </h3>
                  <p className="mt-3 max-w-md text-sm sm:text-base leading-relaxed text-muted-foreground">{s.desc}</p>
                </div>

                <ul className="flex flex-wrap content-start gap-2 md:col-span-5 md:pt-2">
                  {s.features.map((f) => (
                    <li key={f} className="site-chip">
                      {f}
                    </li>
                  ))}
                </ul>

                <span className="hidden md:flex md:col-span-1 justify-end md:pt-1">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-foreground/15 transition-all duration-300 group-hover:border-foreground group-hover:bg-foreground group-hover:text-background">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default ServicesSection;
