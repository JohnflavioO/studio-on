import { useState, useEffect } from "react";
import { Menu, X, ArrowUpRight, User } from "lucide-react";
import { Link } from "react-router-dom";
import { whatsappLink } from "@/lib/site";

const WHATSAPP_URL = whatsappLink();

const navLinks = [
  { label: "Serviços", href: "#servicos" },
  { label: "Produtos", href: "#produtos" },
  { label: "Portfólio", href: "#portfolio" },
  { label: "Social Media", href: "#social-media" },
  { label: "Sobre", href: "#sobre" },
  { label: "Contato", href: "#contato" },
];

const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 12);
    handler();
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  // Trava a rolagem da página com o menu aberto
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || menuOpen
          ? "border-b border-border/70 bg-background/85 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="site-container flex h-16 sm:h-[72px] items-center justify-between gap-6">
        <a href="#inicio" className="flex items-center shrink-0" aria-label="Studio On Design, início">
          <img src="/logo-studio-on.png" alt="Studio On Design" className="h-7 sm:h-8 w-auto" width="119" height="32" />
        </a>

        <nav className="hidden lg:flex items-center gap-7" aria-label="Seções do site">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative text-sm font-medium text-foreground/70 transition-colors hover:text-foreground after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-foreground after:transition-all hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          <Link
            to="/admin/login"
            className="flex h-10 w-10 items-center justify-center rounded-full text-foreground/60 transition-colors hover:bg-secondary hover:text-foreground"
            title="Área restrita"
            aria-label="Área restrita"
          >
            <User className="h-4 w-4" />
          </Link>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener" className="btn-ink !min-h-[42px] !px-5">
            Pedir orçamento
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <button
          className="lg:hidden -mr-2 flex h-11 w-11 items-center justify-center rounded-full text-foreground"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {menuOpen && (
        <div className="lg:hidden h-[calc(100dvh-64px)] overflow-y-auto bg-background animate-fade-in">
          <nav className="site-container flex flex-col pt-4 pb-10" aria-label="Seções do site">
            {navLinks.map((link, i) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex items-baseline justify-between border-b border-border py-4 font-heading text-3xl font-bold tracking-tight"
              >
                {link.label}
                <span className="font-sans text-xs font-medium text-muted-foreground">0{i + 1}</span>
              </a>
            ))}
            <a href={WHATSAPP_URL} target="_blank" rel="noopener" className="btn-ink mt-8 w-full">
              Pedir orçamento no WhatsApp
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <Link to="/admin/login" className="mt-4 text-center text-sm text-muted-foreground" onClick={() => setMenuOpen(false)}>
              Área restrita
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
