import { CLIENT_STATUS_LABEL, type ClientStatus } from "@/lib/clients";

const STYLE: Record<ClientStatus, string> = {
  active: "bg-emerald-500/10 text-emerald-600",
  paused: "bg-amber-500/10 text-amber-600",
  ended: "bg-secondary text-muted-foreground",
};

const ClientStatusBadge = ({ status }: { status: ClientStatus }) => (
  <span className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${STYLE[status]}`}>{CLIENT_STATUS_LABEL[status]}</span>
);

export default ClientStatusBadge;
