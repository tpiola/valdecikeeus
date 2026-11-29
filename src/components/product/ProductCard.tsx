"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState, ViewTransition } from "react";
import { Check, Heart, Plus } from "lucide-react";
import type { Product } from "@/lib/types";
import { useWishlistStore } from "@/lib/store/wishlist";
import { useCartStore } from "@/lib/store/cart";
import { useHydrated } from "@/hooks/useHydrated";
import { categoryLabel, discountPct, formatBRL } from "@/lib/format";

type StockMap = Record<number, number>;
const stockCache = new Map<string, Promise<StockMap | null>>();

/** Estoque por tamanho (mesma fonte do PDP). Cacheado por slug durante a sessão. */
function loadStock(slug: string): Promise<StockMap | null> {
  let p = stockCache.get(slug);
  if (!p) {
    p = fetch(`/api/stock/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { variants?: { size: number; available: number }[] } | null) => {
        if (!data?.variants?.length) return null;
        return Object.fromEntries(data.variants.map((v) => [v.size, v.available]));
      })
      .catch(() => {
        stockCache.delete(slug);
        return null;
      });
    stockCache.set(slug, p);
  }
  return p;
}

export default function ProductCard({
  product,
  priority = false,
  index,
}: {
  product: Product;
  priority?: boolean;
  index?: number;
}) {
  const hydrated = useHydrated();
  const isFavRaw = useWishlistStore((s) => s.slugs.includes(product.slug));
  const toggleFav = useWishlistStore((s) => s.toggle);
  const addItem = useCartStore((s) => s.addItem);
  const [addedSize, setAddedSize] = useState<number | null>(null);
  // Painel de compra rápida só monta quando o usuário mostra intenção (hover/foco) — DOM inicial mais leve
  const [armed, setArmed] = useState(false);
  const arm = () => setArmed(true);
  // undefined = carregando · null = sem dados por tamanho (usa estoque agregado)
  const [sizeStock, setSizeStock] = useState<StockMap | null | undefined>(undefined);

  useEffect(() => {
    if (!armed || product.category === "kits") return;
    let alive = true;
    loadStock(product.slug).then((m) => {
      if (alive) setSizeStock(m);
    });
    return () => {
      alive = false;
    };
  }, [armed, product.slug, product.category]);

  const sizeAvailable = (size: number) =>
    sizeStock && Object.prototype.hasOwnProperty.call(sizeStock, size) ? (sizeStock[size] ?? 0) > 0 : product.stock > 0;
  const isFav = hydrated && isFavRaw;

  const discount = discountPct(product.price, product.originalPrice);
  const hoverImage = product.gallery.length > 1 ? product.gallery[1] : null;
  const isKit = product.category === "kits";

  const badge = isKit
    ? { label: "Kit · 2 pares", cls: "badge" }
    : discount
      ? { label: `−${discount}%`, cls: "badge badge-accent" }
      : product.isNew
        ? { label: "Novo", cls: "badge badge-new" }
        : null;

  function quickAdd(size: number) {
    if (sizeStock === undefined || !sizeAvailable(size)) return;
    addItem(product, size);
    setAddedSize(size);
    window.setTimeout(() => setAddedSize(null), 1800);
  }

  return (
    <article
      className="group relative flex h-full flex-col"
      onPointerEnter={(e) => e.pointerType === "mouse" && arm()}
      onFocusCapture={arm}
    >
      <div className="media-settle relative aspect-[4/5] overflow-hidden rounded-[18px] bg-sand">
        <Link
          href={`/produto/${product.slug}`}
          className="absolute inset-0 block"
          aria-label={`Ver ${product.name}`}
          data-cursor="Ver"
        >
          <ViewTransition name={`product-${product.slug}`} share="morph" default="none">
          <Image
            src={product.image}
            alt={product.name}
            fill
            priority={priority}
            className={`keeus-img-zoom object-contain p-6 md:p-8 ${
              hoverImage ? "md:group-hover:opacity-0" : ""
            }`}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
          </ViewTransition>
          {hoverImage && (
            <Image
              src={hoverImage}
              alt=""
              aria-hidden
              fill
              className="keeus-img-zoom hidden object-contain p-6 opacity-0 md:block md:p-8 md:group-hover:opacity-100"
              sizes="(max-width: 1024px) 33vw, 25vw"
            />
          )}
        </Link>

        {typeof index === "number" && (
          <span className="pointer-events-none absolute bottom-3 left-3 font-mono text-[10px] text-stone-500 md:group-hover:opacity-0">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}

        {badge && (
          <span className={`pointer-events-none absolute left-3 top-3 ${badge.cls}`}>{badge.label}</span>
        )}

        <button
          type="button"
          onClick={() => toggleFav(product.slug)}
          aria-pressed={isFav}
          aria-label={isFav ? `Remover ${product.name} dos favoritos` : `Salvar ${product.name} nos favoritos`}
          className="absolute right-2.5 top-2.5 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-paper/80 backdrop-blur transition hover:scale-105 hover:bg-paper"
        >
          <Heart
            size={16}
            strokeWidth={1.8}
            className={`transition-colors ${isFav ? "fill-accent text-accent" : "text-ink"}`}
          />
        </button>

        {/* Quick add — desktop */}
        {armed && !isKit && product.stock > 0 && (
          <div className="quick-in absolute inset-x-2.5 bottom-2.5 z-10 hidden translate-y-[calc(100%+12px)] rounded-2xl bg-paper/95 p-3 shadow-[var(--shadow-md)] backdrop-blur-md transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-focus-within:translate-y-0 group-hover:translate-y-0 md:block">
            <p className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.1em] text-stone-500">
              <span>{addedSize ? "Na sacola ✓" : "Adicionar rápido"}</span>
              <span>Tam.</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-1">
              {product.sizes.map((size) => {
                const loading = sizeStock === undefined;
                const soldOut = !loading && !sizeAvailable(size);
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={loading || soldOut}
                    onClick={() => quickAdd(size)}
                    aria-label={
                      soldOut
                        ? `${product.name} tamanho ${size} — esgotado`
                        : `Adicionar ${product.name} tamanho ${size} à sacola`
                    }
                    className={`flex h-8 min-w-8 items-center justify-center rounded-full border px-1.5 font-mono text-[11px] font-medium transition ${
                      addedSize === size
                        ? "border-ink bg-ink text-white"
                        : soldOut
                          ? "cursor-not-allowed border-line bg-sand/60 text-stone-400 line-through"
                          : loading
                            ? "cursor-wait border-line bg-white opacity-50"
                            : "border-line bg-white hover:border-ink hover:bg-ink hover:text-white"
                    }`}
                  >
                    {addedSize === size ? <Check size={12} /> : size}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-sans text-[15px] font-medium leading-snug tracking-[-0.01em] text-ink">
            <Link href={`/produto/${product.slug}`} className="link-u">
              {product.name.replace(/^Keeus\s+/i, "")}
            </Link>
          </h3>
          <div className="shrink-0 text-right">
            <p className="font-mono text-[13px] font-medium tabular-nums text-ink">{formatBRL(product.price)}</p>
            {product.originalPrice && discount && (
              <p className="font-mono text-[11px] tabular-nums text-stone-500 line-through">
                {formatBRL(product.originalPrice)}
              </p>
            )}
          </div>
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-3">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-stone-500">
            {categoryLabel(product.category)}
            {product.colors.length > 0 && <span className="sr-only">, {product.colors.length} cor(es)</span>}
          </p>
          <div className="flex -space-x-1" aria-hidden>
            {product.colors.map((color) => (
              <span
                key={color}
                className="h-3.5 w-3.5 rounded-full border-2 border-paper ring-1 ring-black/10"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>
        <p className="mt-1 text-xs text-stone-500">
          ou {product.installments}x de {formatBRL(product.installmentPrice)} sem juros
        </p>

        <Link
          href={`/produto/${product.slug}`}
          className="mt-3 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-ink/15 text-[13px] font-semibold transition hover:border-ink hover:bg-ink hover:text-white md:hidden"
          aria-label={isKit ? `Ver ${product.name}` : `Escolher tamanho de ${product.name}`}
        >
          {isKit ? "Ver kit" : "Escolher tamanho"} <Plus size={14} />
        </Link>
      </div>
    </article>
  );
}
