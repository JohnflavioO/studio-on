import { ArrowUpRight, Lock } from "lucide-react";
import portfolioCinee from "@/assets/portfolio-cinee.webp";
import portfolioCrmMci from "@/assets/portfolio-crm-mci.webp";
import portfolioJermute from "@/assets/portfolio-jermute.webp";
import portfolioLhs from "@/assets/portfolio-lhs.webp";
import portfolioLamil from "@/assets/portfolio-lamil.webp";
import portfolioIpr from "@/assets/portfolio-ipr.webp";
import portfolioPremier from "@/assets/portfolio-premier.webp";
import portfolioMcistore from "@/assets/portfolio-mcistore.webp";

type Project = {
  title: string;
  category: string;
  image: string;
  link?: string;
  status?: string;
};

const projects: Project[] = [
  { title: "Cinee", category: "E-commerce", image: portfolioCinee, link: "https://cinee-store.vercel.app/" },
  // Sistema interno: sem link público (print com dados de clientes borrados)
  { title: "CRM MCI Store", category: "Sistema Web · CRM", image: portfolioCrmMci },
  { title: "IPR Saúde", category: "Website", image: portfolioIpr, link: "https://iprsaude.com.br/" },
  {
    title: "Jermute Moraes Advogado",
    category: "Website",
    status: "Em andamento",
    image: portfolioJermute,
    link: "https://www.behance.net/gallery/243598509/Novo-Layout-Site-Jermute-Moraes-Advogado",
  },
  { title: "Premier Air", category: "Website internacional", image: portfolioPremier, link: "https://premier-air.com/" },
  { title: "LHS Informática", category: "Website", image: portfolioLhs, link: "https://lhsinformatica.com.br/" },
  { title: "Lamil Transportes", category: "Website", image: portfolioLamil, link: "https://lamiltransportes.com.br/" },
  { title: "MCI Store · Formulários", category: "Sistema Web", image: portfolioMcistore, link: "https://revenda.mcistore.blog/" },
];

// Os dois primeiros ganham destaque (metade da largura cada); os outros ficam em 3 colunas.
const spanFor = (index: number) => (index < 2 ? "lg:col-span-3" : "lg:col-span-2");

const PortfolioSection = () => {
  return (
    <section id="portfolio" className="py-20 sm:py-28 lg:py-36">
      <div className="site-container">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end mb-12 sm:mb-16">
          <div className="lg:col-span-7" data-reveal>
            <p className="site-eyebrow">Portfólio</p>
            <h2 className="site-h2 mt-5">
              Projetos que <span className="site-accent">já estão no ar.</span>
            </h2>
          </div>
          <p className="lg:col-span-5 text-base sm:text-lg leading-relaxed text-muted-foreground" data-reveal>
            Lojas virtuais, sistemas internos e sites institucionais, de Fortaleza para o Brasil e para fora dele.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {projects.map((p, i) => {
            const Card = p.link ? "a" : "div";
            const linkProps = p.link ? { href: p.link, target: "_blank", rel: "noopener" } : {};
            return (
              <Card
                key={p.title}
                {...linkProps}
                className={`group block ${spanFor(i)}`}
                data-reveal
                style={{ ["--reveal-delay" as string]: `${(i % 3) * 80}ms` }}
              >
                <div
                  className={`relative overflow-hidden rounded-[1.5rem] border border-border bg-card ${
                    i < 2 ? "aspect-[16/10]" : "aspect-[4/3]"
                  }`}
                >
                  <img
                    src={p.image}
                    alt={`${p.title} — ${p.category}`}
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    loading="lazy"
                    width={1280}
                    height={800}
                  />
                  {p.status && (
                    <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-foreground shadow-sm">
                      {p.status}
                    </span>
                  )}
                </div>
                <div className="flex items-start justify-between gap-4 px-1 pt-4">
                  <div>
                    <h3 className="font-heading text-lg sm:text-xl font-bold tracking-tight">{p.title}</h3>
                    <p className="mt-0.5 text-sm text-muted-foreground">{p.category}</p>
                  </div>
                  {p.link ? (
                    <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-foreground/15 transition-all duration-300 group-hover:border-foreground group-hover:bg-foreground group-hover:text-background">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  ) : (
                    <span className="mt-1 inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                      <Lock className="h-3 w-3" /> Sistema interno
                    </span>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PortfolioSection;
