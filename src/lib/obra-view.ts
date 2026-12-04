import { SITE } from "./site";
import type { Obra } from "./types";

/** Progresso 0-100 arredondado; `null` quando não informado (a barra some). */
export function clampProgress(value: number | null | undefined): number | null {
  if (value == null || Number.isNaN(value)) return null;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function imovelPreco(preco: string | null): string {
  return preco?.trim() ? preco : "Sob consulta";
}

/** Link de WhatsApp do imóvel; só imóveis à venda têm contato. */
export function imovelContactHref(obra: Pick<Obra, "status" | "titulo">): string | null {
  if (obra.status !== "a_venda") return null;
  return SITE.whatsappUrl(`Olá, tenho interesse no imóvel ${obra.titulo}`);
}

export const TIPO_IMOVEL_LABEL: Record<NonNullable<Obra["tipo_imovel"]>, string> = {
  casa: "Casa",
  sobrado: "Sobrado",
  apartamento: "Apartamento",
  cobertura: "Cobertura",
  terreno: "Terreno",
  sala_comercial: "Sala comercial",
  outro: "Outro",
};

export const SITUACAO_LABEL: Record<NonNullable<Obra["situacao"]>, string> = {
  em_planta: "Em planta",
  em_construcao: "Em construção",
  pronto: "Pronto",
};

const m2 = (n: number) => `${n.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} m²`;

/** Ficha do imóvel: só os campos preenchidos, na ordem de leitura de um anúncio. */
export function imovelFicha(o: Obra): { label: string; value: string }[] {
  const rows: [string, string | null][] = [
    ["Tipo de imóvel", o.tipo_imovel ? TIPO_IMOVEL_LABEL[o.tipo_imovel] : null],
    ["Situação", o.situacao ? SITUACAO_LABEL[o.situacao] : null],
    ["Tamanho do lote", o.area_lote_m2 != null ? m2(Number(o.area_lote_m2)) : null],
    ["Área construída", o.area?.trim() || null],
    ["Quartos", o.quartos != null ? String(o.quartos) : null],
    ["Suítes", o.suites != null ? String(o.suites) : null],
    ["Banheiros", o.banheiros != null ? String(o.banheiros) : null],
    ["Vagas", o.vagas != null ? String(o.vagas) : null],
    ["Andar / posição", o.andar_posicao?.trim() || null],
    ["Bairro", o.bairro?.trim() || null],
    ["Cidade / local", o.local?.trim() || null],
  ];
  return rows.filter((r): r is [string, string] => r[1] != null).map(([label, value]) => ({ label, value }));
}
