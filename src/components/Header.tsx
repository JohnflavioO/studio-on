import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X, MessageCircle, User } from "lucide-react";
import { Link } from "react-router-dom";

const navLinks = [
  { label: "Início", href: "#inicio" },
  { label: "Sobre", href: "#sobre" },
  { label: "Serviços", href: "#servicos" },
  { label: "Produtos", href: "#produtos" },
  { label: "Portfólio", href: "#portfolio" },
  { label: "Mídia Design", href: "#social-media" },
  { label: "Contato", href: "#contato" },
];

const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "glass-strong shadow-lg" : "bg-transparent"
      }`}
    >
      <div className="container mx-auto flex items-center justify-between h-14 sm:h-16 md:h-20 px-4 sm:px-6 lg:px-8">
        <a href="#inicio" className="flex items-center">
          <img
            src="https://rmetppilvfrxosvxzhgj.supabase.co/storage/v1/object/public/message-attachments/3e1d0f68-ae64-48e7-9c04-34eb6dc6a30d/1776024336566_zeobqk_Logomarca_Studio_On_site.png"
            alt="Studio On Design"
            className="h-6 sm:h-7 md:h-9 w-auto"
            width="150"
            height="36"
          />
        </a>

        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <Link to="/admin/login" className="p-2 text-muted-foreground hover:text-foreground transition-colors" title="Área Restrita">
            <User className="w-4 h-4" />
          </Link>
          <Button variant="hero-outline" size="sm" asChild>
            <a href="https://wa.me/5585999132494?text=Olá, vim do site e gostaria de um orçamento" target="_blank" rel="noopener">
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
          </Button>
          <Button variant="hero" size="sm" asChild>
            <a href="#contato">Solicitar Orçamento</a>
          </Button>
        </div>

        <div className="flex lg:hidden items-center gap-2">
          <Link to="/admin/login" className="p-2 text-muted-foreground hover:text-foreground transition-colors" title="Área Restrita">
            <User className="w-5 h-5" />
          </Link>
          <button
            className="text-foreground p-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden glass-strong border-t border-border/50 animate-fade-in max-h-[calc(100dvh-56px)] overflow-y-auto">
          <nav className="container mx-auto flex flex-col py-4 px-5 gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="px-4 py-3.5 text-base text-muted-foreground hover:text-foreground hover:bg-secondary/50 rounded-lg transition-colors min-h-[48px] flex items-center"
              >
                {link.label}
              </a>
            ))}
            <div className="flex flex-col gap-3 mt-4 pt-4 border-t border-border/50">
              <Button variant="hero-outline" size="lg" className="w-full min-h-[48px]" asChild>
                <a href="https://wa.me/5585999132494?text=Olá, vim do site e gostaria de um orçamento" target="_blank" rel="noopener">
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </a>
              </Button>
              <Button variant="hero" size="lg" className="w-full min-h-[48px]" asChild>
                <a href="#contato" onClick={() => setMenuOpen(false)}>Solicitar Orçamento</a>
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
