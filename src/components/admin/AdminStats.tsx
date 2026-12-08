import type { LucideIcon } from "lucide-react";

export type AdminStat = { label: string; value: string; hint?: string; icon: LucideIcon };

// Faixa de números no topo das páginas do painel.
const AdminStats = ({ stats }: { stats: AdminStat[] }) => (
  <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
    {stats.map((s) => {
      const Icon = s.icon;
      return (
        <div key={s.label} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-xs font-medium text-muted-foreground">{s.label}</dt>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Icon className="h-4 w-4" />
            </span>
          </div>
          <dd className="mt-3 font-heading text-2xl sm:text-[1.7rem] font-extrabold tracking-tight">{s.value}</dd>
          {s.hint && <p className="mt-1 text-[11px] text-muted-foreground">{s.hint}</p>}
        </div>
      );
    })}
  </dl>
);

export default AdminStats;
