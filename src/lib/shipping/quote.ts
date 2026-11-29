/**
 * Server-side frete quote — single source of truth for /api/frete and POST /api/orders.
 * Never trust client-provided shipping.price.
 *
 * Fonte: API dos Correios (quando CORREIOS_* está configurado) → tabela estimada (fallback).
 */
import { cotarCorreios, getCorreiosConfig, type CorreiosCotacao } from "./correios";

/** Pedido mínimo para SEDEX grátis (override: FRETE_GRATIS_ACIMA; 0 desativa). */
export function freeShippingThreshold(env: NodeJS.ProcessEnv = process.env): number {
  const raw = env.FRETE_GRATIS_ACIMA;
  if (raw === undefined || raw === "") return 299.9;
  const n = Number(raw.replace(",", "."));
  return Number.isFinite(n) ? n : 299.9;
}

/** Dias de separação somados ao prazo dos Correios. */
export function handlingDays(env: NodeJS.ProcessEnv = process.env): number {
  const n = Number(env.FRETE_DIAS_MANUSEIO);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : 1;
}

const brl = (n: number) => n.toFixed(2).replace(".", ",");

const CORREIOS_TABLE = {
  capital: { sedex: { price: 22.9, days: 2 }, pac: { price: 14.5, days: 5 } },
  sul_sudeste: { sedex: { price: 28.9, days: 3 }, pac: { price: 17.9, days: 7 } },
  centro_oeste: { sedex: { price: 33.9, days: 3 }, pac: { price: 19.5, days: 8 } },
  nordeste: { sedex: { price: 38.9, days: 4 }, pac: { price: 22.5, days: 10 } },
  norte: { sedex: { price: 44.9, days: 5 }, pac: { price: 27.5, days: 12 } },
} as const;

type Region = keyof typeof CORREIOS_TABLE;

export type FreteServiceName = "SEDEX" | "PAC";

export type FreteOpcaoServer = {
  servico: FreteServiceName;
  transportadora: string;
  preco: number;
  prazo: number;
  gratis: boolean;
  descricao: string;
};

export type FreteQuoteResult = {
  cep: string;
  cidade: string;
  estado: string;
  opcoes: FreteOpcaoServer[];
  observacao: string;
  fonte: "correios_api" | "tabela_estimada";
};

function getRegionByCep(cep: string): Region {
  const num = parseInt(cep.replace(/\D/g, "").slice(0, 5), 10);
  if ((num >= 1000 && num <= 9999) || (num >= 20000 && num <= 23799)) return "capital";
  if (num >= 10000 && num <= 39999) return "sul_sudeste";
  if (num >= 80000 && num <= 99999) return "sul_sudeste";
  if (num >= 70000 && num <= 79999) return "centro_oeste";
  if (num >= 40000 && num <= 65999) return "nordeste";
  if (num >= 66000 && num <= 69999) return "norte";
  return "sul_sudeste";
}

export function normalizeCep(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 8);
}

export function formatCep(raw: string): string {
  const d = normalizeCep(raw);
  if (d.length !== 8) return d;
  return `${d.slice(0, 5)}-${d.slice(5)}`;
}

function buildResult(
  cep: string,
  valorPedido: number,
  base: Array<{ servico: FreteServiceName; preco: number; prazo: number }>,
  fonte: FreteQuoteResult["fonte"],
  meta?: { cidade?: string; estado?: string }
): FreteQuoteResult {
  const limite = freeShippingThreshold();
  const freteGratisSedex = limite > 0 && valorPedido >= limite;
  const ordem: FreteServiceName[] = ["SEDEX", "PAC"];
  const opcoes = ordem
    .map((servico) => base.find((o) => o.servico === servico))
    .filter((o): o is { servico: FreteServiceName; preco: number; prazo: number } => Boolean(o))
    .map((o) => {
      const gratis = o.servico === "SEDEX" && freteGratisSedex;
      return {
        servico: o.servico,
        transportadora: "Correios",
        preco: gratis ? 0 : Number(o.preco.toFixed(2)),
        prazo: o.prazo,
        gratis,
        descricao:
          o.servico === "SEDEX"
            ? `Entrega expressa em até ${o.prazo} dias úteis`
            : `Entrega econômica em até ${o.prazo} dias úteis`,
      };
    });

  return {
    cep: formatCep(cep),
    cidade: meta?.cidade ?? "",
    estado: meta?.estado ?? "",
    opcoes,
    observacao:
      limite <= 0
        ? fonte === "correios_api"
          ? "Valores e prazos calculados na API dos Correios."
          : "Valores estimados por região."
        : freteGratisSedex
          ? `SEDEX grátis para pedidos acima de R$ ${brl(limite)}.`
          : valorPedido > 0
            ? `Faltam R$ ${brl(limite - valorPedido)} para frete SEDEX grátis`
            : `Frete SEDEX grátis em compras acima de R$ ${brl(limite)}`,
    fonte,
  };
}

