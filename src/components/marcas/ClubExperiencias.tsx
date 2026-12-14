import { ClubCarousel } from "@/components/marcas/ClubCarousel";
import { CLUB_ALT_PADRAO, listClubFotos } from "@/lib/club-fotos";

/** "Experiências VDO CLUB": carrossel com as fotos do Adm. Sem fotos publicadas, a seção não aparece. */
export async function ClubExperiencias() {
  const fotos = await listClubFotos();
  if (fotos.length === 0) return null;
  return (
    <section className="marca-sec" aria-labelledby="exp-title">
      <p className="eyebrow">Experiências VDO CLUB</p>
      <h2 id="exp-title">Nossos eventos e oficinas.</h2>
      <p className="muted-text">Momentos de conexão, aprendizado e troca de experiências.</p>
      <ClubCarousel fotos={fotos.map((f) => ({ path: f.path, alt: f.alt?.trim() || CLUB_ALT_PADRAO }))} />
    </section>
  );
}
