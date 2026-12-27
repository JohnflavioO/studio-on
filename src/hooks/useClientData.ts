import { useCallback, useEffect, useState } from "react";
import { listClientSites } from "@/lib/clientSites";
import { listClients, type Client, type Records } from "@/lib/clients";
import { getProposals } from "@/lib/proposals";
import { getReceipts } from "@/lib/receipts";

type ClientData = { clients: Client[]; records: Records };

/** Fichas e tudo o que pode se ligar a elas. */
export const useClientData = () => {
  const [data, setData] = useState<ClientData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const [clients, sites, proposals, receipts] = await Promise.all([listClients(), listClientSites(), getProposals(), getReceipts()]);
      setData({ clients, records: { sites: sites.rows ?? [], proposals: proposals.data, receipts: receipts.data } });
      const failed = [!sites.rows && "sites", proposals.apiError && "propostas", receipts.apiError && "recibos"].filter(Boolean);
      setError(failed.length ? `Não foi possível carregar: ${failed.join(", ")}. Atualize a página.` : null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível carregar os clientes.");
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, error, reload };
};
