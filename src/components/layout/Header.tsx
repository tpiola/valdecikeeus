"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, Heart, Search, ShoppingBag, X } from "lucide-react";
import { FLASH_SALE, NAV_LINKS, SITE, WHATSAPP } from "@/lib/constants";
import { useCartStore } from "@/lib/store/cart";
import { useWishlistStore } from "@/lib/store/wishlist";
import { getCountdownParts } from "@/components/conversion/Countdown";
import { getFlashSaleProducts, PRODUCTS } from "@/lib/products";
import { useHydrated } from "@/hooks/useHydrated";
import { useNow } from "@/hooks/useNow";
import { categoryLabel, formatBRL } from "@/lib/format";
import Marquee from "@/components/ui/Marquee";

const SEARCH_SUGGESTIONS = ["Malibu", "Toledo", "Bahamas", "Preto", "Café", "Kit"];

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const hydrated = useHydrated();
  const now = useNow();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const lastY = useRef(0);
  const searchInput = useRef<HTMLInputElement>(null);

  const count = useCartStore((s) => s.count());
  const openCart = useCartStore((s) => s.open);
  const wishlistCount = useWishlistStore((s) => s.slugs.length);
  const cartCount = hydrated ? count : 0;
  const favCount = hydrated ? wishlistCount : 0;

  const isHome = pathname === "/";
  const overlay = isHome && !scrolled && !menuOpen && !searchOpen;

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      // Esconde ao descer, mostra ao subir (só depois de passar o topo)
      setHidden(y > 420 && y > lastY.current + 4);
      if (y < lastY.current - 4 || y < 420) setHidden(false);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen || searchOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, searchOpen]);

  useEffect(() => {
    if (!menuOpen && !searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, searchOpen]);

  useEffect(() => {
    if (searchOpen) {
      const t = window.setTimeout(() => searchInput.current?.focus(), 60);
      return () => window.clearTimeout(t);
    }
  }, [searchOpen]);

  const results = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("pt-BR");
    if (!term) return PRODUCTS.filter((p) => p.isNew).slice(0, 4);
    return PRODUCTS.filter((p) =>
      [p.name, categoryLabel(p.category), p.description]
        .join(" ")
        .toLocaleLowerCase("pt-BR")
        .includes(term)
    ).slice(0, 6);
  }, [query]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    router.push(value ? `/colecao?busca=${encodeURIComponent(value)}` : "/colecao");
    setSearchOpen(false);
  }

  const flashAlive =
    FLASH_SALE.enabled && now > 0 && !getCountdownParts(FLASH_SALE.endsAt, now).expired;
  const flashCount = flashAlive ? getFlashSaleProducts().length : 0;

  const notices = flashAlive
    ? [
        `Oferta ativa — ${flashCount} ${flashCount === 1 ? "modelo" : "modelos"} com preço especial`,
        "Pix ou cartão no checkout",
        "Frete e prazo calculados pelo CEP",
      ]
    : [
        "Foto real de cada modelo",
        "Numeração do 34 ao 45",
        "Pix ou cartão via Mercado Pago",
        "Frete e prazo calculados pelo CEP",
        `Dúvida? WhatsApp ${WHATSAPP.display}`,
      ];

  const ink = "text-ink";
  const isActive = (href: string) => {
    const [path, qs] = href.split("?");
    if (pathname !== path) return false;
    if (!qs) return true;
    if (typeof window === "undefined") return false;
    return window.location.search.includes(qs);
  };

  return (
    <>
      <div className="store-notice-bar">
        <Marquee items={notices} fast className="w-full" separator="✦" />
      </div>

      <header
        className={`sticky top-0 z-50 transition-[transform,background-color,border-color,backdrop-filter] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          hidden && !menuOpen && !searchOpen ? "-translate-y-full" : "translate-y-0"
        } ${
          overlay
            ? "border-b border-ink/15 bg-transparent"
            : "border-b border-line bg-paper/85 backdrop-blur-xl backdrop-saturate-150"
        }`}
      >
        <div className="container-x grid h-[var(--header-h)] grid-cols-[1fr_auto_1fr] items-center gap-4">
          {/* Esquerda: nav desktop / menu mobile */}
          <div className="flex items-center">
            <button
              className={`-ml-2 flex h-11 items-center gap-2.5 rounded-full px-2 lg:hidden ${ink}`}
              onClick={() => setMenuOpen(true)}
              aria-label="Abrir menu"
              aria-expanded={menuOpen}
            >
              <span className="flex w-6 flex-col gap-[5px]" aria-hidden>
                <span className="h-[1.5px] w-full bg-current" />
                <span className="h-[1.5px] w-4 bg-current" />
              </span>
              <span className="eyebrow hidden sm:inline">Menu</span>
            </button>

            <nav className="hidden items-center gap-7 lg:flex" aria-label="Navegação principal">
              {NAV_LINKS.slice(0, 4).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`link-u text-[13px] font-medium tracking-[-0.005em] transition-colors ${ink} ${
                    hydrated && isActive(link.href) ? "link-u-on" : ""
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Centro: logo */}
          <Link
            href="/"
            className="relative flex h-full items-center justify-center"
            aria-label={`${SITE.name} — página inicial`}
          >
            <Image
              src="/assets/brand/logo-ink.png"
              alt={SITE.name}
              width={160}
              height={125}
              className="h-auto w-[54px] md:w-[62px]"
              priority
            />
          </Link>

          {/* Direita: ações */}
          <div className={`-mr-2 flex items-center justify-end gap-0.5 md:gap-1 ${ink}`}>
            <nav className="mr-4 hidden items-center gap-7 xl:flex" aria-label="Institucional">
              {NAV_LINKS.slice(4).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`link-u text-[13px] font-medium`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <button
              onClick={() => setSearchOpen(true)}
              aria-expanded={searchOpen}
              aria-controls="site-search"
              aria-label="Buscar produtos"
              className={`flex h-11 w-11 items-center justify-center rounded-full transition ${
                overlay ? "hover:bg-ink/10" : "hover:bg-sand"
              }`}
            >
              <Search size={19} strokeWidth={1.8} />
            </button>
            <Link
              href="/favoritos"
              className={`relative flex h-11 w-11 items-center justify-center rounded-full transition ${
                overlay ? "hover:bg-ink/10" : "hover:bg-sand"
              }`}
              aria-label={`Favoritos: ${favCount} item(ns)`}
            >
              <Heart size={19} strokeWidth={1.8} />
              {favCount > 0 && (
                <span className="absolute right-1 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 font-mono text-[10px] font-semibold text-ink">
                  {favCount}
                </span>
              )}
            </Link>
            <button
              onClick={openCart}
              className={`relative flex h-11 items-center gap-2 rounded-full pl-2.5 pr-2.5 transition md:pr-3.5 ${
                overlay ? "hover:bg-ink/10" : "hover:bg-sand"
              }`}
              aria-label={`Abrir sacola: ${cartCount} item(ns)`}
            >
              <ShoppingBag size={19} strokeWidth={1.8} />
              <span className="hidden font-mono text-[11px] font-medium md:inline">
                ({String(cartCount).padStart(2, "0")})
              </span>
              {cartCount > 0 && (
                <span className="absolute right-0.5 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 font-mono text-[10px] font-semibold text-ink md:hidden">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ── Busca preditiva ── */}
      <div
        aria-hidden
        className={`fixed inset-0 z-[79] bg-ink/40 backdrop-blur-sm transition-opacity duration-500 ${
          searchOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setSearchOpen(false)}
      />
      <div
        id="site-search"
        role="dialog"
        aria-modal="true"
        aria-label="Buscar na loja"
        data-lenis-prevent
        inert={!searchOpen}
        className={`fixed inset-x-0 top-0 z-[80] max-h-[92svh] overflow-y-auto rounded-b-[28px] bg-paper transition-[transform,visibility] duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          searchOpen ? "visible translate-y-0" : "invisible -translate-y-full"
        }`}
      >
              <div className="container-x pb-10 pt-6 md:pb-14">
                <div className="flex items-center justify-between">
                  <p className="eyebrow text-stone-500">Buscar</p>
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-sand"
                    aria-label="Fechar busca"
                  >
                    <X size={20} />
                  </button>
                </div>
                <form onSubmit={handleSearch} role="search" className="mt-4 flex items-center gap-4 border-b-2 border-ink pb-3">
                  <Search size={26} className="shrink-0 text-stone-400" aria-hidden />
                  <label htmlFor="header-search" className="sr-only">
                    Buscar por modelo ou cor
                  </label>
                  <input
                    id="header-search"
                    ref={searchInput}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Modelo, cor ou tipo…"
                    style={{ outline: "none" }}
                    autoComplete="off"
                    className="min-w-0 flex-1 bg-transparent font-display text-3xl font-medium tracking-tight outline-none placeholder:text-stone-300 md:text-5xl"
                  />
                  <button type="submit" className="btn-primary hidden !min-h-11 sm:inline-flex">
                    Buscar
                  </button>
                </form>
                <div className="mt-5 flex flex-wrap gap-2">
                  {SEARCH_SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setQuery(s)}
                      className="rounded-full border border-line px-4 py-2 text-sm font-medium transition hover:border-ink"
                    >
                      {s}
                    </button>
                  ))}
                </div>

                <p className="eyebrow mt-10 text-stone-500">
                  {query.trim()
                    ? results.length
                      ? `${results.length} resultado(s)`
                      : "Nada encontrado — tente outra cor ou modelo"
                    : "Lançamentos"}
                </p>
                <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
                  {searchOpen && results.map((p) => (
                    <li key={p.slug}>
                      <Link
                        href={`/produto/${p.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="group block"
                      >
                        <span className="relative block aspect-square overflow-hidden rounded-2xl bg-sand">
                          <Image
                            src={p.image}
                            alt=""
                            fill
                            sizes="(max-width:768px) 50vw, 16vw"
                            className="keeus-img-zoom object-contain p-4"
                          />
                        </span>
                        <span className="mt-2 block text-sm font-medium leading-tight">{p.name}</span>
                        <span className="font-mono text-xs text-stone-500">{formatBRL(p.price)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
      </div>

      {/* ── Menu mobile full-screen ── */}
      <div
        className={`grain fixed inset-0 z-[80] flex flex-col bg-ink text-white transition-[clip-path,visibility] duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] lg:hidden ${
          menuOpen ? "visible [clip-path:inset(0_0_0%_0)]" : "invisible [clip-path:inset(0_0_100%_0)]"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        data-lenis-prevent
        inert={!menuOpen}
      >
            <div className="relative z-[2] flex h-[var(--header-h)] items-center justify-between px-5">
              <Image src="/assets/brand/logo-paper.png" alt={SITE.name} width={160} height={125} className="h-auto w-[54px]" />
              <button
                onClick={() => setMenuOpen(false)}
                aria-label="Fechar menu"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20"
              >
                <X size={20} />
              </button>
            </div>
            <nav className="relative z-[2] flex flex-1 flex-col justify-center px-5" aria-label="Menu móvel">
              {[...NAV_LINKS, { label: "Favoritos", href: "/favoritos" }, { label: "Contato", href: "/contato" }].map(
                (link, i) => (
                  <div key={link.href} className="overflow-hidden border-b border-white/10">
                    <div
                      className={`transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        menuOpen ? "translate-y-0" : "translate-y-[110%]"
                      }`}
                      style={{ transitionDelay: menuOpen ? `${250 + i * 50}ms` : "0ms" }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-baseline justify-between py-3"
                      >
                        <span className="font-display text-[2.1rem] font-medium leading-none tracking-tight">
                          {link.label}
                        </span>
                        <span className="font-mono text-[11px] text-white/40">0{i + 1}</span>
                      </Link>
                    </div>
                  </div>
                )
              )}
            </nav>
            <div className="relative z-[2] space-y-3 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              <a
                href={WHATSAPP.href()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-accent w-full"
              >
                WhatsApp {WHATSAPP.display}
                <ArrowUpRight size={16} className="btn-arrow" />
              </a>
              <p className="flex justify-center gap-5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/50">
                {[
                  ["Trocas", "/trocas"],
                  ["Privacidade", "/privacidade"],
                  ["Termos", "/termos"],
                ].map(([label, href]) => (
                  <Link key={href} href={href} onClick={() => setMenuOpen(false)} className="hover:text-white">
                    {label}
                  </Link>
                ))}
              </p>
            </div>
      </div>
    </>
  );
}
