import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import Link from "next/link";
import { Suspense } from "react";
import { FeaturedObras } from "@/components/home/FeaturedObras";
import { Hero } from "@/components/home/Hero";
import { VideoSection } from "@/components/home/VideoSection";
import { ValuesMarquee } from "@/components/home/ValuesMarquee";
import { MarcaCard } from "@/components/marcas/MarcaCard";
import { ObraGridSkeleton } from "@/components/obras/ObraGridSkeleton";
import { MARCAS } from "@/lib/marcas";
import { sociosFoto } from "@/lib/media";
import { localBusinessJsonLd } from "@/lib/seo";
import { SITE } from "@/lib/site";

// Frescor dos dados: com `cacheComponents` o Next 16 proíbe `export const revalidate`
// (erro de build). As listas de obras usam cookies (createServerClient) e ficam dentro de
// <Suspense>, então rodam a cada requisição sobre a casca estática: edições do Adm aparecem
// na hora. Se um dia forem cacheadas com "use cache", usar cacheLife + revalidateTag no Adm.

const VALORES =["Honestidade", "Transparência", "Compromisso"];

export default function Home() {
  return (
    <main className="home">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd()).replace(/</g, "\\u003c") }}
      />
      <Hero />
      <VideoSection />
      <ValuesMarquee />

      <section className="band" aria-labelledby="destaques-title">
        <div className="wrap">
          <div className="shead">
            <div>
              <p className="eyebrow">Catálogo de Obras</p>
              <h2 id="destaques-title">Obras que falam por nós.</h2>
            </div>
            <Link className="btn" href="/catalogo">
              Ver todas <span aria-hidden="true">→</span>
            </Link>
          </div>
          <Suspense fallback={<ObraGridSkeleton />}>
            <FeaturedObras />
          </Suspense>
        </div>
      </section>

      <section className="band band-alt" aria-labelledby="marcas-title">
        <div className="wrap">
          <div className="shead">
            <div>
              <p className="eyebrow">Ecossistema Viver de Obra</p>
              <h2 id="marcas-title">Nossas marcas.</h2>
            </div>
            <p>Seis marcas, um mesmo grupo. Abra a que combina com o que você procura.</p>
          </div>
          <div className="marcas-grid">
            {MARCAS.map((m) => (
              <MarcaCard key={m.slug} marca={m} />
            ))}
          </div>
        </div>
      </section>

      <section className="band" aria-labelledby="sobre-title">
        <div className="wrap split">
          <div>
            <p className="eyebrow">Quem somos</p>
            <h2 id="sobre-title" className="split-title">
              Dois sócios. Uma equipe de obra inteira.
            </h2>
            <p className="muted-text">
              A Viver de Obra é formada por Carlos Alberto Cordeiro de Oliveira e Caio Santos de Oliveira,
              sócios-administradores, e conta com uma vasta equipe de obra.
            </p>
            <ul className="vals">
              {VALORES.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
            <Link className="btn" href="/quem-somos">
              Quem somos
            </Link>
          </div>
          <figure className="split-media">
            <picture>
              <source type="image/avif" srcSet={sociosFoto.avif.join(", ")} sizes="(max-width: 820px) 100vw, 560px" />
              <source type="image/webp" srcSet={sociosFoto.webp.join(", ")} sizes="(max-width: 820px) 100vw, 560px" />
              <img src={sociosFoto.fallback} width={sociosFoto.width} height={sociosFoto.height} alt={sociosFoto.alt} loading="lazy" decoding="async" />
            </picture>
          </figure>
        </div>
      </section>

      <section className="band band-tight" aria-labelledby="cta-title">
        <div className="wrap">
          <div className="cta-box">
            <div>
              <h2 id="cta-title">Vamos fazer obra sem dor de cabeça?</h2>
              <p>
                Conte o que você quer construir ou reformar. Respondemos de segunda a sábado, das 8h às 18h.
              </p>
            </div>
            <div className="cta-actions">
              <Link className="btn ink" href="/contato">
                Pedir orçamento
              </Link>
              <a
                className="btn ink-ghost"
                href={SITE.whatsappUrl("Olá! Vim pelo site e quero conversar sobre uma obra.")}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon className="wa-ico" /> Falar no WhatsApp <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
