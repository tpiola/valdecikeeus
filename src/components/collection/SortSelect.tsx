"use client";

import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";

export const SORT_OPTIONS = [
  { value: "", label: "Destaques" },
  { value: "novos", label: "Lançamentos" },
  { value: "menor-preco", label: "Menor preço" },
  { value: "maior-preco", label: "Maior preço" },
] as const;

export default function SortSelect({ value, baseQuery }: { value: string; baseQuery: string }) {
  const router = useRouter();
  return (
    <label className="relative flex items-center gap-2">
      <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-stone-500">Ordenar</span>
      <select
        value={value}
        onChange={(e) => {
          const params = new URLSearchParams(baseQuery);
          if (e.target.value) params.set("ordem", e.target.value);
          else params.delete("ordem");
          const qs = params.toString();
          router.push(qs ? `/colecao?${qs}` : "/colecao", { scroll: false });
        }}
        className="h-10 cursor-pointer appearance-none rounded-full border border-line bg-white pl-4 pr-9 text-sm font-medium outline-none transition hover:border-ink focus:border-ink"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown size={14} className="pointer-events-none absolute right-3.5" aria-hidden />
    </label>
  );
}
