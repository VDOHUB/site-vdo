"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Lightbox } from "@/components/obras/Gallery";
import { photoUrl } from "@/lib/photo";

type Slide = { path: string; alt: string };

const INTERVAL_MS = 5000;

/**
 * Carrossel leve: trilha com scroll-snap (arrastar/deslizar no toque funciona nativamente),
 * botões, contador e pontos, setas do teclado e rotação automática a cada 5 s.
 * A rotação pausa com mouse/foco/toque, com a aba oculta ou fora da tela, e nem liga
 * com prefers-reduced-motion ou economia de dados. Clicar numa foto abre a galeria ampliada.
 */
export function ClubCarousel({ fotos, label = "Fotos dos eventos e oficinas do VDO CLUB" }: { fotos: Slide[]; label?: string }) {
  const total = fotos.length;
  const track = useRef<HTMLUListElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [touch, setTouch] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [visible, setVisible] = useState(true);
  const [userPaused, setUserPaused] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const touchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const slideEls = () => Array.from(track.current?.children ?? []) as HTMLElement[];

  const goTo = useCallback((i: number, smooth = true) => {
    const el = track.current;
    const target = slideEls()[((i % total) + total) % total];
    if (!el || !target) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: target.offsetLeft - el.offsetLeft, behavior: smooth && !reduce ? "smooth" : "auto" });
  }, [total]);

  // Slide mais próximo do início da trilha = ativo.
  const onScroll = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const left = el.scrollLeft + el.offsetLeft;
    let best = 0;
    let dist = Infinity;
    slideEls().forEach((s, i) => {
      const d = Math.abs(s.offsetLeft - left);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    setActive(best);
    // No fim da trilha o último slide pode não alcançar o início: marca o último.
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 2) setActive(total - 1);
  }, [total]);

  // Rotação automática só quando o usuário aceita movimento e não há economia de dados.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    const update = () => setAllowed(!reduce.matches && !nav.connection?.saveData && total > 1);
    update();
    reduce.addEventListener("change", update);
    return () => reduce.removeEventListener("change", update);
  }, [total]);

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const playing = allowed && !userPaused && !hover && !focus && !touch && !hidden && visible && lightbox === null;

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      const el = track.current;
      const atEnd = el ? el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 : false;
      goTo(atEnd ? 0 : active + 1);
    }, INTERVAL_MS);
    return () => clearInterval(id);
  }, [playing, active, goTo]);

  useEffect(() => () => {
    if (touchTimer.current) clearTimeout(touchTimer.current);
  }, []);

  const step = useCallback((d: number) => setLightbox((i) => (i === null ? i : (i + d + total) % total)), [total]);
  const closeLightbox = useCallback(() => {
    setLightbox(null);
    trigger.current?.focus();
  }, []);

  return (
    <div
      ref={root}
      className="ccar"
      role="region"
      aria-roledescription="carrossel"
      aria-label={label}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocus(false);
      }}
      onTouchStart={() => {
        if (touchTimer.current) clearTimeout(touchTimer.current);
        setTouch(true);
      }}
      onTouchEnd={() => {
        touchTimer.current = setTimeout(() => setTouch(false), 8000);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          goTo(active + 1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          goTo(active - 1);
        }
      }}
    >
      <ul ref={track} className="ccar-track" onScroll={onScroll}>
        {fotos.map((f, i) => (
          <li key={f.path} className="ccar-slide" role="group" aria-roledescription="slide" aria-label={`${i + 1} de ${total}`}>
            <button
              type="button"
              className="ccar-photo"
              aria-label={`Ampliar foto ${i + 1} de ${total}: ${f.alt}`}
              onClick={(e) => {
                trigger.current = e.currentTarget;
                setLightbox(i);
              }}
            >
              <Image
                src={photoUrl(f.path, 800)}
                alt=""
                fill
                unoptimized
                sizes="(max-width: 720px) 82vw, (max-width: 1100px) 48vw, 380px"
                loading={i < 2 ? "eager" : "lazy"}
              />
            </button>
          </li>
        ))}
      </ul>

      {total > 1 && (
        <div className="ccar-bar">
          <div className="ccar-ctrl">
            <button type="button" className="ccar-btn" aria-label="Foto anterior" onClick={() => goTo(active - 1)}>
              ‹
            </button>
            <button type="button" className="ccar-btn" aria-label="Próxima foto" onClick={() => goTo(active + 1)}>
              ›
            </button>
            {allowed && (
              <button type="button" className="ccar-btn ccar-pp" aria-pressed={userPaused} onClick={() => setUserPaused((p) => !p)}>
                {userPaused ? "Retomar" : "Pausar"}
              </button>
            )}
          </div>
          <p className="ccar-count" aria-live="off">
            {active + 1} / {total}
          </p>
          {total <= 12 && (
            <div className="ccar-dots" aria-hidden="true">
              {fotos.map((f, i) => (
                <button key={f.path} type="button" tabIndex={-1} className={i === active ? "on" : undefined} onClick={() => goTo(i)} />
              ))}
            </div>
          )}
        </div>
      )}

      {lightbox !== null && <Lightbox fotos={fotos} index={lightbox} onClose={closeLightbox} onStep={step} />}
    </div>
  );
}
