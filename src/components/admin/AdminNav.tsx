import { useState } from "react";
import { FileText, FileCheck, LogOut, Globe, Menu, X, Moon, Sun, LayoutGrid, Users, Wallet } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { signOut } from "@/lib/auth";
import { useAdminTheme } from "@/hooks/useAdminTheme";

interface AdminNavProps {
  subtitle?: string;
  extraActions?: React.ReactNode;
}

const tabs = [
  { key: "/admin/clientes", label: "Clientes", icon: Users },
  { key: "/admin/financeiro", label: "Financeiro", icon: Wallet },
  { key: "/admin/propostas", label: "Propostas", icon: FileText },
  { key: "/admin/recibos", label: "Recibos", icon: FileCheck },
  { key: "/admin/plataformas", label: "Web Design Control", icon: LayoutGrid },
];

// A ficha (/admin/clientes/<id>) também marca "Clientes".
const isCurrent = (pathname: string, key: string) => pathname === key || pathname.startsWith(`${key}/`);

// Menu do painel: barra lateral fixa no computador e barra no topo no celular.
// A página que usa este menu precisa de "lg:pl-64" no contêiner de fora.
const AdminNav = ({ subtitle, extraActions }: AdminNavProps) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const current = tabs.find((t) => isCurrent(pathname, t.key));
  const { theme, toggle } = useAdminTheme();
  const dark = theme === "dark";
  const logo = dark ? "/logo-studio-on-menu.png" : "/logo-studio-on.png";
  const ThemeIcon = dark ? Sun : Moon;
  const themeLabel = dark ? "Modo claro" : "Modo escuro";

  const handleLogout = async () => {
    await signOut();
    navigate("/admin/login");
  };

  const go = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  const navList = (
    <nav className="flex flex-1 flex-col gap-1">
      <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Gestão</p>
      {tabs.map((t) => {
        const Icon = t.icon;
        const active = isCurrent(pathname, t.key);
        return (
          <button
            key={t.key}
            onClick={() => go(t.key)}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              active ? "bg-foreground text-background" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4" /> {t.label}
          </button>
        );
      })}

      <div className="mt-auto space-y-1 border-t border-border pt-4">
        <button
          onClick={toggle}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <ThemeIcon className="h-4 w-4" /> {themeLabel}
        </button>
        <button
          onClick={() => go("/")}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <Globe className="h-4 w-4" /> Ver site
        </button>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-4 w-4" /> Sair
        </button>
      </div>
    </nav>
  );

  return (
    <>
      {/* Computador */}
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-card px-4 py-6 lg:flex print:hidden">
        <img src={logo} alt="Studio On" className="mb-8 ml-3 h-8 w-fit" />
        {navList}
      </aside>

      {/* Celular */}
      <div className="no-print sticky top-0 z-30 -mx-4 -mt-4 mb-6 flex items-center justify-between border-b border-border bg-background/90 px-4 py-3 backdrop-blur md:-mx-12 md:-mt-12 md:px-12 lg:hidden print:hidden">
        <img src={logo} alt="Studio On" className="h-7 w-auto" />
        <div className="flex items-center gap-2">
        <button
          onClick={toggle}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border"
          aria-label={themeLabel}
        >
          <ThemeIcon className="h-5 w-5" />
        </button>
        <button
          onClick={() => setOpen(!open)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        </div>
      </div>
      {open && (
        <div className="no-print fixed inset-0 top-[65px] z-30 flex flex-col bg-background px-4 py-6 lg:hidden">{navList}</div>
      )}

      {/* Título da página */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="site-eyebrow">Painel</p>
          <h1 className="mt-3 font-heading text-3xl sm:text-4xl font-extrabold tracking-[-0.03em]">
            {current?.label ?? "Painel"}
          </h1>
          {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        {extraActions && <div className="flex flex-wrap gap-2">{extraActions}</div>}
      </header>
    </>
  );
};

export default AdminNav;
