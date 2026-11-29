"use client";

import { useNow } from "@/hooks/useNow";

export type CountdownParts = {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
};

export function getCountdownParts(endsAt: string | Date, now = Date.now()): CountdownParts {
  const end = typeof endsAt === "string" ? new Date(endsAt).getTime() : endsAt.getTime();
  const totalMs = Math.max(0, end - now);
  const sec = Math.floor(totalMs / 1000);
  return {
    totalMs,
    days: Math.floor(sec / 86400),
    hours: Math.floor((sec % 86400) / 3600),
    minutes: Math.floor((sec % 3600) / 60),
    seconds: sec % 60,
    expired: totalMs <= 0,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Countdown real a partir de ISO deadline. Renderiza placeholder estável no SSR. */
export default function Countdown({
  endsAt,
  className = "",
  compact = false,
}: {
  endsAt: string;
  className?: string;
  compact?: boolean;
}) {
  const now = useNow();
  const parts = now ? getCountdownParts(endsAt, now) : null;

  if (parts?.expired) return <span className={className}>Oferta encerrada</span>;

  if (compact) {
    return (
      <span className={`font-mono tabular-nums ${className}`} aria-live="polite">
        {parts
          ? `${parts.days > 0 ? `${parts.days}d ` : ""}${pad(parts.hours)}:${pad(parts.minutes)}:${pad(parts.seconds)}`
          : "--:--:--"}
      </span>
    );
  }

  const cells: Array<[string, number | null]> = parts
    ? [
        ...(parts.days > 0 ? ([["d", parts.days]] as Array<[string, number]>) : []),
        ["h", parts.hours],
        ["m", parts.minutes],
        ["s", parts.seconds],
      ]
    : [
        ["h", null],
        ["m", null],
        ["s", null],
      ];

  return (
    <div className={`flex items-center gap-1.5 ${className}`} aria-live="polite">
      {cells.map(([label, value]) => (
        <div
          key={label}
          className="min-w-[2.75rem] rounded-lg bg-black/25 px-2 py-1.5 text-center backdrop-blur-sm"
        >
          <div className="font-mono text-base font-bold tabular-nums leading-none md:text-lg">
            {value === null ? "--" : pad(value)}
          </div>
          <div className="mt-1 font-mono text-[9px] font-semibold uppercase tracking-wider opacity-70">
            {label}
          </div>
        </div>
      ))}
    </div>
  );
}
