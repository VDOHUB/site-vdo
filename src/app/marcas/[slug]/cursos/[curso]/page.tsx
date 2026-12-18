import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { CURSOS_MARCA, getCurso as fetchCurso } from "@/lib/cursos";
import { photoUrl } from "@/lib/photo";
import { cursoJsonLd, jsonLdScript } from "@/lib/seo";
import { SITE } from "@/lib/site";

const getCurso = cache(fetchCurso);

// Conteúdo vem do banco por requisição; slug desconhecido usa notFound().
export const instant = false;

type Props = { params: Promise<{ slug: string; curso: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, curso } = await params;
  const c = slug === CURSOS_MARCA ? await getCurso(curso) : null;
  if (!c) return { title: "Curso não encontrado", robots: { index: false } };
  return {
    title: `${c.nome} | Viver de Obra Educação`,
    description: (c.descricao || c.detalhes || `Conheça o curso ${c.nome}, da Viver de Obra Educação.`).slice(0, 160),
    alternates: { canonical: `/marcas/${CURSOS_MARCA}/cursos/${c.slug}` },
    ...(c.capa_path ? { openGraph: { images: [photoUrl(c.capa_path, 1600)] } } : {}),
  };
}

async function Detalhe({ params }: Props) {
  const { slug, curso } = await params;
  if (slug !== CURSOS_MARCA) notFound();
  const c = await getCurso(curso);
  if (!c) notFound();
  const wa = SITE.whatsappUrl(`Olá! Tenho interesse no curso “${c.nome}” da Viver de Obra Educação.`);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(cursoJsonLd(c)) }} />
      <nav aria-label="Navegação" className="crumbs">
        <Link href={`/marcas/${CURSOS_MARCA}`}>← Viver de Obra Educação</Link>
      </nav>
      <header className="page-head">
        <p className="eyebrow">Curso</p>
        <h1>{c.nome}</h1>
        {c.descricao && <p>{c.descricao}</p>}
      </header>
      {c.capa_path && (
        <div className="curso-hero">
          <Image src={photoUrl(c.capa_path, 1600)} alt={`Capa do curso ${c.nome}`} fill unoptimized sizes="(max-width: 1200px) 100vw, 1150px" priority />
        </div>
      )}
      {c.detalhes && (
        <section aria-labelledby="curso-info" className="marca-sec">
          <h2 id="curso-info">Mais informações</h2>
          <p className="curso-detalhes">{c.detalhes}</p>
        </section>
      )}
      <section className="cta-bar" aria-labelledby="curso-contato">
        <div>
          <h2 id="curso-contato">Quer fazer este curso?</h2>
          <p>Fale com nossa equipe para saber mais e adquirir.</p>
        </div>
        <div className="cta-actions">
          <a className="btn ink" href={wa} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="wa-ico" /> Fale com nossa equipe <span aria-hidden="true">↗</span>
          </a>
          <Link className="btn ghost" href="/contato">
            Enviar mensagem
          </Link>
        </div>
      </section>
    </>
  );
}

export default function Page(props: Props) {
  return (
    <main className="wrap page marca-page">
      <Suspense fallback={<p role="status">Carregando curso…</p>}>
        <Detalhe {...props} />
      </Suspense>
    </main>
  );
}
