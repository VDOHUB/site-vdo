import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ComoAtuamos, Diferenciais, Estrutura } from "@/components/marcas/MarcaExtras";
import { ClubExperiencias } from "@/components/marcas/ClubExperiencias";
import { CursosSection } from "@/components/marcas/CursosSection";
import { MarcaVideos } from "@/components/marcas/MarcaVideos";
import { MarcaMark } from "@/components/marcas/MarcaMark";
import { ImoveisAVenda, ObrasEmAndamento, ObrasRealizadas } from "@/components/obras/Portfolio";
import { ObraGridSkeleton } from "@/components/obras/ObraGridSkeleton";
import { getMarca, identificacaoFrase, MARCAS } from "@/lib/marcas";
import { jsonLdScript, marcaJsonLd } from "@/lib/seo";
import { SERVICOS } from "@/lib/servicos";
import { SITE } from "@/lib/site";

// Conteúdo 100% estático; slug desconhecido cai em notFound() (404). `instant = false` deixa a rota bloquear no servidor.
export const instant = false;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return MARCAS.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const m = getMarca(slug);
  if (!m) return { title: "Marca não encontrada", robots: { index: false } };
  return {
    title: m.name,
    description: `${m.lead} ${m.name} integra o ecossistema Viver de Obra.`,
    alternates: { canonical: `/marcas/${m.slug}` },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const m = getMarca(slug);
  if (!m) notFound();
  const servicos = SERVICOS.filter((s) => m.servicos.includes(s.id));
  const isWa = m.cta.href.includes("whatsapp.com");

  return (
    <main className="wrap page marca-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(marcaJsonLd(m)) }} />
      <nav aria-label="Navegação" className="crumbs">
        <Link href="/marcas">← Nossas marcas</Link>
      </nav>
      <header className="marca-head">
        <MarcaMark marca={m} size={84} />
        <div>
          <p className="eyebrow">Ecossistema Viver de Obra</p>
          <h1>{m.name}</h1>
          <p className="marca-lead">{m.lead}</p>
        </div>
      </header>

      <div className="marca-cols">
        <section aria-labelledby="sobre-marca">
          <h2 id="sobre-marca">Sobre a marca</h2>
          {m.sobre.split("\n\n").map((par) => (
            <p key={par} className="muted-text">
              {par}
            </p>
          ))}
        </section>
        <section aria-labelledby="areas-atuacao">
          <h2 id="areas-atuacao">Áreas de atuação</h2>
          <ul className="marca-list">
            {m.areas.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </section>
      </div>

      <aside className="marca-eco" aria-labelledby="ident-title">
        <p id="ident-title" className="marca-eco-tit">
          Identificação institucional
        </p>
        <p>{identificacaoFrase(m)}</p>
        {SITE.cnpj && <p className="marca-eco-cnpj">CNPJ: {SITE.cnpj}</p>}
      </aside>

      <section aria-labelledby="rel-servicos" style={{ marginTop: 40 }}>
        <h2 id="rel-servicos">Serviços relacionados</h2>
        <ul className="marca-links">
          {servicos.map((s) => (
            <li key={s.id}>
              <Link href={`/servicos#${s.id}`}>
                {s.titulo} <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
        {m.todasAreas && (
          <ul className="marca-links marca-links-all">
            <li>
              <Link href="/servicos">
                Conheça todas as nossas áreas de atuação <span aria-hidden="true">→</span>
              </Link>
            </li>
          </ul>
        )}
      </section>

      {(m.slug === "vdo-hub" || m.slug === "vdo-club" || m.slug === "vdo-incorporadora" || m.slug === "viver-de-obra-educacao") && (
        <Suspense fallback={null}>
          <MarcaVideos marca={m.slug} />
        </Suspense>
      )}

      {m.slug === "viver-de-obra-educacao" && (
        <Suspense fallback={null}>
          <CursosSection />
        </Suspense>
      )}

      {m.slug === "vdo-construtora" && (
        <>
          <Diferenciais />
          <section id="obras-realizadas" className="marca-sec" aria-labelledby="obras-realizadas-title">
            <p className="eyebrow">Nosso portfólio</p>
            <h2 id="obras-realizadas-title">A qualidade da nossa execução.</h2>
            <p className="muted-text">Obras que refletem nosso compromisso com a engenharia, a precisão e a atenção aos detalhes.</p>
            <Suspense fallback={<ObraGridSkeleton />}>
              <ObrasRealizadas />
            </Suspense>
          </section>
          <section id="etapas-construtivas" className="marca-sec" aria-labelledby="andamento-title">
            <h2 id="andamento-title">Etapas Construtivas</h2>
            <p className="muted-text">Acompanhe a evolução das nossas obras.</p>
            <Suspense fallback={<ObraGridSkeleton />}>
              <ObrasEmAndamento />
            </Suspense>
          </section>
        </>
      )}

      {m.slug === "vdo-incorporadora" && (
        <>
          <ComoAtuamos />
          <section id="imoveis" className="marca-sec" aria-labelledby="imoveis-title">
            <h2 id="imoveis-title">Imóveis à venda</h2>
            <p className="muted-text">Conheça nossos imóveis disponíveis para aquisição.</p>
            <Suspense fallback={<ObraGridSkeleton />}>
              <ImoveisAVenda />
            </Suspense>
          </section>
        </>
      )}

      {m.slug === "vdo-hub" && (
        <>
          <Estrutura />
          <Suspense fallback={null}>
            <ClubExperiencias marca="hub" />
          </Suspense>
        </>
      )}
      {m.slug === "vdo-club" && (
        <Suspense fallback={null}>
          <ClubExperiencias />
        </Suspense>
      )}

      <section className="cta-bar marca-access" aria-labelledby="acesso-title">
        <div>
          <h2 id="acesso-title">{m.cta.title}</h2>
          <p>{m.cta.text}</p>
        </div>
        {m.cta.external ? (
          <a className="btn ink" href={m.cta.href} target="_blank" rel="noopener noreferrer">
            {m.cta.label} <span aria-hidden="true">{isWa ? "→" : "↗"}</span>
          </a>
        ) : (
          <Link className="btn ink" href={m.cta.href}>
            {m.cta.label} <span aria-hidden="true">→</span>
          </Link>
        )}
      </section>
    </main>
  );
}
