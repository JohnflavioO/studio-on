import { useLayoutEffect } from "react";

// Liga o tema claro do site no <html> (vale também para pop-ups) e desliga ao sair da página.
export const useSiteTheme = () => {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add("site-theme");
    return () => root.classList.remove("site-theme");
  }, []);
};
