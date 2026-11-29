import { notFound } from "next/navigation";
import { Metadata } from "next";
import { getProductBySlug, PRODUCTS } from "@/lib/products";
import { SITE } from "@/lib/constants";
import ProductDetail from "@/components/product/ProductDetail";
import ProductCard from "@/components/product/ProductCard";
import Reveal from "@/components/ui/Reveal";
import { getProductRepository, stockAvailable } from "@/lib/commerce";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return {};
  const tipo =
    product.category === "slides"
      ? "Slide"
      : product.category === "flipflops"
        ? "Chinelo de dedo"
        : product.category === "kits"
          ? "Kit"
          : "Produto";
  return {
    title: `${product.name}`,
    description: `${tipo} Keeus — ${product.description.slice(0, 140)}`,
    alternates: { canonical: `${SITE.url}/produto/${product.slug}` },
    openGraph: {
      title: `${product.name} | Keeus`,
      description: product.description,
      url: `${SITE.url}/produto/${product.slug}`,
      type: "website",
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  let sizeStock: Record<number, number> | undefined;
  try {
    const variants = await getProductRepository().getStockBySlug(slug);
    if (variants.length) {
      sizeStock = Object.fromEntries(
        variants.map((v) => [v.size, stockAvailable(v)])
      );
    }
  } catch {
    sizeStock = undefined;
  }

  const related = [
    ...PRODUCTS.filter((p) => p.slug !== product.slug && p.category === product.category),
    ...PRODUCTS.filter((p) => p.slug !== product.slug && p.category !== product.category && p.category !== "kits"),
  ].slice(0, 4);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.gallery.map((src) => `${SITE.url}${src}`),
    category: product.category === "kits" ? "Kit de chinelos" : "Chinelos",
    color: product.colors.join(", "),
    sku: String(product.id),
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    offers: {
      "@type": "Offer",
      url: `${SITE.url}/produto/${product.slug}`,
      priceCurrency: "BRL",
      price: product.price.toFixed(2),
      itemCondition: "https://schema.org/NewCondition",
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: "Keeus",
      },
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: SITE.url },
      {
        "@type": "ListItem",
        position: 2,
        name: "Coleção",
        item: `${SITE.url}/colecao`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.name,
        item: `${SITE.url}/produto/${product.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ProductDetail product={product} sizeStock={sizeStock} />

      {related.length > 0 && (
        <section className="border-t border-line bg-paper">
          <div className="container-x py-16 md:py-24">
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="eyebrow text-stone-500">Combina com você</p>
                <h2 className="display-lg mt-3">Você também pode gostar</h2>
              </div>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
              {related.map((p, i) => (
                <Reveal key={p.slug} delay={i * 70}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
