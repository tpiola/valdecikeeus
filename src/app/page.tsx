import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Hero from "@/components/home/Hero";
import Manifesto from "@/components/home/Manifesto";
import CategoryDuo from "@/components/home/CategoryDuo";
import ProductGrid from "@/components/home/ProductGrid";
import ScrollStory from "@/components/home/ScrollStory";
import Anatomy from "@/components/home/Anatomy";
import FaqSection from "@/components/home/FaqSection";
import LeadCapture from "@/components/home/LeadCapture";
import Marquee from "@/components/ui/Marquee";
import { PRODUCTS, getKitContents, getKits } from "@/lib/products";
import { FAQ_ITEMS, SITE } from "@/lib/constants";
import { discountPct, formatBRL } from "@/lib/format";

export const metadata: Metadata = {
  alternates: { canonical: SITE.url },
  openGraph: { url: SITE.url },
};

const STEPS = [
  ["Escolha modelo e tamanho", "Use o guia em centímetros de cada produto. Na dúvida entre dois números, vá no maior."],
  ["Calcule o frete e pague", "O CEP mostra SEDEX e PAC com preço e prazo. No checkout: Pix ou cartão via Mercado Pago."],
  ["Receba e confira", "Algo não serviu? As condições de troca estão escritas, sem letra miúda. A gente resolve."],
] as const;

export default function Home() {
  const pairs = PRODUCTS.filter((p) => p.category !== "kits");
  const kits = getKits();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQ_ITEMS.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: { "@type": "Answer", text: item.answer },
            })),
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Chinelos Keeus — Coleção",
            itemListElement: pairs.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: `${SITE.url}/produto/${p.slug}`,
              name: p.name,
            })),
          }),
        }}
      />

      <Hero />

      <div className="bg-ink py-5 text-white md:py-6">
        <Marquee
          items={["Slide", "Chinelo de dedo", "34 — 45", "Pix ou cartão", "Frete pelo CEP"]}
          itemClassName="font-display text-3xl font-medium uppercase tracking-[-0.01em] md:text-5xl"
          separator="✦"
        />
      </div>

      <Manifesto />

      <CategoryDuo />

      <ProductGrid
        eyebrow="Coleção verão"
        title="Todos os pares"
        subtitle="Slides e chinelos de dedo da coleção verão. Passe o mouse para adicionar direto pelo tamanho."
        products={pairs}
        viewAllHref="/colecao"
      />

      <ScrollStory />

      <Anatomy />

      {/* Kits */}
      {kits.length > 0 && (
        <section className="container-x section-y">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-stone-500">(04) — Kits</p>
              <h2 className="display-xl mt-4 max-w-[12ch]">Dois pares, preço de kit.</h2>
            </div>
            <Link href="/colecao?categoria=kits" className="btn btn-outline">
              Ver kits <ArrowRight size={16} className="btn-arrow" />
            </Link>
          </div>
          <div className="mt-14 grid gap-4 md:grid-cols-2">
            {kits.map((kit, i) => {
              const items = getKitContents(kit);
              const off = discountPct(kit.price, kit.originalPrice);
              return (
                <Link
                  key={kit.slug}
                  href={`/produto/${kit.slug}`}
                  data-cursor="Ver kit"
                  className={`group reveal relative flex min-h-[34rem] flex-col justify-between overflow-hidden rounded-[28px] p-7 md:p-10 ${
                    i === 0 ? "bg-sand" : "bg-accent-light"
                  }`}
                  data-d={i || undefined}
                >
                  <div className="relative z-[2] flex items-start justify-between gap-4">
                    <div>
                      <p className="eyebrow text-accent-ink">Kit · 2 pares</p>
                      <h3 className="display-md mt-3">{kit.name.replace(/^Kit\s+/i, "Kit ").replace(/\s+Keeus$/i, "")}</h3>
                    </div>
                    {off && <span className="badge badge-accent">−{off}%</span>}
                  </div>

                  <div className="pointer-events-none relative z-[1] mx-auto my-6 flex h-56 w-full max-w-md items-center justify-center md:h-72">
                    {items.map((it, j) => (
                      <div
                        key={it.slug}
                        className={`absolute aspect-square w-[58%] transition-transform duration-[1.1s] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          j === 0
                            ? "left-0 -rotate-12 group-hover:-translate-x-3 group-hover:-rotate-[18deg]"
                            : "right-0 rotate-12 group-hover:translate-x-3 group-hover:rotate-[18deg]"
                        }`}
                      >
                        <Image
                          src={it.image}
                          alt=""
                          fill
                          sizes="(max-width: 768px) 50vw, 22vw"
                          className="object-contain drop-shadow-[0_30px_30px_rgba(10,10,10,0.25)]"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="relative z-[2] flex items-end justify-between gap-6">
                    <div>
                      <p className="max-w-sm text-[15px] leading-6 text-stone-600">
                        {items.map((it) => it.name.replace(/^Keeus\s+/i, "")).join(" + ")}
                      </p>
                      <p className="mt-3 font-mono text-lg font-medium">
                        {formatBRL(kit.price)}
                        {kit.originalPrice && (
                          <span className="ml-3 text-sm text-stone-500 line-through">{formatBRL(kit.originalPrice)}</span>
                        )}
                      </p>
                    </div>
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ink text-white transition-transform duration-500 group-hover:rotate-45" aria-hidden>
                      <ArrowUpRight size={22} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Como comprar */}
      <section className="border-y border-line bg-sand/50">
        <div className="container-x section-y">
          <div className="grid gap-12 md:grid-cols-12">
            <div className="md:col-span-4">
              <p className="eyebrow text-stone-500">Como comprar</p>
              <h2 className="display-lg mt-4">Três passos. Sem surpresa no fim.</h2>
            </div>
            <ol className="grid gap-10 md:col-span-8 md:grid-cols-3 md:gap-6">
              {STEPS.map(([title, text], i) => (
                <li key={title} className="reveal border-t border-ink pt-6" data-d={i || undefined}>
                  <span className="font-display text-7xl font-medium leading-none tracking-[-0.04em] text-accent md:text-8xl">
                    {i + 1}
                  </span>
                  <h3 className="mt-6 font-display text-xl font-medium">{title}</h3>
                  <p className="mt-2 text-[15px] leading-7 text-stone-600">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <FaqSection limit={6} />

      <LeadCapture />
    </>
  );
}
