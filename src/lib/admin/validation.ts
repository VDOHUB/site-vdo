// Validacao dos formularios do Adm. Pura (sem servidor): as Server Actions a usam
// antes de qualquer escrita, e os limites espelham os check constraints do banco.
import type { Obra } from "@/lib/types";

export const OBRA_TIPOS = ["residencial", "corporativo"] as const;
export const OBRA_STATUS = ["pronta", "em_andamento", "a_venda", "vendido"] as const;
export const LEAD_STATUS = ["nova", "lida", "arquivada"] as const;
export const RECURSO_TIPOS = ["link", "download", "instrucoes"] as const;
export type LeadStatus = (typeof LEAD_STATUS)[number];
export type RecursoTipo = (typeof RECURSO_TIPOS)[number];

export const TIPOS_IMOVEL = ["casa", "sobrado", "apartamento", "cobertura", "terreno", "sala_comercial", "outro"] as const;
export const SITUACOES_IMOVEL = ["em_planta", "em_construcao", "pronto"] as const;

export const OBRA_LIMITS = {
  titulo: 200,
  descricao: 5000,
  local: 200,
  preco: 60,
  area: 60,
  bairro: 120,
  andar_posicao: 60,
  diferencial: 80,
  diferenciais: 30,
} as const;
export const RECURSO_LIMITS = { titulo: 200, descricao: 1000, url: 2000 } as const;
export const SLUG_MAX = 80;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(v: unknown): v is string {
  return typeof v === "string" && UUID_RE.test(v);
}

function str(v: unknown): string {
  return typeof v === "string" ? v : "";
}

function oneOf<T extends string>(list: readonly T[], v: unknown): T | null {
  return typeof v === "string" && (list as readonly string[]).includes(v) ? (v as T) : null;
}

export function parseLeadStatus(v: unknown): LeadStatus | null {
  return oneOf(LEAD_STATUS, v);
}

export function slugify(title: string): string {
  const s = title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, SLUG_MAX)
    .replace(/-+$/g, "");
  return s || "obra";
}

/** `base` se livre; senao base-2, base-3... (respeitando o tamanho maximo). */
export function uniqueSlug(base: string, taken: readonly string[]): string {
  const set = new Set(taken);
  if (!set.has(base)) return base;
  for (let n = 2; ; n++) {
    const suffix = `-${n}`;
    const cand = base.slice(0, SLUG_MAX - suffix.length).replace(/-+$/g, "") + suffix;
    if (!set.has(cand)) return cand;
  }
}

/** Inteiro em [min, max]; "" -> null; invalido -> undefined. */
function intField(v: unknown, min: number, max: number): number | null | undefined {
  const s = str(v).trim();
  if (s === "") return null;
  if (!/^-?\d{1,6}$/.test(s)) return undefined;
  const n = Number(s);
  return n >= min && n <= max ? n : undefined;
}

export type ObraInput = Pick<
  Obra,
  "titulo" | "tipo" | "status" | "local" | "descricao" | "preco" | "area" | "quartos" | "vagas" | "progresso" | "publicado"
> & {
  tipo_imovel: (typeof TIPOS_IMOVEL)[number] | null;
  area_lote_m2: number | null;
  suites: number | null;
  banheiros: number | null;
  andar_posicao: string | null;
  bairro: string | null;
  situacao: (typeof SITUACOES_IMOVEL)[number] | null;
  diferenciais: string[];
};

/** Decimal em m² (aceita vírgula): "" -> null; inválido -> undefined. */
function decimalField(v: unknown, max: number): number | null | undefined {
  const s = str(v).trim().replace(",", ".");
  if (s === "") return null;
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(s)) return undefined;
  const n = Number(s);
  return n > 0 && n <= max ? n : undefined;
}

/** Uma linha por diferencial; remove vazios e repetidos. */
export function parseDiferenciais(v: unknown): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const line of str(v).split(/\r?\n/)) {
    const t = line.trim().replace(/^[-•*]\s*/, "");
    const key = t.toLowerCase();
    if (t && !seen.has(key)) {
      seen.add(key);
      out.push(t);
    }
  }
  return out;
}

export type Validation<T> = { ok: true; data: T } | { ok: false; errors: Record<string, string> };

const tooLong = (label: string, max: number) => `${label} pode ter no máximo ${max} caracteres.`;

