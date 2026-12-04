import type { Metadata } from "next";
import { MarcaCard } from "@/components/marcas/MarcaCard";
import { MARCAS } from "@/lib/marcas";
import { jsonLdScript, marcasListJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Nossas marcas",
  description:
    "As marcas do ecossistema Viver de Obra: Viver de Obra, VDO Construtora, VDO Incorporadora, VDO Hub, VDO Club e Viver de Obra Educação. Veja o que cada uma faz.",
  alternates: { canonical: "/marcas" },
};

export default function Page() {
  return (
    <main className="wrap page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(marcasListJsonLd(MARCAS)) }} />
      <header className="page-head">
        <p className="eyebrow">Ecossistema Viver de Obra</p>
        <h1>Nossas marcas</h1>
        <p>
          Todas as marcas abaixo fazem parte do ecossistema Viver de Obra e são operadas por Carlos Alberto
          Cordeiro de Oliveira e Caio Santos de Oliveira. Cada uma tem a sua finalidade; abra a página da marca para
          ver o que ela faz e como acessar.
        </p>
      </header>
      <div className="marcas-grid">
        {MARCAS.map((m) => (
          <MarcaCard key={m.slug} marca={m} />
        ))}
      </div>
    </main>
  );
}
