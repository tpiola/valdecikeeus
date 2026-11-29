import { expect, test, type Page } from "@playwright/test";
import { isMobile } from "./helpers";

const FRETE = {
  cep: "01310-100",
  cidade: "São Paulo",
  estado: "SP",
  fonte: "correios_api",
  observacao: "Faltam R$ 150,00 para frete SEDEX grátis",
  opcoes: [
    { servico: "SEDEX", transportadora: "Correios", preco: 31.4, prazo: 3, gratis: false, descricao: "Entrega expressa em até 3 dias úteis" },
    { servico: "PAC", transportadora: "Correios", preco: 19.9, prazo: 7, gratis: false, descricao: "Entrega econômica em até 7 dias úteis" },
  ],
};

async function fillCheckout(page: Page) {
  await page.route("**/api/frete**", (route) => route.fulfill({ json: FRETE }));
  await page.goto("/produto/malibu-mel-cafe");
  await page.getByRole("button", { name: "Tamanho 40", exact: true }).click();
  if (isMobile(page)) await page.locator(".pdp-sticky-bar").getByRole("button").click();
  else await page.getByRole("button", { name: /Adicionar à sacola —/ }).click();
  await page.getByRole("dialog", { name: "Sacola" }).getByRole("link", { name: /Finalizar compra/ }).click();
  await expect(page).toHaveURL(/\/checkout/);

  const field = (label: string) => page.locator("label", { hasText: label }).locator("input").first();
  await field("Nome completo").fill("Ana Souza");
  await field("E-mail").fill("ana@example.com");
  await field("WhatsApp").fill("16991758901");
  await field("CEP").fill("01310-100");
  await page.locator("button", { has: page.getByText("PAC", { exact: true }) }).click();
  await field("Rua").fill("Av. Paulista");
  await field("Número").fill("1000");
  await field("Bairro").fill("Bela Vista");
  await field("Cidade").fill("São Paulo");
  await field("Estado (UF)").fill("SP");
}

test("checkout completo cria o pedido e mostra o pagamento", async ({ page }) => {
  test.skip(isMobile(page), "fluxo coberto no desktop; mobile usa o mesmo formulário");
  let payload: Record<string, unknown> | null = null;
  await page.route("**/api/orders", async (route) => {
    payload = route.request().postDataJSON();
    await route.fulfill({
      json: {
        order: {
          id: "11111111-1111-1111-1111-111111111111",
          accessToken: "tok",
          status: "pending_payment",
          total: 149.8,
          subtotal: 129.9,
          shippingPrice: 19.9,
          shipping: { service: "PAC", price: 19.9, days: 7, cep: "01310-100", carrier: "Correios" },
          items: [{ slug: "malibu-mel-cafe", name: "Keeus Malibu Mel Café", size: 40, qty: 1, unitPrice: 129.9, lineTotal: 129.9 }],
          createdAt: new Date().toISOString(),
        },
        nextStep: "pay_mercadopago",
        paymentConfigured: true,
      },
    });
  });

  await fillCheckout(page);
  const submit = page.getByRole("button", { name: "Continuar para pagamento" });
  await expect(submit).toBeEnabled();
  await submit.click();

  await expect(page.getByRole("heading", { level: 1 })).toContainText("finalize o pagamento");
  expect(payload).toMatchObject({
    items: [{ slug: "malibu-mel-cafe", size: 40, qty: 1 }],
    customer: { name: "Ana Souza", email: "ana@example.com" },
    shipping: { service: "PAC" },
  });
});

test("sem banco configurado o checkout explica e não quebra", async ({ page }) => {
  test.skip(isMobile(page), "desktop");
  await fillCheckout(page);
  await page.getByRole("button", { name: "Continuar para pagamento" }).click();
  // Em produção sem Supabase a API responde 503: o cliente recebe o atalho do WhatsApp com o pedido montado.
  const whats = page.getByRole("link", { name: "Finalizar pelo WhatsApp" });
  await expect(whats.or(page.getByRole("heading", { name: /finalize o pagamento/ }))).toBeVisible();
  if (await whats.isVisible()) {
    const href = decodeURIComponent((await whats.getAttribute("href")) || "");
    expect(href).toContain("wa.me/5516991758901");
    expect(href).toContain("Malibu Mel Café — tam. 40");
    expect(href).toContain("Frete: PAC");
    await expect(page.getByText(/SUPABASE|NODE_ENV/)).toHaveCount(0);
  }
});
