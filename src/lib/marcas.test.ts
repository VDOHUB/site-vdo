import { afterEach, describe, expect, it, vi } from "vitest";
import { ecossistemaFrase, getMarca, MARCAS } from "./marcas";
import { NAV } from "./nav";
import { SERVICOS } from "./servicos";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("MARCAS", () => {
  it("tem as 6 marcas na ordem do menu", () => {
    expect(MARCAS.map((m) => m.name)).toEqual([
      "Viver de Obra",
      "VDO Construtora",
      "VDO Incorporadora",
      "VDO Hub",
      "VDO Club",
      "Viver de Obra Educação",
    ]);
    expect(new Set(MARCAS.map((m) => m.slug)).size).toBe(6);
  });

  it("links de acesso principais", () => {
    const href = (s: string) => getMarca(s)!.access.href;
    expect(href("vdo-hub")).toBe("https://vdohub.viverdeobra.com");
    expect(href("vdo-club")).toBe("https://vdoclub.viverdeobra.com/");
    expect(href("vdo-construtora")).toBe("https://www.instagram.com/viverdeobraconstrutora/");
    expect(href("vdo-incorporadora")).toBe("https://www.instagram.com/vdoincorporadora/");
    expect(href("viver-de-obra")).toBe("/contato");
    expect(href("viver-de-obra-educacao")).toContain("whatsapp.com");
  });

  it("VDO Club respeita NEXT_PUBLIC_VDOCLUB_URL", async () => {
    vi.stubEnv("NEXT_PUBLIC_VDOCLUB_URL", "https://club.example");
    vi.resetModules();
    const m = await import("./marcas");
    expect(m.getMarca("vdo-club")!.access.href).toBe("https://club.example");
  });

  it("slug desconhecido não existe", () => {
    expect(getMarca("nada")).toBeUndefined();
  });

  it("frase do ecossistema cita os responsáveis pelo nome completo", () => {
    expect(ecossistemaFrase(getMarca("vdo-hub")!)).toBe(
      "VDO Hub integra o ecossistema Viver de Obra, operado por Viver de Obra Construções Ltda (CNPJ 44.735.677/0001-43), de Carlos Alberto Cordeiro de Oliveira e Caio Santos de Oliveira.",
    );
  });

  it("todo serviço aponta para uma marca e toda marca referencia serviços existentes", () => {
    for (const s of SERVICOS) expect(getMarca(s.marca)).toBeTruthy();
    for (const m of MARCAS) for (const id of m.servicos) expect(SERVICOS.some((s) => s.id === id)).toBe(true);
  });
});

describe("NAV", () => {
  it("tem a estrutura do menu", () => {
    expect(NAV.map((n) => n.label)).toEqual(["Quem somos", "Nossas marcas", "Serviços", "Projetos e obras", "Contato"]);
    const projetos = NAV.find((n) => n.kind === "group" && n.id === "projetos");
    expect(projetos && projetos.kind === "group" && projetos.items.map((i) => i.href)).toEqual([
      "/projetos",
      "/catalogo",
      "/andamento",
      "/imoveis",
    ]);
    const marcas = NAV.find((n) => n.kind === "group" && n.id === "marcas");
    expect(marcas && marcas.kind === "group" && marcas.items).toHaveLength(7);
  });
});
