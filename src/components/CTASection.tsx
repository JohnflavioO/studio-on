import { Button } from "@/components/ui/button";
import { MessageCircle, ArrowRight } from "lucide-react";

const CTASection = () => {
  return (
    <section id="contato" className="py-16 sm:py-24 lg:py-32 relative">
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] sm:w-[800px] h-[300px] sm:h-[400px] rounded-full bg-primary/5 blur-[150px]" />
      </div>
      <div className="container mx-auto px-5 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl mx-auto text-center glass rounded-2xl sm:rounded-3xl p-6 sm:p-10 md:p-16 border-primary/10">
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6 leading-tight">
            Pronto para levar seu negócio ao{" "}
            <span className="text-gradient">próximo nível?</span>
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg mb-8 sm:mb-10 max-w-xl mx-auto leading-relaxed">
            Vamos conversar sobre o seu projeto. Solicite um orçamento ou conheça nossas soluções digitais que já estão transformando negócios.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4">
            <Button variant="hero" size="xl" className="w-full sm:w-auto min-h-[52px] text-base" asChild>
              <a
                href="https://wa.me/5585999132494?text=Olá, vim do site e gostaria de um orçamento"
                target="_blank"
                rel="noopener"
              >
                <MessageCircle className="w-5 h-5" />
                Falar no WhatsApp
              </a>
            </Button>
            <Button variant="hero-outline" size="xl" className="w-full sm:w-auto min-h-[52px] text-base" asChild>
              <a href="#produtos">
                Ver Solução Digital
                <ArrowRight className="w-5 h-5" />
              </a>
            </Button>
          </div>

          <p className="text-xs sm:text-sm text-muted-foreground mt-6 sm:mt-8">
            📞 (85) 99913-2494 &nbsp;•&nbsp; ✉️ contato@studioondesign.com.br
          </p>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
