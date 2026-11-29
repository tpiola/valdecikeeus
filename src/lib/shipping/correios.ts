/**
 * Cliente da API dos Correios (contrato) — Token, Preço e Prazo.
 *
 * Fluxo:
 *  1. POST /token/v1/autentica/cartaopostagem  (Basic usuario:codigoAcesso, body { numero })
 *  2. GET  /preco/v1/nacional/{codigoServico}?cepOrigem&cepDestino&psObjeto&tpObjeto&dimensões
 *  3. GET  /prazo/v1/nacional/{codigoServico}?cepOrigem&cepDestino
 *
 * Só é usado quando as credenciais estão no ambiente (ver .env.example).
 * Qualquer falha devolve null e o chamador cai na tabela estimada — o checkout nunca trava.
 */

export type CorreiosServico = "SEDEX" | "PAC";

export type CorreiosCotacao = {
  servico: CorreiosServico;
  codigo: string;
  preco: number;
  prazo: number;
};

export type CorreiosConfig = {
  baseUrl: string;
  usuario: string;
  codigoAcesso: string;
  cartaoPostagem: string;
  contrato?: string;
  dr?: number;
  cepOrigem: string;
  codigos: Record<CorreiosServico, string>;
  precoVersao: string;
  prazoVersao: string;
  timeoutMs: number;
};

export type Pacote = {
  pesoGramas: number;
  comprimento: number;
  largura: number;
  altura: number;
};

const onlyDigits = (v: string | undefined) => (v ?? "").replace(/\D/g, "");

export function getCorreiosConfig(env: NodeJS.ProcessEnv = process.env): CorreiosConfig | null {
  const usuario = env.CORREIOS_USUARIO?.trim();
  const codigoAcesso = env.CORREIOS_CODIGO_ACESSO?.trim();
  const cartaoPostagem = onlyDigits(env.CORREIOS_CARTAO_POSTAGEM);
  const cepOrigem = onlyDigits(env.CORREIOS_CEP_ORIGEM);
  if (!usuario || !codigoAcesso || !cartaoPostagem || cepOrigem.length !== 8) return null;

  const homolog = (env.CORREIOS_AMBIENTE || "").toLowerCase().startsWith("homolog");
  return {
    baseUrl: (env.CORREIOS_API_URL || (homolog ? "https://apihom.correios.com.br" : "https://api.correios.com.br")).replace(/\/$/, ""),
    usuario,
    codigoAcesso,
    cartaoPostagem,
    contrato: onlyDigits(env.CORREIOS_CONTRATO) || undefined,
    dr: env.CORREIOS_DR ? Number(env.CORREIOS_DR) : undefined,
    cepOrigem,
    codigos: {
      SEDEX: onlyDigits(env.CORREIOS_SERVICO_SEDEX) || "03220",
      PAC: onlyDigits(env.CORREIOS_SERVICO_PAC) || "03298",
    },
    precoVersao: env.CORREIOS_PRECO_VERSAO || "v1",
    prazoVersao: env.CORREIOS_PRAZO_VERSAO || "v1",
    timeoutMs: Number(env.CORREIOS_TIMEOUT_MS) || 5000,
  };
}

/** Embalagem estimada a partir do número de pares (valores ajustáveis por env). */
export function pacoteParaPares(pares: number, env: NodeJS.ProcessEnv = process.env): Pacote {
  const n = Math.max(1, Math.min(20, Math.round(pares) || 1));
  const pesoPar = Number(env.FRETE_PESO_PAR_G) || 450;
  const comprimento = Number(env.FRETE_CAIXA_COMPRIMENTO_CM) || 32;
  const largura = Number(env.FRETE_CAIXA_LARGURA_CM) || 22;
  const alturaPar = Number(env.FRETE_CAIXA_ALTURA_POR_PAR_CM) || 10;
  return {
    pesoGramas: pesoPar * n + 150, // + embalagem
    comprimento,
    largura,
    altura: Math.min(100, alturaPar * n),
  };
}

/** "11,64" | "1.234,56" | 11.64 → 11.64 */
export function parseValorCorreios(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v !== "string" || !v.trim()) return null;
  const n = Number(v.trim().replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

type TokenCache = { token: string; expiresAt: number; key: string };
let tokenCache: TokenCache | null = null;

/** Só para testes. */
export function __resetCorreiosCache() {
  tokenCache = null;
}

async function fetchJson(url: string, init: RequestInit, timeoutMs: number): Promise<unknown> {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs), cache: "no-store" });
  const text = await res.text();
  if (!res.ok) throw new Error(`Correios ${res.status}: ${text.slice(0, 200)}`);
  return text ? JSON.parse(text) : null;
}

