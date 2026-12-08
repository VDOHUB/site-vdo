export type Socio = {
  nome: string;
  /** Formação e cargo, em destaque. */
  funcao: string;
  /** Área de atuação na empresa. */
  atuacao: string;
};

/** Dados do cliente (PDF de ajustes). Os dois são engenheiros civis e sócios-administradores. */
export const SOCIOS: Socio[] = [
  {
    nome: "Carlos Alberto Cordeiro de Oliveira",
    funcao: "Engenheiro Civil · Sócio-administrador",
    atuacao: "Gestão comercial",
  },
  {
    nome: "Caio Santos de Oliveira",
    funcao: "Engenheiro Civil · Sócio-administrador",
    atuacao: "Gestão e execução de obras",
  },
];
