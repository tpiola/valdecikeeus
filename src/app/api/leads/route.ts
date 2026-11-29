import { NextResponse } from "next/server";
import { forwardLead, parseLead, saveLead } from "@/lib/leads";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const parsed = parseLead(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  // Banco e automação são independentes: um falhar não derruba o outro.
  const [db, hook] = await Promise.allSettled([saveLead(parsed.lead), forwardLead(parsed.lead)]);
  for (const r of [db, hook]) {
    if (r.status === "rejected") console.error("[leads]", (r.reason as Error)?.message);
  }

  const delivered =
    (db.status === "fulfilled" && db.value === "saved") ||
    (hook.status === "fulfilled" && hook.value === "sent");
  const nothingConfigured =
    db.status === "fulfilled" && db.value === "skipped" && hook.status === "fulfilled" && hook.value === "skipped";

  if (!delivered && !nothingConfigured) {
    return NextResponse.json(
      { error: "Não foi possível registrar agora. Tente novamente ou chame no WhatsApp." },
      { status: 502 }
    );
  }
  return NextResponse.json({ ok: true });
}
