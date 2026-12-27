import type { ChargeState } from "@/lib/charges";

const BADGE: Record<ChargeState, [string, string]> = {
  paid: ["Paga", "bg-emerald-500/10 text-emerald-600"],
  waived: ["Dispensada", "bg-secondary text-muted-foreground"],
  late: ["Atrasada", "bg-destructive/10 text-destructive"],
  today: ["Vence hoje", "bg-amber-500/10 text-amber-600"],
  open: ["Em aberto", "bg-primary/10 text-primary"],
};

const ChargeBadge = ({ state }: { state: ChargeState }) => (
  <span className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${BADGE[state][1]}`}>{BADGE[state][0]}</span>
);

export default ChargeBadge;
