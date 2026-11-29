import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  __resetCorreiosCache,
  cotarCorreios,
  getCorreiosConfig,
  pacoteParaPares,
  parseValorCorreios,
} from "@/lib/shipping/correios";
import { __resetQuoteCache, quoteShipping, resolveShippingForOrder } from "@/lib/shipping/quote";

const ENV = {
  CORREIOS_USUARIO: "12345678000199",
  CORREIOS_CODIGO_ACESSO: "segredo",
  CORREIOS_CARTAO_POSTAGEM: "0076543210",
  CORREIOS_CEP_ORIGEM: "14400-100",
  CORREIOS_CONTRATO: "9912345678",
};

type Call = { url: string; init?: RequestInit };

function mockCorreios(opts: { precoSedex?: string; precoPac?: string; prazoSedex?: number; prazoPac?: number; fail?: "token" | "preco" } = {}) {
  const calls: Call[] = [];
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    const json = (status: number, body: unknown) =>
      new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
    if (url.includes("/token/")) {
      if (opts.fail === "token") return json(401, { msgs: ["credenciais"] });
      return json(201, { token: "tok-123", expiraEm: new Date(Date.now() + 3600_000).toISOString() });
    }
    if (url.includes("/preco/")) {
      if (opts.fail === "preco") return json(500, { msgs: ["erro"] });
      const sedex = url.includes("/03220");
      return json(200, { coProduto: sedex ? "03220" : "03298", pcFinal: sedex ? opts.precoSedex ?? "31,40" : opts.precoPac ?? "19,90" });
    }
    if (url.includes("/prazo/")) {
      const sedex = url.includes("/03220");
      return json(200, { coProduto: sedex ? "03220" : "03298", prazoEntrega: sedex ? opts.prazoSedex ?? 2 : opts.prazoPac ?? 6 });
    }
    return json(404, {});
  });
  vi.stubGlobal("fetch", fetchMock);
  return { calls, fetchMock };
}

beforeEach(() => {
  Object.assign(process.env, ENV);
  delete process.env.FRETE_GRATIS_ACIMA;
  delete process.env.FRETE_DIAS_MANUSEIO;
  __resetCorreiosCache();
  __resetQuoteCache();
});
afterEach(() => {
  vi.unstubAllGlobals();
  Object.keys(ENV).forEach((k) => delete process.env[k]);
});

describe("configuração", () => {
  it("só ativa com usuário, código, cartão e CEP de origem", () => {
    expect(getCorreiosConfig()).toMatchObject({
      baseUrl: "https://api.correios.com.br",
      cepOrigem: "14400100",
      cartaoPostagem: "0076543210",
      codigos: { SEDEX: "03220", PAC: "03298" },
    });
    expect(getCorreiosConfig({ ...process.env, CORREIOS_CEP_ORIGEM: "" })).toBeNull();
    expect(getCorreiosConfig({ ...process.env, CORREIOS_AMBIENTE: "homologacao" })?.baseUrl).toBe(
      "https://apihom.correios.com.br"
    );
  });

  it("pacote cresce com o número de pares", () => {
    const um = pacoteParaPares(1, {} as NodeJS.ProcessEnv);
    const dois = pacoteParaPares(2, {} as NodeJS.ProcessEnv);
    expect(dois.pesoGramas).toBeGreaterThan(um.pesoGramas);
    expect(dois.altura).toBe(um.altura * 2);
  });

  it("converte valores no formato brasileiro", () => {
    expect(parseValorCorreios("11,64")).toBe(11.64);
    expect(parseValorCorreios("1.234,56")).toBe(1234.56);
    expect(parseValorCorreios(9.5)).toBe(9.5);
    expect(parseValorCorreios("")).toBeNull();
  });
});

describe("API dos Correios", () => {
  it("autentica com Basic + cartão e cota SEDEX/PAC com Bearer", async () => {
    const { calls } = mockCorreios();
    const r = await cotarCorreios("01310-100", 1);
    expect(r).toEqual([
      { servico: "SEDEX", codigo: "03220", preco: 31.4, prazo: 2 },
      { servico: "PAC", codigo: "03298", preco: 19.9, prazo: 6 },
    ]);
    const token = calls.find((c) => c.url.includes("/token/v1/autentica/cartaopostagem"))!;
    expect((token.init?.headers as Record<string, string>).Authorization).toBe(
      `Basic ${Buffer.from("12345678000199:segredo").toString("base64")}`
    );
    expect(JSON.parse(String(token.init?.body))).toMatchObject({ numero: "0076543210", contrato: "9912345678" });
    const preco = calls.find((c) => c.url.includes("/preco/v1/nacional/03220"))!;
    expect(preco.url).toContain("cepOrigem=14400100");
    expect(preco.url).toContain("cepDestino=01310100");
    expect(preco.url).toContain("nuContrato=9912345678");
    expect((preco.init?.headers as Record<string, string>).Authorization).toBe("Bearer tok-123");
  });

  it("reaproveita o token entre cotações", async () => {
    const { calls } = mockCorreios();
    await cotarCorreios("01310100", 1);
    await cotarCorreios("20040002", 2);
    expect(calls.filter((c) => c.url.includes("/token/")).length).toBe(1);
  });

  it("falha na API → null (checkout cai na tabela)", async () => {
    mockCorreios({ fail: "token" });
    expect(await cotarCorreios("01310100", 1)).toBeNull();
  });

  it("quoteShipping usa os valores reais + dia de separação e frete grátis", async () => {
    mockCorreios({ precoSedex: "40,00", prazoSedex: 3 });
    const r = await quoteShipping({ cep: "01310100", subtotal: 100, pares: 1 });
    if ("error" in r) throw new Error(r.error);
    expect(r.fonte).toBe("correios_api");
    expect(r.opcoes[0]).toMatchObject({ servico: "SEDEX", preco: 40, prazo: 4 });

    __resetQuoteCache();
    const gratis = await quoteShipping({ cep: "01310100", subtotal: 350, pares: 1 });
    if ("error" in gratis) throw new Error(gratis.error);
    expect(gratis.opcoes[0]).toMatchObject({ preco: 0, gratis: true });
  });

  it("API fora do ar → tabela estimada, sem erro para o cliente", async () => {
    mockCorreios({ fail: "preco" });
    const r = await quoteShipping({ cep: "01310100", subtotal: 100 });
    if ("error" in r) throw new Error(r.error);
    expect(r.fonte).toBe("tabela_estimada");
    expect(r.opcoes).toHaveLength(2);
  });

  it("pedido usa a mesma cotação da API (cache) e não o preço do cliente", async () => {
    const { calls } = mockCorreios({ precoPac: "22,50" });
    await quoteShipping({ cep: "01310100", subtotal: 100, pares: 1 });
    const before = calls.length;
    const r = await resolveShippingForOrder({ cep: "01310-100", service: "PAC", clientPrice: 1, subtotal: 100, pares: 1 });
    expect(r).toMatchObject({ ok: true, shipping: { price: 22.5, source: "correios_api" } });
    expect(calls.length).toBe(before); // veio do cache
  });
});
