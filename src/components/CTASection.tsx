import { ArrowUpRight, Mail, Phone } from "lucide-react";
import { EMAIL, PHONE_DISPLAY, WHATSAPP_NUMBER, whatsappLink } from "@/lib/site";

const CTASection = () => {
  return (
    <section id="contato" className="pb-6 sm:pb-8">
      <div className="site-container">
        <div
          className="relative overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] bg-primary px-6 py-16 text-white sm:px-14 sm:py-24"
          data-reveal
        >
          <span
            className="pointer-events-none absolute -bottom-16 -right-6 select-none font-heading text-[16rem] sm:text-[24rem] font-extrabold leading-none tracking-[-0.06em] text-white/10"
            aria-hidden
          >
            on
          </span>

          <div className="relative max-w-3xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
              <span className="h-1.5 w-1.5 rounded-full bg-white" /> Contato
            </p>
            <h2 className="mt-6 font-heading text-[2.4rem] leading-[1] sm:text-6xl lg:text-7xl font-extrabold tracking-[-0.045em]">
              Vamos tirar seu próximo projeto <span className="font-serif-accent italic font-normal tracking-normal">do papel?</span>
            </h2>
            <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-white/80">
              Conte o que você precisa: site, sistema, produto ou hospedagem na AWS. A gente responde rápido, com uma
              proposta clara.
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-[hsl(240_10%_8%)] transition-transform duration-300 hover:-translate-y-0.5"
              >
                Falar no WhatsApp
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${EMAIL}`}
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-white/35 px-7 text-sm font-semibold text-white transition-colors hover:border-white"
              >
                <Mail className="h-4 w-4" />
                Enviar e-mail
              </a>
            </div>

            <div className="mt-10 flex flex-col gap-2 text-sm text-white/75 sm:flex-row sm:gap-8">
              <a href={`tel:+${WHATSAPP_NUMBER}`} className="inline-flex items-center gap-2 hover:text-white">
                <Phone className="h-4 w-4" /> {PHONE_DISPLAY}
              </a>
              <a href={`mailto:${EMAIL}`} className="inline-flex items-center gap-2 break-all hover:text-white">
                <Mail className="h-4 w-4" /> {EMAIL}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
