"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { ArrowRight } from "lucide-react";
import { PRODUCTS } from "@/lib/products";
import { formatBRL } from "@/lib/format";
import LazyVideo from "@/components/ui/LazyVideo";

const FRAMES = [
  {
    productSlug: "toledo-preto-laranja",
    video: {
      mp4: "/videos/story-toledo-rua.mp4",
      webm: "/videos/story-toledo-rua.webm",
      poster: "/videos/posters/story-toledo-rua.webp",
    },
    eyebrow: "Na rua",
    title: "Firme o dia inteiro.",
    copy: "Faixa larga, palmilha anatômica, solado que aguenta. Do café da manhã ao fim da tarde sem trocar o pé.",
  },
  {
    productSlug: "malibu-mel-cafe",
    video: {
      mp4: "/videos/story-malibu.mp4",
      webm: "/videos/story-malibu.webm",
      poster: "/videos/posters/story-malibu.webp",
    },
    eyebrow: "Na praia",
    title: "Seca antes do sol ir embora.",
    copy: "Leve e flexível. Sai da água, seca na sombra, volta pra mesa.",
  },
  {
    productSlug: "bahamas-cafe-cafe",
    video: {
      mp4: "/videos/story-bahamas.mp4",
      webm: "/videos/story-bahamas.webm",
      poster: "/videos/posters/story-bahamas.webp",
    },
    eyebrow: "Em casa",
    title: "O par que some no dia a dia.",
    copy: "Café com café: discreto, confortável, combina com roupa clara e escura.",
  },
] as const;

type Frame = (typeof FRAMES)[number];

function productFor(slug: string) {
  return PRODUCTS.find((p) => p.slug === slug) ?? PRODUCTS[0];
}

function Media({ video }: { video: Frame["video"] }) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[28px] bg-white" data-cursor="Play">
      <LazyVideo
        mp4={video.mp4}
        webm={video.webm}
        poster={video.poster}
        className="absolute inset-0 h-full w-full object-contain"
      />
    </div>
  );
}

function ShopLink({ slug }: { slug: string }) {
  const p = productFor(slug);
  return (
    <Link href={`/produto/${p.slug}`} className="btn btn-outline mt-8">
      {p.name.replace(/^Keeus\s+/i, "")} · {formatBRL(p.price)}
      <ArrowRight size={16} className="btn-arrow" />
    </Link>
  );
}

/**
 * Desktop: seção fixa, cópia troca e a mídia sobe em cortina.
 * Mobile / motion reduzido: lista vertical simples.
 */
export default function ScrollStory() {
  const ref = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const reduce = usePrefersReducedMotion();
  const [active, setActive] = useState(0);

  // Progresso do trecho fixo → frame ativo + barra (rAF, sem re-render por pixel)
  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = pinRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
      const next = Math.min(FRAMES.length - 1, Math.floor(p * FRAMES.length * 0.999));
      setActive((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduce]);

  const intro = (
    <div>
      <p className="eyebrow text-stone-500">(02) — Do pé ao lugar</p>
      <h2 className="display-xl mt-4">Um par pra cada momento.</h2>
    </div>
  );

  return (
    <section ref={ref} className="relative bg-paper">
      {/* Mobile / reduzido */}
      <div className={`container-x section-y ${reduce ? "" : "md:hidden"}`}>
        {intro}
        <div className="mt-14 flex flex-col gap-16">
          {FRAMES.map((f) => (
            <article key={f.productSlug} className="reveal">
              <div className="aspect-[4/3]">
                <Media video={f.video} />
              </div>
              <p className="eyebrow mt-6 text-accent-ink">{f.eyebrow}</p>
              <h3 className="display-md mt-3">{f.title}</h3>
              <p className="mt-3 text-[15px] leading-7 text-stone-600">{f.copy}</p>
              <ShopLink slug={f.productSlug} />
            </article>
          ))}
        </div>
      </div>

      {/* Desktop fixo */}
      {!reduce && (
        <div ref={pinRef} className="relative hidden h-[300vh] md:block">
          <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pb-10 pt-[calc(var(--header-h)+2rem)]">
            <div className="container-x w-full">{intro}</div>
            <div className="container-x mt-10 grid min-h-0 w-full flex-1 grid-cols-12 gap-10">
              <div className="relative col-span-5 flex flex-col">
                <div className="flex items-center gap-4 font-mono text-xs text-stone-500">
                  <span className="text-ink">{String(active + 1).padStart(2, "0")}</span>
                  <span className="relative h-px flex-1 bg-line">
                    <span
                      ref={barRef}
                      className="absolute inset-0 origin-left bg-ink"
                      style={{ transform: "scaleX(0)" }}
                    />
                  </span>
                  <span>{String(FRAMES.length).padStart(2, "0")}</span>
                </div>
                <div className="relative flex-1">
                  {FRAMES.map((f, i) => (
                    <div
                      key={f.productSlug}
                      aria-hidden={i !== active}
                      inert={i !== active}
                      className={`absolute inset-0 flex flex-col justify-center transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        i === active
                          ? "translate-y-0 opacity-100 delay-150"
                          : i < active
                            ? "-translate-y-8 opacity-0"
                            : "translate-y-8 opacity-0"
                      }`}
                    >
                      <p className="eyebrow text-accent-ink">{f.eyebrow}</p>
                      <h3 className="display-lg mt-4 max-w-[12ch]">{f.title}</h3>
                      <p className="mt-6 max-w-sm text-[17px] leading-7 text-stone-600">{f.copy}</p>
                      <div>
                        <ShopLink slug={f.productSlug} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="relative col-span-7 col-start-6 min-h-0">
                {FRAMES.map((f, i) => (
                  <div
                    key={f.productSlug}
                    className="absolute inset-0 transition-[clip-path] duration-[900ms] ease-[cubic-bezier(0.76,0,0.24,1)]"
                    style={{
                      zIndex: i,
                      clipPath: i <= active ? "inset(0% 0% 0% 0% round 28px)" : "inset(100% 0% 0% 0% round 28px)",
                    }}
                  >
                    <Media video={f.video} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
