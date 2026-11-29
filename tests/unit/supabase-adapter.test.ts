import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SupabaseOrderRepository, SupabaseProductRepository } from "@/lib/commerce/supabase-adapter";

type Handler = (url: string, init: RequestInit) => Response | Promise<Response>;
const json = (body: unknown, status = 200) =>
  new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

function stub(handler: Handler) {
  const calls: Array<{ url: string; method: string; body?: unknown }> = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit = {}) => {
      calls.push({ url, method: init.method || "GET", body: init.body ? JSON.parse(String(init.body)) : undefined });
      return handler(url, init);
    })
  );
  return calls;
}

beforeEach(() => {
  process.env.SUPABASE_URL = "https://abc.supabase.co";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "service-key";
});
afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
});

describe("SupabaseProductRepository", () => {
  it("reserva via RPC atômica", async () => {
    const calls = stub(() => json(true));
    await new SupabaseProductRepository().reserve("malibu-mel-cafe", 40, 1);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("https://abc.supabase.co/rest/v1/rpc/keeus_reserve_stock");
    expect(calls[0].body).toEqual({ p_slug: "malibu-mel-cafe", p_size: 40, p_qty: 1 });
  });

  it("RPC false = sem estoque", async () => {
    stub(() => json(false));
    await expect(new SupabaseProductRepository().reserve("malibu-mel-cafe", 40, 9)).rejects.toThrow(/Estoque insuficiente/);
  });

  it("sem a migração 003 cai no modo leitura+escrita", async () => {
    const calls = stub((url, init) => {
      if (url.includes("/rpc/")) return json({ code: "PGRST202", message: "Could not find the function" }, 404);
      if ((init.method || "GET") === "GET")
        return json([{ product_id: 6, slug: "malibu-mel-cafe", size: 40, sku: "X", stock: 3, reserved: 1 }]);
      return new Response(null, { status: 204 });
    });
    await new SupabaseProductRepository().reserve("malibu-mel-cafe", 40, 2);
    const patch = calls.find((c) => c.method === "PATCH");
    expect(patch?.body).toEqual({ reserved: 3 });
  });
});

describe("SupabaseOrderRepository.updateStatus", () => {
  const order = {
    id: "11111111-1111-1111-1111-111111111111",
    access_token: "tok",
    status: "pending_payment",
    customer: {},
    subtotal: 100,
    shipping_price: 0,
    total: 100,
    shipping: null,
    mercadopago_preference_id: null,
    mercadopago_payment_id: null,
    created_at: "",
    updated_at: "",
    paid_at: null,
  };
  const items = [{ order_id: order.id, slug: "malibu-mel-cafe", product_id: 6, name: "M", size: 40, sku: "X", qty: 1, unit_price: 100, line_total: 100 }];

  function backend(transitionWins: boolean) {
    return stub((url, init) => {
      if (url.includes("/rpc/keeus_transition_order")) return json(transitionWins);
      if (url.includes("/rpc/keeus_confirm_sale")) return json(null);
      if (url.includes("/orders?") && (init.method || "GET") === "GET") return json([order]);
      if (url.includes("/order_items?")) return json(items);
      return new Response(null, { status: 204 });
    });
  }

  it("primeiro webhook confirma a venda", async () => {
    const calls = backend(true);
    const repo = new SupabaseOrderRepository(new SupabaseProductRepository());
    await repo.updateStatus(order.id, "paid", { mercadopagoPaymentId: "99" });
    expect(calls.filter((c) => c.url.includes("keeus_confirm_sale"))).toHaveLength(1);
  });

  it("webhook concorrente que perde a transição não baixa estoque de novo", async () => {
    const calls = backend(false);
    const repo = new SupabaseOrderRepository(new SupabaseProductRepository());
    await repo.updateStatus(order.id, "paid", { mercadopagoPaymentId: "99" });
    expect(calls.filter((c) => c.url.includes("keeus_confirm_sale"))).toHaveLength(0);
  });
});
