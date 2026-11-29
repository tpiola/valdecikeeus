import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { SITE } from "@/lib/constants";
import { PRODUCTS } from "@/lib/products";
import Marquee from "@/components/ui/Marquee";

export const metadata: Metadata = {
  title: "Sobre",
  description:
    "A Keeus vende slide e chinelo de dedo com foto real do modelo, tamanho em centímetros e frete cotado pelo CEP antes de você fechar o pedido.",
  alternates: { canonical: `${SITE.url}/sobre` },
  openGraph: {
    title: "Sobre a Keeus",
    description:
      "Como a Keeus vende chinelo: foto real do modelo, tamanho conferido em centímetros e frete pelo CEP antes de fechar.",
    url: `${SITE.url}/sobre`,
  },
};

const PRINCIPLES = [
  ["Foto real", "O anúncio mostra o par que você vai receber — nada de banco de imagem ou foto de outro produto."],
  ["Tamanho em cm", "Cada modelo tem a própria numeração, com guia em centímetros. Pé não se mede por achismo."],
  ["Frete com prazo", "CEP mostra SEDEX e PAC com preço e prazo em dias úteis antes de você pagar."],
  ["Troca sem letra miúda", "As condições estão escritas numa página própria. Se não serviu, a gente orienta."],
] as const;

const LINES = [
  ["Bahamas", "Slide de faixa larga", "slides"],
  ["Toledo", "Slide em TPU", "slides"],
  ["Malibu", "Chinelo de dedo", "flipflops"],
  ["Kits", "Dois pares, preço de kit", "kits"],
] as const;

export default function SobrePage() {
  const a = PRODUCTS.find((p) => p.slug === "toledo-preto-laranja") ?? PRODUCTS[0];
  const b = PRODUCTS.find((p) => p.slug === "malibu-mel-cafe") ?? PRODUCTS[1];

  return (
    <>
      {/* Abertura */}
      <section className="container-x pb-16 pt-10 md:pb-24 md:pt-14">
        <nav className="breadcrumb" aria-label="Trilha de navegação">
          <Link href="/">Início</Link>
          <span aria-hidden>/</span>
          <span aria-current="page">Sobre</span>
        </nav>
        <p className="eyebrow mt-14 text-accent-ink">Sobre a Keeus</p>
        <h1 className="display-xxl mt-5 max-w-[13ch]">
          Chinelo se compra com o pé<span className="text-accent">,</span> não com a sorte.
        </h1>
        <div className="mt-14 grid gap-10 md:grid-cols-12">
          <p className="text-xl leading-9 text-stone-700 md:col-span-6 md:col-start-7 md:text-2xl md:leading-[1.55]">
            Quem nunca escolheu um chinelo pela foto, acertou o tamanho na confiança e recebeu outra coisa em
            casa? Ou pagou um frete mais caro que o próprio chinelo, sem saber o prazo? A Keeus nasceu pra
            acabar com essa parte da compra online.
          </p>
        </div>
      </section>

      {/* Visual */}
      <section className="container-x">
        <div className="reveal-clip grain relative grid min-h-[26rem] overflow-hidden rounded-[32px] bg-accent md:min-h-[38rem] md:grid-cols-2">
          <div className="relative z-[2] flex flex-col justify-end p-8 md:p-12">
            <p className="eyebrow">Linha verão</p>
            <p className="display-lg mt-3 max-w-[10ch]">Slide &amp; chinelo de dedo.</p>
          </div>
          <div className="relative z-[1] min-h-[20rem]">
            <div className="absolute left-[2%] top-[12%] aspect-square w-[62%] -rotate-12">
              <Image src={a.image} alt={a.name} fill sizes="(max-width:768px) 60vw, 30vw" className="object-contain drop-shadow-[0_40px_40px_rgba(10,10,10,0.35)]" />
            </div>
            <div className="absolute bottom-[6%] right-[4%] aspect-square w-[54%] rotate-12">
              <Image src={b.image} alt={b.name} fill sizes="(max-width:768px) 50vw, 26vw" className="object-contain drop-shadow-[0_40px_40px_rgba(10,10,10,0.35)]" />
            </div>
          </div>
        </div>
      </section>

      {/* Princípios */}
      <section className="container-x section-y">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="eyebrow text-stone-500">O que a gente faz diferente</p>
            <h2 className="display-lg mt-4">Tudo visível antes de pagar.</h2>
          </div>
          <ol className="grid gap-px overflow-hidden rounded-[28px] border border-line bg-line sm:grid-cols-2 md:col-span-8">
            {PRINCIPLES.map(([title, copy], i) => (
              <li key={title} className="reveal bg-paper p-7 md:p-9" data-d={i % 2 || undefined}>
                <span className="font-mono text-xs text-accent-ink">0{i + 1}</span>
                <h3 className="mt-8 font-display text-2xl font-medium">{title}</h3>
                <p className="mt-3 text-[15px] leading-7 text-stone-600">{copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Linhas */}
      <section className="grain bg-ink text-white">
        <div className="container-x section-y relative z-[2]">
          <p className="eyebrow text-accent">O que você encontra aqui</p>
          <ul className="mt-10 border-t border-white/15">
            {LINES.map(([name, kind, cat]) => (
              <li key={name} className="border-b border-white/15">
                <Link
                  href={`/colecao?categoria=${cat}`}
                  className="group flex items-baseline justify-between gap-6 py-6 md:py-8"
                >
                  <span className="font-display text-5xl font-medium tracking-[-0.03em] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-4 group-hover:text-accent md:text-8xl">
                    {name}
                  </span>
                  <span className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.1em] text-white/55">
                    {kind}
                    <ArrowRight size={16} className="transition group-hover:translate-x-1 group-hover:text-accent" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-10 max-w-xl text-[15px] leading-7 text-white/60">
            Numeração por modelo, do 34 ao 45, com guia de tamanho em cada página de produto.
          </p>
        </div>
      </section>

      {/* Na prática */}
      <section className="container-x section-y">
        <div className="grid gap-10 md:grid-cols-12">
          <h2 className="display-lg md:col-span-5">Na prática, é assim.</h2>
          <div className="prose-keeus md:col-span-6 md:col-start-7">
            <p>
              Você escolhe o modelo, confere o tamanho no guia, calcula o frete pelo CEP e paga com Pix ou
              cartão. O pedido sai com o número do modelo e do tamanho que você escolheu. Se algo não servir,
              as trocas seguem o que está escrito na <Link href="/trocas">política de trocas</Link>.
            </p>
            <p>
              Dúvida de tamanho, de prazo ou de pedido? O <Link href="/contato">contato</Link> responde antes
              de você fechar a compra.
            </p>
            <div className="!mt-10 flex flex-wrap gap-3">
              <Link href="/colecao" className="btn-primary">
                Ver a coleção <ArrowRight size={16} className="btn-arrow" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="border-t border-line py-8 text-[#8c847a]">
        <Marquee decorative items={["Foto real", "Tamanho em cm", "Frete pelo CEP", "Pix ou cartão"]} itemClassName="font-display text-4xl font-medium uppercase md:text-6xl" />
      </div>
    </>
  );
}
