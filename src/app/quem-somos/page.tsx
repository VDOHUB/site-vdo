import type { Metadata } from "next";
import Link from "next/link";
import { VideoSection } from "@/components/home/VideoSection";
import { sociosFoto } from "@/lib/media";
import { aboutJsonLd, jsonLdScript } from "@/lib/seo";
import { SOCIOS } from "@/lib/socios";

export const metadata: Metadata = {
  title: "Quem somos",
  description:
    "A Viver de Obra é liderada pelos engenheiros civis Carlos Alberto Cordeiro de Oliveira e Caio Santos de Oliveira, que unem conhecimento técnico, gestão e visão empreendedora em diferentes áreas do setor da construção civil.",
  alternates: { canonical: "/quem-somos" },
};

const VALORES = ["Honestidade", "Transparência", "Compromisso"];

export default function Page() {
  return (
    <main className="wrap page qs-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(aboutJsonLd()) }} />
      <div className="split">
        <div>
          <p className="eyebrow">Quem somos</p>
          <h1 className="qs-title">Nossa essência está na forma de construir.</h1>
          <p className="muted-text" style={{ marginBottom: 12 }}>
            A Viver de Obra é liderada pelos engenheiros civis Carlos Alberto Cordeiro de Oliveira e Caio Santos de
            Oliveira, que unem conhecimento técnico, gestão e visão empreendedora em diferentes áreas do setor da
            construção civil.
          </p>
          <p className="muted-text" style={{ marginBottom: 12 }}>
            Especializados na execução de obras de alto padrão, acreditamos que a qualidade começa no planejamento e se
            reflete em cada detalhe da execução. Nossa metodologia valoriza a transparência, a precisão técnica e a
            tranquilidade do cliente, desde a análise dos projetos até o pós-venda.
          </p>
          <ul className="vals">
            {VALORES.map((v) => (
              <li key={v}>{v}</li>
            ))}
          </ul>
        </div>
        <figure className="split-media">
          <picture>
            <source type="image/avif" srcSet={sociosFoto.avif.join(", ")} sizes="(max-width: 820px) 100vw, 560px" />
            <source type="image/webp" srcSet={sociosFoto.webp.join(", ")} sizes="(max-width: 820px) 100vw, 560px" />
            <img src={sociosFoto.fallback} width={sociosFoto.width} height={sociosFoto.height} alt={sociosFoto.alt} fetchPriority="high" decoding="async" />
          </picture>
        </figure>
      </div>

      <VideoSection />

      <section aria-labelledby="socios-title" className="socios-sec">
        <p className="eyebrow" id="socios-title">
          Sócios-administradores
        </p>
        <p className="socios-lead">Engenharia, gestão e visão empreendedora na liderança da Viver de Obra.</p>
        <ul className="socios-grid">
          {SOCIOS.map((s) => (
            <li key={s.nome} className="socio-card">
              <h3>{s.nome}</h3>
              <p className="socio-funcao">{s.funcao}</p>
              <p className="socio-atuacao">{s.atuacao}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="marcas-link-title" style={{ marginTop: 56 }}>
        <div className="empty-panel">
          <div>
            <h2 id="marcas-link-title" style={{ fontSize: 24, marginBottom: 8 }}>
              Diferentes marcas. Uma mesma essência.
            </h2>
            <p>Conheça nossas marcas e as iniciativas que ampliam nossa atuação no setor da construção civil.</p>
          </div>
          <Link className="btn pri" href="/marcas">
            Nossas marcas <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
