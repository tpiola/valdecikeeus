import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [],
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Só para o E2E do CI: serve as imagens originais e os testes não ficam
    // presos na fila de AVIF do runner. Na Vercel/produção fica desligado.
    unoptimized: process.env.KEEUS_E2E_UNOPTIMIZED_IMAGES === "1",
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  async redirects() {
    return [
      { source: "/carrinho", destination: "/checkout", permanent: false },
      { source: "/cart", destination: "/checkout", permanent: false },
    ];
  },
};

export default nextConfig;
