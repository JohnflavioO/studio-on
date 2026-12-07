import { describe, expect, it } from "vitest";
import { formatMoneyText, normalizeTimestamp, sortByCreatedAtDesc } from "./studioOnApi";

describe("studioOnApi", () => {
  it("converte o created_at da API para ISO", () => {
    const iso = normalizeTimestamp("2026-05-04 13:43:37.560259+00");
    expect(iso).toBe("2026-05-04T13:43:37.560259+00:00");
    expect(new Date(iso).toISOString()).toBe("2026-05-04T13:43:37.560Z");
  });

  it("mantém o formato do Supabase como está", () => {
    expect(normalizeTimestamp("2026-05-04T13:43:37.560259+00:00")).toBe("2026-05-04T13:43:37.560259+00:00");
  });

  it("formata valores numéricos como o texto do Supabase", () => {
    expect(formatMoneyText(199)).toBe("199,00");
    expect(formatMoneyText(97.9)).toBe("97,90");
    expect(formatMoneyText("997")).toBe("997");
    expect(formatMoneyText(null)).toBe("");
  });

  it("ordena do mais recente para o mais antigo", () => {
    const rows = [
      { id: "a", created_at: "2026-04-24T14:19:08+00:00" },
      { id: "b", created_at: "2026-05-04T13:43:37+00:00" },
      { id: "c", created_at: "2026-04-24T18:29:43+00:00" },
    ];
    expect(sortByCreatedAtDesc(rows).map(r => r.id)).toEqual(["b", "c", "a"]);
  });
});
