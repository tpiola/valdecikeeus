"use client";

import { Clock } from "lucide-react";
import { FLASH_SALE } from "@/lib/constants";
import { useNow } from "@/hooks/useNow";

/** Aviso útil de horário de separação — sem tom de ameaça. */
export default function ShippingCutoff({ className = "" }: { className?: string }) {
  const nowMs = useNow();
  if (!nowMs) return null;

  const now = new Date(nowMs);
  const utcH = now.getUTCHours();
  const brtHour = (utcH - 3 + 24) % 24;
  const utcDay = now.getUTCDay();
  const day = utcH < 3 ? (utcDay + 6) % 7 : utcDay;
  const cutoff = FLASH_SALE.sameDayCutoffHour;
  if (!(day >= 1 && day <= 5 && brtHour < cutoff)) return null;

  return (
    <p className={`flex items-start gap-2 text-xs leading-5 text-stone-600 ${className}`}>
      <Clock size={14} className="mt-0.5 shrink-0 text-stone-500" />
      <span>
        Em dias úteis, pedidos pagos até {cutoff}h (horário de Brasília) entram na fila de
        separação do mesmo dia, sujeito à confirmação do pagamento.
      </span>
    </p>
  );
}
