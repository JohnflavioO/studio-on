import { ArrowUpRight, ArrowDown, Check, MessageCircle, ShoppingBag } from "lucide-react";
import type { ReactNode } from "react";
import shotCinee from "@/assets/portfolio-cinee.webp";
import shotLamil from "@/assets/portfolio-lamil.webp";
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

type BrowserWindowProps = { src: string; url: string; alt: string; className?: string; priority?: boolean };

// Janela de navegador simples para mostrar o print de um projeto.
const BrowserWindow = ({ src, url, alt, className = "", priority = false }: BrowserWindowProps) => (
  <div className={`absolute overflow-hidden rounded-xl bg-white ring-1 ring-black/5 ${className}`}>
    <div className="flex items-center gap-1.5 border-b border-black/5 bg-neutral-100 px-3 py-2">
      <span className="h-2 w-2 rounded-full bg-[#FF5F57]" />
      <span className="h-2 w-2 rounded-full bg-[#FEBC2E]" />
      <span className="h-2 w-2 rounded-full bg-[#28C840]" />
      <span className="ml-2 truncate rounded-md bg-white px-2 py-0.5 text-[9px] text-neutral-500">{url}</span>
    </div>
    <img
      src={src}
      alt={alt}
      className="aspect-[16/10] w-full object-cover object-top"
      width={1280}
      height={800}
      {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
    />
  </div>
);

// Cartão branco pequeno que flutua devagar sobre a vitrine.
const FloatCard = ({ children, className = "", delay }: { children: ReactNode; className?: string; delay: string }) => (
  <div
    className={`site-float absolute z-10 flex items-center gap-2.5 rounded-2xl bg-white/95 py-2 pl-2 pr-3.5 text-foreground shadow-lg backdrop-blur ${className}`}
    style={{ ["--float-delay" as string]: delay }}
    aria-hidden
  >
    {children}
  </div>
);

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

        {/* Vitrine: projetos reais com cartões flutuantes */}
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

            <BrowserWindow
              src={shotLamil}
              url="lamiltransportes.com.br"
              alt="Site da Lamil Transportes criado pela Studio On"
              className="left-[16%] top-[17%] w-[80%] rotate-[5deg] opacity-90"
            />
            <BrowserWindow
              src={shotCinee}
              url="cinee-store.vercel.app"
              alt="Loja virtual Cinee criada pela Studio On"
              className="left-[5%] top-[35%] w-[84%] -rotate-[3deg] shadow-2xl"
              priority
            />

            <FloatCard className="left-4 top-4" delay="0s">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
                <Check className="h-4 w-4" strokeWidth={3} />
              </span>
              <span>
                <span className="block text-[13px] font-bold leading-tight">Deploy concluído</span>
                <span className="block text-[11px] text-muted-foreground">AWS · online</span>
              </span>
            </FloatCard>

            <FloatCard className="right-4 top-[25%]" delay="1.5s">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#25D366] text-white">
                <MessageCircle className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-[11px] text-muted-foreground">On Connect</span>
                <span className="block text-[13px] font-bold leading-tight">Olá! Quero um orçamento.</span>
              </span>
            </FloatCard>

            <FloatCard className="left-4 bottom-[22%]" delay="3s">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                <ShoppingBag className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-[13px] font-bold leading-tight">Novo pedido</span>
                <span className="block text-[11px] text-muted-foreground">Loja virtual · agora</span>
              </span>
            </FloatCard>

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
