import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PRODUCTS } from "@/lib/products";

const POINTS = [
  { n: "01", title: "Tira em TPU flexível", copy: "Flexível, acompanha o movimento do pé a cada passo.", pos: "md:left-0 md:top-[14%]" },
  { n: "02", title: "Palmilha anatômica em EVA", copy: "Macia no apoio, desenhada no formato do pé.", pos: "md:right-0 md:top-[22%] md:text-right md:items-end" },
  { n: "03", title: "Solado antiderrapante", copy: "Boa aderência do piso de casa à calçada.", pos: "md:left-0 md:bottom-[16%]" },
  { n: "04", title: "Seca rápido", copy: "EVA e TPU não absorvem água — sai da piscina e segue.", pos: "md:right-0 md:bottom-[10%] md:text-right md:items-end" },
];

/** Anatomia do par — seção escura com o produto central e 4 atributos reais. */
export default function Anatomy() {
  const product = PRODUCTS.find((p) => p.slug === "toledo-preto-preto") ?? PRODUCTS[0];
  return (
    <section className="panel-expand grain relative overflow-hidden bg-ink text-white">
      <div className="container-x section-y relative z-[2]">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <p className="eyebrow text-accent">(03) — Anatomia do par</p>
            <h2 className="display-xl mt-4 max-w-[14ch]">Feito pra durar o verão inteiro.</h2>
          </div>
          <Link href={`/produto/${product.slug}`} className="btn btn-light">
            Ver {product.name.replace(/^Keeus\s+/i, "")}
            <ArrowRight size={16} className="btn-arrow" />
          </Link>
        </div>

        <div className="relative mt-16 md:mt-10 md:min-h-[44rem]">
          {/* Anéis */}
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 hidden aspect-square w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 md:block" />
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 hidden aspect-square w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/15 md:block" />
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/25 blur-[110px]" />

          <div className="rise-scale media-settle relative mx-auto aspect-square w-[88%] max-w-[36rem] md:absolute md:left-1/2 md:top-1/2 md:w-[36rem] md:-translate-x-1/2 md:-translate-y-1/2">
            <Image
              src={product.gallery[0]}
              alt={`${product.name} visto de cima`}
              fill
              sizes="(max-width: 768px) 88vw, 36rem"
              className="object-contain drop-shadow-[0_50px_60px_rgba(0,0,0,0.7)]"
            />
          </div>

          <ul className="relative mt-10 grid gap-8 sm:grid-cols-2 md:static md:mt-0">
            {POINTS.map((p, i) => (
              <li
                key={p.n}
                className={`reveal flex flex-col md:absolute md:w-[17rem] ${p.pos}`}
                data-d={i % 4 || undefined}
              >
                <span className="font-mono text-xs text-accent">{p.n}</span>
                <span className="draw-x mt-3 h-px w-12 bg-accent" aria-hidden />
                <h3 className="mt-4 font-display text-2xl font-medium leading-tight">{p.title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/60">{p.copy}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
