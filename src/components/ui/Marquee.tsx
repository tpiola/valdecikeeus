import { Fragment } from "react";

/** Faixa infinita em CSS puro. Conteúdo duplicado para loop contínuo. */
export default function Marquee({
  items,
  className = "",
  itemClassName = "",
  separator = "✦",
  fast = false,
  reverse = false,
  decorative = false,
}: {
  items: string[];
  className?: string;
  itemClassName?: string;
  separator?: string;
  fast?: boolean;
  reverse?: boolean;
  /** Puramente visual — escondido de leitores de tela */
  decorative?: boolean;
}) {
  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <Fragment key={`${item}-${i}`}>
          <span className={`whitespace-nowrap px-6 md:px-10 ${itemClassName}`}>{item}</span>
          <span className="shrink-0 opacity-60" aria-hidden>
            {separator}
          </span>
        </Fragment>
      ))}
    </div>
  );
  return (
    <div className={`marquee overflow-hidden ${className}`} aria-hidden={decorative || undefined}>
      <div className={`marquee-track ${fast ? "is-fast" : ""} ${reverse ? "is-reverse" : ""}`}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
