import type { Page } from "@playwright/test";

/** Coleta erros de console/página (ignora 4xx esperados de rotas testadas). */
export function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const t = m.text();
    if (/Failed to load resource: the server responded with a status of (400|401|404|503)/.test(t)) return;
    errors.push(`console: ${t}`);
  });
  return errors;
}

export const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1440) < 768;
