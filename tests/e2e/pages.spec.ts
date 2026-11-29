import { expect, test } from "@playwright/test";
import { trackErrors } from "./helpers";

// Checagens de conteúdo: não precisam esperar todas as imagens otimizadas
// (no CI o otimizador de imagem pode enfileirar AVIF de PNGs grandes).

const ROUTES: Array<[string, RegExp]> = [
  ["/", /Chinelo que/],
  ["/colecao", /Coleção/],
  ["/colecao?categoria=slides", /Slides/],
  ["/colecao?categoria=flipflops", /Chinelo de dedo/],
  ["/colecao?categoria=kits", /Kits/],
  ["/colecao?busca=preto", /preto/i],
  ["/produto/toledo-preto-laranja", /Toledo Preto Laranja/],
  ["/produto/kit-presente", /Kit Presente/],
  ["/sobre", /não com a sorte/],
  ["/faq", /Perguntas frequentes/],
  ["/trocas", /Trocas e devoluções/],
  ["/contato", /Fale com a Keeus/],
  ["/termos", /Termos de uso/],
  ["/privacidade", /Política de privacidade/],
  ["/favoritos", /Favoritos/],
  ["/checkout", /sacola está vazia/i],
];

for (const [path, heading] of ROUTES) {
  test(`página ${path} carrega sem erros`, async ({ page }) => {
    const errors = trackErrors(page);
    const res = await page.goto(path, { waitUntil: "domcontentloaded" });
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1").first()).toContainText(heading);
    await expect(page.locator("footer")).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test("404 amigável", async ({ page }) => {
  const res = await page.goto("/produto/nao-existe", { waitUntil: "domcontentloaded" });
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("sumiu");
});

test("sem textos removidos nem contadores desnecessários", async ({ page }) => {
  for (const path of ["/", "/colecao", "/sobre", "/produto/malibu-mel-cafe"]) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    const text = await page.locator("body").innerText();
    expect(text, path).not.toMatch(/foto real|fotos reais/i);
    expect(text, path).not.toMatch(/\b0\d\s*\/\s*0\d\b/); // "01 / 04"
    expect(text, path).not.toMatch(/\(0\d\)/); // "(01)", "(13)"
  }
});

test("SEO: metadados, canonical e dados estruturados", async ({ page, request }) => {
  await page.goto("/produto/toledo-preto-laranja", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveTitle(/Toledo Preto Laranja/);
  expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toContain("/produto/toledo-preto-laranja");
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.some((s) => s.includes('"@type":"Product"'))).toBe(true);
  const og = await request.get("/produto/toledo-preto-laranja/opengraph-image");
  expect(og.status()).toBe(200);
  expect(og.headers()["content-type"]).toContain("image/png");
  const sitemap = await request.get("/sitemap.xml");
  expect(await sitemap.text()).toContain("/produto/malibu-mel-cafe");
});
