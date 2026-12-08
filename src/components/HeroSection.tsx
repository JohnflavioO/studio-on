import { ArrowUpRight, ArrowDown } from "lucide-react";
import johnPhoto from "@/assets/john-founder.webp";
import logoConexao from "@/assets/logo-conexao.png";
import logoBsi from "@/assets/logo-bsi.png";
import logoIpr from "@/assets/logo-ipr.png";
import logoJermute from "@/assets/logo-jermute.png";
import logoMegacar from "@/assets/logo-megacar.png";
import logoMci from "@/assets/logo-mci.png";
import logoLhs from "@/assets/logo-lhs.png";
import { whatsappLink } from "@/lib/site";

const stats = [
  { value: "2013", label: "no mercado desde" },
  { value: "200+", label: "sites criados" },
  { value: "50+", label: "marcas atendidas" },
  { value: "3", label: "produtos próprios" },
];

const clientLogos = [
  { src: logoConexao, alt: "Conexão" },
  { src: logoBsi, alt: "BSI" },
  { src: logoIpr, alt: "IPR Saúde" },
  { src: logoJermute, alt: "Jermute Moraes" },
  { src: logoMegacar, alt: "Mega Car" },
  { src: logoMci, alt: "MCI" },
  { src: logoLhs, alt: "LHS" },
];


const HeroSection = () => {
  return (
    <section id="inicio" className="relative overflow-hidden pt-28 sm:pt-32 lg:pt-36">
      <div className="site-container grid items-end gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Texto */}
        <div className="lg:col-span-7 lg:pb-14">
          <p className="site-eyebrow">
            Estúdio de design e tecnologia · Fortaleza
          </p>

          <h1 className="mt-6 font-heading text-[2.6rem] leading-[0.98] sm:text-6xl lg:text-[5.2rem] font-extrabold tracking-[-0.045em]">
            Sites, sistemas e nuvem que fazem sua empresa{" "}
            <span className="site-accent text-[1.1em] leading-none">vender mais.</span>
          </h1>

          <p className="mt-7 max-w-xl text-base sm:text-lg leading-relaxed text-muted-foreground">
            Criamos sites, apps e sistemas sob medida, desenvolvemos produtos próprios como a TendiDesk e o On Connect, e
            colocamos tudo para rodar na AWS com segurança e desempenho.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row gap-3">
            <a href={whatsappLink()} target="_blank" rel="noopener" className="btn-ink">
              Pedir orçamento
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <a href="#portfolio" className="btn-line">
              Ver projetos
              <ArrowDown className="h-4 w-4" />
            </a>
          </div>

          <dl className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-px overflow-hidden rounded-2xl border border-border bg-border">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse bg-background px-4 py-4 sm:px-5">
                <dt className="mt-1 text-xs sm:text-[13px] text-muted-foreground">{s.label}</dt>
                <dd className="font-heading text-3xl sm:text-[2.1rem] font-extrabold tracking-tight">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Foto */}
        <div className="lg:col-span-5">
          <div className="relative mx-auto aspect-[4/5] w-full max-w-[460px] overflow-hidden rounded-[2rem] bg-primary">
            <div
              className="absolute inset-0 opacity-[0.16]"
              style={{
                backgroundImage:
                  "linear-gradient(hsl(0 0% 100% / .55) 1px, transparent 1px), linear-gradient(90deg, hsl(0 0% 100% / .55) 1px, transparent 1px)",
                backgroundSize: "44px 44px",
              }}
              aria-hidden
            />
            <span
              className="pointer-events-none absolute -right-5 -top-6 select-none font-heading text-[12rem] font-extrabold leading-none tracking-[-0.06em] text-white/15"
              aria-hidden
            >
              on
            </span>

            <img
              src={johnPhoto}
              alt="John Flavio, fundador da Studio On Design, mostrando um site criado pelo estúdio"
              className="absolute bottom-0 left-1/2 h-[94%] w-auto max-w-none -translate-x-[46%] object-contain"
              width={900}
              height={1340}
              fetchPriority="high"
            />

            <div className="absolute left-4 top-4 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-sm">
              John Flavio · fundador
            </div>

            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Agora também</p>
                <p className="font-heading text-[15px] sm:text-base font-bold">Hospedagem e soluções AWS</p>
              </div>
              <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden>
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:hidden" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Logos de clientes */}
      <div className="mt-16 sm:mt-20 border-y border-border bg-card/60">
        <div className="site-container flex items-center gap-8 py-5">
          <p className="hidden md:block shrink-0 max-w-[140px] text-xs font-medium leading-snug text-muted-foreground">
            Marcas que confiam na Studio On
          </p>
          <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
            <div className="site-marquee flex w-max items-center gap-12">
              {[...clientLogos, ...clientLogos].map((logo, i) => (
                <img
                  key={i}
                  src={logo.src}
                  alt={i < clientLogos.length ? logo.alt : ""}
                  aria-hidden={i >= clientLogos.length}
                  className="h-14 w-auto object-contain opacity-40 [filter:brightness(0)] transition-opacity hover:opacity-75"
                  loading="lazy"
                  width={70}
                  height={56}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
