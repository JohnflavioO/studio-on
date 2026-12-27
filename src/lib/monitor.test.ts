import { describe, expect, it } from "vitest";
import { formatDuration, formatUptime, isMonitorStale } from "./monitor";

describe("monitoramento", () => {
  it("só diz 100% sem nenhuma falha", () => {
    expect(formatUptime(100)).toBe("100%");
    expect(formatUptime(99.999)).toBe("99,99%");
    expect(formatUptime(98.5)).toBe("98,5%");
  });

  it("mostra a duração da queda", () => {
    expect(formatDuration("2026-12-28T10:00:00Z", "2026-12-28T10:20:00Z")).toBe("20 min");
    expect(formatDuration("2026-12-28T10:00:00Z", "2026-12-28T13:05:00Z")).toBe("3 h 5 min");
    expect(formatDuration("2026-12-28T10:00:00Z", "2026-12-31T10:00:00Z")).toBe("3 dias");
  });

  it("percebe quando o monitor parou", () => {
    const at = (min: number) => ({ checked_at: new Date(Date.now() - min * 60_000).toISOString(), sites: {}, incidents: [] });
    expect(isMonitorStale(at(12))).toBe(false);
    expect(isMonitorStale(at(60))).toBe(true);
    expect(isMonitorStale({ checked_at: null, sites: {}, incidents: [] })).toBe(true);
  });
});
