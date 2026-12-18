import { VideoCarousel } from "@/components/marcas/VideoCarousel";
import { listMarcaVideos } from "@/lib/marca-videos";
import { blocoDeMarca, type VideoMarca } from "@/lib/videos";

/** Bloco de vídeos de uma marca, com o título do cliente. Sem vídeos publicados, nada é renderizado. */
export async function MarcaVideos({ marca }: { marca: VideoMarca }) {
  const bloco = blocoDeMarca(marca);
  if (!bloco) return null;
  const videos = (await listMarcaVideos(marca)).filter((v) => v.bloco === bloco.bloco);
  if (videos.length === 0) return null;
  const horizontais = videos.filter((v) => v.formato === "horizontal");
  const verticais = videos.filter((v) => v.formato === "vertical");
  return (
    <section className="marca-sec" aria-labelledby={`videos-${bloco.bloco}`}>
      <h2 id={`videos-${bloco.bloco}`}>{bloco.titulo}</h2>
      {horizontais.length > 0 && <VideoCarousel videos={horizontais} formato="horizontal" label={`${bloco.titulo}: vídeos horizontais`} />}
      {verticais.length > 0 && <VideoCarousel videos={verticais} formato="vertical" label={`${bloco.titulo}: vídeos verticais`} />}
    </section>
  );
}
