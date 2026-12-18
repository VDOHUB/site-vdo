import { SITE } from "./site";

export type MarcaSlug =
  | "vdo-construtora"
  | "vdo-incorporadora"
  | "vdo-hub"
  | "vdo-club"
  | "viver-de-obra-educacao";

/** Faixa amarela no fim da página da marca: chamada + botão. */
export type MarcaCta = {
  title: string;
  text: string;
  label: string;
  href: string;
  external: boolean;
};

export type Marca = {
  slug: MarcaSlug;
  name: string;
  /** Descrição curta dos cards da página Nossas marcas e da Home. */
  short: string;
  /** Descrição curtíssima do menu suspenso. */
  menuDesc: string;
  /** Subtítulo logo abaixo do nome, na página da marca. */
  lead: string;
  /** "Sobre a marca". */
  sobre: string;
  /** "Áreas de atuação". */
  areas: string[];
  /** Logo oficial, quando existe. Sem logo, usa-se a marca tipográfica (`wordmark`) no mesmo quadro. */
  logo: { src: string; width: number; height: number; fit: "cover" | "contain" } | null;
  wordmark: { top: string; bottom: string };
  /** Ids de `SERVICOS` ligados a esta marca (lista "Serviços relacionados"). */
  servicos: string[];
  /** Texto próprio da "Identificação institucional" (senão usa `identificacaoFrase`). */
  identificacao?: string;
  /** Mostra o link "Conheça todas as nossas áreas de atuação" em Serviços relacionados. */
  todasAreas?: boolean;
  cta: MarcaCta;
};

const CLUB_URL = process.env.NEXT_PUBLIC_VDOCLUB_URL || "https://vdoclub.viverdeobra.com/";

const LOGO_VDO = { src: "/brand/logo-header-2x.png", width: 178, height: 153, fit: "contain" as const };

const INSTAGRAM_CONSTRUTORA = "https://www.instagram.com/viverdeobraconstrutora/";
const INSTAGRAM_INCORPORADORA = "https://www.instagram.com/vdoincorporadora/";

