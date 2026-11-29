#!/usr/bin/env node
/**
 * Aplica supabase/setup.sql no Postgres do Supabase.
 *   DATABASE_URL="postgresql://postgres:...@db.xxxx.supabase.co:5432/postgres" npm run db:setup
 * Idempotente: pode rodar de novo (não apaga pedidos nem sobrescreve estoque).
 */
import { readFileSync } from "node:fs";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("✗ Defina DATABASE_URL (Supabase → Project Settings → Database → Connection string → URI).");
  process.exit(1);
}

const sql = readFileSync(new URL("../supabase/setup.sql", import.meta.url), "utf8");
const client = new pg.Client({
  connectionString: url,
  ssl: /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: false },
});

try {
  await client.connect();
  await client.query(sql);
  const { rows } = await client.query(
    "select (select count(*) from products) as produtos, (select count(*) from product_variants) as variantes, (select coalesce(sum(stock),0) from product_variants) as estoque"
  );
  console.log("✓ Banco configurado:", rows[0]);
} catch (err) {
  console.error("✗ Falha ao aplicar setup.sql:", err.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
