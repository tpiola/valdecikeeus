"use client";

import { useState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";

export default function LeadCapture() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });
      if (!response.ok) throw new Error("fail");
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };

  return (
    <section className="container-x pb-16 md:pb-24">
      <div className="grain relative overflow-hidden rounded-[32px] bg-accent px-6 py-14 text-ink md:px-14 md:py-20">
        <div aria-hidden className="pointer-events-none absolute -right-10 -top-16 select-none font-display text-[18rem] font-semibold leading-none tracking-[-0.06em] text-ink/[0.07] md:text-[26rem]">
          new
        </div>
        <div className="relative z-[2] grid gap-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <p className="eyebrow">Lista Keeus</p>
            <h2 className="display-lg mt-4">Lançamentos e reposições primeiro.</h2>
            <p className="mt-5 max-w-md text-[15px] font-medium leading-7 text-ink/75">
              Novos modelos e volta de numeração direto no seu e-mail. Sem spam, sem empurrar outra coisa.
            </p>
          </div>
          <div className="md:col-span-6">
            {status === "done" ? (
              <p className="flex items-center gap-3 font-display text-2xl font-medium" role="status">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-accent">
                  <Check size={20} />
                </span>
                Inscrição confirmada. Até já!
              </p>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                {status === "error" && (
                  <p role="alert" className="text-sm font-bold">
                    Não foi possível concluir agora. Confira os dados e tente novamente.
                  </p>
                )}
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="sr-only" htmlFor="lead-name">Nome</label>
                  <input
                    id="lead-name"
                    required
                    name="name"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome"
                    className="min-h-14 rounded-full border-[1.5px] border-ink/25 bg-paper/30 px-6 text-base font-medium text-ink outline-none transition placeholder:text-ink/55 focus:border-ink focus:bg-paper/60"
                  />
                  <label className="sr-only" htmlFor="lead-email">E-mail</label>
                  <input
                    id="lead-email"
                    required
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Seu melhor e-mail"
                    className="min-h-14 rounded-full border-[1.5px] border-ink/25 bg-paper/30 px-6 text-base font-medium text-ink outline-none transition placeholder:text-ink/55 focus:border-ink focus:bg-paper/60"
                  />
                </div>
                <button type="submit" disabled={status === "loading"} className="btn-primary on-accent w-full !min-h-14">
                  {status === "loading" ? <Loader2 size={18} className="animate-spin" /> : null}
                  Quero receber
                  <ArrowRight size={18} className="btn-arrow" />
                </button>
                <p className="text-xs font-medium text-ink/65">
                  Ao se inscrever você concorda com a nossa política de privacidade.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
