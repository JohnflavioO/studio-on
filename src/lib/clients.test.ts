import { describe, expect, it } from "vitest";
import type { ClientSiteRow } from "./clientSites";
import { EMPTY_CLIENT, formatDay, prefill, recordsOf, suggestClients, whatsappUrl, type Client, type Records } from "./clients";
import type { Proposal } from "./proposals";
import type { Receipt } from "./receipts";

const client = (id: string, name: string, company_name: string | null = null): Client => ({ ...EMPTY_CLIENT, id, name, company_name, created_at: "" });
const site = (id: string, name: string, client_id: string | null = null) => ({ id, name, client_id }) as ClientSiteRow;
const proposal = (id: string, client_name: string, client_company_name = "") => ({ id, client_name, client_company_name }) as Proposal;
const receipt = (id: string, client_name: string, extra: Partial<Receipt> = {}) => ({ id, client_name, ...extra }) as Receipt;

const records: Records = {
  sites: [site("s1", "IPR Saúde"), site("s2", "Cinee", "b")],
  proposals: [proposal("p1", "Ana", "IPR SAUDE"), proposal("p2", "Napoleão")],
  receipts: [receipt("r1", "napoleao ", { document: "123", city: "Fortaleza" })],
};

describe("fichas de clientes", () => {
  it("junta pelo vínculo salvo ou pelo nome, sem ligar para acento e caixa", () => {
    const clients = [client("a", "IPR Saúde"), client("b", "Loja da Maria")];
    expect(recordsOf("a", records, clients).sites.map((s) => s.id)).toEqual(["s1"]);
    expect(recordsOf("a", records, clients).proposals.map((p) => p.id)).toEqual(["p1"]);
    expect(recordsOf("b", records, clients).sites.map((s) => s.id)).toEqual(["s2"]);
  });

  it("não adivinha quando duas fichas têm o mesmo nome", () => {
    const clients = [client("a", "Napoleão"), client("b", "Napoleao")];
    expect(recordsOf("a", records, clients).proposals).toEqual([]);
    expect(recordsOf(null, records, clients).proposals.map((p) => p.id)).toContain("p2");
  });

  it("vínculo com ficha excluída volta a ficar livre", () => {
    expect(recordsOf(null, records, []).sites.map((s) => s.id)).toEqual(["s1", "s2"]);
  });

  it("sugere fichas e aproveita os dados do recibo", () => {
    const napoleao = suggestClients(records, [])!.find((s) => s.key === "napoleao")!;
    expect([napoleao.records.proposals.length, napoleao.records.receipts.length]).toEqual([1, 1]);
    expect(prefill(napoleao)).toMatchObject({ name: "Napoleão", document: "123", city: "Fortaleza" });
  });

  it("formata WhatsApp e datas", () => {
    expect(whatsappUrl("(85) 99999-0000")).toBe("https://wa.me/5585999990000");
    expect(whatsappUrl("+55 85 99999-0000")).toBe("https://wa.me/5585999990000");
    expect(whatsappUrl("123")).toBeNull();
    expect(formatDay("2026-05-04")).toBe("04/05/2026");
  });
});
