import { beforeAll, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { PRODUCTS } from "@/lib/products";

const setup = readFileSync(new URL("../../supabase/setup.sql", import.meta.url), "utf8");
let db: PGlite;

const one = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await db.query<T>(sql, params)).rows[0];

beforeAll(async () => {
  db = await PGlite.create({ extensions: { pgcrypto } });
  await db.exec(setup);
});

describe("supabase/setup.sql (Postgres real em memória)", () => {
  it("cria catálogo e variantes a partir de products.ts", async () => {
    const r = await one<{ n: number }>("select count(*)::int as n from products");
    expect(r.n).toBe(PRODUCTS.length);
    const v = await one<{ n: number }>("select count(*)::int as n from product_variants");
    expect(v.n).toBe(PRODUCTS.reduce((acc, p) => acc + p.sizes.length, 0));
    const img = await one<{ image: string }>("select image from products where slug = 'toledo-preto-laranja'");
    expect(img.image).toBe(PRODUCTS.find((p) => p.slug === "toledo-preto-laranja")!.image);
  });

  it("reserva é atômica e respeita o disponível", async () => {
    await db.query("update product_variants set stock = 2, reserved = 0 where slug = 'malibu-mel-cafe' and size = 40");
    const a = await one<{ ok: boolean }>("select keeus_reserve_stock('malibu-mel-cafe', 40, 2) as ok");
    const b = await one<{ ok: boolean }>("select keeus_reserve_stock('malibu-mel-cafe', 40, 1) as ok");
    expect(a.ok).toBe(true);
    expect(b.ok).toBe(false);
    const v = await one<{ stock: number; reserved: number }>(
      "select stock, reserved from product_variants where slug = 'malibu-mel-cafe' and size = 40"
    );
    expect(v).toEqual({ stock: 2, reserved: 2 });
  });

  it("venda confirmada baixa estoque e reserva; liberar não fica negativo", async () => {
    await db.query("select keeus_confirm_sale('malibu-mel-cafe', 40, 1)");
    let v = await one<{ stock: number; reserved: number }>(
      "select stock, reserved from product_variants where slug = 'malibu-mel-cafe' and size = 40"
    );
    expect(v).toEqual({ stock: 1, reserved: 1 });
    await db.query("select keeus_release_stock('malibu-mel-cafe', 40, 5)");
    v = (await one("select stock, reserved from product_variants where slug = 'malibu-mel-cafe' and size = 40")) as typeof v;
    expect(v.reserved).toBe(0);
  });

  it("transição de pedido é idempotente (webhook duplicado não baixa estoque 2x)", async () => {
    const { id } = (await one<{ id: string }>(
      `insert into orders (access_token, customer, subtotal, total) values ('t', '{}'::jsonb, 10, 10) returning id`
    ))!;
    const first = await one<{ ok: boolean }>("select keeus_transition_order($1, 'pending_payment', 'paid') as ok", [id]);
    const second = await one<{ ok: boolean }>("select keeus_transition_order($1, 'pending_payment', 'paid') as ok", [id]);
    expect(first.ok).toBe(true);
    expect(second.ok).toBe(false);
    const o = await one<{ status: string; paid_at: string | null }>("select status, paid_at from orders where id = $1", [id]);
    expect(o.status).toBe("paid");
    expect(o.paid_at).not.toBeNull();
  });

  it("rodar o setup de novo não sobrescreve o estoque vivo", async () => {
    await db.query("update product_variants set stock = 99 where slug = 'bahamas-cafe-cafe' and size = 41");
    await db.exec(setup);
    const v = await one<{ stock: number }>(
      "select stock from product_variants where slug = 'bahamas-cafe-cafe' and size = 41"
    );
    expect(v.stock).toBe(99);
  });

  it("leads: newsletter sem duplicar e-mail; contato livre", async () => {
    await db.query("insert into leads (kind, email) values ('newsletter', 'ana@x.com')");
    await expect(db.query("insert into leads (kind, email) values ('newsletter', 'ANA@x.com')")).rejects.toThrow();
    await db.query("insert into leads (kind, email, name, message) values ('contato', 'ana@x.com', 'Ana', 'oi')");
    const n = await one<{ n: number }>("select count(*)::int as n from leads");
    expect(n.n).toBe(2);
  });

  it("constraints: estoque e reserva nunca negativos", async () => {
    await expect(
      db.query("update product_variants set stock = -1 where slug = 'bahamas-cafe-cafe' and size = 41")
    ).rejects.toThrow();
  });
});
