import { SITE } from "./site";

export type MarcaSlug =
  | "viver-de-obra"
  | "vdo-construtora"
  | "vdo-incorporadora"
  | "vdo-hub"
  | "vdo-club"
  | "viver-de-obra-educacao";

export type MarcaAccess = {
  /** Texto do botão de acesso principal (fim da página da marca). */
  label: string;
  href: string;
  external: boolean;
  /** Linha pequena sob o botão (domínio, canal). */
  meta: string;
};

export type Marca = {
  slug: MarcaSlug;
  name: string;
  /** Uma linha: finalidade da marca (cards, menu). */
  short: string;
  /** Parágrafos "o que é". */
  about: string[];
  /** Itens "o que faz". */
  does: string[];
  /** Logo oficial, quando existe. Sem logo, usa-se a marca tipográfica (`wordmark`). */
  logo: { src: string; width: number; height: number } | null;
  wordmark: { top: string; bottom: string };
  /** Ids de `SERVICOS` ligados a esta marca. */
  servicos: string[];
  access: MarcaAccess;
};

const CLUB_URL = process.env.NEXT_PUBLIC_VDOCLUB_URL || "https://vdoclub.viverdeobra.com/";

const LOGO_VDO = { src: "/brand/logo-header.png", width: 253, height: 216 };

/** Fonte única das marcas: menu, cards, páginas, rodapé, sitemap e rotas estáticas. */
export const MARCAS: Marca[] = [
  {
    slug: "viver-de-obra",
    name: "Viver de Obra",
    short: "Marca institucional e principal identificação do grupo.",
    about: [
      "A Viver de Obra é a marca institucional e a principal identificação do grupo. É por ela que a empresa se apresenta, atende e relaciona as demais marcas do ecossistema.",
    ],
    does: [
      "Apresenta o grupo, seus sócios-administradores e as marcas relacionadas.",
      "Concentra o atendimento e o contato com clientes e parceiros.",
      "Atua em arquitetura, decoração e soluções para imóveis.",
    ],
    logo: LOGO_VDO,
    wordmark: { top: "Viver de Obra", bottom: "Institucional" },
    servicos: ["arquitetura"],
    access: { label: "Fale com a gente", href: "/contato", external: false, meta: "Contato" },
  },
  {
    slug: "vdo-construtora",
    name: "VDO Construtora",
    short: "Construção, reformas e execução de obras.",
    about: [
      "A VDO Construtora é a marca de construção, reformas e execução de obras do ecossistema Viver de Obra.",
    ],
    does: [
      "Executa obras do projeto à entrega, com equipe de obra e acompanhamento de perto.",
      "Faz reformas e acabamentos.",
      "Mostra o portfólio: obras realizadas e obras em andamento, nesta mesma página.",
    ],
    logo: LOGO_VDO,
    wordmark: { top: "VDO", bottom: "Construtora" },
    servicos: ["construcao", "reformas"],
    access: {
      label: "Ver o Instagram da VDO Construtora",
      href: "https://www.instagram.com/viverdeobraconstrutora/",
      external: true,
      meta: "@viverdeobraconstrutora",
    },
  },
  {
    slug: "vdo-incorporadora",
    name: "VDO Incorporadora",
    short: "Desenvolvimento e divulgação de empreendimentos imobiliários.",
    about: [
      "A VDO Incorporadora é a marca de desenvolvimento e divulgação de empreendimentos imobiliários do ecossistema Viver de Obra.",
    ],
    does: [
      "Desenvolve empreendimentos imobiliários.",
      "Divulga empreendimentos e imóveis disponíveis.",
      "Apresenta, nesta página, os imóveis à venda, cada um com ficha completa e contato por WhatsApp.",
    ],
    logo: null,
    wordmark: { top: "VDO", bottom: "Incorporadora" },
    servicos: ["incorporacao"],
    access: {
      label: "Ver o Instagram da VDO Incorporadora",
      href: "https://www.instagram.com/vdoincorporadora/",
      external: true,
      meta: "@vdoincorporadora",
    },
  },
  {
    slug: "vdo-hub",
    name: "VDO Hub",
    short: "Sala comercial por assinatura, pronta para usar.",
    about: [
      "O VDO Hub é uma sala comercial por assinatura: um escritório pronto, com café, fechadura digital e área do cliente. Você assina e usa.",
    ],
    does: [
      "Oferece salas comerciais por assinatura.",
      "Entrega o escritório pronto, com café e fechadura digital.",
      "Dá acesso à área do cliente para quem assina.",
    ],
    logo: { src: "/brand/logo-vdo-hub-wide.png", width: 360, height: 192 },
    wordmark: { top: "VDO", bottom: "Hub" },
    servicos: ["hub"],
    access: { label: "Acessar o VDO Hub", href: "https://vdohub.viverdeobra.com", external: true, meta: "vdohub.viverdeobra.com" },
  },
  {
    slug: "vdo-club",
    name: "VDO Club",
    short: "Clube de arquitetos e fornecedores selecionados.",
    about: [
      "O VDO Club é uma comunidade de arquitetos e fornecedores selecionados: uma rede com cadastro aprovado, avaliações e orçamentos entre quem projeta e quem fornece.",
    ],
    does: [
      "Reúne arquitetos e fornecedores com cadastro aprovado.",
      "Permite avaliações e pedidos de orçamento dentro da rede.",
      "Aproxima quem projeta de quem fornece.",
    ],
    logo: { src: "/brand/logo-vdo-club.png", width: 360, height: 192 },
    wordmark: { top: "VDO", bottom: "Club" },
    servicos: ["eventos"],
    access: {
      label: "Acessar o VDO Club",
      href: CLUB_URL,
      external: true,
      meta: CLUB_URL.replace(/^https?:\/\//, "").replace(/\/$/, ""),
    },
  },
  {
    slug: "viver-de-obra-educacao",
    name: "Viver de Obra Educação",
    short: "Cursos, treinamentos, eventos e conteúdos técnicos.",
    about: [
      "A Viver de Obra Educação é a marca de cursos, treinamentos, eventos e conteúdos técnicos do ecossistema Viver de Obra.",
      "Cursos, datas e formas de inscrição serão divulgados à medida que forem confirmados. Para saber mais, fale com a gente pelo WhatsApp.",
    ],
    does: [
      "Reúne cursos e treinamentos ligados ao setor de obras.",
      "Organiza eventos e conteúdos técnicos.",
    ],
    logo: null,
    wordmark: { top: "Viver de Obra", bottom: "Educação" },
    servicos: ["educacao"],
    access: {
      label: "Falar no WhatsApp",
      href: SITE.whatsappUrl("Olá! Quero saber mais sobre a Viver de Obra Educação."),
      external: true,
      meta: "WhatsApp",
    },
  },
];

export function getMarca(slug: string): Marca | undefined {
  return MARCAS.find((m) => m.slug === slug);
}

/** Frase obrigatória em toda página de marca (relação e responsáveis, sem inventar pessoa jurídica). */
export function ecossistemaFrase(m: Marca): string {
  const empresa = SITE.razaoSocial ? `${SITE.razaoSocial}${SITE.cnpj ? ` (CNPJ ${SITE.cnpj})` : ""}, de ` : "";
  return `${m.name} integra o ecossistema Viver de Obra, operado por ${empresa}Carlos Alberto Cordeiro de Oliveira e Caio Santos de Oliveira.`;
}
