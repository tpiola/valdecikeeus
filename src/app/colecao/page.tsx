import type { Metadata } from "next";
import Link from "next/link";
import { PRODUCTS, getFlashSaleProducts } from "@/lib/products";
import { SITE } from "@/lib/constants";
import type { Product } from "@/lib/types";
import ProductGrid from "@/components/home/ProductGrid";
import SortSelect from "@/components/collection/SortSelect";
import Marquee from "@/components/ui/Marquee";

export const metadata: Metadata = {
  title: "Coleção",
  description:
    "Coleção Keeus: slides, chinelos de dedo e kits. Fotos reais, numeração 34–45 e frete cotado pelo CEP.",
  alternates: { canonical: `${SITE.url}/colecao` },
  openGraph: {
    title: "Coleção Keeus — Slide e Chinelo de Dedo",
    description: "Slides, chinelos de dedo e kits com prazo real de entrega.",
    url: `${SITE.url}/colecao`,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Coleção Keeus" }],
  },
};

type Params = { categoria?: string; filtro?: string; busca?: string; ordem?: string };

function sortProducts(list: Product[], ordem?: string) {
  const copy = [...list];
  if (ordem === "menor-preco") return copy.sort((a, b) => a.price - b.price);
  if (ordem === "maior-preco") return copy.sort((a, b) => b.price - a.price);
  if (ordem === "novos") return copy.sort((a, b) => Number(b.isNew) - Number(a.isNew));
  return copy;
}

