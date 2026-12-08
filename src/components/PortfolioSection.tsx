import { ExternalLink } from "lucide-react";
import portfolioJermute from "@/assets/portfolio-jermute.jpg";
import portfolioLhs from "@/assets/portfolio-lhs.jpg";
import portfolioLamil from "@/assets/portfolio-lamil.jpg";
import portfolioIpr from "@/assets/portfolio-ipr.jpg";
import portfolioPremier from "@/assets/portfolio-premier.jpg";
import portfolioMcistore from "@/assets/portfolio-mcistore.jpg";
import portfolioCinee from "@/assets/portfolio-cinee.jpg";
import portfolioCrmMci from "@/assets/portfolio-crm-mci.jpg";
import logoConexao from "@/assets/logo-conexao.png";
import logoBsi from "@/assets/logo-bsi.png";
import logoIpr from "@/assets/logo-ipr.png";
import logoJermute from "@/assets/logo-jermute.png";
import logoMegacar from "@/assets/logo-megacar.png";
import logoMci from "@/assets/logo-mci.png";
import logoLhs from "@/assets/logo-lhs.png";

type Project = {
  title: string;
  category: string;
  image: string;
  link?: string;
};

const projects: Project[] = [
  {
    title: "Cinee",
    category: "E-commerce",
    image: portfolioCinee,
    link: "https://cinee-store.vercel.app/",
  },
  {
    // Sistema interno: sem link público
    title: "CRM MCI Store",
    category: "Sistema Web • CRM",
    image: portfolioCrmMci,
  },
  {
    title: "Jermute Moraes Advogado",
    category: "Website • Em andamento",
    image: portfolioJermute,
    link: "https://www.behance.net/gallery/243598509/Novo-Layout-Site-Jermute-Moraes-Advogado",
  },
  {
    title: "LHS Informática",
    category: "Website",
    image: portfolioLhs,
    link: "https://lhsinformatica.com.br/",
  },
  {
    title: "Lamil Transportes",
    category: "Website",
    image: portfolioLamil,
    link: "https://lamiltransportes.com.br/",
  },
  {
    title: "IPR Saúde",
    category: "Website",
    image: portfolioIpr,
    link: "https://iprsaude.com.br/",
  },
  {
    title: "Premier Air",
    category: "Website Internacional",
    image: portfolioPremier,
    link: "https://premier-air.com/",
  },
  {
    title: "MCI Store - Formulários",
    category: "Sistema Web",
    image: portfolioMcistore,
    link: "https://revenda.mcistore.blog/",
  },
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

const PortfolioSection = () => {
  return (
    <section id="portfolio" className="py-16 sm:py-24 lg:py-32 relative">
      <div className="container mx-auto px-5 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-16">
          <span className="text-primary text-xs sm:text-sm font-semibold uppercase tracking-widest">Portfólio</span>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mt-3 sm:mt-4 mb-4 sm:mb-6">
            Projetos que <span className="text-gradient">geram resultado</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-14 sm:mb-20">
          {projects.map((p) => {
            const Card = p.link ? "a" : "div";
            const linkProps = p.link ? { href: p.link, target: "_blank", rel: "noopener" } : {};
            return (
            <Card
              key={p.title}
              {...linkProps}
              className="group glass rounded-2xl overflow-hidden hover:border-primary/30 transition-all duration-300 hover:-translate-y-1"
            >
              <div className="aspect-video overflow-hidden">
                <img
                  src={p.image}
                  alt={p.title}
                  width={800}
                  height={512}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
              </div>
              <div className="p-4 sm:p-5 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-sm mb-1">{p.title}</h3>
                  <span className="text-xs text-primary font-medium">{p.category}</span>
                </div>
                {p.link && (
                  <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0 ml-2" />
                )}
              </div>
            </Card>
            );
          })}
        </div>

        {/* Client logos */}
        <div className="text-center">
          <p className="text-xs sm:text-sm text-muted-foreground uppercase tracking-widest mb-6 sm:mb-8 font-medium">Empresas que confiam na Studio On</p>
          <div className="flex flex-wrap justify-center items-center gap-8 sm:gap-12 md:gap-16">
            {clientLogos.map((logo, i) => (
              <img
                key={i}
                src={logo.src}
                alt={logo.alt}
                className="h-10 sm:h-14 md:h-16 w-auto object-contain opacity-50 hover:opacity-100 transition-opacity duration-300 grayscale hover:grayscale-0"
                loading="lazy"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PortfolioSection;
