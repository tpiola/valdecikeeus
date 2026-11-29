import { Metadata } from "next";
import { SITE } from "@/lib/constants";
import PageHeader from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Termos de Uso",
  description: "Termos e condições de uso da loja Keeus. Leia antes de realizar sua compra.",
  alternates: { canonical: `${SITE.url}/termos` },
  openGraph: {
    title: "Termos de Uso | Keeus",
    description: "Termos e condições de uso da loja Keeus. Leia antes de realizar sua compra.",
    url: `${SITE.url}/termos`,
  },
};

export default function TermosPage() {
  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title="Termos de uso"
        description="Condições de uso da loja Keeus. Leia antes de realizar sua compra."
        crumbs={[{ label: "Termos de uso" }]}
      />
      <div className="container-x border-t border-line pb-24 pt-12 md:pt-16">
        <div className="prose-keeus max-w-3xl lg:ml-[33.333%]">
        <div className="rounded-[22px] border border-line bg-sand/60 p-6 text-[1.05rem] text-ink">
          <p>
            Ao acessar e utilizar o site <strong className="text-foreground">Keeus</strong>, 
            você concorda com os termos e condições descritos abaixo. Leia atentamente antes de realizar qualquer compra.
          </p>
        </div>

        <h2>1. Uso do site</h2>
        <p>
          O site é destinado a maiores de 18 anos ou menores acompanhados por responsável legal. 
          Você se compromete a fornecer informações verdadeiras e precisas ao realizar seu cadastro e compra.
        </p>

        <h2>2. Produtos e preços</h2>
        <p>
          Todos os preços são exibidos em reais (BRL) e podem ser alterados sem aviso prévio. 
          As imagens dos produtos são ilustrativas — pequenas variações de cor podem ocorrer dependendo da tela do seu dispositivo. 
          As especificações técnicas de cada chinelo são detalhadas na página do produto.
        </p>

        <h2>3. Pagamento e entrega</h2>
        <p>
          O pedido é processado após confirmação do pagamento. Os prazos de entrega são estimados e podem variar 
          conforme a região e a disponibilidade dos Correios ou transportadora. O código de rastreamento é enviado 
          por e-mail após a postagem.
        </p>

        <h2>4. Propriedade intelectual</h2>
        <p>
          Todo o conteúdo do site — textos, imagens, logotipo e layout — é de propriedade da Keeus. 
          É proibida a reprodução total ou parcial sem autorização expressa.
        </p>

        <h2>5. Limitação de responsabilidade</h2>
        <p>
          A Keeus não se responsabiliza por danos indiretos decorrentes do uso do site ou dos produtos adquiridos. 
          Nossa responsabilidade limita-se ao valor do produto adquirido.
        </p>

        <h2>6. Alterações nos termos</h2>
        <p>
          Reservamo-nos o direito de alterar estes termos a qualquer momento. As alterações entram em vigor 
          imediatamente após sua publicação no site.
        </p>

        <p className="!mt-12 font-mono text-xs uppercase tracking-[0.1em] text-stone-500">
          Última atualização: junho de 2026.
        </p>
        </div>
      </div>
    </>
  );
}
