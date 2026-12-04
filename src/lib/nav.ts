import { MARCAS } from "./marcas";

export type NavLeaf = { href: string; label: string; desc?: string };
export type NavItem =
  | { kind: "link"; href: string; label: string }
  | { kind: "group"; id: string; label: string; base: string; items: NavLeaf[] };

export const PROJETOS_NAV: NavLeaf[] = [
  { href: "/catalogo", label: "Catálogo de Obras", desc: "Obras entregues" },
  { href: "/andamento", label: "Em andamento", desc: "Obras em execução" },
  { href: "/imoveis", label: "Imóveis à venda", desc: "Imóveis disponíveis" },
];

/** Estrutura do menu (topo, menu móvel e rodapé). */
export const NAV: NavItem[] = [
  { kind: "link", href: "/quem-somos", label: "Quem somos" },
  {
    kind: "group",
    id: "marcas",
    label: "Nossas marcas",
    base: "/marcas",
    items: [
      { href: "/marcas", label: "Todas as marcas", desc: "O ecossistema Viver de Obra" },
      ...MARCAS.map((m) => ({ href: `/marcas/${m.slug}`, label: m.name, desc: m.short })),
    ],
  },
  { kind: "link", href: "/servicos", label: "Serviços" },
  {
    kind: "group",
    id: "projetos",
    label: "Projetos e obras",
    base: "/projetos",
    items: [{ href: "/projetos", label: "Visão geral", desc: "Obras e imóveis" }, ...PROJETOS_NAV],
  },
  { kind: "link", href: "/contato", label: "Contato" },
];
