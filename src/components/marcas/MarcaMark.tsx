import Image from "next/image";
import type { Marca } from "@/lib/marcas";

/** Logo da marca; sem logo oficial, marca tipográfica no mesmo estilo (placa escura, amarelo e creme). */
export function MarcaMark({ marca, decorative = false, size = 56 }: { marca: Marca; decorative?: boolean; size?: number }) {
  if (marca.logo) {
    return (
      <Image
        src={marca.logo.src}
        alt={decorative ? "" : marca.name}
        width={marca.logo.width}
        height={marca.logo.height}
        className="mark-logo"
        style={{ height: size, width: "auto" }}
        sizes={`${Math.round(size * 1.9)}px`}
      />
    );
  }
  return (
    <span className="mark-tile" style={{ height: size }} {...(decorative ? { "aria-hidden": true } : {})}>
      <b>{marca.wordmark.top}</b>
      <i>{marca.wordmark.bottom}</i>
    </span>
  );
}
