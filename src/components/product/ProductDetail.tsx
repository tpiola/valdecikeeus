"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check, Heart, Minus, Plus, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import type { Product } from "@/lib/types";
import { getKitContents } from "@/lib/products";
import { useCartStore } from "@/lib/store/cart";
import { useWishlistStore } from "@/lib/store/wishlist";
import { useHydrated } from "@/hooks/useHydrated";
import { useNow } from "@/hooks/useNow";
import { categoryLabel, discountPct, formatBRL } from "@/lib/format";
import { WHATSAPP } from "@/lib/constants";
import ProductGallery from "./ProductGallery";
import SizeFinder from "./SizeFinder";
import ShippingCalculator from "./ShippingCalculator";
import ScarcityNote from "@/components/conversion/ScarcityNote";
import ShippingCutoff from "@/components/conversion/ShippingCutoff";
import Countdown from "@/components/conversion/Countdown";
import { WhatsAppGlyph } from "@/components/ui/FloatingActions";

export type SizeAvailability = Record<number, number>;

function Accordion({
  title,
  icon,
  children,
  defaultOpen = false,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-line">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 py-5 text-left"
      >
        <span className="text-stone-500">{icon}</span>
        <span className="flex-1 text-[15px] font-semibold">{title}</span>
        {open ? <Minus size={16} /> : <Plus size={16} />}
      </button>
      <div
        className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="pb-6 text-sm leading-6 text-stone-600">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetail({
  product,
  sizeStock,
}: {
  product: Product;
  sizeStock?: SizeAvailability;
}) {
  const [size, setSize] = useState<number | null>(null);
  const [added, setAdded] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [liveMsg, setLiveMsg] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sizeGroupRef = useRef<HTMLDivElement>(null);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.open);
  const hydrated = useHydrated();
  const now = useNow();
  const isFavRaw = useWishlistStore((s) => s.slugs.includes(product.slug));
  const toggleFav = useWishlistStore((s) => s.toggle);
  const isFav = hydrated && isFavRaw;

  const tipo = categoryLabel(product.category);
  const kitContents = product.category === "kits" ? getKitContents(product) : [];
  const off = discountPct(product.price, product.originalPrice);
  const flashActive = Boolean(
    product.flashSaleEndsAt && now && new Date(product.flashSaleEndsAt).getTime() > now
  );

  function availableFor(sizeNum: number): number {
    if (sizeStock && Object.prototype.hasOwnProperty.call(sizeStock, sizeNum)) {
      return sizeStock[sizeNum] ?? 0;
    }
    return product.stock > 0 ? product.stock : 0;
  }

  function focusSizePicker() {
    const el = sizeGroupRef.current;
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    const first =
      el.querySelector<HTMLButtonElement>("button:not([disabled])") || el.querySelector<HTMLButtonElement>("button");
    first?.focus({ preventScroll: true });
    setLiveMsg("Escolha um tamanho para continuar");
    setNudge(true);
    setTimeout(() => setNudge(false), 450);
  }

  const handleClick = () => {
    if (!size) {
      focusSizePicker();
      return;
    }
    if (availableFor(size) < 1) return;
    addItem(product, size);
    setAdded(true);
    setLiveMsg(`Tamanho ${size} adicionado à sacola`);
    openCart();
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAdded(false), 2200);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const soldOutSelected = Boolean(size && availableFor(size) < 1);
  const ctaLabel = added
    ? "Adicionado à sacola"
    : soldOutSelected
      ? "Tamanho esgotado"
      : size
        ? `Adicionar à sacola — ${formatBRL(product.price)}`
        : "Escolha o tamanho";

  return (
    <>
      <div className="container-x pb-28 pt-6 md:pb-20 md:pt-8">
        <nav className="breadcrumb" aria-label="Trilha de navegação">
          <Link href="/">Início</Link>
          <span aria-hidden>/</span>
          <Link href="/colecao">Coleção</Link>
          <span aria-hidden>/</span>
          <Link href={`/colecao?categoria=${product.category}`}>{tipo}</Link>
          <span aria-hidden>/</span>
          <span aria-current="page" className="text-ink">
            {product.name.replace(/^Keeus\s+/i, "")}
          </span>
        </nav>

        <div className="mt-6 grid grid-cols-1 gap-10 md:mt-8 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <ProductGallery slug={product.slug} gallery={product.gallery} alt={product.name} />
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="eyebrow text-stone-500">{tipo}</span>
                {product.isNew && <span className="badge badge-new">Novo</span>}
                {product.isLimitedEdition && <span className="badge badge-limited">Edição limitada</span>}
              </div>
              <h1 className="display-md mt-4 !text-[clamp(2.1rem,3.6vw,3.4rem)]">
                {product.name.replace(/^Keeus\s+/i, "")}
              </h1>

              <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <p className="font-mono text-3xl font-medium tabular-nums tracking-tight">{formatBRL(product.price)}</p>
                {product.originalPrice && off && (
                  <>
                    <p className="font-mono text-base tabular-nums text-stone-500 line-through">
                      {formatBRL(product.originalPrice)}
                    </p>
                    <span className="badge badge-accent">−{off}%</span>
                  </>
                )}
              </div>
              <p className="mt-1.5 text-sm text-stone-500">
                ou {product.installments}x de {formatBRL(product.installmentPrice)} sem juros
              </p>
              {flashActive && product.flashSaleEndsAt && (
                <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-accent-light px-3 py-1.5 text-xs font-medium text-ink">
                  Preço promocional termina em
                  <Countdown endsAt={product.flashSaleEndsAt} compact className="font-semibold" />
                </p>
              )}

              <p className="mt-6 text-[16px] leading-7 text-stone-600">{product.description}</p>

              {kitContents.length > 0 && (
                <div className="mt-7 rounded-[22px] border border-line bg-white p-5">
                  <p className="eyebrow text-accent-ink">Este kit inclui</p>
                  <ul className="mt-4 space-y-2">
                    {kitContents.map((item) => (
                      <li key={item.slug}>
                        <Link
                          href={`/produto/${item.slug}`}
                          className="group flex items-center gap-4 rounded-2xl p-1.5 transition hover:bg-sand"
                        >
                          <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-sand">
                            <Image src={item.image} alt="" fill className="object-contain p-1.5" sizes="64px" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold">{item.name}</span>
                            <span className="block font-mono text-xs text-stone-500">
                              {categoryLabel(item.category)} · {formatBRL(item.price)}
                            </span>
                          </span>
                          <ArrowRight size={16} className="text-stone-400 transition group-hover:translate-x-1 group-hover:text-ink" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs leading-5 text-stone-500">
                    O tamanho vale para os dois pares. Na dúvida, escolha o maior.
                  </p>
                </div>
              )}

              {/* Tamanho */}
              <div className="mt-8">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[15px] font-semibold" id="size-label">
                    {product.category === "kits" ? "Tamanho dos dois pares" : "Tamanho"}
                  </p>
                  <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-stone-500">
                    {size ? `Selecionado · ${size}` : "BR · obrigatório"}
                  </span>
                </div>
                <div
                  ref={sizeGroupRef}
                  id="size-picker"
                  tabIndex={-1}
                  className={`mt-3 grid grid-cols-5 gap-2 outline-none sm:grid-cols-6 ${nudge ? "keeus-shake" : ""}`}
                  role="group"
                  aria-labelledby="size-label"
                >
                  {product.sizes.map((itemSize) => {
                    const avail = availableFor(itemSize);
                    const soldOut = avail < 1;
                    const selected = size === itemSize;
                    return (
                      <button
                        key={itemSize}
                        type="button"
                        disabled={soldOut}
                        onClick={() => {
                          setSize(itemSize);
                          setLiveMsg(`Tamanho ${itemSize} selecionado`);
                        }}
                        aria-pressed={selected}
                        aria-label={soldOut ? `Tamanho ${itemSize} — esgotado` : `Tamanho ${itemSize}`}
                        className={`relative flex h-12 items-center justify-center rounded-xl border-[1.5px] font-mono text-sm font-medium transition ${
                          soldOut
                            ? "cursor-not-allowed border-line bg-sand/60 text-stone-500 line-through"
                            : selected
                              ? "border-ink bg-ink text-white"
                              : "border-line bg-white hover:border-ink"
                        }`}
                      >
                        {itemSize}
                      </button>
                    );
                  })}
                </div>
                {nudge && (
                  <p className="mt-2 text-xs font-semibold text-accent-ink" role="status">
                    Escolha um tamanho para continuar
                  </p>
                )}
                {size != null && <ScarcityNote available={availableFor(size)} isLowStock={product.isLowStock} />}
                <div className="mt-4">
                  <SizeFinder sizes={product.sizes} />
                </div>
              </div>

              <p className="sr-only" aria-live="polite">
                {liveMsg}
              </p>

              {/* CTA */}
              <div className="mt-7 hidden gap-2 md:flex">
                <button
                  onClick={handleClick}
                  disabled={soldOutSelected}
                  className={`btn-primary flex-1 !min-h-14 !text-[15px] ${added ? "!bg-success" : ""}`}
                >
                  {added ? <Check size={18} /> : null}
                  {ctaLabel}
                </button>
                <button
                  onClick={() => toggleFav(product.slug)}
                  aria-pressed={isFav}
                  aria-label={isFav ? "Remover dos favoritos" : "Salvar nos favoritos"}
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-[1.5px] border-line transition hover:border-ink"
                >
                  <Heart size={20} className={isFav ? "fill-accent text-accent" : ""} />
                </button>
              </div>

              <a
                href={WHATSAPP.href(`Olá! Tenho uma dúvida sobre o ${product.name}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex items-center justify-center gap-2 rounded-full bg-sand py-3.5 text-sm font-semibold transition hover:bg-sand-2"
              >
                <WhatsAppGlyph className="h-4 w-4 text-[#128C4A]" />
                Dúvida de tamanho? Fale no WhatsApp
              </a>

              <div className="mt-4">
                <ShippingCutoff />
              </div>

              <ShippingCalculator productPrice={product.price} pairs={product.category === "kits" ? 2 : 1} />

              <div className="mt-8 border-t border-line">
                <Accordion title="Frete com prazo real" icon={<Truck size={18} />} defaultOpen>
                  Calcule SEDEX ou PAC pelo CEP acima. No checkout você confirma o serviço — o prazo em dias
                  úteis vem da cotação, contado após a confirmação do pagamento.
                </Accordion>
                <Accordion title="Trocas e devoluções" icon={<RotateCcw size={18} />}>
                  Não serviu? Veja as condições na página de{" "}
                  <Link href="/trocas" className="link-u link-u-on font-semibold text-ink">
                    trocas e devoluções
                  </Link>{" "}
                  e fale com a gente antes de postar o produto.
                </Accordion>
                <Accordion title="Pagamento seguro" icon={<ShieldCheck size={18} />}>
                  Pix ou cartão de crédito processados pelo Mercado Pago. O pedido só consta como pago após
                  a confirmação.
                </Accordion>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Barra fixa mobile */}
      <div className="pdp-sticky-bar fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/90 px-4 pt-3 backdrop-blur-xl md:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-mono text-base font-medium tabular-nums">{formatBRL(product.price)}</p>
            <p className="truncate text-[11px] text-stone-500">
              {size ? `Tamanho ${size}` : product.name.replace(/^Keeus\s+/i, "")}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClick}
            disabled={soldOutSelected}
            className={`btn-primary !min-h-12 flex-[1.4] !px-4 ${added ? "!bg-success" : ""}`}
          >
            {added ? (
              <>
                <Check size={16} /> Na sacola
              </>
            ) : size ? (
              soldOutSelected ? "Esgotado" : "Adicionar à sacola"
            ) : (
              "Escolher tamanho"
            )}
          </button>
        </div>
      </div>
    </>
  );
}
