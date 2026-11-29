import type { ReactNode } from "react";

/**
 * Reveal por scroll-driven animation (CSS puro).
 * Sem suporte ao recurso ou com motion reduzido, o conteúdo aparece normalmente.
 */
export default function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  /** ms (compat) — mapeado para 0–3 degraus de atraso */
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "article";
}) {
  const step = Math.max(0, Math.min(3, Math.round(delay / 70)));
  return (
    <Tag className={`reveal ${className}`} data-d={step || undefined}>
      {children}
    </Tag>
  );
}
