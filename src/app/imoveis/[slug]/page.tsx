import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { cache, Suspense } from "react";
import { Gallery } from "@/components/obras/Gallery";
import { VendidoRibbon } from "@/components/obras/VendidoRibbon";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { imovelContactHref, imovelFicha, imovelPreco } from "@/lib/obra-view";
import { getObra as fetchObra } from "@/lib/obras";
import { photoUrl } from "@/lib/photo";
import { jsonLdScript, imovelJsonLd } from "@/lib/seo";

// Uma consulta por requisição, compartilhada entre generateMetadata e a página.
const getObra = cache(fetchObra);

// Conteúdo vem do banco por requisição; o 404 de slug desconhecido usa notFound().
export const instant = false;

type Props = { params: Promise<{ slug: string }> };

const isImovel = (s: string) => s === "a_venda" || s === "vendido";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const o = await getObra(slug);
  if (!o || !isImovel(o.status)) return { title: "Imóvel não encontrado", robots: { index: false } };
  const cover = o.fotos[0];
  return {
    title: o.titulo,
    description: (o.descricao || `${o.titulo} à venda em ${o.local || "Anápolis, GO"}, com ficha completa e contato por WhatsApp.`).slice(0, 160),
    alternates: { canonical: `/imoveis/${o.slug}` },
    ...(cover ? { openGraph: { images: [photoUrl(cover.path, 1600)] } } : {}),
  };
}

async function Detalhe({ params }: Props) {
  const { slug } = await params;
  const o = await getObra(slug);
  if (!o) notFound();
  // Obras (não imóveis) ficam no catálogo.
  if (!isImovel(o.status)) permanentRedirect(`/catalogo/${o.slug}`);

  const ficha = imovelFicha(o);
  const href = imovelContactHref(o);
  const sold = o.status === "vendido";
  const diferenciais = o.diferenciais ?? [];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(imovelJsonLd(o)) }} />
      <nav aria-label="Navegação" className="crumbs">
        <Link href="/marcas/vdo-incorporadora#imoveis">← VDO Incorporadora</Link>
      </nav>
      <header className="page-head imovel-head">
        <p className="eyebrow">{sold ? "Vendido" : "À venda"}</p>
        <h1>{o.titulo}</h1>
        {(o.bairro || o.local) && <p>{[o.bairro, o.local].filter(Boolean).join(" · ")}</p>}
      </header>

      <div className="imovel-page">
        <div className="imovel-gallery">
          {sold && <VendidoRibbon />}
          <Gallery fotos={o.fotos} />
        </div>
        <aside className="imovel-side" aria-label="Resumo do imóvel">
          <p className="imovel-side-preco">{imovelPreco(o.preco)}</p>
          {sold ? (
            <p className="imovel-side-status">Este imóvel já foi vendido.</p>
          ) : (
            href && (
              <a className="btn pri" href={href} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="wa-ico" /> Tenho interesse <span aria-hidden="true">↗</span>
              </a>
            )
          )}
          {ficha.length > 0 && (
            <dl className="imovel-ficha-dl">
              {ficha.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </aside>
      </div>

      {(o.descricao || diferenciais.length > 0) && (
        <section className="imovel-desc" aria-labelledby="sobre-imovel">
          <h2 id="sobre-imovel">Sobre o imóvel</h2>
          {o.descricao && <p className="obra-desc">{o.descricao}</p>}
          {diferenciais.length > 0 && (
            <>
              <h3>Diferenciais</h3>
              <ul className="imovel-tags">
                {diferenciais.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}
    </>
  );
}

export default function Page(props: Props) {
  return (
    <main className="wrap page">
      <Suspense fallback={<p role="status">Carregando imóvel…</p>}>
        <Detalhe {...props} />
      </Suspense>
    </main>
  );
}
