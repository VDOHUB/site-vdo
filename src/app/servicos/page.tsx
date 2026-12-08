import type { Metadata } from "next";
import Link from "next/link";
import { getMarca } from "@/lib/marcas";
import { SERVICOS } from "@/lib/servicos";

export const metadata: Metadata = {
  title: "Serviços",
  description:
    "Conheça os serviços e soluções oferecidos pelas marcas do ecossistema Viver de Obra: construção e reformas de alto padrão, incorporação, locação de espaço profissional, eventos e capacitação.",
  alternates: { canonical: "/servicos" },
};

export default function Page() {
  return (
    <main className="wrap page">
      <header className="page-head">
        <p className="eyebrow">O que fazemos</p>
        <h1>Serviços</h1>
        <p>Conheça os serviços e soluções oferecidos pelas marcas do ecossistema Viver de Obra.</p>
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
                <small>Conheça a marca</small>
                <b>{marca.name}</b>
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="cta-bar" style={{ marginTop: 56 }}>
        <div>
          <h2>Como podemos ajudar você?</h2>
          <p>Conheça nossas soluções e encontre a que melhor atende às suas necessidades.</p>
        </div>
        <div className="cta-actions">
          <Link className="btn ink" href="/contato">
            Fale com nossa equipe <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
