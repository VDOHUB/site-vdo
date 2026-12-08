import { MARCAS } from "./marcas";

export type NavLeaf = { href: string; label: string; desc?: string };
export type NavItem =
  | { kind: "link"; href: string; label: string }
  | { kind: "group"; id: string; label: string; base: string; items: NavLeaf[] };

/** Estrutura do menu (topo, menu móvel e rodapé). */
export const NAV: NavItem[] = [
  { kind: "link", href: "/quem-somos", label: "Quem somos" },
  {
    kind: "group",
    id: "marcas",
    label: "Nossas marcas",
    base: "/marcas",
    items: [
      { href: "/marcas", label: "Todas as marcas", desc: "Conheça nosso ecossistema." },
      ...MARCAS.map((m) => ({ href: `/marcas/${m.slug}`, label: m.name, desc: m.menuDesc })),
    ],
  },
  { kind: "link", href: "/servicos", label: "Serviços" },
  { kind: "link", href: "/contato", label: "Contato" },
];
