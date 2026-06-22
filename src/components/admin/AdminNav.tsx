import { Button } from "@/components/ui/button";
import { FileText, FileCheck, LayoutDashboard, LogOut, Code, Users } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

interface AdminNavProps {
  subtitle?: string;
  extraActions?: React.ReactNode;
}

const AdminNav = ({ subtitle, extraActions }: AdminNavProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const path = location.pathname;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  const tabs = [
    { key: "/admin/propostas", label: "Propostas", icon: FileText },
    { key: "/admin/recibos", label: "Recibos", icon: FileCheck },
  ];

  return (
    <header className="flex flex-col gap-6 mb-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="px-3 py-2 bg-white rounded-2xl shadow-sm">
            <img src="/logo-studio-on.png" alt="Studio On" className="h-10 w-auto" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Studio On Pro</h1>
            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate("/")} className="gap-2">
            <LayoutDashboard className="w-4 h-4" /> Site
          </Button>
          <Button variant="destructive" size="sm" onClick={handleLogout} className="gap-2">
            <LogOut className="w-4 h-4" /> Sair
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-border/50 pb-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = path === t.key;
          return (
            <button
              key={t.key}
              onClick={() => navigate(t.key)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors ${
                active
                  ? "border-primary text-primary bg-primary/5"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              }`}
            >
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          );
        })}
        {extraActions && <div className="ml-auto flex gap-2">{extraActions}</div>}
      </div>
    </header>
  );
};

export default AdminNav;
