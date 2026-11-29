# Valdeci Keeus

Loja virtual (e-commerce) desenvolvida em Next.js, parte do portfólio piola.build.

## Stack

- Next.js 16 (App Router, `src/proxy.ts` protege `/admin`)
- TypeScript + Tailwind CSS v4 (tokens em `src/app/globals.css`)
- Zustand (sacola e favoritos persistidos)
- Lenis (scroll suave só em desktop) — animações de scroll em CSS (`animation-timeline`), sem framer-motion

## Rodar e testar

```bash
npm ci
cp .env.example .env.local   # opcional — sem nada, o site roda com frete estimado e pedidos via WhatsApp
npm run dev
npm test                     # unitários + SQL em Postgres em memória
npm run build && npm run test:e2e
```

Configuração de banco (Supabase), Correios e Mercado Pago: [`docs/commerce-setup.md`](docs/commerce-setup.md). Status em `/api/health`.

## Design system v2

- Cores: ink `#0A0A0A`, paper `#FAF8F5`, sand `#F1ECE4`, laranja Keeus `#FF5F1F` (texto pequeno em laranja usa `accent-ink` `#B83C0A` para contraste AA)
- Tipografia: Clash Display (títulos), Satoshi (texto), JetBrains Mono (rótulos e preços) — fontes locais em `src/fonts`
- Componentes base: `.btn-primary`, `.btn` + `.btn-accent | .btn-outline | .btn-light`, `.eyebrow`, `.display-*`, `.field`, `.reveal`, `<PageHeader>`, `<Marquee>`
- WhatsApp como canal principal: `WHATSAPP` em `src/lib/constants.ts`
- OG image por produto gerada em `src/app/produto/[slug]/opengraph-image.tsx`

## Desenvolvimento

```bash
npm install
npm run dev
```

Abra http://localhost:3000 para ver o resultado.

## Build

```bash
npm run build
```

## Deploy

Deploy automático via Vercel a cada push na branch `main`.
