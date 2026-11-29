import { describe, expect, it } from "vitest";
import { parseLead } from "@/lib/leads";
import { categoryLabel, discountPct, formatBRL } from "@/lib/format";

describe("leads", () => {
  it("newsletter só com e-mail", () => {
    expect(parseLead({ email: " Ana@Email.com " })).toEqual({
      ok: true,
      lead: { kind: "newsletter", name: null, email: "ana@email.com", subject: null, message: null },
    });
  });
  it("contato exige nome", () => {
    expect(parseLead({ email: "a@b.co", message: "oi" })).toEqual({ ok: false, error: "Informe seu nome" });
    expect(parseLead({ email: "a@b.co", name: "Ana", message: "oi" })).toMatchObject({ ok: true, lead: { kind: "contato" } });
  });
  it("recusa e-mail inválido e corpo vazio", () => {
    expect(parseLead({ email: "sem-arroba" }).ok).toBe(false);
    expect(parseLead(null).ok).toBe(false);
  });
});

describe("formatação", () => {
  it("BRL", () => {
    expect(formatBRL(149.9)).toBe("R$ 149,90");
    expect(formatBRL(1299)).toBe("R$ 1.299,00");
  });
  it("desconto", () => {
    expect(discountPct(149.9, 179.9)).toBe(17);
    expect(discountPct(100, 90)).toBeNull();
    expect(discountPct(100)).toBeNull();
  });
  it("categorias", () => {
    expect(categoryLabel("slides")).toBe("Slide");
    expect(categoryLabel("flipflops")).toBe("Chinelo de dedo");
    expect(categoryLabel("kits")).toBe("Kit");
  });
});
