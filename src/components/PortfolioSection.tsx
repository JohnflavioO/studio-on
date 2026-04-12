import { ExternalLink } from "lucide-react";

const projects = [
  {
    title: "Jermute Moraes Advogado",
    category: "Website",
    image: "https://studioondesign.com.br/wp-content/uploads/2026/02/site-jermute.jpg",
    link: "https://www.behance.net/gallery/243598509/Novo-Layout-Site-Jermute-Moraes-Advogado",
  },
  {
    title: "MCI - Identidade Visual",
    category: "Branding",
    image: "https://studioondesign.com.br/wp-content/uploads/2025/12/Page-1-scaled-e1765204078352.jpg",
    link: "https://www.behance.net/gallery/200797643/Nova-Identidade-Visual-da-MCI",
  },
  {
    title: "Xavier Alves Arquiteto",
    category: "Identidade Visual",
    image: "https://studioondesign.com.br/wp-content/uploads/2026/02/Screenshot_196.jpg",
    link: "https://www.behance.net/gallery/208669255/ID-Visual-Xavier-Alves-Arquiteto",
  },
  {
    title: "IPR Saúde",
    category: "Website",
    image: "https://studioondesign.com.br/wp-content/uploads/2026/02/layout-site.jpg",
    link: "https://iprsaude.com.br/",
  },
  {
    title: "Premier Air",
    category: "Website Internacional",
    image: "https://studioondesign.com.br/wp-content/uploads/2026/02/Screenshot_197.jpg",
    link: "https://premier-air.com/",
  },
  {
    title: "MCI Store - Formulários",
    category: "Sistema Web",
    image: "https://studioondesign.com.br/wp-content/uploads/2026/02/Screenshot_196-1.jpg",
    link: "https://revenda.mcistore.blog/",
  },
];

const clientLogos = [
  "https://studioondesign.com.br/wp-content/uploads/2025/12/Megacar1.png",
  "https://studioondesign.com.br/wp-content/uploads/2025/12/conexao1.png",
  "https://studioondesign.com.br/wp-content/uploads/2025/12/IPR1.png",
  "https://studioondesign.com.br/wp-content/uploads/2025/12/jermute1.png",
  "https://studioondesign.com.br/wp-content/uploads/2025/12/MCI1.png",
  "https://studioondesign.com.br/wp-content/uploads/2025/12/BSI1.png",
];

const PortfolioSection = () => {
  return (
    <section id="portfolio" className="py-24 lg:py-32 relative">
      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-primary text-sm font-semibold uppercase tracking-widest">Portfólio</span>
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold mt-4 mb-6">
            Projetos que <span className="text-gradient">geram resultado</span>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
          {projects.map((p) => (
            <a
              key={p.title}
              href={p.link}
              target="_blank"
              rel="noopener"
              className="group glass rounded-2xl overflow-hidden hover:border-primary/30 transition-all duration-300 hover:-translate-y-1"
            >
              <div className="aspect-video overflow-hidden">
                <img
                  src={p.image}
                  alt={p.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
              </div>
              <div className="p-5 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-sm mb-1">{p.title}</h3>
                  <span className="text-xs text-primary font-medium">{p.category}</span>
                </div>
                <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </a>
          ))}
        </div>

        {/* Client logos */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground uppercase tracking-widest mb-8 font-medium">Empresas que confiam na Studio On</p>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12">
            {clientLogos.map((logo, i) => (
              <img
                key={i}
                src={logo}
                alt="Cliente"
                className="h-10 md:h-12 object-contain opacity-50 hover:opacity-100 transition-opacity duration-300 grayscale hover:grayscale-0"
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
