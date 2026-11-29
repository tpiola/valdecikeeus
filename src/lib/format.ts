const BRL = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
});

/** R$ 149,90 */
export function formatBRL(value: number): string {
  return BRL.format(value).replace(/ /g, " ");
}

/** % de desconto inteiro, ou null */
export function discountPct(price: number, original?: number): number | null {
  if (!original || original <= price) return null;
  return Math.round(((original - price) / original) * 100);
}

export function categoryLabel(category: string): string {
  switch (category) {
    case "slides":
      return "Slide";
    case "flipflops":
      return "Chinelo de dedo";
    case "kits":
      return "Kit";
    default:
      return "Edição especial";
  }
}
