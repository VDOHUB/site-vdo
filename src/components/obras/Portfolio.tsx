import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { CatalogoGrid } from "@/components/obras/CatalogoGrid";
import { ImovelCard } from "@/components/obras/ImovelCard";
import { ObraCard } from "@/components/obras/ObraCard";
import { listObras } from "@/lib/obras";
import { SITE } from "@/lib/site";

/** Obras realizadas (status pronta): grade com filtro por tipo. */
export async function ObrasRealizadas() {
  const obras = await listObras({ status: ["pronta"], withFotos: true });
  return <CatalogoGrid obras={obras} />;
}

/** Obras em andamento, com estado vazio. */
export async function ObrasEmAndamento() {
  const obras = await listObras({ status: ["em_andamento"], withFotos: true });
  if (obras.length === 0) {
    return (
      <div className="empty-panel">
        <div>
          <b>Nenhuma obra em andamento publicada agora.</b>
          <p>O dia a dia dos canteiros sai primeiro no Instagram. Quando uma obra entrar aqui, você acompanha o avanço dela.</p>
        </div>
        <a className="btn" href={SITE.social.instagram} target="_blank" rel="noopener noreferrer">
          Ver no Instagram <span aria-hidden="true">↗</span>
        </a>
      </div>
    );
  }
  return (
    <div className="obra-grid">
      {obras.map((o) => (
        <ObraCard key={o.id} obra={o} />
      ))}
    </div>
  );
}

/** Imóveis à venda (e vendidos, com faixa), cada um com a sua página. */
export async function ImoveisAVenda() {
  const obras = await listObras({ status: ["a_venda", "vendido"], withFotos: true });
  if (obras.length === 0) {
    return (
      <div className="empty-panel">
        <div>
          <b>Nenhum imóvel à venda no momento.</b>
          <p>Novos imóveis entram aqui assim que ficam disponíveis. Fale com a gente para saber em primeira mão.</p>
        </div>
        <a
          className="btn pri"
          href={SITE.whatsappUrl("Olá, quero saber dos próximos imóveis à venda")}
          target="_blank"
          rel="noopener noreferrer"
        >
          <WhatsAppIcon className="wa-ico" /> Falar no WhatsApp <span aria-hidden="true">↗</span>
        </a>
      </div>
    );
  }
  // À venda primeiro, vendidos depois (ordem original preservada dentro de cada grupo).
  const ordenadas = [...obras.filter((o) => o.status === "a_venda"), ...obras.filter((o) => o.status === "vendido")];
  return (
    <div className="obra-grid">
      {ordenadas.map((o) => (
        <ImovelCard key={o.id} obra={o} />
      ))}
    </div>
  );
}

