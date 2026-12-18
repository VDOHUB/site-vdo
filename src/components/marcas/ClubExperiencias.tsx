import { ClubCarousel } from "@/components/marcas/ClubCarousel";
import { ALT_PADRAO, listClubFotos, type MarcaFotoSlug } from "@/lib/club-fotos";

const TEXTOS: Record<MarcaFotoSlug, { eyebrow: string; title: string; text: string; label: string }> = {
  club: {
    eyebrow: "Experiências VDO CLUB",
    title: "Nossos eventos e oficinas.",
    text: "Momentos de conexão, aprendizado e troca de experiências.",
    label: "Fotos dos eventos e oficinas do VDO CLUB",
  },
  hub: {
    eyebrow: "Espaço VDO HUB",
    title: "Conheça nossa estrutura.",
    text: "Sofisticação, privacidade e conforto em cada detalhe.",
    label: "Fotos do espaço do VDO HUB",
  },
};

/** Carrossel de fotos de uma marca (CLUB ou HUB), vindo do Adm. Sem fotos publicadas, a seção não aparece. */
export async function ClubExperiencias({ marca = "club" }: { marca?: MarcaFotoSlug }) {
  const fotos = await listClubFotos(marca);
  if (fotos.length === 0) return null;
  const t = TEXTOS[marca];
  return (
    <section className="marca-sec" aria-labelledby={`fotos-${marca}-title`}>
      <p className="eyebrow">{t.eyebrow}</p>
      <h2 id={`fotos-${marca}-title`}>{t.title}</h2>
      <p className="muted-text">{t.text}</p>
      <ClubCarousel label={t.label} fotos={fotos.map((f) => ({ path: f.path, alt: f.alt?.trim() || ALT_PADRAO[marca] }))} />
    </section>
  );
}
