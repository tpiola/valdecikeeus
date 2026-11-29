import type { Metadata, Viewport } from "next";
import { ViewTransition } from "react";
import localFont from "next/font/local";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CartDrawer from "@/components/cart/CartDrawer";
import FloatingActions from "@/components/ui/FloatingActions";
import SmoothScroll from "@/components/ui/SmoothScroll";
import { COMPANY, SITE, WHATSAPP } from "@/lib/constants";

const clash = localFont({
  variable: "--font-clash",
  display: "swap",
  src: [
    { path: "../fonts/ClashDisplay-600.woff2", weight: "500 700", style: "normal" },
  ],
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const satoshi = localFont({
  variable: "--font-satoshi",
  display: "swap",
  src: [
    { path: "../fonts/Satoshi-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/Satoshi-500.woff2", weight: "500", style: "normal" },
    { path: "../fonts/Satoshi-700.woff2", weight: "600 800", style: "normal" },
  ],
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const mono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
  preload: false,
  adjustFontFallback: true,
});

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  colorScheme: "light",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Keeus — Slide e Chinelo de Dedo | Loja Oficial",
    template: `%s | Keeus`,
  },
  description:
    "Slide e chinelo de dedo Keeus. Conforto para o verão inteiro, tabela de tamanho por modelo e frete cotado pelo CEP.",
  keywords: [
    "chinelos Keeus",
    "chinelo slide",
    "chinelo de dedo",
    "flip flop",
    "chinelo verão",
    "chinelo EVA",
    "kit chinelo",
  ],
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    shortcut: "/favicon-32x32.png",
  },
  manifest: "/site.webmanifest",
  openGraph: {
    title: "Keeus — Slide e Chinelo de Dedo | Loja Oficial",
    description: "Slides e chinelos Keeus com numeração 34–45, frete pelo CEP e Pix ou cartão.",
    url: SITE.url,
    siteName: "Keeus",
    locale: "pt_BR",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Keeus Chinelos Premium" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Keeus — Slide e Chinelo de Dedo | Loja Oficial",
    description: "Slide e chinelo de dedo Keeus, com escolha de tamanho e frete pelo CEP antes de comprar.",
    images: ["/og-image.png"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: COMPANY.legalName || "Keeus",
    alternateName: "Keeus Chinelos",
    url: SITE.url,
    logo: `${SITE.url}/assets/real/logo.png`,
    email: COMPANY.email || undefined,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+" + WHATSAPP.number,
      contactType: "customer service",
      availableLanguage: "Portuguese",
    },
    description:
      "Keeus — slides e chinelos de dedo com frete cotado pelo CEP e pagamento via Pix ou cartão.",
    address: {
      "@type": "PostalAddress",
      addressCountry: "BR",
    },
    ...(COMPANY.cnpj
      ? { taxID: COMPANY.cnpj, identifier: COMPANY.cnpj }
      : {}),
  };



  return (
    <html
      lang="pt-BR"
      className={`${clash.variable} ${satoshi.variable} ${mono.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-paper text-ink">
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[10000] focus:rounded-full focus:bg-accent focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-ink"
        >
          Ir para o conteúdo
        </a>
        <div className="progress-bar" aria-hidden="true" />
        <SmoothScroll />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "Keeus",
              alternateName: "Keeus Chinelos",
              url: SITE.url,
              description:
                "Catálogo Keeus de slides e chinelos de dedo com tamanhos e informações de produto.",
              inLanguage: "pt-BR",
              potentialAction: {
                "@type": "SearchAction",
                target: SITE.url + "/colecao?busca={search_term_string}",
                "query-input": "required name=search_term_string",
              },
            }),
          }}
        />
        <Header />
        <main className="flex-1" id="conteudo" tabIndex={-1}>
          <ViewTransition default="page">{children}
          </ViewTransition>
        </main>
        <Footer />
        <CartDrawer />
        <FloatingActions />
      </body>
    </html>
  );
}
