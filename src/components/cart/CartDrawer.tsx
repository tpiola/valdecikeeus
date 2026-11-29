"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, Minus, Plus, ShieldCheck, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCartStore } from "@/lib/store/cart";
import { PRODUCTS } from "@/lib/products";
import { categoryLabel, formatBRL } from "@/lib/format";

export default function CartDrawer() {
  const { items, isOpen, close, removeItem, updateQuantity, total, count } = useCartStore();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => titleRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !panelRef.current) return;
      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, close]);

  const suggestions = PRODUCTS.filter((p) => p.isNew && p.category !== "kits").slice(0, 2);

  return (
    <>
          <div
            aria-hidden
            className={`fixed inset-0 z-[60] bg-ink/45 backdrop-blur-[2px] transition-opacity duration-500 ${
              isOpen ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
            onClick={close}
          />
          <aside
            ref={panelRef}
            data-lenis-prevent
            inert={!isOpen}
            className={`fixed bottom-2 right-2 top-2 z-[70] flex w-[calc(100%-1rem)] max-w-[30rem] flex-col overflow-hidden rounded-[26px] bg-paper shadow-[var(--shadow-lg)] transition-[transform,visibility] duration-[650ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isOpen ? "visible translate-x-0" : "invisible translate-x-[calc(100%+1rem)]"
            }`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-drawer-title"
          >
            <div className="flex items-center justify-between px-6 pb-4 pt-5">
              <h2
                id="cart-drawer-title"
                ref={titleRef}
                tabIndex={-1}
                className="font-display text-3xl font-medium tracking-tight outline-none"
              >
                Sacola{" "}
                <sup className="font-mono text-sm font-normal text-stone-400">
                  ({String(count()).padStart(2, "0")})
                </sup>
              </h2>
              <button
                onClick={close}
                aria-label="Fechar sacola"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line transition hover:border-ink hover:bg-ink hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 pb-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col">
                  <div className="flex flex-1 flex-col items-start justify-center py-10">
                    <p className="display-md">Sua sacola está vazia.</p>
                    <p className="mt-3 text-sm text-stone-600">Que tal começar por um dos lançamentos?</p>
                    <Link href="/colecao" onClick={close} className="btn-primary mt-6">
                      Ver coleção <ArrowRight size={16} className="btn-arrow" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-3 border-t border-line pt-5">
                    {suggestions.map((p) => (
                      <Link key={p.slug} href={`/produto/${p.slug}`} onClick={close} className="group block">
                        <span className="relative block aspect-square overflow-hidden rounded-2xl bg-sand">
                          <Image src={p.image} alt="" fill sizes="200px" className="keeus-img-zoom object-contain p-4" />
                        </span>
                        <span className="mt-2 block text-sm font-medium">{p.name.replace(/^Keeus\s+/i, "")}</span>
                        <span className="font-mono text-xs text-stone-500">{formatBRL(p.price)}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <ul className="divide-y divide-line border-t border-line">
                  {items.map((item) => (
                    <li key={`${item.product.slug}-${item.size}`} className="flex gap-4 py-5">
                      <Link
                        href={`/produto/${item.product.slug}`}
                        onClick={close}
                        className="relative h-28 w-24 shrink-0 overflow-hidden rounded-2xl bg-sand"
                      >
                        <Image src={item.product.image} alt={item.product.name} fill className="object-contain p-2.5" sizes="96px" />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-[15px] font-semibold">{item.product.name.replace(/^Keeus\s+/i, "")}</p>
                            <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.08em] text-stone-500">
                              {categoryLabel(item.product.category)} · Tam. {item.size}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.product.slug, item.size)}
                            className="-mr-2 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-stone-400 transition hover:bg-sand hover:text-ink"
                            aria-label={`Remover ${item.product.name} tamanho ${item.size}`}
                          >
                            <X size={15} />
                          </button>
                        </div>
                        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                          <div className="flex items-center rounded-full border border-line bg-white">
                            <button
                              type="button"
                              className="flex h-9 w-9 items-center justify-center disabled:opacity-30"
                              onClick={() => updateQuantity(item.product.slug, item.size, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                              aria-label="Diminuir quantidade"
                            >
                              <Minus size={13} />
                            </button>
                            <span className="w-6 text-center font-mono text-sm" aria-live="polite">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              className="flex h-9 w-9 items-center justify-center"
                              onClick={() => updateQuantity(item.product.slug, item.size, item.quantity + 1)}
                              aria-label="Aumentar quantidade"
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                          <p className="font-mono text-sm font-medium tabular-nums">
                            {formatBRL(item.product.price * item.quantity)}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="cart-drawer-footer border-t border-line bg-white px-6 pt-5">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-stone-600">Subtotal</span>
                  <span className="font-mono text-2xl font-medium tabular-nums">{formatBRL(total())}</span>
                </div>
                <p className="mb-4 mt-2 flex items-start gap-2 text-xs leading-5 text-stone-500">
                  <ShieldCheck size={14} className="mt-0.5 shrink-0 text-ink" />
                  <span>
                    Frete e prazo calculados no checkout · Pix ou cartão ·{" "}
                    <Link href="/trocas" onClick={close} className="link-u link-u-on text-ink">
                      trocas
                    </Link>
                  </span>
                </p>
                <Link href="/checkout" onClick={close} className="btn-primary w-full !min-h-14 !text-[15px]">
                  Finalizar compra <ArrowRight size={17} className="btn-arrow" />
                </Link>
                <button
                  type="button"
                  onClick={close}
                  className="mt-2 w-full py-2.5 text-center text-[13px] font-semibold text-stone-600 hover:text-ink"
                >
                  Continuar comprando
                </button>
              </div>
            )}
          </aside>
    </>
  );
}
