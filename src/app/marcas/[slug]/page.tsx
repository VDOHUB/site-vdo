import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ImoveisAVenda, ObrasEmAndamento, ObrasRealizadas } from "@/components/obras/Portfolio";
import { ObraGridSkeleton } from "@/components/obras/ObraGridSkeleton";
import { MarcaMark } from "@/components/marcas/MarcaMark";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { ecossistemaFrase, getMarca, MARCAS } from "@/lib/marcas";
import { jsonLdScript, marcaJsonLd } from "@/lib/seo";
import { SERVICOS } from "@/lib/servicos";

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
    description: `${m.short} ${m.name} integra o ecossistema Viver de Obra.`,
    alternates: { canonical: `/marcas/${m.slug}` },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const m = getMarca(slug);
  if (!m) notFound();
  const servicos = SERVICOS.filter((s) => m.servicos.includes(s.id));
  const isWa = m.access.href.includes("whatsapp.com");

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
          <p className="marca-lead">{m.short}</p>
        </div>
      </header>

      <div className="marca-cols">
        <section aria-labelledby="o-que-e">
          <h2 id="o-que-e">O que é</h2>
          {m.about.map((p) => (
            <p key={p} className="muted-text">
              {p}
            </p>
          ))}
        </section>
        <section aria-labelledby="o-que-faz">
          <h2 id="o-que-faz">O que faz</h2>
          <ul className="marca-list">
            {m.does.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </section>
      </div>

      <p className="marca-eco">{ecossistemaFrase(m)}</p>

      {servicos.length > 0 && (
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
        </section>
      )}

      {m.slug === "vdo-construtora" && (
        <>
          <section id="obras-realizadas" className="marca-sec" aria-labelledby="obras-realizadas-title">
            <h2 id="obras-realizadas-title">Obras realizadas</h2>
            <p className="muted-text">Catálogo de obras entregues. Filtre por tipo e abra para ver a galeria completa.</p>
            <Suspense fallback={<ObraGridSkeleton />}>
              <ObrasRealizadas />
            </Suspense>
          </section>
          <section id="andamento" className="marca-sec" aria-labelledby="andamento-title">
            <h2 id="andamento-title">Obras em andamento</h2>
            <p className="muted-text">Obras em execução e o quanto cada uma já avançou.</p>
            <Suspense fallback={<ObraGridSkeleton />}>
              <ObrasEmAndamento />
            </Suspense>
          </section>
        </>
      )}

      {m.slug === "vdo-incorporadora" && (
        <section id="imoveis" className="marca-sec" aria-labelledby="imoveis-title">
          <h2 id="imoveis-title">Imóveis à venda</h2>
          <p className="muted-text">Cada imóvel tem a sua página, com fotos, ficha completa e contato direto por WhatsApp.</p>
          <Suspense fallback={<ObraGridSkeleton />}>
            <ImoveisAVenda />
          </Suspense>
        </section>
      )}

      <section className="cta-box marca-access" aria-labelledby="acesso-title">
        <div>
          <h2 id="acesso-title">Acesse {m.name}</h2>
          <p>{m.access.meta}</p>
        </div>
        <div className="cta-actions">
          {m.access.external ? (
            <a className="btn ink" href={m.access.href} target="_blank" rel="noopener noreferrer">
              {isWa && <WhatsAppIcon className="wa-ico" />} {m.access.label} <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <Link className="btn ink" href={m.access.href}>
              {m.access.label} <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
      </section>
    </main>
  );
}
