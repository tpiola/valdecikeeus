import Link from "next/link";
import type { ReactNode } from "react";

type Crumb = { label: string; href?: string };

/** Cabeçalho editorial padrão das páginas internas. */
export default function PageHeader({
  eyebrow,
  title,
  description,
  crumbs = [],
  children,
  tone = "paper",
  size = "lg",
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  crumbs?: Crumb[];
  children?: ReactNode;
  tone?: "paper" | "ink";
  size?: "lg" | "xl";
}) {
  const dark = tone === "ink";
  return (
    <header
      className={`relative overflow-hidden ${dark ? "grain bg-ink text-white" : "bg-paper text-ink"}`}
    >
      <div className="container-x relative z-[2] pb-12 pt-10 md:pb-16 md:pt-14">
        {crumbs.length > 0 && (
          <nav
            className={`breadcrumb ${dark ? "!text-white/50 [&_a]:!text-white/70 [&_a:hover]:!text-white" : ""}`}
            aria-label="Trilha de navegação"
          >
            <Link href="/">Início</Link>
            {crumbs.map((c) => (
              <span key={c.label} className="flex items-center gap-2">
                <span aria-hidden>/</span>
                {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
              </span>
            ))}
          </nav>
        )}
        <div className="mt-10 grid gap-8 md:mt-14 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            {eyebrow && (
              <p className={`eyebrow ${dark ? "text-accent" : "text-accent-ink"}`}>{eyebrow}</p>
            )}
            <h1 className={`mt-4 ${size === "xl" ? "display-xl" : "display-lg"}`}>{title}</h1>
          </div>
          {description && (
            <div
              className={`text-base leading-7 md:col-span-4 md:pb-2 ${dark ? "text-white/65" : "text-stone-600"}`}
            >
              {description}
            </div>
          )}
        </div>
        {children}
      </div>
    </header>
  );
}
