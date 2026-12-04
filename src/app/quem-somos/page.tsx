import type { Metadata } from "next";
import Link from "next/link";
import { VideoSection } from "@/components/home/VideoSection";
import { sociosFoto } from "@/lib/media";
import { aboutJsonLd, jsonLdScript } from "@/lib/seo";
import { SOCIOS } from "@/lib/socios";

export const metadata: Metadata = {
  title: "Quem somos",
  description:
    "A Viver de Obra é formada por Carlos Alberto Cordeiro de Oliveira e Caio Santos de Oliveira, sócios-administradores, com honestidade, transparência e compromisso do primeiro tijolo à entrega.",
  alternates: { canonical: "/quem-somos" },
};

const VALORES = ["Honestidade", "Transparência", "Compromisso"];

export default function Page() {
  return (
    <main className="wrap page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(aboutJsonLd()) }} />
      <div className="split">
        <div>
          <p className="eyebrow">Quem somos</p>
          <h1 className="split-title" style={{ maxWidth: "18ch" }}>
            Engenharia que cuida do cliente do começo ao fim.
          </h1>
          <p className="muted-text" style={{ marginBottom: 14 }}>
            A Viver de Obra é uma empresa formada por Carlos Alberto Cordeiro de Oliveira e Caio Santos de Oliveira,
            que atuam na administração e no desenvolvimento de projetos de construção, incorporação, arquitetura,
            educação e soluções relacionadas ao setor de obras.
          </p>
          <p className="muted-text" style={{ marginBottom: 14 }}>
            Somos uma empresa especializada em execução de obras, para quem quer um serviço de qualidade, com
            segurança e compromisso no prazo de entrega. Os dois sócios e uma vasta equipe de obra buscam entregar
            o melhor para os clientes, prezando sempre honestidade, transparência e compromisso durante todo o
            processo.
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

      <section aria-labelledby="socios-title" style={{ marginTop: 72 }}>
        <p className="eyebrow">Sócios-administradores</p>
        <h2 id="socios-title" className="sr-only">
          Sócios-administradores
        </h2>
        <p className="muted-text" style={{ marginBottom: 8 }}>
          Os dois sócios integram a administração da empresa.
        </p>
        <ul className="svc-grid socios-grid">
          {SOCIOS.map((s) => (
            <li key={s.nome} className="svc-card">
              <h3>{s.nome}</h3>
              {s.funcao && <p className="socio-funcao">{s.funcao}</p>}
              {s.bio && <p>{s.bio}</p>}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="marcas-link-title" style={{ marginTop: 72 }}>
        <div className="empty-panel">
          <div>
            <h2 id="marcas-link-title" style={{ fontSize: 24, marginBottom: 8 }}>
              Uma empresa, várias marcas.
            </h2>
            <p>Conheça as marcas do ecossistema Viver de Obra e o que cada uma faz.</p>
          </div>
          <Link className="btn pri" href="/marcas">
            Nossas marcas <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
