import { describe, expect, it } from "vitest";
import { clampProgress, imovelContactHref, imovelPreco } from "./obra-view";
import { SITE } from "./site";

describe("clampProgress", () => {
  it("limita a 0-100, arredonda e esconde quando nulo", () => {
    expect(clampProgress(null)).toBeNull();
    expect(clampProgress(-5)).toBe(0);
    expect(clampProgress(140)).toBe(100);
    expect(clampProgress(42.6)).toBe(43);
  });
});

describe("imóvel", () => {
  it("preço ou Sob consulta", () => {
    expect(imovelPreco("R$ 1.200.000")).toBe("R$ 1.200.000");
    expect(imovelPreco(null)).toBe("Sob consulta");
  });
  it("link de WhatsApp só para imóvel à venda", () => {
    const href = imovelContactHref({ status: "a_venda", titulo: "Casa Jardim" });
    expect(href).toBe(SITE.whatsappUrl("Olá, tenho interesse no imóvel Casa Jardim"));
    expect(href).toContain(encodeURIComponent("Olá, tenho interesse no imóvel Casa Jardim"));
    for (const status of ["vendido", "em_andamento", "pronta"] as const) {
      expect(imovelContactHref({ status, titulo: "Casa" })).toBeNull();
    }
  });
});

import { imovelFicha } from "./obra-view";

describe("imovelFicha", () => {
  const base = { local: "Anápolis, GO", area: null, quartos: null, vagas: null } as unknown as import("./types").Obra;

  it("mostra só os campos preenchidos, na ordem do anúncio", () => {
    const f = imovelFicha({
      ...base,
      tipo_imovel: "casa",
      situacao: "em_construcao",
      area_lote_m2: 300.5,
      area: "180 m²",
      quartos: 3,
      suites: 1,
      banheiros: 0,
      bairro: "Jundiaí",
    });
    expect(f.map((x) => x.label)).toEqual([
      "Tipo de imóvel",
      "Situação",
      "Tamanho do lote",
      "Área construída",
      "Quartos",
      "Suítes",
      "Banheiros",
      "Bairro",
      "Cidade / local",
    ]);
    expect(f.find((x) => x.label === "Tamanho do lote")!.value).toMatch(/^300,5 m²$/);
    expect(f.find((x) => x.label === "Banheiros")!.value).toBe("0");
  });

  it("sem nenhum dado extra só sobra o local", () => {
    expect(imovelFicha(base)).toEqual([{ label: "Cidade / local", value: "Anápolis, GO" }]);
  });
});