export function validateObraInput(raw: Record<string, unknown>): Validation<ObraInput> {
  const errors: Record<string, string> = {};

  const titulo = str(raw.titulo).trim();
  if (!titulo) errors.titulo = "Informe o título.";
  else if (titulo.length > OBRA_LIMITS.titulo) errors.titulo = tooLong("O título", OBRA_LIMITS.titulo);

  const tipo = oneOf(OBRA_TIPOS, raw.tipo);
  if (!tipo) errors.tipo = "Escolha um tipo válido.";
  const status = oneOf(OBRA_STATUS, raw.status);
  if (!status) errors.status = "Escolha um status válido.";

  const text = (key: "local" | "descricao" | "preco" | "area", label: string) => {
    const v = str(raw[key]).trim();
    if (v.length > OBRA_LIMITS[key]) errors[key] = tooLong(label, OBRA_LIMITS[key]);
    return v;
  };
  const local = text("local", "O local");
  const descricao = text("descricao", "A descrição");
  const preco = text("preco", "O preço");
  const area = text("area", "A área");

  const quartos = intField(raw.quartos, 0, 99);
  if (quartos === undefined) errors.quartos = "Informe um número inteiro de 0 a 99.";
  const vagas = intField(raw.vagas, 0, 99);
  if (vagas === undefined) errors.vagas = "Informe um número inteiro de 0 a 99.";
  const progresso = intField(raw.progresso, 0, 100);
  if (progresso === undefined) errors.progresso = "O progresso vai de 0 a 100.";

  const tipoImovelRaw = str(raw.tipo_imovel);
  const tipo_imovel = oneOf(TIPOS_IMOVEL, tipoImovelRaw);
  if (tipoImovelRaw && !tipo_imovel) errors.tipo_imovel = "Escolha um tipo de imóvel válido.";
  const situacaoRaw = str(raw.situacao);
  const situacao = oneOf(SITUACOES_IMOVEL, situacaoRaw);
  if (situacaoRaw && !situacao) errors.situacao = "Escolha uma situação válida.";
  const area_lote_m2 = decimalField(raw.area_lote_m2, 10_000_000);
  if (area_lote_m2 === undefined) errors.area_lote_m2 = "Informe a área do lote em m² (ex.: 300 ou 300,5).";
  const suites = intField(raw.suites, 0, 99);
  if (suites === undefined) errors.suites = "Informe um número inteiro de 0 a 99.";
  const banheiros = intField(raw.banheiros, 0, 99);
  if (banheiros === undefined) errors.banheiros = "Informe um número inteiro de 0 a 99.";
  const andar_posicao = str(raw.andar_posicao).trim();
  if (andar_posicao.length > OBRA_LIMITS.andar_posicao) errors.andar_posicao = tooLong("Andar / posição", OBRA_LIMITS.andar_posicao);
  const bairro = str(raw.bairro).trim();
  if (bairro.length > OBRA_LIMITS.bairro) errors.bairro = tooLong("O bairro", OBRA_LIMITS.bairro);
  const diferenciais = parseDiferenciais(raw.diferenciais);
  if (diferenciais.length > OBRA_LIMITS.diferenciais) errors.diferenciais = `Use no máximo ${OBRA_LIMITS.diferenciais} diferenciais.`;
  else if (diferenciais.some((d) => d.length > OBRA_LIMITS.diferencial))
    errors.diferenciais = `Cada diferencial pode ter no máximo ${OBRA_LIMITS.diferencial} caracteres.`;

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    data: {
      tipo_imovel: tipo_imovel ?? null,
      situacao: situacao ?? null,
      area_lote_m2: area_lote_m2 ?? null,
      suites: suites ?? null,
      banheiros: banheiros ?? null,
      andar_posicao: andar_posicao || null,
      bairro: bairro || null,
      diferenciais,
      titulo,
      tipo: tipo!,
      status: status!,
      local,
      descricao,
      preco: preco || null,
      area: area || null,
      quartos: quartos ?? null,
      vagas: vagas ?? null,
      progresso: progresso ?? null,
      // Checkbox HTML: so "on" conta como marcado.
      publicado: raw.publicado === "on",
    },
  };
}

export type RecursoInput = { titulo: string; descricao: string; url: string | null; tipo: RecursoTipo; ordem: number };

export function validateRecursoInput(raw: Record<string, unknown>): Validation<RecursoInput> {
  const errors: Record<string, string> = {};
  const titulo = str(raw.titulo).trim();
  if (!titulo) errors.titulo = "Informe o título.";
  else if (titulo.length > RECURSO_LIMITS.titulo) errors.titulo = tooLong("O título", RECURSO_LIMITS.titulo);
  const descricao = str(raw.descricao).trim();
  if (descricao.length > RECURSO_LIMITS.descricao) errors.descricao = tooLong("A descrição", RECURSO_LIMITS.descricao);
  const tipo = oneOf(RECURSO_TIPOS, raw.tipo);
  if (!tipo) errors.tipo = "Escolha um tipo válido.";

  const urlRaw = str(raw.url).trim();
  let url: string | null = null;
  if (urlRaw) {
    let valid = false;
    if (urlRaw.length <= RECURSO_LIMITS.url && /^https?:\/\//i.test(urlRaw)) {
      try {
        const u = new URL(urlRaw);
        valid = (u.protocol === "http:" || u.protocol === "https:") && Boolean(u.hostname);
      } catch {
        valid = false;
      }
    }
    if (valid) url = urlRaw;
    else errors.url = "Use um endereço que comece com http:// ou https://.";
  }

  const ordem = intField(raw.ordem, 0, 9999);
  if (ordem === undefined) errors.ordem = "Informe um número inteiro de 0 a 9999.";

  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, data: { titulo, descricao, url, tipo: tipo!, ordem: ordem ?? 0 } };
}

/**
 * Posicao dos destaques da Home (`destaque_ordem` 1..n) na ordem escolhida no Adm.
 * Independe de `obras.ordem` (que ordena o catalogo e pode ter empates).
 * `null` se houver id repetido.
 */
export function buildDestaqueUpdates(chosen: readonly string[]): { id: string; destaque_ordem: number }[] | null {
  if (new Set(chosen).size !== chosen.length) return null;
  return chosen.map((id, i) => ({ id, destaque_ordem: i + 1 }));
}
