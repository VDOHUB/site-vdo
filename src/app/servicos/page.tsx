import type { Metadata } from "next";
import Link from "next/link";
import { getMarca } from "@/lib/marcas";
import { SERVICOS } from "@/lib/servicos";

export const metadata: Metadata = {
  title: "Serviços",
  description:
    "Serviços do ecossistema Viver de Obra, cada um ligado à sua marca: obras, reformas, incorporação, arquitetura, educação, eventos e sala comercial por assinatura.",
  alternates: { canonical: "/servicos" },
};

export default function Page() {
  return (
    <main className="wrap page">
      <header className="page-head">
        <p className="eyebrow">O que fazemos</p>
        <h1>Serviços</h1>
        <p>Cada área abaixo está ligada à marca que a executa. Abra a marca para saber mais.</p>
      </header>
      <ul className="servicos-list">
        {SERVICOS.map((s) => {
          const marca = getMarca(s.marca)!;
          return (
            <li key={s.id} id={s.id} className="servico">
              <div>
                <h2>{s.titulo}</h2>
                <p>{s.texto}</p>
              </div>
              <Link className="servico-marca" href={`/marcas/${marca.slug}`}>
                <small>Marca</small>
                <b>{marca.name}</b>
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="cta-box" style={{ marginTop: 56 }}>
        <div>
          <h2>Quer conversar sobre um projeto?</h2>
          <p>Conte o que você precisa e retornamos o contato.</p>
        </div>
        <div className="cta-actions">
          <Link className="btn ink" href="/contato">
            Falar com a gente
          </Link>
        </div>
      </div>
    </main>
  );
}
