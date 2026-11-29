"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { FAQ_ITEMS, WHATSAPP } from "@/lib/constants";

export default function FaqSection({
  limit,
  showIntro = true,
}: {
  limit?: number;
  showIntro?: boolean;
}) {
  const [open, setOpen] = useState<number | null>(0);
  const items = typeof limit === "number" ? FAQ_ITEMS.slice(0, limit) : FAQ_ITEMS;

  return (
    <section className="container-x section-y">
      <div className="grid gap-12 md:grid-cols-12">
        {showIntro && (
          <div className="md:col-span-4">
            <div className="md:sticky md:top-[calc(var(--header-h)+2rem)]">
              <p className="eyebrow text-stone-500">(05) — Perguntas</p>
              <h2 className="display-lg mt-4">Antes de você perguntar.</h2>
              <p className="mt-5 max-w-xs text-[15px] leading-7 text-stone-600">
                Não achou sua dúvida? Veja{" "}
                <Link href="/faq" className="link-u link-u-on font-semibold text-ink">
                  todas as respostas
                </Link>{" "}
                ou chame no{" "}
                <a href={WHATSAPP.href()} target="_blank" rel="noopener noreferrer" className="link-u link-u-on font-semibold text-ink">
                  WhatsApp
                </a>
                .
              </p>
            </div>
          </div>
        )}

        <div className={showIntro ? "md:col-span-8" : "md:col-span-12"}>
          <ul className="border-t border-ink">
            {items.map((item, i) => {
              const isOpen = open === i;
              const panelId = `faq-panel-${i}`;
              return (
                <li key={item.question} className="border-b border-line">
                  <h3>
                    <button
                      onClick={() => setOpen(isOpen ? null : i)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="group flex w-full items-start gap-5 py-6 text-left md:py-7"
                    >
                      <span className="mt-1.5 font-mono text-xs text-stone-400">{String(i + 1).padStart(2, "0")}</span>
                      <span className="flex-1 font-display text-xl font-medium leading-snug tracking-[-0.015em] transition-colors group-hover:text-accent-ink md:text-2xl">
                        {item.question}
                      </span>
                      <span
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-500 ${
                          isOpen ? "rotate-45 border-ink bg-ink text-white" : "border-line"
                        }`}
                        aria-hidden
                      >
                        <Plus size={16} />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-2xl pb-7 pl-10 text-[15px] leading-7 text-stone-600">{item.answer}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
