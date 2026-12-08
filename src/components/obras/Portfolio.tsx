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
          <b>A engenharia acontece todos os dias.</b>
          <p>Acompanhe a rotina dos nossos canteiros, os processos construtivos e os detalhes da execução em nosso Instagram.</p>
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
          <b>Acompanhe nossos próximos empreendimentos.</b>
          <p>No momento, não temos unidades disponíveis. Fale com nossa equipe para saber mais.</p>
        </div>
        <a
          className="btn pri"
          href={SITE.whatsappUrl("Olá, quero saber dos próximos imóveis à venda")}
          target="_blank"
          rel="noopener noreferrer"
        >
          Fale com nossa equipe <span aria-hidden="true">↗</span>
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

