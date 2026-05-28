import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import ProposalView from "./pages/ProposalView.tsx";
import ProposalAdmin from "./pages/ProposalAdmin.tsx";
import AdminLogin from "./pages/AdminLogin.tsx";
import ReceiptAdmin from "./pages/ReceiptAdmin.tsx";
import AdminScripts from "./pages/AdminScripts.tsx";
import AdminApprovals from "./pages/AdminApprovals.tsx";
import CustomScripts from "./components/CustomScripts.tsx";
import ChatWidget from "./pages/ChatWidget.tsx";
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-background text-foreground">Carregando...</div>;
  if (!session) return <Navigate to="/admin/login" replace />;
  return <>{children}</>;
};

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <CustomScripts />
      <BrowserRouter>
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
            path="/admin/scripts" 
            element={
              <ProtectedRoute>
                <AdminScripts />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/aprovacoes" 
            element={
              <ProtectedRoute>
                <AdminApprovals />
              </ProtectedRoute>
            } 
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;