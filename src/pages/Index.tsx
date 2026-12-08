import { useEffect, useLayoutEffect } from "react";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import ServicesSection from "@/components/ServicesSection";
import ProductsSection from "@/components/ProductsSection";
import SocialMediaSection from "@/components/SocialMediaSection";
import BenefitsSection from "@/components/BenefitsSection";
import PortfolioSection from "@/components/PortfolioSection";
import CTASection from "@/components/CTASection";
import Footer from "@/components/Footer";
import ExitIntentPopup from "@/components/ExitIntentPopup";

// Liga o tema claro do site no <html> (vale também para pop-ups) e desliga ao sair da página.
const useSiteTheme = () => {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add("site-theme");
    return () => root.classList.remove("site-theme");
  }, []);
};

// Faz os blocos com data-reveal aparecerem suavemente ao entrar na tela.
const useReveal = () => {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const root = document.documentElement;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => observer.observe(el));
    root.classList.add("reveal-ready");
    return () => {
      observer.disconnect();
      root.classList.remove("reveal-ready");
    };
  }, []);
};

const Index = () => {
  useSiteTheme();
  useReveal();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main>
        <HeroSection />
        <ServicesSection />
        <ProductsSection />
        <PortfolioSection />
        <SocialMediaSection />
        <AboutSection />
        <BenefitsSection />
        <CTASection />
      </main>
      <Footer />
      <ExitIntentPopup />
    </div>
  );
};

export default Index;
