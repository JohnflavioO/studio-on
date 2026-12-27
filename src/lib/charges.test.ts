import { describe, expect, it } from "vitest";
import { addMonths, chargeNote, chargeState, reminderUrl, summarize, todayIso, type Charge } from "./charges";
import { EMPTY_CLIENT } from "./clients";

const charge = (extra: Partial<Charge>): Charge => ({
  id: "a",
  client_id: "c",
  client_name: "Ana",
  month: "2027-01",
  due_date: "2027-01-10",
  amount: 100,
  plan_name: null,
  status: "open",
  ...extra,
});
const today = "2027-01-15";

describe("mensalidades", () => {
  it("troca de mês e de ano", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2027-01", -1)).toBe("2026-12");
    expect(todayIso(new Date(2027, 0, 5, 23, 30))).toBe("2027-01-05");
  });

  it("separa atrasada, de hoje e a vencer", () => {
    expect(chargeState(charge({}), today)).toBe("late");
    expect(chargeState(charge({ due_date: today }), today)).toBe("today");
    expect(chargeState(charge({ due_date: "2027-01-20" }), today)).toBe("open");
    expect(chargeState(charge({ status: "paid" }), today)).toBe("paid");
    expect(chargeNote(charge({}), today)).toBe("venceu em 10/01/2027 · 5 dias de atraso");
  });

  it("soma o mês e o atraso de todos os meses", () => {
    const list = [
      charge({ month: "2026-12", due_date: "2026-12-10", amount: 50 }),
      charge({ status: "paid", paid_amount: 90 }),
      charge({ due_date: "2027-01-20", amount: 200 }),
      charge({ status: "waived", amount: 999 }),
    ];
    expect(summarize(list, "2027-01", today)).toEqual({ expected: 290, received: 90, open: 200, late: 50, lateCount: 1, count: 2, paidCount: 1 });
  });

  it("escreve o lembrete e exige telefone", () => {
    const client = { ...EMPTY_CLIENT, id: "c", name: "Ana", contact_name: "Ana Souza", phone: "85999990000", created_at: "" };
    const text = decodeURIComponent(reminderUrl(charge({}), client, today)!);
    expect(text).toContain("https://wa.me/5585999990000?text=Olá, Ana!");
    expect(text).toContain("venceu em 10/01/2027");
    expect(reminderUrl(charge({}), undefined, today)).toBeNull();
  });
});
