import { test, expect } from "@playwright/test";

test("/marcas/vdo-construtora mostra o portfólio: obras realizadas (chips, vazio) e em andamento", async ({ page }) => {
  await page.goto("/marcas/vdo-construtora");
  await expect(page.getByRole("heading", { level: 1, name: "Viver de Obra Construtora" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "A qualidade da nossa execução." })).toBeVisible();
  await expect(page.getByRole("button", { name: "Todas" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Residenciais" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Comerciais" })).toBeVisible();
  await expect(page.getByText("O catálogo está ganhando obras novas.")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Etapas Construtivas" })).toBeVisible();
  await expect(page.getByText("A engenharia acontece todos os dias.")).toBeVisible();
  await expect(page.getByRole("link", { name: /Ver no Instagram/ })).toBeVisible();
});

test("chips do portfólio funcionam pelo teclado", async ({ page }) => {
  await page.goto("/marcas/vdo-construtora");
  const res = page.getByRole("button", { name: "Residenciais" });
  await res.focus();
  await page.keyboard.press("Enter");
  await expect(res).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Todas" })).toHaveAttribute("aria-pressed", "false");
  const corp = page.getByRole("button", { name: "Comerciais" });
  await corp.focus();
  await page.keyboard.press("Space");
  await expect(corp).toHaveAttribute("aria-pressed", "true");
});

test("/marcas/vdo-incorporadora mostra imóveis (estado vazio) acima do acesso", async ({ page }) => {
  await page.goto("/marcas/vdo-incorporadora");
  await expect(page.getByRole("heading", { level: 2, name: "Imóveis à venda" })).toBeVisible();
  await expect(page.getByText("Acompanhe nossos próximos empreendimentos.")).toBeVisible();
  await expect(page.getByRole("link", { name: /Fale com nossa equipe/ }).first()).toBeVisible();
});

test("URLs antigas redirecionam para as páginas das marcas", async ({ page }) => {
  await page.goto("/catalogo");
  await expect(page).toHaveURL(/\/marcas\/vdo-construtora#obras-realizadas$/);
  await page.goto("/andamento");
  await expect(page).toHaveURL(/\/marcas\/vdo-construtora#etapas-construtivas$/);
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

test("/marcas/vdo-club sem fotos publicadas não mostra a seção de experiências nem espaços reservados", async ({ page }) => {
  await page.goto("/marcas/vdo-club");
  await expect(page.getByRole("heading", { level: 1, name: "VDO CLUB" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Nossos eventos e oficinas." })).toHaveCount(0);
  await expect(page.getByText(/Fotografia \d/)).toHaveCount(0);
});

test("/marcas/viver-de-obra redireciona para a página unificada da Construtora", async ({ page }) => {
  await page.goto("/marcas/viver-de-obra");
  await expect(page).toHaveURL(/\/marcas\/vdo-construtora$/);
  await expect(page.getByRole("heading", { level: 1, name: "Viver de Obra Construtora" })).toBeVisible();
  await page.goto("/marcas");
  await expect(page.getByRole("main").getByRole("link", { name: /Viver de Obra Construtora/ })).toHaveCount(1);
});

test("/marcas/vdo-hub sem fotos publicadas não mostra a seção de estrutura nem espaços reservados", async ({ page }) => {
  await page.goto("/marcas/vdo-hub");
  await expect(page.getByRole("heading", { level: 1, name: "VDO HUB" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Conheça nossa estrutura." })).toHaveCount(0);
  await expect(page.getByText(/Fotografia \d/)).toHaveCount(0);
});

test("/marcas/viver-de-obra-educacao sem vídeos nem cursos não mostra essas seções; curso inexistente dá 404", async ({ page }) => {
  await page.goto("/marcas/viver-de-obra-educacao");
  await expect(page.getByRole("heading", { level: 1, name: "Viver de Obra Educação" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "A experiência de quem vive a obra" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Cursos", exact: true })).toHaveCount(0);
  await page.goto("/marcas/viver-de-obra-educacao/cursos/nao-existe");
  await expect(page.getByRole("heading", { level: 1, name: "404" })).toBeVisible();
  await page.goto("/marcas/vdo-club/cursos/qualquer");
  await expect(page.getByRole("heading", { level: 1, name: "404" })).toBeVisible();
});
