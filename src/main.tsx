import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// O app usa HashRouter (rotas em /#/...). Antes de montar, passa links antigos sem #
// (ex.: /proposta/<slug>) para /#/proposta/<slug>.
const prepareUrl = () => {
  const { pathname, search, hash } = window.location;

  if (pathname !== "/" && pathname !== "/index.html" && !hash) {
    window.history.replaceState(null, "", `/#${pathname}${search}`);
  }
};

prepareUrl();
createRoot(document.getElementById("root")!).render(<App />);
