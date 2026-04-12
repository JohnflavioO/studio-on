import { Instagram, Facebook, ExternalLink } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-border/50 py-16 relative">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <span className="font-display text-xl font-bold tracking-tight">
                studio<span className="text-gradient">on</span>
              </span>
              <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-medium">design</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              Design, marketing e soluções digitais para empresas que querem crescer com estratégia e tecnologia.
            </p>
            <div className="flex gap-3">
              <a href="https://www.instagram.com/studio.on.design/" target="_blank" rel="noopener" className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="https://www.facebook.com/studioond" target="_blank" rel="noopener" className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="https://www.behance.net/johnflaviodesign" target="_blank" rel="noopener" className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Serviços */}
          <div>
            <h4 className="font-display font-semibold mb-4 text-sm">Serviços</h4>
            <ul className="space-y-2">
              {["Identidade Visual", "Criação de Sites", "Tráfego Pago", "Soluções Digitais"].map((s) => (
                <li key={s}>
                  <a href="#servicos" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{s}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Produtos */}
          <div>
            <h4 className="font-display font-semibold mb-4 text-sm">Produtos</h4>
            <ul className="space-y-2">
              {["PRO CRM", "FidelizaPRO"].map((p) => (
                <li key={p}>
                  <a href="#produtos" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{p}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contato */}
          <div>
            <h4 className="font-display font-semibold mb-4 text-sm">Contato</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Fortaleza, Ceará — Brasil</li>
              <li>
                <a href="tel:+5585999132494" className="hover:text-foreground transition-colors">(85) 99913-2494</a>
              </li>
              <li>
                <a href="mailto:contato@studioondesign.com.br" className="hover:text-foreground transition-colors">contato@studioondesign.com.br</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border/50 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Studio On Design. Todos os direitos reservados.
          </p>
          <a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
            Política de Privacidade
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
