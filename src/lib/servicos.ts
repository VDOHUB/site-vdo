import type { MarcaSlug } from "./marcas";

export type Servico = { id: string; titulo: string; texto: string; marca: MarcaSlug };

/** Uma área por bloco, cada uma ligada à sua marca. Só o que a empresa descreveu; sem preços, prazos ou garantias. */
export const SERVICOS: Servico[] = [
  {
    id: "construcao",
    titulo: "Construção e execução de obras",
    texto: "Execução de obras do projeto à entrega, com equipe de obra dedicada e acompanhamento em cada etapa.",
    marca: "vdo-construtora",
  },
  {
    id: "reformas",
    titulo: "Reformas e acabamentos",
    texto: "Reformas e acabamentos para imóveis residenciais e comerciais, conduzidos pela equipe da VDO Construtora.",
    marca: "vdo-construtora",
  },
  {
    id: "incorporacao",
    titulo: "Incorporação e desenvolvimento imobiliário",
    texto: "Desenvolvimento e divulgação de empreendimentos imobiliários, com os imóveis disponíveis reunidos no site.",
    marca: "vdo-incorporadora",
  },
  {
    id: "arquitetura",
    titulo: "Arquitetura, decoração e soluções para imóveis",
    texto: "Soluções para imóveis ligadas a arquitetura e decoração, apresentadas pela Viver de Obra.",
    marca: "viver-de-obra",
  },
  {
    id: "educacao",
    titulo: "Cursos, treinamentos e conteúdos educacionais",
    texto: "Cursos, treinamentos e conteúdos técnicos sobre obras. Cursos e datas são divulgados quando confirmados.",
    marca: "viver-de-obra-educacao",
  },
  {
    id: "eventos",
    titulo: "Eventos, encontros e atividades de relacionamento",
    texto: "Encontros e atividades que aproximam arquitetos e fornecedores, dentro da comunidade VDO Club.",
    marca: "vdo-club",
  },
  {
    id: "hub",
    titulo: "Sala comercial por assinatura",
    texto: "Escritório pronto, com café, fechadura digital e área do cliente. Você assina e usa.",
    marca: "vdo-hub",
  },
];
