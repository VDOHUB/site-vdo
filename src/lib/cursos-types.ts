// Tipos e constantes de cursos sem dependencias de servidor (usaveis em Client Components).
export type Curso = {
  id: string;
  slug: string;
  nome: string;
  descricao: string;
  detalhes: string;
  capa_path: string | null;
  ordem: number;
  publicado: boolean;
  created_at: string;
};

export const CURSO_LIMITS = { nome: 200, descricao: 600, detalhes: 8000 } as const;
export const CURSOS_MARCA = "viver-de-obra-educacao";

