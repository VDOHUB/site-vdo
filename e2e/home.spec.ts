import { test, expect, type Page } from "@playwright/test";

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

test("Home carrega com hero em imagem, vídeo institucional, seções e sem erros no console", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Obra sem dor de cabeça." })).toBeVisible();
  await expect(page.locator(".hero video")).toHaveCount(0);
  await expect(page.locator(".hero-slide.is-first")).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 2, name: "Conheça a Viver de Obra." })).toBeVisible();
  await expect(page.locator("a.wa-fab")).toBeVisible();
  for (const name of [
    "Obras que falam por nós.",
    "Nossas marcas.",
    "Dois sócios. Uma equipe de obra inteira.",
    "Vamos fazer obra sem dor de cabeça?",
  ]) {
    await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  }
  // Deixa a animação do título começar antes de checar o console.
  await page.waitForTimeout(1500);
  // Marcas: seis cards ligados às páginas próprias.
  await expect(page.locator(".marcas-grid a.eco-card")).toHaveCount(6);
  expect(errors).toEqual([]);
});

test('"Ver Catálogo de Obras" leva para /catalogo', async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Ver Catálogo de Obras" }).click();
  await expect(page).toHaveURL(/\/catalogo$/);
  await expect(page.getByRole("heading", { level: 1, name: "Catálogo de Obras" })).toBeVisible();
});

test("em 390px a Home não tem rolagem horizontal", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.mouse.wheel(0, 4000);
  await page.waitForTimeout(300);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("com reduced motion o vídeo institucional não toca sozinho e mostra o play", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Obra sem dor de cabeça." })).toBeVisible();
  await page.locator(".vid-frame").scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await expect(page.locator("video")).toHaveCount(1);
  expect(await page.locator("video").evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  await expect(page.locator(".vid-big")).toBeVisible();
});

test("WhatsApp flutuante não aparece no /admin/login", async ({ page }) => {
  await page.goto("/admin/login");
  await expect(page.locator("a.wa-fab")).toHaveCount(0);
});
