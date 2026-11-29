"use client";

import { useState } from "react";

function numeroParaCm(cm: number): number {
  return Math.round((cm + 1.5) / 0.667);
}

export default function SizeFinder({ sizes }: { sizes: number[] }) {
  const [footLength, setFootLength] = useState("");
  const [recommended, setRecommended] = useState<number | null>(null);
  const [open, setOpen] = useState(false);

  const calculate = () => {
    const cm = parseFloat(footLength.replace(",", "."));
    if (isNaN(cm) || cm <= 0) return;
    const alvo = numeroParaCm(cm);
    const maisProximo = sizes.reduce((best, size) =>
      Math.abs(size - alvo) < Math.abs(best - alvo) ? size : best
    );
    setRecommended(maisProximo);
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="link-u link-u-on text-[13px] font-semibold text-ink"
        aria-expanded={open}
      >
        {open ? "Fechar guia de tamanho" : "Não sabe o número? Meça o pé em cm"}
      </button>

      {open && (
        <div className="mt-4 rounded-2xl bg-sand p-4">
          <p className="mb-3 text-xs leading-5 text-stone-600">
            Meça do calcanhar à ponta do dedão, com o pé no chão. Informe em centímetros.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              value={footLength}
              onChange={(e) => setFootLength(e.target.value)}
              placeholder="Ex.: 25,5"
              inputMode="decimal"
              aria-label="Comprimento do pé em centímetros"
              className="field !min-h-11 flex-1 !rounded-full font-mono"
            />
            <button
              type="button"
              onClick={calculate}
              className="btn-primary !min-h-11 !text-[13px]"
            >
              Ver tamanho
            </button>
          </div>
          {recommended && (
            <p className="mt-3 text-sm text-stone-700">
              Para este modelo, sugerimos o{" "}
              <span className="rounded-full bg-ink px-2 py-0.5 font-mono font-bold text-white">{recommended}</span>. Entre dois números,
              prefira o maior.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