export default async function ColecaoPage({ searchParams }: { searchParams: Promise<Params> }) {
  const { categoria, filtro, busca, ordem } = await searchParams;
  const flashProducts = getFlashSaleProducts();

  const tabs = [
    { key: "", label: "Tudo", href: "/colecao", count: PRODUCTS.length },
    { key: "slides", label: "Slides", href: "/colecao?categoria=slides", count: PRODUCTS.filter((p) => p.category === "slides").length },
    { key: "flipflops", label: "Chinelo de dedo", href: "/colecao?categoria=flipflops", count: PRODUCTS.filter((p) => p.category === "flipflops").length },
    { key: "kits", label: "Kits", href: "/colecao?categoria=kits", count: PRODUCTS.filter((p) => p.category === "kits").length },
    { key: "novos", label: "Lançamentos", href: "/colecao?filtro=novos", count: PRODUCTS.filter((p) => p.isNew).length },
    ...(flashProducts.length
      ? [{ key: "oferta", label: "Em oferta", href: "/colecao?filtro=oferta", count: flashProducts.length }]
      : []),
  ];

  let products: Product[] = PRODUCTS;
  let title = "Coleção";
  let lede = "Slides de faixa larga, chinelos de dedo e kits. Foto real de cada par e numeração do 34 ao 45.";
  let activeTab = "";

  if (categoria === "slides") {
    products = products.filter((p) => p.category === "slides");
    title = "Slides";
    lede = "Faixa larga, palmilha anatômica e solado com boa aderência. Linhas Bahamas e Toledo.";
    activeTab = "slides";
  } else if (categoria === "flipflops") {
    products = products.filter((p) => p.category === "flipflops");
    title = "Chinelo de dedo";
    lede = "Linha Malibu: tira de TPU flexível, palmilha macia e secagem rápida.";
    activeTab = "flipflops";
  } else if (categoria === "kits") {
    products = products.filter((p) => p.category === "kits");
    title = "Kits";
    lede = "Dois pares com preço de kit — para viagem ou presente. O tamanho vale para os dois.";
    activeTab = "kits";
  } else if (categoria === "premium") {
    products = products.filter((p) => p.category === "premium");
    title = "Edições especiais";
  }
  if (filtro === "novos") {
    products = products.filter((p) => p.isNew);
    title = "Lançamentos";
    lede = "Os modelos mais recentes da coleção Keeus.";
    activeTab = "novos";
  }
  if (filtro === "oferta") {
    const slugs = new Set(flashProducts.map((p) => p.slug));
    products = products.filter((p) => slugs.has(p.slug));
    title = "Em oferta";
    lede = products.length ? "Preço especial por tempo limitado, com prazo real." : "Nenhuma oferta ativa no momento.";
    activeTab = "oferta";
  }
  if (filtro === "edicao-limitada") {
    products = products.filter((p) => p.isLimitedEdition);
    title = "Edição limitada";
  }
  const term = busca?.trim();
  if (term) {
    const t = term.toLocaleLowerCase("pt-BR");
    products = products.filter((p) =>
      [p.name, p.category, p.description].join(" ").toLocaleLowerCase("pt-BR").includes(t)
    );
    title = `“${term}”`;
    lede = products.length
      ? `${products.length === 1 ? "1 modelo encontrado" : `${products.length} modelos encontrados`} para sua busca.`
      : "Nenhum modelo encontrado. Tente outra cor ou nome.";
    activeTab = "";
  }

  products = sortProducts(products, ordem);

  const baseQuery = new URLSearchParams(
    Object.entries({ categoria, filtro, busca }).filter(([, v]) => Boolean(v)) as [string, string][]
  ).toString();

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: title,
    url: `${SITE.url}/colecao`,
    numberOfItems: products.length,
    itemListElement: products.slice(0, 24).map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE.url}/produto/${p.slug}`,
      name: p.name,
    })),
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: SITE.url },
      { "@type": "ListItem", position: 2, name: "Coleção", item: `${SITE.url}/colecao` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <header className="container-x pt-10 md:pt-14">
        <nav className="breadcrumb" aria-label="Trilha de navegação">
          <Link href="/">Início</Link>
          <span aria-hidden>/</span>
          {title === "Coleção" ? <span aria-current="page">Coleção</span> : <Link href="/colecao">Coleção</Link>}
          {title !== "Coleção" && (
            <>
              <span aria-hidden>/</span>
              <span aria-current="page">{term ? "Busca" : title}</span>
            </>
          )}
        </nav>
        <div className="mt-10 grid gap-6 md:mt-16 md:grid-cols-12 md:items-end">
          <h1 className="display-xxl break-words md:col-span-8">
            {title}
            <sup className="ml-3 align-super font-mono text-base font-normal tracking-normal text-stone-400 md:text-xl">
              ({String(products.length).padStart(2, "0")})
            </sup>
          </h1>
          <p className="max-w-sm text-[15px] leading-7 text-stone-600 md:col-span-4 md:justify-self-end md:pb-3">{lede}</p>
        </div>
      </header>

      <div className="sticky top-0 z-30 mt-10 border-y border-line bg-paper/85 backdrop-blur-xl md:mt-14">
        <div className="container-x flex items-center justify-between gap-4 py-3">
          <nav className="rail -mx-1 flex-1 !gap-2 px-1" aria-label="Filtrar por categoria">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.key && !term;
              return (
                <Link
                  key={tab.key || "tudo"}
                  href={tab.href}
                  aria-current={isActive ? "page" : undefined}
                  scroll={false}
                  className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition ${
                    isActive ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink"
                  }`}
                >
                  {tab.label}
                  <span className={`font-mono text-[10px] ${isActive ? "text-white/60" : "text-stone-400"}`}>
                    {String(tab.count).padStart(2, "0")}
                  </span>
                </Link>
              );
            })}
          </nav>
          <div className="hidden shrink-0 sm:block">
            <SortSelect value={ordem ?? ""} baseQuery={baseQuery} />
          </div>
        </div>
      </div>

      <ProductGrid products={products} showHeader={false} className="!pt-10 md:!pt-14" />

      <div className="overflow-hidden border-t border-line py-8 text-[#8c847a]">
        <Marquee
          items={["Foto real", "Numeração 34—45", "Pix ou cartão", "Frete pelo CEP", "Trocas claras"]}
          itemClassName="font-display text-4xl font-medium uppercase md:text-6xl"
          decorative
          reverse
        />
      </div>
    </>
  );
}
