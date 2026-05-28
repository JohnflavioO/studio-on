import { useNavigate, useLocation } from "react-router-dom";
import { 
  FileText, 
  FileCheck, 
  Code, 
  Users, 
  LayoutDashboard, 
  LogOut,
  History,
  PlusCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

interface AdminSidebarProps {
  isAdmin?: boolean;
}

const AdminSidebar = ({ isAdmin }: AdminSidebarProps) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  const menuItems = [
    {
      label: "Propostas",
      icon: FileText,
      path: "/admin/propostas",
      active: location.pathname === "/admin/propostas" && !location.hash.includes("historico")
    },
    {
      label: "Recibos",
      icon: FileCheck,
      path: "/admin/recibos",
      active: location.pathname === "/admin/recibos" && !location.hash.includes("historico")
    },
  ];

  if (isAdmin) {
    menuItems.push(
      {
        label: "Scripts do Site",
        icon: Code,
        path: "/admin/scripts",
        active: location.pathname === "/admin/scripts"
      },
      {
        label: "Aprovações",
        icon: Users,
        path: "/admin/aprovacoes",
        active: location.pathname === "/admin/aprovacoes"
      }
    );
  }

  return (
    <div className="w-64 bg-card border-r border-border min-h-screen p-6 flex flex-col gap-8 hidden md:flex">
      <div className="flex items-center gap-3 px-2">
        <img 
          src="https://rmetppilvfrxosvxzhgj.supabase.co/storage/v1/object/public/message-attachments/3e1d0f68-ae64-48e7-9c04-34eb6dc6a30d/1776024336566_zeobqk_Logomarca_Studio_On_site.png" 
          alt="Studio On"
          className="h-8 w-auto"
        />
        <span className="font-bold text-lg tracking-tight">Studio On</span>
      </div>

      <nav className="flex-1 flex flex-col gap-2">
        {menuItems.map((item) => (
          <Button
            key={item.path}
            variant={item.active ? "default" : "ghost"}
            className={cn(
              "justify-start gap-3 h-11 px-4 font-medium",
              !item.active && "text-muted-foreground hover:text-foreground"
            )}
            onClick={() => navigate(item.path)}
          >
            <item.icon className="w-4 h-4" />
            {item.label}
          </Button>
        ))}
      </nav>

      <div className="flex flex-col gap-2 pt-6 border-t border-border">
        <Button 
          variant="ghost" 
          className="justify-start gap-3 h-11 px-4 text-muted-foreground hover:text-foreground"
          onClick={() => navigate("/")}
        >
          <LayoutDashboard className="w-4 h-4" />
          Ver Site
        </Button>
        <Button 
          variant="ghost" 
          className="justify-start gap-3 h-11 px-4 text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4" />
          Sair
        </Button>
      </div>
    </div>
  );
};

export default AdminSidebar;