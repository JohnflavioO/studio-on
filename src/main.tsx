import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { supabase } from "@/integrations/supabase/client";

// O app usa HashRouter (rotas em /#/...). Antes de montar, ajusta dois casos de URL:
const prepareUrl = async () => {
  const { pathname, search, hash } = window.location;

  // 1) Retorno do e-mail do Supabase (#access_token=... ou #error=...): o cliente
  //    Supabase lê a sessão do hash; depois o app abre no login.
  if (/^#(access_token|refresh_token|error|type)=/.test(hash)) {
    await supabase.auth.getSession();
    window.history.replaceState(null, "", "/#/admin/login");
    return;
  }

  // 2) Links antigos sem # (ex.: /proposta/<slug>) passam para /#/proposta/<slug>.
  if (pathname !== "/" && pathname !== "/index.html" && !hash) {
    window.history.replaceState(null, "", `/#${pathname}${search}`);
  }
};

prepareUrl().finally(() => {
  createRoot(document.getElementById("root")!).render(<App />);
});
