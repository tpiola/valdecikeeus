"use client";

import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import { PRODUCTS } from "@/lib/products";
import { useWishlistStore } from "@/lib/store/wishlist";
import { useHydrated } from "@/hooks/useHydrated";

export default function FavoritosPage() {
  const hydrated = useHydrated();
  const slugs = useWishlistStore((state) => state.slugs);
  const products = hydrated ? PRODUCTS.filter((product) => slugs.includes(product.slug)) : [];

  return (
    <section className="container-x min-h-[60vh] pb-24 pt-10 md:pt-14">
      <nav className="breadcrumb" aria-label="Trilha de navegação">
        <Link href="/">Início</Link>
        <span aria-hidden>/</span>
        <span aria-current="page">Favoritos</span>
      </nav>
      <div className="mt-10 flex flex-wrap items-end justify-between gap-6 md:mt-14">
        <div>
          <p className="eyebrow text-accent-ink">Sua seleção</p>
          <h1 className="display-xl mt-4">
            Favoritos
            <sup className="ml-3 align-super font-mono text-base font-normal tracking-normal text-stone-400">
              ({String(products.length).padStart(2, "0")})
            </sup>
          </h1>
        </div>
        {products.length > 0 && (
          <Link href="/colecao" className="btn btn-outline">
            Continuar comprando <ArrowRight size={16} className="btn-arrow" />
          </Link>
        )}
      </div>

      {!hydrated ? (
        <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4" aria-hidden>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="keeus-skeleton aspect-[4/5]" />
          ))}
        </div>
      ) : products.length ? (
        <div className="mt-12 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-12 flex flex-col items-start rounded-[28px] bg-sand px-7 py-16 md:px-12 md:py-20">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-paper">
            <Heart size={22} className="text-accent" />
          </span>
          <h2 className="display-md mt-8 max-w-lg">Salve os pares que mais combinam com você.</h2>
          <p className="mt-3 max-w-md text-[15px] leading-7 text-stone-600">
            Toque no coração de qualquer produto para montar sua lista e comparar depois.
          </p>
          <Link href="/colecao" className="btn-primary mt-8">
            Ver coleção <ArrowRight size={16} className="btn-arrow" />
          </Link>
        </div>
      )}
    </section>
  );
}
