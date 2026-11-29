"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, Loader2, Send } from "lucide-react";
import { WHATSAPP } from "@/lib/constants";
import { WhatsAppGlyph } from "@/components/ui/FloatingActions";

const ASSUNTO_PRESETS: Record<string, { subject: string; message: string }> = {
  pedido: {
    subject: "Pedido",
    message:
      "Olá! Gostaria de finalizar um pedido. Seguem os detalhes da sacola / modelos e tamanhos:\n\n",
  },
  troca: {
    subject: "Troca ou devolução",
    message:
      "Olá! Gostaria de solicitar uma troca ou devolução. Informações do pedido/produto:\n\n",
  },
};

function ContatoForm() {
  const searchParams = useSearchParams();
  const assuntoParam = (searchParams.get("assunto") ?? "").trim().toLowerCase();
  const mensagemParam = (searchParams.get("mensagem") ?? searchParams.get("msg") ?? "").trim();
  const nomeParam = (searchParams.get("nome") ?? searchParams.get("name") ?? "").trim();
  const emailParam = (searchParams.get("email") ?? "").trim();

  const preset = useMemo(() => {
    if (assuntoParam && ASSUNTO_PRESETS[assuntoParam]) return ASSUNTO_PRESETS[assuntoParam];
    if (assuntoParam) {
      return {
        subject: assuntoParam.charAt(0).toUpperCase() + assuntoParam.slice(1),
        message: "",
      };
    }
    return { subject: "", message: "" };
  }, [assuntoParam]);

  const [form, setForm] = useState({
    name: nomeParam,
    email: emailParam,
    subject: preset.subject,
    message: mensagemParam || preset.message,
  });
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("loading");
    try {
      const payload = {
        name: form.name,
        email: form.email,
        subject: form.subject,
        message: form.subject ? `[${form.subject}] ${form.message}` : form.message,
        assunto: assuntoParam || form.subject || undefined,
      };
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Falha no envio");
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section className="container-x pb-24 pt-10 md:pt-14">
      <nav className="breadcrumb" aria-label="Trilha de navegação">
        <Link href="/">Início</Link>
        <span aria-hidden>/</span>
        <span aria-current="page">Contato</span>
      </nav>
      <div className="mt-10 grid gap-12 md:mt-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="eyebrow text-accent-ink">Atendimento</p>
          <h1 className="display-xl mt-4">Fale com a Keeus.</h1>
          <p className="mt-6 max-w-md text-[16px] leading-7 text-stone-600">
            Dúvida sobre modelo, tamanho, disponibilidade ou pedido. Se for sobre um pedido já feito, informe o
            número — se não tiver, o e-mail usado na compra já ajuda a gente a achar.
          </p>

          <a
            href={WHATSAPP.href()}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-10 flex items-center gap-5 rounded-[24px] bg-ink p-5 text-white transition hover:bg-ink-2"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-ink">
              <WhatsAppGlyph className="h-7 w-7" />
            </span>
            <span className="flex-1">
              <span className="block text-[15px] font-semibold">WhatsApp — mais rápido</span>
              <span className="block font-mono text-sm text-white/60">{WHATSAPP.display}</span>
            </span>
            <ArrowUpRight size={20} className="text-white/50 transition group-hover:rotate-45 group-hover:text-accent" />
          </a>

          <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-line pt-8 text-sm">
            <div>
              <dt className="eyebrow text-stone-500">Trocas</dt>
              <dd className="mt-2">
                <Link href="/trocas" className="link-u link-u-on font-semibold">Ver condições</Link>
              </dd>
            </div>
            <div>
              <dt className="eyebrow text-stone-500">Dúvidas</dt>
              <dd className="mt-2">
                <Link href="/faq" className="link-u link-u-on font-semibold">Perguntas frequentes</Link>
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-[28px] border border-line bg-white p-6 md:p-10">
            {status === "done" ? (
              <div role="status" className="py-14">
                <p className="display-md">Mensagem recebida.</p>
                <p className="mt-3 text-[15px] text-stone-600">A equipe responde pelo e-mail informado.</p>
                <Link href="/colecao" className="btn-primary mt-8">
                  Voltar à coleção
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <p className="eyebrow text-stone-500">Formulário</p>
                {status === "error" && (
                  <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-800">
                    Não foi possível enviar agora. Tente novamente em instantes ou use o WhatsApp.
                  </p>
                )}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="mb-2 block text-sm font-semibold">Nome</label>
                    <input
                      id="contact-name"
                      required
                      autoComplete="name"
                      value={form.name}
                      onChange={(event) => setForm({ ...form, name: event.target.value })}
                      className="field"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="mb-2 block text-sm font-semibold">E-mail</label>
                    <input
                      id="contact-email"
                      required
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={(event) => setForm({ ...form, email: event.target.value })}
                      className="field"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="contact-subject" className="mb-2 block text-sm font-semibold">Assunto</label>
                  <input
                    id="contact-subject"
                    value={form.subject}
                    onChange={(event) => setForm({ ...form, subject: event.target.value })}
                    placeholder="Ex.: Pedido, troca, dúvida de tamanho"
                    className="field"
                  />
                  <div className="mt-3 flex flex-wrap gap-2">
                    {["Dúvida de tamanho", "Pedido", "Troca", "Disponibilidade"].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setForm({ ...form, subject: s })}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                          form.subject === s ? "border-ink bg-ink text-white" : "border-line hover:border-ink"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label htmlFor="contact-message" className="mb-2 block text-sm font-semibold">Mensagem</label>
                  <textarea
                    id="contact-message"
                    required
                    rows={6}
                    value={form.message}
                    onChange={(event) => setForm({ ...form, message: event.target.value })}
                    placeholder="Informe também o modelo e tamanho, se já souber."
                    className="field !min-h-40 resize-none py-3.5"
                  />
                </div>
                <button disabled={status === "loading"} className="btn-primary w-full !min-h-14">
                  {status === "loading" ? <Loader2 size={17} className="animate-spin" /> : <Send size={16} />}
                  Enviar mensagem
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function ContatoPage() {
  return (
    <Suspense
      fallback={
        <section className="container-x py-20">
          <p className="text-sm text-stone-500">Carregando formulário…</p>
        </section>
      }
    >
      <ContatoForm />
    </Suspense>
  );
}
