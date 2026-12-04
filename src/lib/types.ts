export type TipoImovel = "casa" | "sobrado" | "apartamento" | "cobertura" | "terreno" | "sala_comercial" | "outro";
export type SituacaoImovel = "em_planta" | "em_construcao" | "pronto";

export type Obra = {
  id: string;
  slug: string;
  titulo: string;
  descricao: string;
  local: string;
  tipo: "residencial" | "corporativo";
  status: "pronta" | "em_andamento" | "a_venda" | "vendido";
  progresso: number | null;
  preco: string | null;
  area: string | null;
  quartos: number | null;
  vagas: number | null;
  /** Ficha do imóvel (migration 0005); todos opcionais. `area` é a área construída. */
  tipo_imovel?: TipoImovel | null;
  area_lote_m2?: number | null;
  suites?: number | null;
  banheiros?: number | null;
  andar_posicao?: string | null;
  bairro?: string | null;
  situacao?: SituacaoImovel | null;
  diferenciais?: string[] | null;
  ordem: number;
  destaque: boolean;
  /** Posicao nos destaques da Home (1..n); null fora dos destaques. */
  destaque_ordem: number | null;
  publicado: boolean;
  created_at: string;
};

export type Foto = {
  id: string;
  obra_id: string;
  path: string;
  ordem: number;
  alt: string;
};
