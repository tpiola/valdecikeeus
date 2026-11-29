import { getSupabaseServiceKey, getSupabaseUrl, isSupabaseConfigured } from "@/lib/commerce/config";

export type LeadInput = {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
};

export type Lead = {
  kind: "newsletter" | "contato";
  name: string | null;
  email: string;
  subject: string | null;
  message: string | null;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clip = (v: unknown, max: number) =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;

/** Valida e normaliza. Mensagem presente = formulário de contato; senão, newsletter. */
export function parseLead(body: unknown): { ok: true; lead: Lead } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Dados inválidos" };
  const b = body as LeadInput;
  const email = clip(b.email, 200)?.toLowerCase() ?? "";
  if (!EMAIL_RE.test(email)) return { ok: false, error: "Informe um e-mail válido" };
  const message = clip(b.message, 5000);
  const name = clip(b.name, 120);
  if (message && !name) return { ok: false, error: "Informe seu nome" };
  return {
    ok: true,
    lead: {
      kind: message ? "contato" : "newsletter",
      name,
      email,
      subject: clip(b.subject, 200),
      message,
    },
  };
}

/** Grava no Supabase (tabela leads). Newsletter repetida não gera erro. */
export async function saveLead(lead: Lead): Promise<"saved" | "skipped"> {
  if (!isSupabaseConfigured()) return "skipped";
  const url = getSupabaseUrl()!.replace(/\/$/, "");
  const key = getSupabaseServiceKey()!;
  const res = await fetch(`${url}/rest/v1/leads`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(lead),
    signal: AbortSignal.timeout(5000),
  });
  // 409 = e-mail já inscrito na newsletter
  if (!res.ok && res.status !== 409) {
    throw new Error(`Supabase leads ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
  return "saved";
}

/** Encaminha para automação (n8n/Make/Zapier), se configurado. */
export async function forwardLead(lead: Lead): Promise<"sent" | "skipped"> {
  const webhookUrl = process.env.N8N_LEADS_WEBHOOK_URL;
  if (!webhookUrl) return "skipped";
  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...lead, source: "keeus-site", at: new Date().toISOString() }),
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`Webhook leads ${res.status}`);
  return "sent";
}
