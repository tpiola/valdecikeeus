import { NextRequest, NextResponse } from "next/server";
import { commerceStatus, getSupabaseServiceKey, getSupabaseUrl, isSupabaseConfigured } from "@/lib/commerce";
import { getCorreiosConfig, getCorreiosToken } from "@/lib/shipping/correios";
import { freeShippingThreshold, handlingDays } from "@/lib/shipping/quote";

export const dynamic = "force-dynamic";

/**
 * Diagnóstico de integrações (sem segredos).
 * GET /api/health          → o que está configurado
 * GET /api/health?deep=1   → também testa banco e token dos Correios (exige ADMIN_PASSWORD via Basic)
 */
export async function GET(req: NextRequest) {
  const deep = req.nextUrl.searchParams.get("deep") === "1";
  const status = commerceStatus();
  const correios = getCorreiosConfig();

  const body: Record<string, unknown> = {
    ok: true,
    database: { provider: status.supabase ? "supabase" : status.isDevFileAdapter ? "arquivo-local (dev)" : "nenhum", configured: status.databaseConfigured },
    payments: { mercadopago: status.mercadopago },
    shipping: {
      source: correios ? "correios_api" : "tabela_estimada",
      origin: correios ? `${correios.cepOrigem.slice(0, 5)}-${correios.cepOrigem.slice(5)}` : null,
      freeAbove: freeShippingThreshold(),
      handlingDays: handlingDays(),
    },
    leads: { webhook: Boolean(process.env.N8N_LEADS_WEBHOOK_URL), database: isSupabaseConfigured() },
    ordersEnabled: status.canPersistOrders,
  };

  if (deep) {
    const pass = process.env.ADMIN_PASSWORD || process.env.ADMIN_TOKEN;
    const auth = req.headers.get("authorization") || "";
    const given = auth.startsWith("Basic ") ? Buffer.from(auth.slice(6), "base64").toString().split(":").slice(1).join(":") : "";
    if (!pass || given !== pass) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401, headers: { "WWW-Authenticate": 'Basic realm="keeus"' } });
    }
    const checks: Record<string, string> = {};
    if (isSupabaseConfigured()) {
      try {
        const res = await fetch(`${getSupabaseUrl()!.replace(/\/$/, "")}/rest/v1/products?select=id&limit=1`, {
          headers: { apikey: getSupabaseServiceKey()!, Authorization: `Bearer ${getSupabaseServiceKey()}` },
          signal: AbortSignal.timeout(5000),
        });
        checks.database = res.ok ? "ok" : `erro ${res.status}`;
      } catch (e) {
        checks.database = `falha: ${(e as Error).message}`;
      }
    }
    if (correios) {
      try {
        await getCorreiosToken(correios);
        checks.correios = "ok";
      } catch (e) {
        checks.correios = `falha: ${(e as Error).message}`;
      }
    }
    body.checks = checks;
  }

  return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
}
