"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { PRODUCTS } from "@/lib/products";
import { formatBRL } from "@/lib/format";

const LINES = ["Chinelo que", "encaixa no", "seu pé."];

/**
 * Hero assinatura — laranja Keeus, tipografia gigante e o par flutuando.
 * O par responde ao scroll (sobe e gira) e ao mouse (parallax suave).
 */
export default function Hero() {
  const hero = PRODUCTS.find((p) => p.slug === "toledo-preto-laranja") ?? PRODUCTS[0];
  const ref = useRef<HTMLElement>(null);
  const raf = useRef(0);

  // Parallax do mouse via CSS vars (sem re-render, sem lib)
  function onMove(e: React.PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 36;
    const y = ((e.clientY - r.top) / r.height - 0.5) * 28;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      el.style.setProperty("--mx", `${x.toFixed(1)}px`);
      el.style.setProperty("--my", `${y.toFixed(1)}px`);
    });
  }

  return (
    <section
      ref={ref}
      onPointerMove={onMove}
      className="grain relative isolate -mt-[var(--header-h)] flex min-h-[100svh] flex-col overflow-hidden bg-accent text-ink"
      aria-label="Keeus — slide e chinelo de dedo"
    >
      {/* Wordmark fantasma ao fundo */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-[-4vw] z-0 select-none text-center font-display text-[34vw] font-semibold leading-none tracking-[-0.06em] text-ink/[0.06]"
      >
        keeus
      </div>

      {/* Par flutuante */}
      <div
        aria-hidden
        className="hero-pair-scroll pointer-events-none absolute right-[-12%] top-[40%] z-[1] w-[78vw] max-w-none sm:right-[-14%] sm:top-[26%] sm:w-[70vw] md:right-[-10%] md:top-[30%] md:w-[56vw] lg:right-[-3%] lg:top-[13%] lg:w-[44vw] xl:right-[1%] xl:w-[41vw]"
      >
        <div className="hero-mouse">
        <div className="intro-pair hero-float relative aspect-square">
          <Image
            src={hero.image}
            alt=""
            fill
            priority
            fetchPriority="high"
            sizes="(max-width: 640px) 78vw, (max-width: 1024px) 60vw, 44vw"
            className="object-contain drop-shadow-[0_60px_50px_rgba(10,10,10,0.35)]"
          />
        </div>
        </div>
      </div>

      {/* Conteúdo */}
      <div
        className="hero-text-scroll container-x relative z-[2] flex w-full flex-1 flex-col pb-8 pt-[calc(var(--header-h)+2.5rem)] md:pb-10 md:pt-[calc(var(--header-h)+3.5rem)]"
      >
        <p className="intro-up eyebrow flex items-center gap-3">
          <span className="inline-block h-2 w-2 rounded-full bg-ink" />
          Coleção verão — slide &amp; chinelo de dedo
        </p>

        <h1 className="mt-6 max-w-[11ch] font-display text-[clamp(3.4rem,8.4vw,9.5rem)] font-semibold leading-[0.86] tracking-[-0.035em] md:mt-10">
          {LINES.map((line, i) => (
            <span key={line} className="line-mask">
              <span className="intro-line block" style={{ animationDelay: `${100 + i * 90}ms` }}>
                {line}
              </span>
            </span>
          ))}
        </h1>

        <p
          style={{ animationDelay: "500ms" }}
          className="intro-up mt-8 hidden max-w-sm text-[17px] font-medium leading-7 text-ink/80 sm:block"
        >
          Foto real de cada modelo, tamanho em centímetros e frete cotado pelo CEP — você vê tudo
          antes de fechar o pedido.
        </p>

        <div className="mt-auto pt-10">
          <div style={{ animationDelay: "650ms" }} className="intro-up flex flex-wrap items-center gap-3">
            <Link href="/colecao" className="btn-primary !min-h-14 !px-8 !text-[15px]">
              Comprar a coleção
              <ArrowRight size={18} className="btn-arrow" />
            </Link>
            <Link
              href={`/produto/${hero.slug}`}
              className="group inline-flex min-h-14 items-center gap-4 rounded-full border-[1.5px] border-ink/25 bg-paper/20 pl-2 pr-6 backdrop-blur-sm transition hover:border-ink hover:bg-paper/40"
            >
              <span className="relative h-10 w-10 overflow-hidden rounded-full bg-paper">
                <Image src={hero.image} alt="" fill sizes="40px" className="object-contain p-1" />
              </span>
              <span className="leading-tight">
                <span className="block text-sm font-bold">{hero.name.replace(/^Keeus\s+/i, "")}</span>
                <span className="block font-mono text-[11px] text-ink/70">{formatBRL(hero.price)}</span>
              </span>
            </Link>
          </div>

          <div
            style={{ animationDelay: "850ms" }}
            className="intro-up mt-10 grid grid-cols-2 gap-y-4 border-t border-ink/20 pt-5 font-mono text-[11px] uppercase tracking-[0.1em] md:flex md:items-center md:gap-10"
          >
            <p>
              <span className="text-ink/60">Modelos</span>{" "}
              <span className="font-semibold">{String(PRODUCTS.length).padStart(2, "0")}</span>
            </p>
            <p>
              <span className="text-ink/60">Numeração</span> <span className="font-semibold">34—45</span>
            </p>
            <p>
              <span className="text-ink/60">Pagamento</span> <span className="font-semibold">Pix · Cartão</span>
            </p>
            <p className="hidden items-center gap-2 md:ml-auto md:flex">
              <ArrowDown size={14} className="animate-bounce" aria-hidden /> Role para descobrir
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
