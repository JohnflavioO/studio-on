const pillars = [
  { title: "Estratégia", desc: "Cada projeto começa com diagnóstico e planejamento focado nos objetivos do seu negócio." },
  { title: "Design", desc: "Identidade visual e interfaces que comunicam profissionalismo e geram confiança." },
  { title: "Tecnologia", desc: "Desenvolvimento com ferramentas modernas e soluções escaláveis para o seu crescimento." },
  { title: "Resultado", desc: "Foco em conversão, performance e retorno real para cada investimento." },
];

const AboutSection = () => {
  return (
    <section id="sobre" className="py-20 sm:py-28 lg:py-36">
      <div className="site-container grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6" data-reveal>
          <p className="site-eyebrow">Sobre a Studio On</p>
          <p className="mt-6 font-heading text-[1.9rem] leading-[1.12] sm:text-[2.6rem] font-bold tracking-[-0.03em]">
            Pensamos cada projeto como uma <span className="site-accent">solução real de negócio</span> — não só uma tela
            bonita.
          </p>
          <div className="mt-8 space-y-4 text-base sm:text-lg leading-relaxed text-muted-foreground">
            <p>
              A Studio On Design é uma empresa de tecnologia e design digital. Atuamos desde 2013 criando sites, aplicativos
              e sistemas comerciais para empresas que querem se destacar no mercado.
            </p>
            <p>
              Além de projetos sob medida, temos produtos SaaS próprios, como a TendiDesk e o On Connect, e oferecemos
              hospedagem e soluções na AWS para sites, sistemas e APIs.
            </p>
          </div>
        </div>

        <ol className="lg:col-span-5 lg:col-start-8 grid gap-px self-end overflow-hidden rounded-[1.75rem] border border-border bg-border sm:grid-cols-2">
          {pillars.map((p, i) => (
            <li
              key={p.title}
              className="bg-card p-6 sm:p-7"
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 70}ms` }}
            >
              <span className="font-heading text-sm font-bold text-primary">0{i + 1}</span>
              <h3 className="mt-6 font-heading text-xl font-bold tracking-tight">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default AboutSection;
