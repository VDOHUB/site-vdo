import { photoUrl } from "./photo";
import type { HeroSlide } from "./media";
import { SEED_HERO_SLIDES } from "./media";
import type { Foto } from "./types";

export const HERO_SLIDE_COUNT = 6;

/**
 * Slides do topo a partir das fotos das obras entregues: uma foto por obra por rodada
 * (capas primeiro), até 6, repetindo o conjunto se houver menos. Sem fotos, usa as fotos-semente.
 */
export function buildHeroSlides(obras: { fotos: Pick<Foto, "path">[] }[]): HeroSlide[] {
  const pool: HeroSlide[] = [];
  const maxRounds = Math.max(0, ...obras.map((o) => o.fotos.length));
  for (let round = 0; round < maxRounds && pool.length < HERO_SLIDE_COUNT; round++) {
    for (const o of obras) {
      const f = o.fotos[round];
      if (!f || pool.length >= HERO_SLIDE_COUNT) continue;
      const webp = photoUrl(f.path, 1600);
      // Fotos-semente têm variante avif ao lado; uploads do Adm ficam só com a original.
      pool.push({ webp, avif: /\.webp$/.test(webp) && !webp.startsWith("http") ? webp.replace(/\.webp$/, ".avif") : null });
    }
  }
  if (pool.length === 0) return SEED_HERO_SLIDES;
  if (pool.length === 1) return pool;
  return Array.from({ length: HERO_SLIDE_COUNT }, (_, i) => pool[i % pool.length]);
}
