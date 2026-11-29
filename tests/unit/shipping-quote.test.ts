import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  __resetQuoteCache,
  formatCep,
  freeShippingThreshold,
  quoteFreteFromCep,
  quoteShipping,
  resolveShippingForOrder,
} from "@/lib/shipping/quote";

const CORREIOS_KEYS = ["CORREIOS_USUARIO", "CORREIOS_CODIGO_ACESSO", "CORREIOS_CARTAO_POSTAGEM", "CORREIOS_CEP_ORIGEM"];

beforeEach(() => {
  CORREIOS_KEYS.forEach((k) => delete process.env[k]);
  delete process.env.FRETE_GRATIS_ACIMA;
  delete process.env.FRETE_DIAS_MANUSEIO;
  __resetQuoteCache();
});
afterEach(() => vi.unstubAllGlobals());

describe("tabela estimada", () => {
  it("rejeita CEP inválido", () => {
    expect(quoteFreteFromCep("123")).toEqual({ error: "CEP inválido. Informe 8 dígitos.", status: 400 });
  });

  it("formata CEP", () => {
    expect(formatCep("01310100")).toBe("01310-100");
    expect(formatCep("01310-100")).toBe("01310-100");
  });

  it("cota SEDEX e PAC com SEDEX mais rápido", () => {
    const r = quoteFreteFromCep("01310100", 100);
    if ("error" in r) throw new Error(r.error);
    expect(r.fonte).toBe("tabela_estimada");
    expect(r.opcoes.map((o) => o.servico)).toEqual(["SEDEX", "PAC"]);
    const [sedex, pac] = r.opcoes;
    expect(sedex.prazo).toBeLessThan(pac.prazo);
    expect(sedex.preco).toBeGreaterThan(pac.preco);
  });

  it("regiões mais distantes custam mais", () => {
    const sp = quoteFreteFromCep("01310100", 0);
    const norte = quoteFreteFromCep("69005000", 0);
    if ("error" in sp || "error" in norte) throw new Error("quote");
    expect(norte.opcoes[1].preco).toBeGreaterThan(sp.opcoes[1].preco);
    expect(norte.opcoes[1].prazo).toBeGreaterThan(sp.opcoes[1].prazo);
  });

  it("SEDEX grátis acima do limite e mensagem de quanto falta abaixo", () => {
    const acima = quoteFreteFromCep("01310100", 300);
    const abaixo = quoteFreteFromCep("01310100", 200);
    if ("error" in acima || "error" in abaixo) throw new Error("quote");
    expect(acima.opcoes[0]).toMatchObject({ servico: "SEDEX", preco: 0, gratis: true });
    expect(acima.opcoes[1].gratis).toBe(false);
    expect(abaixo.observacao).toContain("Faltam R$ 99,90");
  });

  it("limite de frete grátis configurável e desativável", () => {
    process.env.FRETE_GRATIS_ACIMA = "0";
    expect(freeShippingThreshold()).toBe(0);
    const r = quoteFreteFromCep("01310100", 1000);
    if ("error" in r) throw new Error(r.error);
    expect(r.opcoes.every((o) => !o.gratis)).toBe(true);
  });
});

describe("pedido: frete recalculado no servidor", () => {
  it("ignora o preço enviado pelo cliente", async () => {
    const r = await resolveShippingForOrder({ cep: "01310-100", service: "pac", clientPrice: 0.01, subtotal: 120 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.shipping.service).toBe("PAC");
    expect(r.shipping.price).toBeGreaterThan(1);
    expect(r.shipping.source).toBe("tabela_estimada");
  });

  it("recusa serviço desconhecido e CEP inválido", async () => {
    expect(await resolveShippingForOrder({ cep: "01310100", service: "motoboy", subtotal: 10 })).toEqual({
      ok: false,
      error: "Selecione SEDEX ou PAC",
    });
    expect((await resolveShippingForOrder({ cep: "1", service: "SEDEX", subtotal: 10 })).ok).toBe(false);
  });

  it("sem Correios configurado, não chama a rede", async () => {
    const spy = vi.fn();
    vi.stubGlobal("fetch", spy);
    const r = await quoteShipping({ cep: "01310100", subtotal: 50 });
    expect(spy).not.toHaveBeenCalled();
    expect("error" in r ? null : r.fonte).toBe("tabela_estimada");
  });
});
