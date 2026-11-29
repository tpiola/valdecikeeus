"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp } from "lucide-react";
import { WHATSAPP } from "@/lib/constants";

function WhatsAppGlyph({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.04 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.23-9.43 9.44-9.43a9.37 9.37 0 0 1 6.67 2.77 9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.23 9.43-9.44 9.43m8.03-17.46A11.27 11.27 0 0 0 12.04.7C5.78.7.68 5.8.68 12.06c0 2 .52 3.95 1.52 5.67L.58 23.66l6.07-1.6a11.33 11.33 0 0 0 5.39 1.37h.01c6.26 0 11.36-5.1 11.36-11.36 0-3.04-1.18-5.89-3.34-8.03" />
    </svg>
  );
}

/** WhatsApp (canal principal) + voltar ao topo. Some em telas com barra fixa própria. */
export default function FloatingActions() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.9);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const hasStickyBar = pathname?.startsWith("/produto/") || pathname?.startsWith("/checkout");
  // Na home o hero tem controles no canto — o botão aparece depois dele
  const hideOnHero = pathname === "/" && !scrolled;

  return (
    <div
      className={`fixed bottom-5 right-4 z-40 flex flex-col items-end gap-2.5 md:bottom-7 md:right-7 ${
        hasStickyBar ? "max-md:hidden" : ""
      } ${hideOnHero ? "pointer-events-none translate-y-4 opacity-0" : "translate-y-0 opacity-100"} transition-[opacity,transform] duration-500`}
    >
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Voltar ao topo"
        className={`flex h-11 w-11 items-center justify-center rounded-full border border-line bg-paper/90 text-ink shadow-[var(--shadow-md)] backdrop-blur transition-all duration-500 hover:bg-ink hover:text-white ${
          scrolled ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
        }`}
      >
        <ArrowUp size={18} strokeWidth={2.2} aria-hidden />
      </button>
      <a
        href={WHATSAPP.href()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Falar no WhatsApp ${WHATSAPP.display}`}
        data-magnetic
        className="group flex h-14 items-center gap-0 overflow-hidden rounded-full bg-[#25D366] pl-4 pr-4 text-ink shadow-[0_18px_40px_-14px_rgba(37,211,102,0.8)] transition-all duration-500 hover:gap-2.5 hover:pr-5"
      >
        <WhatsAppGlyph className="h-6 w-6 shrink-0" />
        <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-bold transition-all duration-500 group-hover:max-w-[10rem]">
          Tirar dúvida
        </span>
      </a>
    </div>
  );
}

export { WhatsAppGlyph };
