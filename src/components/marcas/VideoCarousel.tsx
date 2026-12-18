"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { videoUrl, type MarcaVideo } from "@/lib/videos";

/**
 * Vídeos de um bloco da marca, em um formato (vertical 9:16 ou horizontal 16:9). Trilha com scroll-snap:
 * vertical mostra 2 por vez no desktop (1 com o seguinte aparecendo no celular); horizontal, 2 no desktop e 1 no celular.
 * Player nativo (controles, tela cheia, som), carregamento sob demanda e um vídeo por vez tocando.
 */
export function VideoCarousel({ videos, formato, label }: { videos: MarcaVideo[]; formato: "vertical" | "horizontal"; label: string }) {
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const total = videos.length;

  const slides = () => Array.from(track.current?.children ?? []) as HTMLElement[];

  const goTo = useCallback((i: number) => {
    const el = track.current;
    const target = slides()[Math.max(0, Math.min(total - 1, i))];
    if (!el || !target) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: target.offsetLeft - el.offsetLeft, behavior: reduce ? "auto" : "smooth" });
  }, [total]);

  const onScroll = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const left = el.scrollLeft + el.offsetLeft;
    let best = 0;
    let dist = Infinity;
    slides().forEach((s, i) => {
      const d = Math.abs(s.offsetLeft - left);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    setActive(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 ? total - 1 : best);
  }, [total]);

  // Um vídeo por vez: ao tocar um, pausa os demais.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onPlay = (e: Event) => {
      el.querySelectorAll("video").forEach((v) => {
        if (v !== e.target) v.pause();
      });
    };
    el.addEventListener("play", onPlay, true);
    return () => el.removeEventListener("play", onPlay, true);
  }, []);

  return (
    <div
      className={`vcar vcar-${formato}`}
      role="region"
      aria-roledescription="carrossel"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.target instanceof HTMLVideoElement) return; // setas controlam o player
        if (e.key === "ArrowRight") goTo(active + 1);
        else if (e.key === "ArrowLeft") goTo(active - 1);
      }}
    >
      <ul ref={track} className="vcar-track" onScroll={onScroll}>
        {videos.map((v, i) => (
          <li key={v.id} className="vcar-slide" role="group" aria-roledescription="slide" aria-label={`${i + 1} de ${total}`}>
            <div className="vcar-frame">
              <video
                controls
                playsInline
                preload={v.poster_path ? "none" : "metadata"}
                poster={v.poster_path ? videoUrl(v.poster_path) : undefined}
                src={v.poster_path ? videoUrl(v.path) : `${videoUrl(v.path)}#t=0.1`}
                aria-label={v.titulo}
              />
            </div>
            <p className="vcar-title">{v.titulo}</p>
            {v.descricao && <p className="vcar-desc">{v.descricao}</p>}
          </li>
        ))}
      </ul>
      {total > 1 && (
        <div className="ccar-bar">
          <div className="ccar-ctrl">
            <button type="button" className="ccar-btn" aria-label="Vídeo anterior" onClick={() => goTo(active - 1)}>
              ‹
            </button>
            <button type="button" className="ccar-btn" aria-label="Próximo vídeo" onClick={() => goTo(active + 1)}>
              ›
            </button>
          </div>
          <p className="ccar-count">
            {active + 1} / {total}
          </p>
        </div>
      )}
    </div>
  );
}
