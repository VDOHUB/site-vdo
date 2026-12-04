import { EcosystemCard } from "@/components/home/EcosystemCard";
import type { Marca } from "@/lib/marcas";
import { MarcaMark } from "./MarcaMark";

/** Card de marca com link para a página própria. */
export function MarcaCard({ marca }: { marca: Marca }) {
  return (
    <EcosystemCard
      title={marca.name}
      text={marca.short}
      href={`/marcas/${marca.slug}`}
      mark={<MarcaMark marca={marca} decorative />}
      meta="Conhecer a marca"
      action="Abrir"
    />
  );
}
