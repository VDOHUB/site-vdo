import { test, expect, type Page } from "@playwright/test";

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

test("Home é só o topo: hero com slideshow, sem vídeo, sem rodapé e sem seções abaixo", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Alto padrão além do que se vê." })).toBeVisible();
  await expect(page.locator(".hero video")).toHaveCount(0);
  await expect(page.locator(".hero-slide.is-first")).toHaveCount(1);
  await expect(page.locator("a.wa-fab")).toBeVisible();
  await expect(page.locator("main.home section")).toHaveCount(1);
  await expect(page.locator("footer.site-footer")).toBeHidden();
  await expect(page.locator("video")).toHaveCount(0);
  // Deixa a animação do título começar antes de checar o console.
  await page.waitForTimeout(1500);
  expect(errors).toEqual([]);
});

for (const vp of [
  { w: 1440, h: 900 },
  { w: 1920, h: 1080 },
  { w: 390, h: 844 },
]) {
  test(`Home cabe em uma tela em ${vp.w}x${vp.h} (sem rolagem vertical nem horizontal)`, async ({ page }) => {
    await page.setViewportSize({ width: vp.w, height: vp.h });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const m = await page.evaluate(() => ({
      sh: document.documentElement.scrollHeight,
      ih: window.innerHeight,
      sw: document.documentElement.scrollWidth,
      iw: document.documentElement.clientWidth,
    }));
    expect(m.sh).toBeLessThanOrEqual(m.ih + 2);
    expect(m.sw).toBeLessThanOrEqual(m.iw);
  });
}

test('"Conheça nossas obras" leva para a página da VDO Construtora', async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Conheça nossas obras" }).click();
  await expect(page).toHaveURL(/\/marcas\/vdo-construtora$/);
  await expect(page.getByRole("heading", { level: 1, name: "Viver de Obra Construtora" })).toBeVisible();
});

test("quem somos: com reduced motion o vídeo institucional não toca sozinho e mostra o play", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/quem-somos");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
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
