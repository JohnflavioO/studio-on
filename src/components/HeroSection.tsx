import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

const HeroSection = () => {
  return (
    <section id="inicio" className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-[300px] md:w-[500px] h-[300px] md:h-[500px] rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[250px] md:w-[400px] h-[250px] md:h-[400px] rounded-full bg-glow/5 blur-[100px]" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
      </div>

      {/* Grid pattern */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: "linear-gradient(hsl(252 85% 63% / 0.3) 1px, transparent 1px), linear-gradient(90deg, hsl(252 85% 63% / 0.3) 1px, transparent 1px)",
        backgroundSize: "60px 60px"
      }} />

      <div className="container mx-auto px-5 sm:px-6 lg:px-8 relative z-10 pt-20 sm:pt-24 pb-12 sm:pb-16">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs sm:text-sm font-medium mb-6 sm:mb-8 animate-fade-up">
            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            Design • Marketing • Soluções Digitais
          </div>

          <h1 className="font-display text-[1.75rem] leading-[1.15] sm:text-4xl md:text-5xl lg:text-7xl font-bold sm:leading-[1.1] tracking-tight mb-5 sm:mb-6 animate-fade-up" style={{ animationDelay: "0.1s" }}>
            Transformamos marcas em{" "}
            <span className="text-gradient">experiências digitais</span>{" "}
            que vendem
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed animate-fade-up" style={{ animationDelay: "0.2s" }}>
            Criamos identidades visuais, sites de alto impacto e soluções comerciais completas para empresas que querem crescer com estratégia, tecnologia e design de verdade.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 animate-fade-up" style={{ animationDelay: "0.3s" }}>
            <Button variant="hero" size="xl" className="w-full sm:w-auto min-h-[52px] text-base" asChild>
              <a href="#contato">
                Solicitar Orçamento
                <ArrowRight className="w-5 h-5" />
              </a>
            </Button>
            <Button variant="hero-outline" size="xl" className="w-full sm:w-auto min-h-[52px] text-base" asChild>
              <a href="#produtos">
                Conhecer Produtos
              </a>
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mt-14 sm:mt-20 pt-8 sm:pt-10 border-t border-border/30 animate-fade-up" style={{ animationDelay: "0.4s" }}>
            {[
              { value: "10+", label: "Anos de experiência" },
              { value: "200+", label: "Sites criados" },
              { value: "50+", label: "Marcas atendidas" },
              { value: "2", label: "Produtos SaaS" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-gradient">{stat.value}</div>
                <div className="text-xs sm:text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
