import { Lock } from "lucide-react";
import { Link } from "react-router-dom";
import TechLogos from "./TechLogos";
import { EMAIL, PHONE_DISPLAY, WHATSAPP_NUMBER } from "@/lib/site";

const socials = [
  { label: "Instagram", href: "https://www.instagram.com/studio.on.design/" },
  { label: "Facebook", href: "https://www.facebook.com/studioond" },
  { label: "Behance", href: "https://www.behance.net/johnflaviodesign" },
];

const services = ["Criação de Sites", "Desenvolvimento de Apps", "Sistemas e SaaS", "Hospedagem AWS"];

const products = [
  { label: "TendiDesk", href: "https://tendidesk.com.br", external: true },
  { label: "Shopconect", href: "https://shopconect.com.br", external: true },
  { label: "On Connect", href: "https://onconnect.tendidesk.com.br", external: true },
  { label: "PRO CRM", href: "#produtos" },
];

const linkClass = "text-sm text-white/60 transition-colors hover:text-white";

const Footer = () => {
  return (
    <footer className="mt-6 bg-[hsl(240_10%_8%)] pt-16 sm:pt-20 text-white">
      <div className="site-container">
        <div className="grid gap-12 border-b border-white/10 pb-14 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <img src="/logo-studio-on-menu.png" alt="Studio On Design" className="h-8 w-auto" loading="lazy" width="150" height="40" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/60">
              Sites, apps, sistemas e soluções na AWS para empresas que querem crescer com estratégia e tecnologia.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex rounded-full border border-white/15 px-4 py-2 text-xs font-medium text-white/80 transition-colors hover:border-white hover:text-white"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">Serviços</h4>
            <ul className="mt-5 space-y-3">
              {services.map((s) => (
                <li key={s}>
                  <a href="#servicos" className={linkClass}>
                    {s}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">Produtos</h4>
            <ul className="mt-5 space-y-3">
              {products.map((p) => (
                <li key={p.label}>
                  <a href={p.href} className={linkClass} {...(p.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    {p.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">Contato</h4>
            <ul className="mt-5 space-y-3 text-sm text-white/60">
              <li>Fortaleza, Ceará — Brasil</li>
              <li>
                <a href={`tel:+${WHATSAPP_NUMBER}`} className={linkClass}>
                  {PHONE_DISPLAY}
                </a>
              </li>
              <li>
                <a href={`mailto:${EMAIL}`} className={`${linkClass} break-all`}>
                  {EMAIL}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <TechLogos />

        <div className="flex flex-col items-center justify-between gap-4 py-7 sm:flex-row">
          <p className="text-xs text-white/45">© {new Date().getFullYear()} Studio On Design. Todos os direitos reservados.</p>
          <div className="flex items-center gap-5">
            <Link to="/admin/login" className="inline-flex items-center gap-1.5 text-xs text-white/45 transition-colors hover:text-white">
              <Lock className="h-3 w-3" /> Área restrita
            </Link>
            <a href="#" className="text-xs text-white/45 transition-colors hover:text-white">
              Política de Privacidade
            </a>
          </div>
        </div>

        {/* Assinatura grande */}
        <p
          className="select-none overflow-hidden pb-2 text-center font-heading text-[18vw] lg:text-[13.5rem] font-extrabold leading-[0.8] tracking-[-0.06em] text-white/[0.06]"
          aria-hidden
        >
          studio on
        </p>
      </div>
    </footer>
  );
};

export default Footer;