/** Fonte única das marcas: menu, cards, páginas, rodapé, sitemap e rotas estáticas. */
export const MARCAS: Marca[] = [
  {
    slug: "vdo-construtora",
    name: "Viver de Obra Construtora",
    short: "Gestão e execução de obras de alto padrão e marca central do nosso ecossistema.",
    menuDesc: "Gestão e execução de obras.",
    lead: "Construtora boutique especializada em obras de alto padrão.",
    sobre:
      "A Viver de Obra Construtora une engenharia, planejamento e gestão na execução de obras de alto padrão, proporcionando uma experiência de construção diferenciada.\n\nComo marca principal do ecossistema Viver de Obra, representa os valores e princípios que conectam nossas diferentes áreas de atuação.",
    areas: [
      "Construção de obras residenciais e comerciais.",
      "Reformas de alto padrão.",
      "Planejamento e gestão de obras.",
      "Acompanhamento técnico e controle de qualidade.",
    ],
    identificacao:
      "A Viver de Obra Construtora é a marca principal da Viver de Obra Construções Ltda., administrada pelos engenheiros civis Carlos Alberto Cordeiro de Oliveira e Caio Santos de Oliveira, e representa a identidade central do ecossistema Viver de Obra.",
    todasAreas: true,
    logo: LOGO_VDO,
    wordmark: { top: "Viver de Obra", bottom: "Construtora" },
    servicos: ["construcao", "reformas"],
    cta: {
      title: "Engenharia na prática.",
      text: "Obras, conhecimento e os detalhes que definem o alto padrão.",
      label: "Conheça nosso Instagram",
      href: INSTAGRAM_CONSTRUTORA,
      external: true,
    },
  },
  {
    slug: "vdo-incorporadora",
    name: "VDO Incorporadora",
    short: "Incorporação e desenvolvimento de empreendimentos imobiliários.",
    menuDesc: "Idealização, estruturação e viabilização de empreendimentos imobiliários.",
    lead: "Idealização, estruturação e viabilização de empreendimentos imobiliários.",
    sobre:
      "A VDO Incorporadora é a marca do ecossistema Viver de Obra dedicada ao desenvolvimento de empreendimentos imobiliários, unindo planejamento, estratégia e conhecimento técnico para transformar oportunidades em negócios imobiliários.",
    areas: [
      "Identificação de oportunidades imobiliárias.",
      "Análise de viabilidade de empreendimentos.",
      "Estruturação e incorporação imobiliária.",
      "Desenvolvimento e comercialização de empreendimentos.",
    ],
    logo: { src: "/brand/logo-vdo-incorporadora.png", width: 560, height: 254, fit: "contain" },
    wordmark: { top: "VDO", bottom: "Incorporadora" },
    servicos: ["incorporacao"],
    cta: {
      title: "Conheça a VDO Incorporadora.",
      text: "Acompanhe nossos empreendimentos e novidades.",
      label: "Acompanhe no Instagram",
      href: INSTAGRAM_INCORPORADORA,
      external: true,
    },
  },
  {
    slug: "vdo-hub",
    name: "VDO HUB",
    short: "Espaço profissional compartilhado, com estrutura pronta para receber seus atendimentos e reuniões.",
    menuDesc: "Sala comercial por assinatura, pronta para usar.",
    lead: "Seu espaço profissional, na medida da sua necessidade.",
    sobre:
      "O VDO HUB reúne sofisticação, conforto e funcionalidade em um ambiente pensado para profissionais que buscam uma estrutura de qualidade, sem a necessidade de manter um escritório próprio.",
    areas: [
      "Locação flexível de espaço profissional.",
      "Atendimentos e reuniões privativas.",
      "Planos de utilização por períodos.",
      "Gestão digital de reservas e acessos.",
    ],
    logo: { src: "/brand/logo-vdo-hub-wide.png", width: 360, height: 192, fit: "cover" },
    wordmark: { top: "VDO", bottom: "HUB" },
    servicos: ["hub"],
    cta: {
      title: "Um espaço à altura do seu trabalho.",
      text: "Conforto, sofisticação e flexibilidade para sua rotina profissional.",
      label: "Acessar o VDO HUB",
      href: "https://vdohub.viverdeobra.com",
      external: true,
    },
  },
  {
    slug: "vdo-club",
    name: "VDO CLUB",
    short: "Relacionamento, networking e troca de experiências entre arquitetos e fornecedores do setor.",
    menuDesc: "Clube de arquitetos e fornecedores selecionados.",
    lead: "Uma comunidade de arquitetos e fornecedores selecionados.",
    sobre:
      "O VDO CLUB conecta arquitetos e fornecedores por meio de uma comunidade profissional que integra relacionamento, conhecimento, experiências presenciais e ferramentas digitais.",
    areas: [
      "Conexão entre arquitetos e fornecedores.",
      "Eventos, encontros e oficinas.",
      "Rede de fornecedores selecionados.",
      "Plataforma de avaliações e solicitações de orçamento.",
    ],
    logo: { src: "/brand/logo-vdo-club.png", width: 360, height: 192, fit: "cover" },
    wordmark: { top: "VDO", bottom: "CLUB" },
    servicos: ["eventos"],
    cta: {
      title: "Conexões que geram oportunidades.",
      text: "Conheça nossa comunidade e fortaleça sua rede profissional.",
      label: "Acessar o VDO CLUB",
      href: CLUB_URL,
      external: true,
    },
  },
  {
    slug: "viver-de-obra-educacao",
    name: "Viver de Obra Educação",
    short: "Conhecimento aplicado à construção civil por meio de cursos, treinamentos e conteúdos técnicos.",
    menuDesc: "Cursos, treinamentos, eventos e conteúdos técnicos.",
    lead: "Conhecimento técnico aliado à experiência prática.",
    sobre:
      "A Viver de Obra Educação conecta conhecimento técnico e experiência de mercado, promovendo o aprendizado e a evolução dos profissionais que atuam na construção civil.",
    areas: [
      "Cursos e capacitações profissionais.",
      "Treinamentos voltados à prática construtiva.",
      "Eventos e experiências de aprendizado.",
      "Compartilhamento de conhecimento técnico.",
    ],
    logo: { src: "/brand/logo-vdo-educacao.png", width: 640, height: 114, fit: "contain" },
    wordmark: { top: "Viver de Obra", bottom: "Educação" },
    servicos: ["educacao"],
    cta: {
      title: "Conhecimento que constrói.",
      text: "Conheça nossas iniciativas de educação e capacitação profissional.",
      label: "Fale com nossa equipe",
      href: SITE.whatsappUrl("Olá! Quero saber mais sobre a Viver de Obra Educação."),
      external: true,
    },
  },
];

export function getMarca(slug: string): Marca | undefined {
  return MARCAS.find((m) => m.slug === slug);
}

/** Caixa "Identificação institucional" de toda página de marca (empresa e responsáveis). */
export function identificacaoFrase(m: Marca): string {
  if (m.identificacao) return m.identificacao;
  const empresa = SITE.razaoSocial ? `${SITE.razaoSocial}.` : "empresa responsável.";
  const admin = "administrada pelos engenheiros civis Carlos Alberto Cordeiro de Oliveira e Caio Santos de Oliveira.";
  return `${m.name} integra o ecossistema Viver de Obra, vinculado à ${empresa}, ${admin}`;
}
