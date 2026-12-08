import type { MarcaSlug } from "./marcas";

export type Servico = { id: string; titulo: string; texto: string; marca: MarcaSlug };

/** Textos do cliente (PDF de ajustes). Uma área por bloco, cada uma ligada à sua marca. */
export const SERVICOS: Servico[] = [
  {
    id: "construcao",
    titulo: "Construção de alto padrão",
    texto:
      "Planejamento, gestão e execução de obras residenciais e corporativas, com rigor técnico e acompanhamento personalizado.",
    marca: "vdo-construtora",
  },
  {
    id: "reformas",
    titulo: "Reformas de alto padrão",
    texto: "Gestão e execução de reformas residenciais e corporativas, com atenção aos detalhes e fidelidade ao projeto.",
    marca: "vdo-construtora",
  },
  {
    id: "incorporacao",
    titulo: "Incorporação e desenvolvimento imobiliário",
    texto: "Idealização, estruturação e viabilização de empreendimentos imobiliários.",
    marca: "vdo-incorporadora",
  },
  {
    id: "hub",
    titulo: "Locação flexível de espaço profissional",
    texto:
      "Ambiente equipado para atendimentos e reuniões, com conforto, sofisticação e planos flexíveis de utilização.",
    marca: "vdo-hub",
  },
  {
    id: "eventos",
    titulo: "Eventos, networking e relacionamento profissional",
    texto: "Conexões entre arquitetos e fornecedores por meio de eventos, oficinas e experiências profissionais.",
    marca: "vdo-club",
  },
  {
    id: "educacao",
    titulo: "Cursos e capacitação profissional",
    texto:
      "Cursos, treinamentos e conteúdos técnicos que aproximam o conhecimento da prática na construção civil.",
    marca: "viver-de-obra-educacao",
  },
];