export async function getCorreiosToken(cfg: CorreiosConfig, now = Date.now()): Promise<string> {
  const key = `${cfg.baseUrl}|${cfg.usuario}|${cfg.cartaoPostagem}`;
  if (tokenCache && tokenCache.key === key && tokenCache.expiresAt - 5 * 60_000 > now) {
    return tokenCache.token;
  }
  const basic = Buffer.from(`${cfg.usuario}:${cfg.codigoAcesso}`).toString("base64");
  const body: Record<string, unknown> = { numero: cfg.cartaoPostagem };
  if (cfg.contrato) body.contrato = cfg.contrato;
  if (cfg.dr) body.dr = cfg.dr;

  const data = (await fetchJson(
    `${cfg.baseUrl}/token/v1/autentica/cartaopostagem`,
    {
      method: "POST",
      headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    },
    cfg.timeoutMs
  )) as { token?: string; expiraEm?: string } | null;

  if (!data?.token) throw new Error("Correios: token ausente na resposta");
  const exp = data.expiraEm ? Date.parse(data.expiraEm) : NaN;
  tokenCache = {
    token: data.token,
    key,
    // sem expiraEm válido, assume 1h
    expiresAt: Number.isFinite(exp) ? exp : now + 60 * 60_000,
  };
  return data.token;
}

async function cotarServico(
  cfg: CorreiosConfig,
  token: string,
  servico: CorreiosServico,
  cepDestino: string,
  pacote: Pacote
): Promise<CorreiosCotacao> {
  const codigo = cfg.codigos[servico];
  const headers = { Authorization: `Bearer ${token}`, Accept: "application/json" };

  const precoParams = new URLSearchParams({
    cepOrigem: cfg.cepOrigem,
    cepDestino,
    psObjeto: String(Math.round(pacote.pesoGramas)),
    tpObjeto: "2",
    comprimento: String(pacote.comprimento),
    largura: String(pacote.largura),
    altura: String(pacote.altura),
  });
  if (cfg.contrato) precoParams.set("nuContrato", cfg.contrato);
  if (cfg.dr) precoParams.set("nuDR", String(cfg.dr));

  const prazoParams = new URLSearchParams({ cepOrigem: cfg.cepOrigem, cepDestino });

  const [preco, prazo] = await Promise.all([
    fetchJson(`${cfg.baseUrl}/preco/${cfg.precoVersao}/nacional/${codigo}?${precoParams}`, { headers }, cfg.timeoutMs),
    fetchJson(`${cfg.baseUrl}/prazo/${cfg.prazoVersao}/nacional/${codigo}?${prazoParams}`, { headers }, cfg.timeoutMs),
  ]);

  const valor = parseValorCorreios((preco as { pcFinal?: unknown } | null)?.pcFinal);
  const prazoRaw = (prazo as { prazoEntrega?: unknown } | null)?.prazoEntrega;
  const dias = typeof prazoRaw === "number" ? prazoRaw : Number(prazoRaw);
  const erro =
    (preco as { txErro?: string } | null)?.txErro || (prazo as { txErro?: string } | null)?.txErro;

  if (erro) throw new Error(`Correios ${servico}: ${erro}`);
  if (valor === null || !Number.isFinite(dias) || dias <= 0) {
    throw new Error(`Correios ${servico}: resposta sem preço/prazo`);
  }
  return { servico, codigo, preco: valor, prazo: dias };
}

/**
 * Cota SEDEX e PAC na API dos Correios.
 * Retorna null se não configurado ou se a API falhar (o chamador usa a tabela).
 */
export async function cotarCorreios(
  cepDestino: string,
  pares: number,
  cfg: CorreiosConfig | null = getCorreiosConfig()
): Promise<CorreiosCotacao[] | null> {
  if (!cfg) return null;
  const destino = onlyDigits(cepDestino);
  if (destino.length !== 8) return null;
  try {
    const token = await getCorreiosToken(cfg);
    const pacote = pacoteParaPares(pares);
    const results = await Promise.allSettled([
      cotarServico(cfg, token, "SEDEX", destino, pacote),
      cotarServico(cfg, token, "PAC", destino, pacote),
    ]);
    const ok = results
      .filter((r): r is PromiseFulfilledResult<CorreiosCotacao> => r.status === "fulfilled")
      .map((r) => r.value);
    for (const r of results) {
      if (r.status === "rejected") console.warn("[correios]", (r.reason as Error)?.message);
    }
    return ok.length ? ok : null;
  } catch (err) {
    // token inválido/expirado: limpa cache para a próxima tentativa
    tokenCache = null;
    console.warn("[correios] fallback para tabela:", (err as Error)?.message);
    return null;
  }
}
