import Link from "next/link";
import { HERO_SLIDE_SECONDS, SEED_HERO_SLIDES, type HeroSlide } from "@/lib/media";
import { SITE } from "@/lib/site";
import { HeroSlides } from "./HeroSlides";

const TITLE = "Alto padrão além do que se vê.";

/**
 * Home inteira: slideshow em tela cheia (fotos das obras entregues, em fade infinito) com um
 * escurecimento sempre presente atrás do texto e uma camada de tom que alterna entre escuro e claro.
 */
export function Hero({ slides = SEED_HERO_SLIDES }: { slides?: HeroSlide[] }) {
  const first = slides[0];
  const single = slides.length === 1;
  return (
    <section className="hero" aria-labelledby="hero-title" style={{ ["--slide-s" as string]: `${HERO_SLIDE_SECONDS}s` }}>
      <div className="hero-media" aria-hidden="true">
        {/* 1º slide = LCP: no HTML, prioridade alta. Os outros chegam depois do load (HeroSlides). */}
        <picture className="hero-slide is-first" style={single ? { animation: "none", opacity: 1 } : { animationDelay: "-1.2s" }}>
          {first.avif && <source type="image/avif" srcSet={first.avif} />}
          <img src={first.webp} alt="" width={1600} height={1067} fetchPriority="high" decoding="async" />
        </picture>
        {!single && <HeroSlides slides={slides.slice(1)} />}
      </div>
      <div className="hero-scrim" aria-hidden="true" />
      <div className="hero-tone" aria-hidden="true" />

      <div className="hero-content">
        <p className="eyebrow hero-in">Construtora boutique · Anápolis, GO</p>
        <h1 id="hero-title" className="hero-title" aria-label={TITLE}>
          {TITLE.split(" ").map((w, i) => (
            <span key={i}>
              <span className="hero-word" style={{ animationDelay: `${i * 0.06}s` }}>
                {w}
              </span>{" "}
            </span>
          ))}
        </h1>
        <p className="hero-lead hero-in">
          A qualidade de uma obra começa muito antes do acabamento. Trabalhamos com planejamento, controle técnico e
          cuidado em cada etapa, do que fica escondido ao que torna cada projeto único.
        </p>
        <div className="hero-cta hero-in">
          <Link className="btn pri" href="/marcas/vdo-construtora">
            Conheça nossas obras <span aria-hidden="true">→</span>
          </Link>
          <Link className="btn ghost" href="/contato">
            Fale com a nossa equipe
          </Link>
        </div>
      </div>
      {(SITE.razaoSocial || SITE.cnpj) && (
        <p className="hero-legal">
          © {[SITE.razaoSocial, SITE.cnpj && `CNPJ ${SITE.cnpj}`].filter(Boolean).join(" · ")}
        </p>
      )}
    </section>
  );
}
