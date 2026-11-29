"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { PRODUCTS } from "@/lib/products";
import { categoryLabel, formatBRL } from "@/lib/format";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

type Slide = {
  slug: string;
  bg: string;
  fg: string;
  muted: string;
  word: string;
  lines: [string, string, string];
  kicker: string;
};

const SLIDES: Slide[] = [
  {
    slug: "toledo-preto-laranja",
    bg: "#ff5f1f",
    fg: "#0a0a0a",
    muted: "rgba(10,10,10,0.55)",
    word: "toledo",
    lines: ["Chinelo que", "encaixa no", "seu pé."],
    kicker: "Coleção verão",
  },
  {
    slug: "malibu-mel-cafe",
    bg: "#eadbc4",
    fg: "#1a120c",
    muted: "rgba(26,18,12,0.55)",
    word: "malibu",
    lines: ["Leve como", "o fim de", "tarde."],
    kicker: "Chinelo de dedo",
  },
  {
    slug: "toledo-cafe-cafe",
    bg: "#0e0c0a",
    fg: "#f5efe6",
    muted: "rgba(245,239,230,0.55)",
    word: "café",
    lines: ["O par que", "combina", "com tudo."],
    kicker: "Slide · Toledo",
  },
  {
    slug: "bahamas-cafe-cafe",
    bg: "#2c45e0",
    fg: "#f7f5f0",
    muted: "rgba(247,245,240,0.6)",
    word: "bahamas",
    lines: ["Faixa larga,", "pé firme,", "dia inteiro."],
    kicker: "Slide · Bahamas",
  },
];

const DURATION = 6500;

/**
 * Hero carrossel — cada slide tem cor, tipografia e par próprios.
 * Autoplay com barra de progresso em CSS (avança no animationend), pausa no
 * hover/foco/fora da tela, swipe, teclado e parallax do mouse.
 * O header acompanha a cor do slide via CSS vars (--hero-bg / --hero-fg).
 */
