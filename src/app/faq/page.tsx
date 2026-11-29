import type { Metadata } from "next";
import { SITE, FAQ_ITEMS } from "@/lib/constants";
import PageHeader from "@/components/ui/PageHeader";
import FaqSection from "@/components/home/FaqSection";

export const metadata: Metadata = {
  title: "Perguntas frequentes",
  description: "Tamanhos, frete pelo CEP, Pix/cartão, trocas e cuidados — respostas diretas Keeus.",
  alternates: { canonical: SITE.url + "/faq" },
  openGraph: {
    title: "Perguntas frequentes | Keeus",
    description: "Respostas sobre tamanhos, frete, pagamento e trocas Keeus.",
    url: SITE.url + "/faq",
  },
};

export default function FaqPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: SITE.url },
      { "@type": "ListItem", position: 2, name: "Perguntas frequentes", item: SITE.url + "/faq" },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <PageHeader
        eyebrow="Ajuda"
        title="Perguntas frequentes"
        description="Tamanho, frete, pagamento e trocas — respostas curtas e diretas. Não achou? Chama no WhatsApp."
        crumbs={[{ label: "Perguntas frequentes" }]}
      />
      <div className="border-t border-line">
        <FaqSection showIntro={false} />
      </div>
    </>
  );
}
