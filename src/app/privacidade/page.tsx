import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/constants";
import PageHeader from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description: "Saiba como a Keeus coleta, usa e protege seus dados pessoais. Em conformidade com a LGPD.",
  alternates: { canonical: `${SITE.url}/privacidade` },
  openGraph: {
    title: "Política de Privacidade | Keeus",
    description: "Saiba como a Keeus coleta, usa e protege seus dados pessoais. Em conformidade com a LGPD.",
    url: `${SITE.url}/privacidade`,
  },
};

export default function PrivacidadePage() {
  return (
    <>
      <PageHeader
        eyebrow="LGPD"
        title="Política de privacidade"
        description="Como a Keeus coleta, usa e protege seus dados pessoais."
        crumbs={[{ label: "Política de privacidade" }]}
      />
      <div className="container-x border-t border-line pb-24 pt-12 md:pt-16">
        <div className="prose-keeus max-w-3xl lg:ml-[33.333%]">
        <div className="rounded-[22px] border border-line bg-sand/60 p-6 text-[1.05rem] text-ink">
          <p>
            A <strong className="text-foreground">Keeus</strong> leva a sério a privacidade 
            dos seus dados. Esta política explica como coletamos, usamos e protegemos suas informações pessoais, 
            em conformidade com a Lei Geral de Proteção de Dados (LGPD).
          </p>
        </div>

        <h2>1. Dados que coletamos</h2>
        <ul>
          <li>Nome completo e CPF (para emissão de nota fiscal)</li>
          <li>Endereço de entrega</li>
          <li>E-mail e telefone de contato</li>
          <li>Dados de pagamento (processados exclusivamente por gateways terceiros seguros)</li>
          <li>Dados de navegação (cookies essenciais para funcionamento do site)</li>
        </ul>

        <h2>2. Como usamos seus dados</h2>
        <ul>
          <li>Processar e entregar seu pedido</li>
          <li>Emitir nota fiscal</li>
          <li>Enviar atualizações sobre o status do pedido</li>
          <li>Comunicar ofertas e lançamentos (apenas com seu consentimento explícito)</li>
          <li>Melhorar sua experiência de navegação no site</li>
        </ul>

        <h2>3. Compartilhamento</h2>
        <p>
          Não vendemos, alugamos ou compartilhamos seus dados pessoais com terceiros para fins de marketing. 
          Compartilhamos apenas o necessário com:
        </p>
        <ul>
          <li>Transportadoras — para entrega do seu pedido</li>
          <li>Gateways de pagamento — para processamento seguro da transação</li>
          <li>Plataforma de e-mail — para envio de comunicações autorizadas</li>
        </ul>

        <h2>4. Seus direitos (LGPD)</h2>
        <p>
          Você pode solicitar a qualquer momento:
        </p>
        <ul>
          <li>Acesso aos seus dados</li>
          <li>Correção de informações incompletas ou desatualizadas</li>
          <li>Exclusão dos seus dados pessoais</li>
          <li>Revogação de consentimento para comunicações de marketing</li>
          <li>Portabilidade dos seus dados</li>
        </ul>
        <p>
          Envie sua solicitação pela página de <Link href="/contato" className="font-semibold text-foreground underline underline-offset-2">contato</Link>, com o assunto “Privacidade”.
        </p>

        <h2>5. Cookies</h2>
        <p>
          Utilizamos cookies essenciais para o funcionamento do site (carrinho de compras, autenticação) 
          e cookies de análise para melhorar sua experiência. Você pode gerenciar suas preferências 
          de cookies a qualquer momento pelo banner no site.
        </p>

        <h2>6. Segurança</h2>
        <p>
          O site usa conexão segura (HTTPS) e o processamento do pagamento é feito pelo Mercado Pago, que criptografa seus dados. As informações são armazenadas 
          em servidores seguros com acesso restrito. Implementamos medidas técnicas e organizacionais 
          para proteger suas informações contra acessos não autorizados.
        </p>

        <p className="!mt-12 font-mono text-xs uppercase tracking-[0.1em] text-stone-500">
          Última atualização: junho de 2026.
        </p>
        </div>
      </div>
    </>
  );
}
