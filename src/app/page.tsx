import { Suspense } from "react";
import { Hero } from "@/components/home/Hero";
import { buildHeroSlides } from "@/lib/hero-slides";
import { listObras } from "@/lib/obras";
import { jsonLdScript, localBusinessJsonLd } from "@/lib/seo";

// A Home é só o topo, em uma tela. As fotos do slideshow vêm das obras entregues (por requisição,
// sob Suspense); enquanto isso, e sem banco, o topo usa as fotos-semente (1º slide = LCP no HTML).

async function DynamicHero() {
  const obras = await listObras({ status: ["pronta"], withFotos: true });
  return <Hero slides={buildHeroSlides(obras)} />;
}

export default function Home() {
  return (
    <main className="home">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(localBusinessJsonLd()) }} />
      <Suspense fallback={<Hero />}>
        <DynamicHero />
      </Suspense>
    </main>
  );
}
