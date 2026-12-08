import type { Metadata } from "next";
import { MarcaCard } from "@/components/marcas/MarcaCard";
import { MARCAS } from "@/lib/marcas";
import { jsonLdScript, marcasListJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Nossas marcas",
  description:
    "Diferentes áreas de atuação, conectadas pela mesma essência: Viver de Obra, VDO Construtora, VDO Incorporadora, VDO HUB, VDO CLUB e Viver de Obra Educação.",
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
          Diferentes áreas de atuação, conectadas pela mesma essência. Conheça as marcas, os serviços e as soluções
          que integram o ecossistema Viver de Obra.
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
