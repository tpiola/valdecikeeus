import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { PRODUCTS } from "@/lib/products";

const TILES = [
  {
    key: "slides",
    eyebrow: "(A) Slide",
    title: "Faixa larga,\npé firme.",
    copy: "Bahamas e Toledo. Do café da manhã ao pós-banho.",
    href: "/colecao?categoria=slides",
    image: "toledo-cafe-cafe",
    bg: "bg-sand",
  },
  {
    key: "flipflops",
    eyebrow: "(B) Chinelo de dedo",
    title: "O clássico\ndo verão.",
    copy: "Linha Malibu. Leve, seca rápido, vai pra tudo.",
    href: "/colecao?categoria=flipflops",
    image: "malibu-mel-cafe",
    bg: "bg-ink text-white",
  },
] as const;

export default function CategoryDuo() {
  return (
    <section className="container-x pb-6">
      <div className="grid gap-3 md:grid-cols-2 md:gap-4">
        {TILES.map((t, i) => {
          const product = PRODUCTS.find((p) => p.slug === t.image) ?? PRODUCTS[0];
          const count = PRODUCTS.filter((p) => p.category === t.key).length;
          const dark = t.bg.includes("ink");
          return (
            <Link
              key={t.key}
              href={t.href}
              data-cursor="Explorar"
              className={`group reveal relative flex min-h-[34rem] flex-col justify-between overflow-hidden rounded-[28px] p-7 md:min-h-[44rem] md:p-10 ${t.bg} ${dark ? "grain" : ""}`}
              data-d={i || undefined}
            >
              <div className="relative z-[2] flex items-start justify-between">
                <p className={`eyebrow ${dark ? "text-accent" : "text-accent-ink"}`}>{t.eyebrow}</p>
                <span className="font-mono text-[11px] uppercase tracking-[0.1em] opacity-60">
                  {String(count).padStart(2, "0")} modelos
                </span>
              </div>

              <div className="media-settle pointer-events-none absolute inset-x-0 top-[9%] z-[1] mx-auto aspect-square w-[64%] max-w-[26rem] transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-3 group-hover:rotate-[-6deg] group-hover:scale-[1.06]">
                <Image
                  src={product.image}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 80vw, 36vw"
                  className={`object-contain ${dark ? "drop-shadow-[0_40px_40px_rgba(0,0,0,0.6)]" : "drop-shadow-[0_40px_40px_rgba(10,10,10,0.25)]"}`}
                />
              </div>

              <div className="relative z-[2] flex items-end justify-between gap-6">
                <div>
                  <h2 className="display-lg whitespace-pre-line">{t.title}</h2>
                  <p className={`mt-4 max-w-xs text-[15px] ${dark ? "text-white/65" : "text-stone-600"}`}>{t.copy}</p>
                </div>
                <span
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full transition-all duration-500 group-hover:rotate-45 ${
                    dark ? "bg-accent text-ink" : "bg-ink text-white"
                  }`}
                  aria-hidden
                >
                  <ArrowUpRight size={22} />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
