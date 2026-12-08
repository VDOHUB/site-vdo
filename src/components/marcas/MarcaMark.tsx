import Image from "next/image";
import type { Marca } from "@/lib/marcas";

/**
 * Logo da marca dentro de um quadro único (mesma proporção e cantos para todas as marcas).
 * Sem logo oficial, a marca tipográfica ocupa o mesmo quadro.
 */
export function MarcaMark({ marca, decorative = false, size = 56 }: { marca: Marca; decorative?: boolean; size?: number }) {
  const frame = { height: size, width: Math.round(size * 1.875) };
  if (marca.logo) {
    return (
      <span className="mark-frame" style={frame}>
        <Image
          src={marca.logo.src}
          alt={decorative ? "" : marca.name}
          width={marca.logo.width}
          height={marca.logo.height}
          className={`mark-img mark-${marca.logo.fit}`}
          sizes={`${frame.width * 2}px`}
        />
      </span>
    );
  }
  return (
    <span className="mark-frame mark-tile" style={frame} {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": marca.name })}>
      <b>{marca.wordmark.top}</b>
      <i>{marca.wordmark.bottom}</i>
    </span>
  );
}
