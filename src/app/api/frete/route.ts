import { NextRequest, NextResponse } from "next/server";
import { quoteFrete } from "@/lib/shipping/quote";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const cep = searchParams.get("cep") ?? "";
  const valorPedido = Math.max(0, parseFloat(searchParams.get("valor") ?? "0") || 0);
  const pares = Math.min(20, Math.max(1, parseInt(searchParams.get("pares") ?? "1", 10) || 1));

  const resultado = await quoteFrete(cep, valorPedido, pares);
  if ("error" in resultado) {
    return NextResponse.json(
      { error: resultado.error },
      { status: resultado.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(resultado, {
    headers: { "Cache-Control": "private, max-age=300" },
  });
}
