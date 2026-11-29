import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/lib/types";
import ProductCard from "@/components/product/ProductCard";
import Reveal from "@/components/ui/Reveal";

export default function ProductGrid({
  title,
  eyebrow,
  subtitle,
  products,
  viewAllHref,
  headingAs = "h2",
  showHeader = true,
  className = "",
}: {
  title?: string;
  eyebrow?: string;
  subtitle?: string;
  products: Product[];
  viewAllHref?: string;
  headingAs?: "h1" | "h2";
  showHeader?: boolean;
  className?: string;
}) {
  const Heading = headingAs;

  return (
    <section className={`container-x py-16 md:py-24 ${className}`}>
      {showHeader && title && (
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
          <div>
            {eyebrow && <p className="eyebrow text-accent-ink">{eyebrow}</p>}
            <Heading className="display-lg mt-3">
              {title}
              <sup className="ml-2 align-super font-mono text-sm font-normal tracking-normal text-stone-400 md:text-base">
                ({String(products.length).padStart(2, "0")})
              </sup>
            </Heading>
            {subtitle && <p className="mt-4 max-w-lg text-[15px] leading-7 text-stone-600">{subtitle}</p>}
          </div>
          {viewAllHref && (
            <Link href={viewAllHref} className="btn btn-outline" data-magnetic>
              Ver tudo
              <ArrowRight size={16} className="btn-arrow" />
            </Link>
          )}
        </div>
      )}

      {!showHeader && <h2 className="sr-only">Produtos</h2>}
      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:gap-y-14 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product, i) => (
            <Reveal key={product.id} delay={(i % 4) * 70}>
              <ProductCard product={product} index={i} priority={i < 2} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="rounded-[28px] border border-dashed border-border-mid bg-sand/50 px-6 py-20 text-center">
          <p className="display-md">Nada por aqui… ainda.</p>
          <p className="mx-auto mt-3 max-w-sm text-sm text-stone-600">
            Tente outra cor, outro modelo ou veja a coleção completa.
          </p>
          <Link href="/colecao" className="btn-primary mt-8">
            Ver coleção completa
          </Link>
        </div>
      )}
    </section>
  );
}
