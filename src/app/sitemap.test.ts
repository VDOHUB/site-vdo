import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/server", () => ({ connection: async () => {} }));
const listObras = vi.fn();
vi.mock("@/lib/obras", () => ({ listObras: (...a: unknown[]) => listObras(...a) }));
const listCursos = vi.fn();
vi.mock("@/lib/cursos", () => ({ listCursos: (...a: unknown[]) => listCursos(...a) }));

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://viverdeobra.com");
  listObras.mockReset();
  listCursos.mockReset();
  listCursos.mockResolvedValue([]);
});

describe("sitemap", () => {
  it("lista páginas públicas e obras publicadas, sem /admin", async () => {
    listObras.mockResolvedValue([
      { slug: "dunas-douradas", created_at: "2026-01-02T00:00:00Z" },
      { slug: "agencia-bussola", created_at: "2026-01-03T00:00:00Z" },
      { slug: "casa-jardim", status: "a_venda", created_at: "2026-01-04T00:00:00Z" },
    ]);
    const sitemap = (await import("./sitemap")).default;
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls).toEqual(
      expect.arrayContaining([
        "https://viverdeobra.com",
        "https://viverdeobra.com/quem-somos",
        "https://viverdeobra.com/marcas",
        "https://viverdeobra.com/marcas/vdo-club",
        "https://viverdeobra.com/servicos",
        "https://viverdeobra.com/contato",
        "https://viverdeobra.com/catalogo/dunas-douradas",
        "https://viverdeobra.com/catalogo/agencia-bussola",
        "https://viverdeobra.com/imoveis/casa-jardim",
      ]),
    );
    expect(urls.some((u) => u.includes("/admin"))).toBe(false);
    for (const gone of ["/sobre", "/catalogo", "/andamento", "/imoveis", "/projetos"]) expect(urls).not.toContain(`https://viverdeobra.com${gone}`);
  });

  it("consulta todas as obras publicadas (qualquer status tem página)", async () => {
    listObras.mockResolvedValue([]);
    const sitemap = (await import("./sitemap")).default;
    await sitemap();
    expect(listObras).toHaveBeenCalledWith();
  });

  it("sem banco ou com erro devolve só as páginas estáticas", async () => {
    listObras.mockRejectedValue(new Error("sem db"));
    const sitemap = (await import("./sitemap")).default;
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls).toHaveLength(10);
  });

  it("inclui as páginas dos cursos publicados", async () => {
    listObras.mockResolvedValue([]);
    listCursos.mockResolvedValue([{ slug: "leitura-de-projetos", created_at: "2026-02-01T00:00:00Z" }]);
    const sitemap = (await import("./sitemap")).default;
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls).toContain("https://viverdeobra.com/marcas/viver-de-obra-educacao/cursos/leitura-de-projetos");
  });
});