export default function Hero() {
  const reduce = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [dir, setDir] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  // Pares dos demais slides só entram depois do carregamento (LCP = 1º par)
  const [warm, setWarm] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const raf = useRef(0);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);

  const slides = SLIDES.map((s) => ({
    ...s,
    product: PRODUCTS.find((p) => p.slug === s.slug) ?? PRODUCTS[0],
  }));
  const slide = slides[active];
  const running = !paused && !hover && !offscreen && !reduce;

  const go = useCallback(
    (next: number, d?: 1 | -1) => {
      const n = (next + SLIDES.length) % SLIDES.length;
      if (n === active) return;
      setDir(d ?? (n > active ? 1 : -1));
      setPrev(active);
      setActive(n);
    },
    [active]
  );

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--hero-bg", slide.bg);
    root.style.setProperty("--hero-fg", slide.fg);
    return () => {
      root.style.removeProperty("--hero-bg");
      root.style.removeProperty("--hero-fg");
    };
  }, [slide.bg, slide.fg]);

  useEffect(() => {
    const start = () => setWarm(true);
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (document.readyState === "complete") {
      const id = w.requestIdleCallback ? w.requestIdleCallback(start, { timeout: 2500 }) : window.setTimeout(start, 1200);
      return () => window.clearTimeout(id);
    }
    const onLoad = () => (w.requestIdleCallback ? w.requestIdleCallback(start, { timeout: 2500 }) : window.setTimeout(start, 1200));
    window.addEventListener("load", onLoad, { once: true });
    return () => window.removeEventListener("load", onLoad);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOffscreen(!e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  function onPointerMove(e: React.PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 40;
    const y = ((e.clientY - r.top) / r.height - 0.5) * 30;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      el.style.setProperty("--mx", `${x.toFixed(1)}px`);
      el.style.setProperty("--my", `${y.toFixed(1)}px`);
    });
  }

  function onPointerDown(e: React.PointerEvent) {
    if ((e.target as HTMLElement).closest("a,button")) return;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  }

  function onPointerUp(e: React.PointerEvent) {
    const d = drag.current;
    drag.current = null;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      go(active + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    }
  }

  const state = (i: number) => (i === active ? "is-active" : i === prev ? "is-prev" : "");

  return (
    <section
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (drag.current = null)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocusCapture={() => setHover(true)}
      onBlurCapture={() => setHover(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(active + 1, 1);
        if (e.key === "ArrowLeft") go(active - 1, -1);
      }}
      data-dir={dir}
      data-cursor="Arraste"
      aria-roledescription="carrossel"
      aria-label="Destaques Keeus"
      className="hero-carousel grain relative isolate -mt-[var(--header-h)] flex min-h-[calc(100svh-var(--notice-h))] touch-pan-y select-none flex-col overflow-hidden"
      style={{ color: slide.fg }}
    >
      {/* Fundos: camadas com crossfade de opacidade (composited, sem repaint) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {slides.map((s, i) => (
          <span
            key={s.slug}
            className={`hero-bg absolute inset-0 ${state(i)}`}
            style={{ backgroundColor: s.bg }}
          />
        ))}
      </div>

      {/* Palavra gigante ao fundo */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
        {slides.map((s, i) => (
          <p
            key={s.slug}
            className={`hero-word absolute inset-x-0 bottom-[-2.5vw] text-center font-display text-[30vw] font-semibold lowercase leading-[0.8] tracking-[-0.06em] md:text-[25vw] ${state(i)}`}
            style={{ color: s.fg }}
          >
            {s.word}
          </p>
        ))}
      </div>

      {/* Pares */}
      <div
        aria-hidden
        className="hero-pair-scroll pointer-events-none absolute right-[-16%] top-[37%] z-[1] w-[86vw] sm:right-[-10%] sm:top-[24%] sm:w-[66vw] md:right-[-6%] md:top-[22%] md:w-[52vw] lg:right-[0%] lg:top-[10%] lg:w-[42vw] xl:right-[3%] xl:w-[39vw]"
      >
        <div className="hero-mouse relative aspect-square">
          <span className="hero-halo absolute inset-[10%] rounded-full" />
          {slides.map((s, i) => (
            <div key={s.slug} className={`hero-pair absolute inset-0 ${state(i)}`}>
              <div className="hero-float absolute inset-0">
                {(i === 0 || warm || i === active) && (
                <Image
                  src={s.product.image}
                  alt=""
                  fill
                  priority={i === 0}
                  fetchPriority={i === 0 ? "high" : "low"}
                  sizes="(max-width: 640px) 86vw, (max-width: 1024px) 52vw, 42vw"
                  className="object-contain drop-shadow-[0_60px_50px_rgba(0,0,0,0.38)]"
                />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Conteúdo */}
      <div className="hero-text-scroll container-x relative z-[2] flex w-full flex-1 flex-col pb-6 pt-[calc(var(--header-h)+2.25rem)] md:pb-8 md:pt-[calc(var(--header-h)+3rem)]">
        <div className="intro-up flex items-center gap-3" style={{ color: slide.muted }}>
          <span className="eyebrow tabular-nums">
            {String(active + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")}
          </span>
          <span className="h-px w-10 bg-current" aria-hidden />
          <span key={`k-${active}`} className="eyebrow hero-swap">
            {slide.kicker}
          </span>
        </div>

        <h1
          key={`h-${active}`}
          className="mt-5 max-w-[11ch] font-display text-[clamp(3.1rem,8.2vw,9.25rem)] font-semibold leading-[0.86] tracking-[-0.035em] md:mt-9"
        >
          {slide.lines.map((line, i) => (
            <span key={line} className="line-mask">
              <span className="intro-line block" style={{ animationDelay: `${60 + i * 80}ms` }}>
                {line}
              </span>
            </span>
          ))}
        </h1>

        <div className="mt-auto pt-8 md:pt-10">
          <div className="intro-up flex flex-wrap items-center gap-3" style={{ animationDelay: "450ms" }}>
            <Link
              href="/colecao"
              data-magnetic
              className="group inline-flex min-h-14 items-center gap-2.5 rounded-full px-7 text-[15px] font-bold transition-colors duration-700"
              style={{ backgroundColor: slide.fg, color: slide.bg }}
            >
              Comprar a coleção
              <ArrowRight size={18} className="transition-transform duration-500 group-hover:translate-x-1" />
            </Link>
            <Link
              key={`p-${active}`}
              href={`/produto/${slide.product.slug}`}
              className="hero-swap hidden min-h-14 items-center gap-3.5 rounded-full border-[1.5px] pl-2 pr-6 backdrop-blur-sm transition-colors duration-700 sm:inline-flex"
              style={{ borderColor: slide.muted }}
            >
              <span className="relative h-10 w-10 overflow-hidden rounded-full bg-white/90">
                <Image src={slide.product.image} alt="" fill sizes="40px" className="object-contain p-1" />
              </span>
              <span className="leading-tight">
                <span className="block text-sm font-bold">{slide.product.name.replace(/^Keeus\s+/i, "")}</span>
                <span className="block font-mono text-[11px]" style={{ color: slide.muted }}>
                  {categoryLabel(slide.product.category)} · {formatBRL(slide.product.price)}
                </span>
              </span>
            </Link>
          </div>

          {/* Controles */}
          <div
            className="intro-up mt-5 flex items-center gap-4 border-t pt-3 md:mt-10 md:pt-4"
            style={{ borderColor: slide.muted, animationDelay: "600ms" }}
          >
            <div className="flex flex-1 items-center gap-2 md:gap-5" role="tablist" aria-label="Escolher destaque">
              {slides.map((s, i) => (
                <button
                  key={s.slug}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-label={`Destaque ${i + 1}: ${s.product.name}`}
                  onClick={() => go(i)}
                  className="flex min-h-11 flex-1 flex-col justify-center gap-2.5 text-left md:max-w-[11rem]"
                >
                  <span
                    className="relative block h-[2px] w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: slide.muted }}
                  >
                    <span
                      key={i === active ? `bar-on-${active}` : `bar-${i}`}
                      className={`hero-bar absolute inset-0 origin-left ${
                        i === active ? (reduce ? "is-done" : "is-active") : i < active ? "is-done" : ""
                      }`}
                      style={{
                        backgroundColor: slide.fg,
                        animationDuration: `${DURATION}ms`,
                        animationPlayState: running ? "running" : "paused",
                      }}
                      onAnimationEnd={i === active ? () => go(active + 1, 1) : undefined}
                    />
                  </span>
                  <span
                    className="hidden truncate font-mono text-[10.5px] uppercase tracking-[0.1em] transition-opacity duration-500 md:block"
                    style={{ opacity: i === active ? 1 : 0.5 }}
                  >
                    {String(i + 1).padStart(2, "0")} — {s.word}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Retomar carrossel" : "Pausar carrossel"}
                aria-pressed={paused}
                className="hidden h-11 w-11 items-center justify-center rounded-full transition-opacity hover:opacity-70 sm:flex"
              >
                {paused || reduce ? <Play size={15} /> : <Pause size={15} />}
              </button>
              <button
                type="button"
                onClick={() => go(active - 1, -1)}
                aria-label="Destaque anterior"
                data-magnetic
                className="flex h-12 w-12 items-center justify-center rounded-full border-[1.5px] transition-colors duration-700"
                style={{ borderColor: slide.muted }}
              >
                <ArrowLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => go(active + 1, 1)}
                aria-label="Próximo destaque"
                data-magnetic
                className="flex h-12 w-12 items-center justify-center rounded-full transition-colors duration-700"
                style={{ backgroundColor: slide.fg, color: slide.bg }}
              >
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {`Destaque ${active + 1} de ${SLIDES.length}: ${slide.product.name}`}
      </p>
    </section>
  );
}
