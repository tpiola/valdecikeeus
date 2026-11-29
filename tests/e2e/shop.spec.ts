import { expect, test } from "@playwright/test";
import { isMobile, trackErrors } from "./helpers";

test.describe("hero carrossel", () => {
  test("troca de destaque pelos controles e pelo autoplay", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/");
    const h1 = page.locator("h1").first();
    await expect(h1).toContainText("Chinelo que");
    await page.getByRole("button", { name: "Próximo destaque" }).click();
    await expect(h1).toContainText("Leve como");
    await page.getByRole("button", { name: "Destaque anterior" }).click();
    await expect(h1).toContainText("Chinelo que");
    await page.getByRole("tab", { name: /Toledo Café/ }).click();
    await expect(h1).toContainText("combina");
    await expect(page.getByRole("tab", { name: /Toledo Café/ })).toHaveAttribute("aria-selected", "true");
    expect(errors).toEqual([]);
  });

  test("autoplay avança sozinho e pausa", async ({ page }) => {
    await page.goto("/");
    if (!isMobile(page)) await page.mouse.move(2, 2);
    await expect(page.locator("h1").first()).toContainText("Leve como", { timeout: 9_000 });
    const pause = page.getByRole("button", { name: "Pausar carrossel" });
    if (await pause.isVisible()) {
      await pause.click();
      await page.waitForTimeout(7_500);
      await expect(page.locator("h1").first()).toContainText("Leve como");
    }
  });
});

test("busca preditiva encontra modelos", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Buscar produtos" }).click();
  await page.getByLabel("Buscar por modelo ou cor").fill("malibu");
  const dialog = page.getByRole("dialog", { name: "Buscar na loja" });
  await expect(dialog.getByText(/resultado/)).toBeVisible();
  await expect(dialog.getByRole("link", { name: /Malibu Mel Café/ })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/colecao\?busca=malibu/);
  await expect(page.locator("article").first()).toContainText("Malibu");
});

test("filtro e ordenação da coleção", async ({ page }) => {
  await page.goto("/colecao?categoria=slides&ordem=menor-preco");
  const prices = await page.locator("article p.font-mono.text-\\[13px\\]").allInnerTexts();
  const nums = prices.map((p) => Number(p.replace(/[^\d,]/g, "").replace(",", ".")));
  expect(nums.length).toBeGreaterThan(1);
  expect([...nums].sort((a, b) => a - b)).toEqual(nums);
});

test("compra rápida pelo card (desktop)", async ({ page }) => {
  test.skip(isMobile(page), "hover só existe no desktop");
  await page.goto("/colecao");
  const card = page.locator("article").first();
  await card.hover();
  const size = card.getByRole("button", { name: /tamanho 40 à sacola/ });
  await expect(size).toBeEnabled();
  await size.click();
  const drawer = page.getByRole("dialog", { name: "Sacola" });
  await expect(drawer).toBeVisible();
  await expect(drawer).toContainText("Tam. 40");
});

test("produto: escolher tamanho, sacola, frete e checkout", async ({ page }) => {
  const errors = trackErrors(page);
  await page.route("**/api/frete**", async (route) => {
    const url = new URL(route.request().url());
    expect(url.searchParams.get("pares")).toBe("1");
    await route.continue();
  });
  await page.goto("/produto/malibu-mel-cafe");

  // CTA sem tamanho pede o tamanho
  const cta = isMobile(page)
    ? page.locator(".pdp-sticky-bar").getByRole("button")
    : page.getByRole("button", { name: "Escolha o tamanho" });
  await cta.click();
  await expect(page.getByText("Escolha um tamanho para continuar").first()).toBeVisible();

  await page.getByRole("button", { name: "Tamanho 41", exact: true }).click();
  if (isMobile(page)) await page.locator(".pdp-sticky-bar").getByRole("button").click();
  else await page.getByRole("button", { name: /Adicionar à sacola —/ }).click();

  const drawer = page.getByRole("dialog", { name: "Sacola" });
  await expect(drawer).toContainText("Tam. 41");
  await drawer.getByRole("button", { name: "Aumentar quantidade" }).click();
  await expect(drawer.locator('[aria-live="polite"]').first()).toHaveText("2");
  await drawer.getByRole("link", { name: /Finalizar compra/ }).click();

  await expect(page).toHaveURL(/\/checkout/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Finalize sua compra");
  expect(errors).toEqual([]);
});

test("calculadora de frete no produto mostra SEDEX e PAC", async ({ page }) => {
  await page.route("**/api/frete**", (route) =>
    route.fulfill({
      json: {
        cep: "01310-100",
        cidade: "São Paulo",
        estado: "SP",
        fonte: "correios_api",
        observacao: "Frete SEDEX grátis em compras acima de R$ 299,90",
        opcoes: [
          { servico: "SEDEX", transportadora: "Correios", preco: 31.4, prazo: 3, gratis: false, descricao: "Entrega expressa em até 3 dias úteis" },
          { servico: "PAC", transportadora: "Correios", preco: 19.9, prazo: 7, gratis: false, descricao: "Entrega econômica em até 7 dias úteis" },
        ],
      },
    })
  );
  await page.goto("/produto/toledo-preto-laranja");
  await page.getByLabel(/CEP/i).first().fill("01310100");
  await expect(page.getByText("SEDEX").first()).toBeVisible();
  await expect(page.getByText("PAC").first()).toBeVisible();
  await expect(page.getByText(/calculados na hora pelos Correios/)).toBeVisible();
});

test("API de frete real responde com SEDEX e PAC", async ({ request }) => {
  const r = await request.get("/api/frete?cep=01310100&valor=150&pares=2");
  expect([200, 404]).toContain(r.status()); // 404 só se o ViaCEP não achar o CEP
  if (r.status() === 200) {
    const data = await r.json();
    expect(data.opcoes.map((o: { servico: string }) => o.servico)).toEqual(["SEDEX", "PAC"]);
    expect(["correios_api", "tabela_estimada"]).toContain(data.fonte);
  }
  expect((await request.get("/api/frete?cep=123")).status()).toBe(400);
});

test("favoritos persistem entre páginas", async ({ page }) => {
  await page.goto("/colecao");
  await page.getByRole("button", { name: /Salvar .* nos favoritos/ }).first().click();
  await page.goto("/favoritos");
  await expect(page.locator("article")).toHaveCount(1);
});

test("menu mobile abre e navega", async ({ page }) => {
  test.skip(!isMobile(page), "somente mobile");
  await page.goto("/");
  await page.getByRole("button", { name: "Abrir menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu).toBeVisible();
  await menu.getByRole("link", { name: "Sobre" }).click();
  await expect(page).toHaveURL(/\/sobre/);
});

test("newsletter valida e-mail na API", async ({ request }) => {
  expect((await request.post("/api/leads", { data: { email: "invalido" } })).status()).toBe(400);
  expect((await request.post("/api/leads", { data: { email: "ana@example.com" } })).status()).toBe(200);
});

test("health expõe status sem segredos", async ({ request }) => {
  const r = await request.get("/api/health");
  expect(r.status()).toBe(200);
  const body = await r.json();
  expect(body).toMatchObject({ ok: true, shipping: { source: expect.any(String) } });
  expect(JSON.stringify(body)).not.toMatch(/key|token|senha|password/i);
  expect((await request.get("/api/health?deep=1")).status()).toBe(401);
});