/** Pure quote from CEP digits + order subtotal using the regional table (no network). */
export function quoteFreteFromCep(
  cepDigits: string,
  valorPedido = 0,
  meta?: { cidade?: string; estado?: string }
): FreteQuoteResult | { error: string; status: number } {
  const cep = normalizeCep(cepDigits);
  if (cep.length !== 8) {
    return { error: "CEP inválido. Informe 8 dígitos.", status: 400 };
  }
  const tabela = CORREIOS_TABLE[getRegionByCep(cep)];
  const extra = handlingDays();
  return buildResult(
    cep,
    valorPedido,
    [
      { servico: "SEDEX", preco: tabela.sedex.price, prazo: tabela.sedex.days + extra - 1 },
      { servico: "PAC", preco: tabela.pac.price, prazo: tabela.pac.days + extra - 1 },
    ],
    "tabela_estimada",
    meta
  );
}

/* Cache curto das cotações dos Correios (mesma rota + nº de pares). */
const quoteCache = new Map<string, { at: number; value: CorreiosCotacao[] }>();
const QUOTE_TTL = 30 * 60_000;

/** Só para testes. */
export function __resetQuoteCache() {
  quoteCache.clear();
}

/**
 * Cotação completa: Correios (se configurado) com fallback automático para a tabela.
 * Usada tanto pela API pública quanto pela criação do pedido.
 */
export async function quoteShipping(input: {
  cep: string;
  subtotal: number;
  pares?: number;
  cidade?: string;
  estado?: string;
}): Promise<FreteQuoteResult | { error: string; status: number }> {
  const cep = normalizeCep(input.cep);
  if (cep.length !== 8) return { error: "CEP inválido. Informe 8 dígitos.", status: 400 };
  const pares = Math.max(1, Math.round(input.pares ?? 1));
  const meta = { cidade: input.cidade, estado: input.estado };

  if (getCorreiosConfig()) {
    const key = `${cep}|${pares}`;
    const hit = quoteCache.get(key);
    let cotacoes = hit && Date.now() - hit.at < QUOTE_TTL ? hit.value : null;
    if (!cotacoes) {
      cotacoes = await cotarCorreios(cep, pares);
      if (cotacoes) {
        quoteCache.set(key, { at: Date.now(), value: cotacoes });
        if (quoteCache.size > 500) quoteCache.delete(quoteCache.keys().next().value as string);
      }
    }
    if (cotacoes?.length) {
      const extra = handlingDays();
      return buildResult(
        cep,
        input.subtotal,
        cotacoes.map((c) => ({ servico: c.servico, preco: c.preco, prazo: c.prazo + extra })),
        "correios_api",
        meta
      );
    }
  }
  return quoteFreteFromCep(cep, input.subtotal, meta);
}

/** Resolve a selected service against a fresh server quote. Rejects client price. */
export async function resolveShippingForOrder(input: {
  cep?: string;
  service?: string;
  /** Ignored — never trusted. */
  clientPrice?: number;
  subtotal: number;
  pares?: number;
  cidade?: string;
  estado?: string;
}): Promise<
  | {
      ok: true;
      shipping: {
        cep: string;
        service: FreteServiceName;
        carrier: string;
        price: number;
        days: number;
        id: string;
        source: FreteQuoteResult["fonte"];
      };
    }
  | { ok: false; error: string }
> {
  const cep = normalizeCep(input.cep || "");
  if (cep.length !== 8) {
    return { ok: false, error: "CEP de frete inválido" };
  }
  const service = (input.service || "").toUpperCase();
  if (service !== "SEDEX" && service !== "PAC") {
    return { ok: false, error: "Selecione SEDEX ou PAC" };
  }

  const quoted = await quoteShipping({
    cep,
    subtotal: input.subtotal,
    pares: input.pares,
    cidade: input.cidade,
    estado: input.estado,
  });
  if ("error" in quoted) {
    return { ok: false, error: quoted.error };
  }

  const opcao = quoted.opcoes.find((o) => o.servico === service);
  if (!opcao) {
    return { ok: false, error: "Serviço de frete indisponível" };
  }

  return {
    ok: true,
    shipping: {
      id: opcao.servico,
      cep: quoted.cep,
      service: opcao.servico,
      carrier: opcao.transportadora,
      price: Number(opcao.preco.toFixed(2)),
      days: opcao.prazo,
      source: quoted.fonte,
    },
  };
}

/** Full quote with ViaCEP city/state enrichment (for HTTP API). */
export async function quoteFrete(
  cepRaw: string,
  valorPedido = 0,
  pares = 1
): Promise<FreteQuoteResult | { error: string; status: number }> {
  const cep = normalizeCep(cepRaw);
  if (cep.length !== 8) {
    return { error: "CEP inválido. Informe 8 dígitos.", status: 400 };
  }

  let cidade = "";
  let estado = "";
  try {
    const viaCep = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(3500),
    });
    if (viaCep.ok) {
      const data = (await viaCep.json()) as { erro?: boolean; localidade?: string; uf?: string };
      if (data.erro) {
        return { error: "CEP não encontrado.", status: 404 };
      }
      cidade = data.localidade ?? "";
      estado = data.uf ?? "";
    }
  } catch {
    /* continue with region estimate */
  }

  return quoteShipping({ cep, subtotal: valorPedido, pares, cidade, estado });
}
