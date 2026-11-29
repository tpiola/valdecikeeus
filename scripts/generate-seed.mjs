import { writeFileSync, readFileSync, readdirSync } from "fs";

const src = readFileSync(new URL("../src/lib/products.ts", import.meta.url), "utf8");

function extractProducts(text) {
  const products = [];
  const blocks = text.split(/\{\s*id:\s*/).slice(1);
  for (const block of blocks) {
    const id = Number(block.match(/^(\d+)/)?.[1]);
    const slug = block.match(/slug:\s*"([^"]+)"/)?.[1];
    const name = block.match(/name:\s*"([^"]+)"/)?.[1];
    const category = block.match(/category:\s*"([^"]+)"/)?.[1];
    const brand = block.match(/brand:\s*"([^"]+)"/)?.[1] || "Keeus";
    const price = Number(block.match(/price:\s*([0-9.]+)/)?.[1]);
    const installmentPrice = Number(block.match(/installmentPrice:\s*([0-9.]+)/)?.[1]);
    const installments = Number(block.match(/installments:\s*(\d+)/)?.[1] || 4);
    const stock = Number(block.match(/stock:\s*(\d+)/)?.[1] || 0);
    const isNew = /isNew:\s*true/.test(block);
    const isLimited = /isLimitedEdition:\s*true/.test(block);
    const sizesMatch = block.match(/sizes:\s*\[([^\]]+)\]/);
    const sizes = sizesMatch
      ? sizesMatch[1].split(",").map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n))
      : [];
    const colorsMatch = block.match(/colors:\s*\[([^\]]+)\]/);
    const colors = colorsMatch
      ? [...colorsMatch[1].matchAll(/"([^"]+)"/g)].map((m) => m[1])
      : [];
    const descBlock = block.match(/description:\s*\n?\s*"([\s\S]*?)",\s*\n\s*image:/);
    const desc = (descBlock?.[1] || "").replace(/\s*\n\s*/g, " ").trim();
    const imageRel = block.match(/image:\s*IMG\("([^"]+)"\)/)?.[1];
    const galleryBlock = block.match(/gallery:\s*\[([\s\S]*?)\],\s*\n\s*angleCount/);
    const galleryRels = galleryBlock
      ? [...galleryBlock[1].matchAll(/IMG\("([^"]+)"\)/g)].map((m) => m[1])
      : [];
    const gallery = galleryRels.map((p) => `/assets/real/produtos/${p}`);
    const originalPriceMatch = block.match(/originalPrice:\s*([0-9.]+)/);
    const originalPrice = originalPriceMatch ? Number(originalPriceMatch[1]) : null;
    if (!id || !slug) continue;
    products.push({
      id,
      slug,
      name,
      category,
      brand,
      price,
      installmentPrice,
      installments,
      stock,
      isNew,
      isLimited,
      sizes,
      colors,
      description: desc,
      image: imageRel ? `/assets/real/produtos/${imageRel}` : gallery[0],
      gallery,
      originalPrice,
    });
  }
  return products;
}

function distributeStock(total, sizes) {
  if (!sizes.length) return [];
  const base = Math.floor(total / sizes.length);
  const remainder = total % sizes.length;
  const mid = Math.floor(sizes.length / 2);
  const extras = sizes
    .map((_, j) => ({ j, d: Math.abs(j - mid) }))
    .sort((a, b) => a.d - b.d || a.j - b.j)
    .slice(0, remainder)
    .map((x) => x.j);
  return sizes.map((_, i) => base + (extras.includes(i) ? 1 : 0));
}

function buildSku(slug, size) {
  const clean = slug
    .toUpperCase()
    .split(/[^A-Z0-9]+/)
    .filter(Boolean)
    .join("-");
  return `KEEUS-${clean}-${size}`;
}

function esc(s) {
  return String(s ?? "").replace(/'/g, "''");
}

const products = extractProducts(src);
const lines = ["-- Auto-generated seed from src/lib/products.ts", "begin;", ""];

for (const p of products) {
  lines.push(`insert into products (id, slug, name, category, brand, price, installment_price, installments, is_new, is_limited_edition, colors, description, image, gallery, original_price)
values (${p.id}, '${esc(p.slug)}', '${esc(p.name)}', '${esc(p.category)}', '${esc(p.brand)}', ${p.price}, ${p.installmentPrice}, ${p.installments}, ${p.isNew}, ${p.isLimited}, '${JSON.stringify(p.colors)}'::jsonb, '${esc(p.description)}', '${esc(p.image)}', '${JSON.stringify(p.gallery)}'::jsonb, ${p.originalPrice ?? "null"})
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  installment_price = excluded.installment_price,
  installments = excluded.installments,
  is_new = excluded.is_new,
  is_limited_edition = excluded.is_limited_edition,
  colors = excluded.colors,
  description = excluded.description,
  image = excluded.image,
  gallery = excluded.gallery,
  original_price = excluded.original_price;`);
  lines.push("");
  const per = distributeStock(p.stock, p.sizes);
  p.sizes.forEach((size, i) => {
    const sku = buildSku(p.slug, size);
    lines.push(`insert into product_variants (product_id, slug, size, sku, stock, reserved)
values (${p.id}, '${esc(p.slug)}', ${size}, '${esc(sku)}', ${per[i]}, 0)
on conflict (sku) do nothing; -- nunca sobrescreve estoque vivo ao re-rodar`);
  });
  lines.push("");
}

lines.push("commit;");
writeFileSync(new URL("../supabase/migrations/002_seed_products.sql", import.meta.url), lines.join("\n") + "\n");
console.log(`Seeded ${products.length} products`);

// setup.sql = todas as migrações em ordem (cola-e-roda no SQL Editor do Supabase)
const dir = new URL("../supabase/migrations/", import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
const setup = [
  "-- KEEUS — setup completo do banco (gerado por scripts/generate-seed.mjs)",
  "-- Cole no Supabase → SQL Editor → Run. Pode rodar de novo sem perder pedidos ou estoque.",
  "",
  ...files.map((f) => `-- ════════ ${f} ════════\n` + readFileSync(new URL(f, dir), "utf8")),
].join("\n");
writeFileSync(new URL("../supabase/setup.sql", import.meta.url), setup);
console.log(`supabase/setup.sql ← ${files.join(", ")}`);
