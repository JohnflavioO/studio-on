import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import ProposalView from "./pages/ProposalView.tsx";
import ProposalAdmin from "./pages/ProposalAdmin.tsx";
import AdminLogin from "./pages/AdminLogin.tsx";
import ReceiptAdmin from "./pages/ReceiptAdmin.tsx";
import PlatformsAdmin from "./pages/PlatformsAdmin.tsx";
import ClientsAdmin from "./pages/ClientsAdmin.tsx";
import ClientDetail from "./pages/ClientDetail.tsx";
import FinanceAdmin from "./pages/FinanceAdmin.tsx";
import CustomScripts from "./components/CustomScripts.tsx";
import ChatWidget from "./pages/ChatWidget.tsx";
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getAccessToken, hasSession } from "@/lib/auth";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const [status, setStatus] = useState<"loading" | "in" | "out">("loading");

  useEffect(() => {
    // Sem internet a sessão continua valendo; só sai quando o Cognito recusa.
    getAccessToken()
      .then((token) => setStatus(token ? "in" : "out"))
      .catch(() => setStatus(hasSession() ? "in" : "out"));
  }, []);

  if (status === "loading") return <div className="min-h-screen flex items-center justify-center bg-background text-foreground">Carregando...</div>;
  if (status === "out") return <Navigate to="/admin/login" replace />;
  return <>{children}</>;
};

// Com HashRouter, um link de âncora como <a href="#contato"> viraria a rota /contato.
// Este componente intercepta esses cliques e só rola até a seção, como antes.
const SectionAnchorLinks = () => {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a");
      const href = link?.getAttribute("href");
      if (!href || !href.startsWith("#") || href.startsWith("#/")) return;

      event.preventDefault();
      const id = decodeURIComponent(href.slice(1));
      if (!id) {
        window.scrollTo({ top: 0 });
        return;
      }
      document.getElementById(id)?.scrollIntoView();
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
};

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <CustomScripts />
      <HashRouter>
        <SectionAnchorLinks />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/proposta/:slug" element={<ProposalView />} />
          <Route path="/chat-widget/:companyId" element={<ChatWidget />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route 
            path="/admin/propostas" 
            element={
              <ProtectedRoute>
                <ProposalAdmin />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/recibos" 
            element={
              <ProtectedRoute>
                <ReceiptAdmin />
              </ProtectedRoute>
            } 
          />
          <Route
            path="/admin/plataformas"
            element={
              <ProtectedRoute>
                <PlatformsAdmin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/clientes"
            element={
              <ProtectedRoute>
                <ClientsAdmin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/clientes/:id"
            element={
              <ProtectedRoute>
                <ClientDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/financeiro"
            element={
              <ProtectedRoute>
                <FinanceAdmin />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </HashRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
