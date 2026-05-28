import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { X, Gift, MessageCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const STORAGE_KEY = "exit_popup_dismissed_date";

const wasDismissedToday = (): boolean => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return false;
  const today = new Date().toISOString().slice(0, 10);
  return stored === today;
};

const markDismissedToday = () => {
  localStorage.setItem(STORAGE_KEY, new Date().toISOString().slice(0, 10));
};

const ExitIntentPopup = () => {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(() => wasDismissedToday());
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await supabase
        .from('site_settings')
        .select('*')
        .maybeSingle();
      
      if (data) {
        setSettings(data);
      }
    };
    fetchSettings();
  }, []);

  const handleMouseLeave = useCallback(
    (e: MouseEvent) => {
      if (e.clientY <= 5 && !dismissed) {
        setShow(true);
      }
    },
    [dismissed]
  );

  useEffect(() => {
    if (dismissed) return;
    document.addEventListener("mouseleave", handleMouseLeave);
    return () => document.removeEventListener("mouseleave", handleMouseLeave);
  }, [handleMouseLeave, dismissed]);

  // Mobile: trigger on back/scroll-up-fast after 30s
  useEffect(() => {
    if (dismissed) return;
    const timer = setTimeout(() => {
      let lastY = window.scrollY;
      const onScroll = () => {
        const diff = lastY - window.scrollY;
        if (diff > 300 && !dismissed) {
          setShow(true);
          window.removeEventListener("scroll", onScroll);
        }
        lastY = window.scrollY;
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    }, 30000);
    return () => clearTimeout(timer);
  }, [dismissed]);

  const close = () => {
    setShow(false);
    setDismissed(true);
    markDismissedToday();
  };

  if (!show || !settings?.popup_active) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={close}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-background/70 backdrop-blur-sm animate-fade-in" />

      {/* Popup */}
      <div
        className="relative w-full max-w-sm glass-strong rounded-2xl overflow-hidden animate-scale-in border-primary/20"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Gradient accent */}
        <div className="h-1 bg-gradient-primary" />

        {/* Close */}
        <button
          onClick={close}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-secondary/80 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors min-h-[44px] min-w-[44px]"
          aria-label="Fechar"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-6 sm:p-8 text-center">
          {/* Icon */}
          <div className="w-14 h-14 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto mb-4">
            <Gift className="w-7 h-7 text-primary-foreground" />
          </div>

          {/* Discount badge */}
          <div className="inline-block mb-3">
            <span className="font-display text-4xl sm:text-5xl font-bold text-gradient">
              {settings?.popup_discount_text || "10% OFF"}
            </span>
          </div>

          <h3 className="font-display text-lg sm:text-xl font-bold mb-2">
            {settings?.popup_title || "Espere! Tem desconto pra você 🎁"}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed mb-6">
            {settings?.popup_description || "Ganhe 10% de desconto em qualquer serviço da Studio On Design. Aproveite agora!"}
          </p>

          <div className="flex flex-col gap-3">
            <Button variant="hero" size="lg" className="w-full min-h-[48px]" asChild>
              <a
                href={settings?.popup_whatsapp_link || "https://wa.me/5585999132494"}
                target="_blank"
                rel="noopener"
                onClick={close}
              >
                <MessageCircle className="w-4 h-4" />
                {settings?.popup_button_text || "Quero meu desconto!"}
              </a>
            </Button>
            <button
              onClick={close}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors py-2"
            >
              Não, obrigado
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExitIntentPopup;
