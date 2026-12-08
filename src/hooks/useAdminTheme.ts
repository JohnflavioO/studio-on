import { useCallback, useLayoutEffect, useSyncExternalStore } from "react";

export type AdminTheme = "light" | "dark";

const STORAGE_KEY = "studio-on-admin-theme";
const CHANGE_EVENT = "studio-on-admin-theme-change";

const read = (): AdminTheme => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
};

const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
};

// Tema do painel (claro ou escuro), lembrado no navegador.
// Claro = classe .site-theme no <html>; escuro = tema padrão do app.
export const useAdminTheme = () => {
  const theme = useSyncExternalStore(subscribe, read, () => "light" as AdminTheme);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("site-theme", theme === "light");
    return () => root.classList.remove("site-theme");
  }, [theme]);

  const toggle = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, read() === "dark" ? "light" : "dark");
    } catch {
      // Sem acesso ao armazenamento: o tema só não fica lembrado.
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  return { theme, toggle };
};
