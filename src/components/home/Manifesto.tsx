const TEXT =
  "Chinelo se compra com o pé, não com a sorte. Por isso cada modelo Keeus tem foto real, tamanho em centímetros e frete com prazo — antes de você pagar.";
const HIGHLIGHT = new Set(["pé,", "sorte.", "foto", "real,", "centímetros", "prazo"]);

/** Manifesto — palavras acendem conforme o scroll (CSS scroll-driven, zero JS). */
export default function Manifesto() {
  return (
    <section className="container-x section-y">
      <div className="grid gap-10 md:grid-cols-12">
        <p className="eyebrow text-stone-500 md:col-span-3 md:pt-4">(01) — Por que Keeus</p>
        <p className="font-display text-[clamp(1.9rem,4.4vw,4.4rem)] font-medium leading-[1.04] tracking-[-0.025em] md:col-span-9">
          {TEXT.split(" ").map((w, i) => (
            <span key={i} className={`lit-word ${HIGHLIGHT.has(w) ? "is-hl" : ""}`}>
              {w}{" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
