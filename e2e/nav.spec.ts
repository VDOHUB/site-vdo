import { test, expect } from "@playwright/test";

test("menu mobile: accordion de Nossas marcas navega para a VDO Construtora", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  // Num dev server frio o clique pode chegar antes da hidratação; repete até o menu abrir.
  const burger = page.getByRole("button", { name: "Abrir menu" });
  await expect(async () => {
    if ((await burger.getAttribute("aria-expanded")) !== "true") await burger.click();
    await expect(burger).toHaveAttribute("aria-expanded", "true", { timeout: 1000 });
  }).toPass();
  const nav = page.getByRole("navigation", { name: "Principal" });
  await nav.getByRole("button", { name: /Nossas marcas/ }).click();
  await nav.getByRole("link", { name: /Viver de Obra Construtora/ }).click();
  await expect(page).toHaveURL(/vdo-construtora$/);
  await expect(page.getByRole("heading", { name: "Viver de Obra Construtora", level: 1 })).toBeVisible();
});

test("menu desktop: Nossas marcas abre a página do VDO CLUB com o acesso no fim", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Principal" });
  const btn = nav.getByRole("button", { name: /Nossas marcas/ });
  await expect(async () => {
    if ((await btn.getAttribute("aria-expanded")) !== "true") await btn.click();
    await expect(btn).toHaveAttribute("aria-expanded", "true", { timeout: 1000 });
  }).toPass();
  await page.keyboard.press("Escape");
  await expect(btn).toHaveAttribute("aria-expanded", "false");
  await btn.click();
  await nav.getByRole("link", { name: /VDO CLUB/ }).click();
  await expect(page).toHaveURL(/\/marcas\/vdo-club$/);
  await expect(page.getByRole("heading", { name: "VDO CLUB", level: 1 })).toBeVisible();
  await expect(page.getByText(/integra o ecossistema Viver de Obra, vinculado à Viver de Obra Construções Ltda.*Carlos Alberto Cordeiro de Oliveira e Caio Santos de Oliveira/)).toBeVisible();
  await expect(page.getByRole("link", { name: /Acessar o VDO CLUB/ })).toHaveAttribute("href", /vdoclub/);
});

test("marca inexistente devolve 404", async ({ page }) => {
  const res = await page.goto("/marcas/nao-existe");
  expect(res?.status()).toBe(404);
});

test("prefers-reduced-motion desliga rolagem suave e transições", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
  expect(
    await page.evaluate(() => getComputedStyle(document.querySelector(".main-nav .link")!).transitionDuration),
  ).toBe("0s");
});
