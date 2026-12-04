import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Projetos e obras",
  description: "Obras entregues, obras em andamento e imóveis à venda da Viver de Obra.",
  alternates: { canonical: "/projetos" },
};

const ITENS = [
  { href: "/catalogo", titulo: "Catálogo de Obras", texto: "Obras entregues, com fotos e detalhes de cada projeto." },
  { href: "/andamento", titulo: "Em andamento", texto: "Obras em execução, para acompanhar o que está sendo construído." },
  { href: "/imoveis", titulo: "Imóveis à venda", texto: "Imóveis disponíveis, com fotos e informações para contato." },
];

export default function Page() {
  return (
    <main className="wrap page">
      <header className="page-head">
        <p className="eyebrow">Portfólio</p>
        <h1>Projetos e obras</h1>
        <p>Escolha o que você quer ver.</p>
      </header>
      <ul className="svc-grid">
        {ITENS.map((i) => (
          <li key={i.href} className="svc-card">
            <h2 style={{ fontSize: 24, marginBottom: 10 }}>{i.titulo}</h2>
            <p>{i.texto}</p>
            <Link className="btn" href={i.href} style={{ marginTop: 20 }}>
              Abrir <span aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
