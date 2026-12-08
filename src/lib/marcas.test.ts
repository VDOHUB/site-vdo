import { afterEach, describe, expect, it, vi } from "vitest";
import { getMarca, identificacaoFrase, MARCAS } from "./marcas";
import { NAV } from "./nav";
import { SERVICOS } from "./servicos";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("MARCAS", () => {
  it("tem as 6 marcas na ordem do menu, com HUB e CLUB em maiúsculas", () => {
    expect(MARCAS.map((m) => m.name)).toEqual([
      "Viver de Obra",
      "VDO Construtora",
      "VDO Incorporadora",
      "VDO HUB",
      "VDO CLUB",
      "Viver de Obra Educação",
    ]);
    expect(new Set(MARCAS.map((m) => m.slug)).size).toBe(6);
    // os endereços continuam em minúsculas
    expect(MARCAS.map((m) => m.slug)).toContain("vdo-hub");
  });

  it("links de acesso principais", () => {
    const href = (s: string) => getMarca(s)!.cta.href;
    expect(href("vdo-hub")).toBe("https://vdohub.viverdeobra.com");
    expect(href("vdo-club")).toBe("https://vdoclub.viverdeobra.com/");
    expect(href("vdo-construtora")).toBe("https://www.instagram.com/viverdeobraconstrutora/");
    expect(href("vdo-incorporadora")).toBe("https://www.instagram.com/vdoincorporadora/");
    expect(href("viver-de-obra")).toBe("/contato");
    expect(href("viver-de-obra-educacao")).toContain("whatsapp.com");
  });

  it("VDO CLUB respeita NEXT_PUBLIC_VDOCLUB_URL", async () => {
    vi.stubEnv("NEXT_PUBLIC_VDOCLUB_URL", "https://club.example");
    vi.resetModules();
    const m = await import("./marcas");
    expect(m.getMarca("vdo-club")!.cta.href).toBe("https://club.example");
  });

  it("slug desconhecido não existe", () => {
    expect(getMarca("nada")).toBeUndefined();
  });

  it("descrições dos cards e do menu seguem o texto do cliente", () => {
    expect(getMarca("vdo-construtora")!.short).toBe(
      "Gestão e execução de obras de alto padrão, com atendimento exclusivo e acompanhamento técnico.",
    );
    expect(getMarca("vdo-incorporadora")!.menuDesc).toBe(
      "Idealização, estruturação e viabilização de empreendimentos imobiliários.",
    );
    expect(getMarca("viver-de-obra")!.lead).toBe("A identidade que conecta nossas diferentes áreas de atuação.");
  });

  it("identificação institucional cita a razão social e os engenheiros civis", () => {
    expect(identificacaoFrase(getMarca("vdo-hub")!)).toBe(
      "VDO HUB integra o ecossistema Viver de Obra, vinculado à Viver de Obra Construções Ltda., administrada pelos engenheiros civis Carlos Alberto Cordeiro de Oliveira e Caio Santos de Oliveira.",
    );
    expect(identificacaoFrase(getMarca("viver-de-obra")!)).toBe(
      "Viver de Obra é a marca institucional da Viver de Obra Construções Ltda., administrada pelos engenheiros civis Carlos Alberto Cordeiro de Oliveira e Caio Santos de Oliveira.",
    );
  });

  it("todo serviço aponta para uma marca e toda marca referencia serviços existentes", () => {
    for (const s of SERVICOS) expect(getMarca(s.marca)).toBeTruthy();
    for (const m of MARCAS) for (const id of m.servicos) expect(SERVICOS.some((s) => s.id === id)).toBe(true);
  });
});

describe("NAV", () => {
  it("tem a estrutura do menu", () => {
    expect(NAV.map((n) => n.label)).toEqual(["Quem somos", "Nossas marcas", "Serviços", "Contato"]);
    const marcas = NAV.find((n) => n.kind === "group" && n.id === "marcas");
    expect(marcas && marcas.kind === "group" && marcas.items).toHaveLength(7);
    expect(NAV.some((n) => n.kind === "group" && n.id === "projetos")).toBe(false);
  });
});
