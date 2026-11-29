import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SITE, WHATSAPP } from "@/lib/constants";
import PageHeader from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Trocas e Devoluções",
  description: "Orientações da Keeus para solicitar análise de troca, devolução ou problema com um produto.",
  alternates: { canonical: `${SITE.url}/trocas` },
  openGraph: {
    title: "Trocas e Devoluções | Keeus",
    description: "Regras claras de troca e devolução antes de fechar o pedido.",
    url: `${SITE.url}/trocas`,
  },
};

const STEPS = [
  {
    title: "Antes de enviar",
    body: (
      <ul>
        <li>Separe o número ou comprovante do pedido.</li>
        <li>Informe o modelo, tamanho e motivo da solicitação.</li>
        <li>Mantenha o produto, embalagem e acessórios disponíveis para análise.</li>
        <li>Se houver defeito ou item incorreto, envie fotos claras pela conversa de atendimento.</li>
      </ul>
    ),
  },
  {
    title: "Condição do produto",
    body: (
      <p>
        Produtos usados, danificados por uso inadequado ou sem itens que faziam parte do envio podem exigir
        uma avaliação específica. Não faça postagem antes de receber as orientações da equipe.
      </p>
    ),
  },
  {
    title: "Reembolso ou substituição",
    body: (
      <p>
        Quando a solicitação for aprovada, a equipe informará as alternativas disponíveis, a forma de
        devolução e o prazo estimado. Nenhum prazo ou postagem gratuita é prometido nesta página sem
        confirmação do pedido.
      </p>
    ),
  },
];

export default function TrocasPage() {
  return (
    <>
      <PageHeader
        eyebrow="Atendimento pós-compra"
        title="Trocas e devoluções"
        description="Como iniciar uma solicitação. Prazos, custos e elegibilidade são confirmados conforme os dados reais do pedido e a legislação aplicável."
        crumbs={[{ label: "Trocas e devoluções" }]}
      />
      <section className="container-x border-t border-line pb-20 pt-12 md:pt-16">
        <ol className="grid gap-px overflow-hidden rounded-[28px] border border-line bg-line md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="reveal bg-paper p-7 md:p-9" data-d={i || undefined}>
              <span className="font-display text-6xl font-medium leading-none text-accent">{i + 1}</span>
              <h2 className="mt-8 font-display text-2xl font-medium">{s.title}</h2>
              <div className="prose-keeus mt-4 !text-[15px]">{s.body}</div>
            </li>
          ))}
        </ol>

        <div className="grain relative mt-6 overflow-hidden rounded-[28px] bg-ink p-8 text-white md:p-12">
          <div className="relative z-[2] grid gap-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-7">
              <p className="eyebrow text-accent">Precisa iniciar uma solicitação?</p>
              <h2 className="display-md mt-4">Fale com a gente antes de postar o produto.</h2>
              <p className="mt-4 max-w-md text-[15px] leading-7 text-white/60">
                Inclua número do pedido, modelo e tamanho. O WhatsApp é o caminho mais rápido.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 md:col-span-5 md:justify-end">
              <a
                href={WHATSAPP.href("Olá! Quero solicitar uma troca/devolução. Pedido:")}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-accent"
              >
                WhatsApp <ArrowRight size={16} className="btn-arrow" />
              </a>
              <Link href="/contato?assunto=troca" className="btn btn-outline-light">
                Formulário
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
