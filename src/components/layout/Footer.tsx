import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { COMPANY, SITE, WHATSAPP } from "@/lib/constants";

const columns = [
  {
    title: "Comprar",
    links: [
      { label: "Coleção completa", href: "/colecao" },
      { label: "Slides", href: "/colecao?categoria=slides" },
      { label: "Chinelo de dedo", href: "/colecao?categoria=flipflops" },
      { label: "Kits", href: "/colecao?categoria=kits" },
      { label: "Lançamentos", href: "/colecao?filtro=novos" },
    ],
  },
  {
    title: "Ajuda",
    links: [
      { label: "Perguntas frequentes", href: "/faq" },
      { label: "Trocas e devoluções", href: "/trocas" },
      { label: "Contato", href: "/contato" },
      { label: "Favoritos", href: "/favoritos" },
    ],
  },
  {
    title: "Keeus",
    links: [
      { label: "Sobre a marca", href: "/sobre" },
      { label: "Privacidade", href: "/privacidade" },
      { label: "Termos de uso", href: "/termos" },
    ],
  },
];

/** Footer editorial — colunas limpas + wordmark gigante. */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="panel-expand grain relative overflow-hidden bg-ink text-white">
      <div className="container-x relative z-[2] pt-20 md:pt-28">
        {/* CTA de atendimento */}
        <div className="grid gap-10 border-b border-white/10 pb-16 md:grid-cols-12 md:pb-20">
          <div className="md:col-span-7">
            <p className="eyebrow text-accent">Atendimento humano</p>
            <h2 className="display-lg mt-5 max-w-3xl">
              Dúvida de tamanho? <span className="text-white/40">Chama no WhatsApp.</span>
            </h2>
          </div>
          <div className="flex flex-col justify-end gap-6 md:col-span-5 md:items-end">
            <div className="flex items-center gap-5">
              <a
                href={WHATSAPP.href()}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 rounded-2xl bg-white p-2 transition hover:-rotate-2"
                aria-label={`Abrir WhatsApp da Keeus — ${WHATSAPP.display}`}
              >
                <Image
                  src="/assets/real/whatsapp-qr-keeus.png"
                  alt="QR code para o WhatsApp da Keeus"
                  width={132}
                  height={132}
                  className="h-auto w-24"
                />
              </a>
              <p className="max-w-[15rem] text-sm leading-6 text-white/60">
                Tamanho, pedido ou troca — resposta direta pelo número{" "}
                <span className="font-mono text-white">{WHATSAPP.display}</span>.
              </p>
            </div>
            <a
              href={WHATSAPP.href()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-accent"
              data-magnetic
            >
              Abrir conversa
              <ArrowUpRight size={17} className="btn-arrow" />
            </a>
          </div>
        </div>

        {/* Colunas */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 py-16 md:grid-cols-12">
          <div className="col-span-2 md:col-span-4">
            <Image
              src="/assets/brand/logo-paper.png"
              alt={SITE.name}
              width={160}
              height={125}
              className="h-auto w-16"
            />
            <p className="mt-6 max-w-xs text-[15px] leading-7 text-white/55">
              Slides e chinelos de dedo para o verão inteiro — numeração clara e frete cotado pelo CEP.
            </p>
          </div>
          {columns.map((col) => (
            <nav key={col.title} className="md:col-span-2" aria-label={col.title}>
              <h2 className="eyebrow text-white/40">{col.title}</h2>
              <ul className="mt-5 space-y-3">
                {col.links.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="link-u text-[15px] text-white/75 transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div className="md:col-span-2">
            <h2 className="eyebrow text-white/40">Pagamento</h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {["Pix", "Cartão de crédito"].map((m) => (
                <li
                  key={m}
                  className="rounded-md border border-white/15 px-2.5 py-1 font-mono text-[11px] text-white/70"
                >
                  {m}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-5 text-white/45">Processado pelo Mercado Pago.</p>
          </div>
        </div>
      </div>

      {/* Wordmark gigante */}
      <div className="relative z-[2] select-none overflow-hidden" aria-hidden>
        <p className="letter-rise text-center font-display text-[27vw] font-semibold leading-[0.74] tracking-[-0.06em] text-white">
          {"keeus".split("").map((ch, i) => (
            <span key={i} style={{ "--i": i } as React.CSSProperties}>
              {ch}
            </span>
          ))}
          <span className="text-accent" style={{ "--i": 5 } as React.CSSProperties}>
            .
          </span>
        </p>
      </div>

      <div className="relative z-[2] border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-6 font-mono text-[11px] uppercase tracking-[0.08em] text-white/45 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {SITE.name} —{" "}
            {COMPANY.cnpj ? `${COMPANY.legalName} · CNPJ ${COMPANY.cnpj}` : "Todos os direitos reservados"}
          </p>
          <p>
            Experiência digital por{" "}
            <a
              href="https://reidasvendas.com.br"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/80 underline underline-offset-2 transition hover:text-accent"
            >
              Rei das Vendas
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
