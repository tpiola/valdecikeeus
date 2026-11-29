const PARTS: Array<[string, boolean]> = [
  ["Chinelo se compra com o ", false],
  ["pé", true],
  [", não com a ", false],
  ["sorte", true],
  [". Por isso cada modelo Keeus tem tamanho em ", false],
  ["centímetros", true],
  [", ", false],
  ["conforto", true],
  [" de verdade e frete com ", false],
  ["prazo", true],
  [" — antes de você pagar.", false],
];

/**
 * Manifesto — o texto "acende" de cima para baixo conforme o scroll.
 * Uma única animação scroll-driven (gradiente recortado no texto), zero JS.
 */
export default function Manifesto() {
  return (
    <section className="container-x section-y">
      <div className="grid gap-10 md:grid-cols-12">
        <p className="eyebrow text-stone-500 md:col-span-3 md:pt-4">(01) — Por que Keeus</p>
        <p className="lit-text font-display text-[clamp(1.9rem,4.4vw,4.4rem)] font-medium leading-[1.04] tracking-[-0.025em] md:col-span-9">
          {PARTS.map(([text, hl], i) =>
            hl ? (
              <span key={i} className="lit-hl">
                {text}
              </span>
            ) : (
              <span key={i}>{text}</span>
            )
          )}
        </p>
      </div>
    </section>
  );
}
