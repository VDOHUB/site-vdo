import { test, expect } from "@playwright/test";

test("/marcas/vdo-construtora mostra o portfólio: obras realizadas (chips, vazio) e em andamento", async ({ page }) => {
  await page.goto("/marcas/vdo-construtora");
  await expect(page.getByRole("heading", { level: 1, name: "VDO Construtora" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Obras realizadas" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Todas" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Residencial" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Corporativo" })).toBeVisible();
  await expect(page.getByText("O catálogo está ganhando obras novas.")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Obras em andamento" })).toBeVisible();
  await expect(page.getByText("Nenhuma obra em andamento publicada agora.")).toBeVisible();
  await expect(page.getByRole("link", { name: /Instagram da VDO Construtora/ })).toBeVisible();
});

test("chips do portfólio funcionam pelo teclado", async ({ page }) => {
  await page.goto("/marcas/vdo-construtora");
  const res = page.getByRole("button", { name: "Residencial" });
  await res.focus();
  await page.keyboard.press("Enter");
  await expect(res).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Todas" })).toHaveAttribute("aria-pressed", "false");
  const corp = page.getByRole("button", { name: "Corporativo" });
  await corp.focus();
  await page.keyboard.press("Space");
  await expect(corp).toHaveAttribute("aria-pressed", "true");
});

test("/marcas/vdo-incorporadora mostra imóveis (estado vazio) acima do acesso", async ({ page }) => {
  await page.goto("/marcas/vdo-incorporadora");
  await expect(page.getByRole("heading", { level: 2, name: "Imóveis à venda" })).toBeVisible();
  await expect(page.getByText("Nenhum imóvel à venda no momento.")).toBeVisible();
  await expect(page.getByRole("link", { name: /Instagram da VDO Incorporadora/ })).toBeVisible();
});

test("URLs antigas redirecionam para as páginas das marcas", async ({ page }) => {
  await page.goto("/catalogo");
  await expect(page).toHaveURL(/\/marcas\/vdo-construtora#obras-realizadas$/);
  await page.goto("/andamento");
  await expect(page).toHaveURL(/\/marcas\/vdo-construtora#andamento$/);
  await page.goto("/imoveis");
  await expect(page).toHaveURL(/\/marcas\/vdo-incorporadora#imoveis$/);
  await page.goto("/projetos");
  await expect(page).toHaveURL(/\/marcas\/vdo-construtora$/);
});

test("/catalogo/nao-existe e /imoveis/nao-existe mostram a página 404", async ({ page }) => {
  // Com cacheComponents a rota dinâmica faz streaming sob Suspense: o status HTTP já saiu como 200,
  // mas notFound() renderiza a página 404; a metadata marca robots noindex.
  await page.goto("/catalogo/nao-existe");
  await expect(page.getByRole("heading", { level: 1, name: "404" })).toBeVisible();
  await page.goto("/imoveis/nao-existe");
  await expect(page.getByRole("heading", { level: 1, name: "404" })).toBeVisible();
});
