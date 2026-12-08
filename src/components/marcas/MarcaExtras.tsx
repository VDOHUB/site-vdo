import type { ReactNode } from "react";

const ico = (d: ReactNode) => (
  <svg className="xi" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);

const ICONS = {
  building: ico(<><path d="M4 21V8l7-4v17" /><path d="M11 21V10l9 4v7" /><path d="M2 21h20" /><path d="M7 11h1M7 14h1M7 17h1M15 16h1M15 19h1" /></>),
  clipboard: ico(<><rect x="6" y="4" width="12" height="17" rx="2" /><path d="M9 4h6v3H9z" /><path d="M9 12h6M9 16h4" /></>),
  shield: ico(<><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" /><path d="M9 12l2 2 4-4" /></>),
  handshake: ico(<><path d="M3 11l4-4 4 2 3-2 4 4" /><path d="M3 11l5 6a2 2 0 003 0M21 11l-5 6a2 2 0 01-3 0" /></>),
  helmet: ico(<><path d="M4 16a8 8 0 0116 0" /><path d="M2 16h20v2H2z" /><path d="M12 8v4" /></>),
  armchair: ico(<><path d="M5 11V8a3 3 0 013-3h8a3 3 0 013 3v3" /><path d="M3 12a2 2 0 014 0v3h10v-3a2 2 0 014 0v6H3z" /><path d="M6 18v2M18 18v2" /></>),
  calendar: ico(<><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></>),
  coffee: ico(<><path d="M5 9h11v6a4 4 0 01-4 4H9a4 4 0 01-4-4z" /><path d="M16 11h2a2 2 0 010 4h-2" /><path d="M8 3v2M12 3v2" /></>),
  face: ico(<><path d="M4 8V6a2 2 0 012-2h2M16 4h2a2 2 0 012 2v2M20 16v2a2 2 0 01-2 2h-2M8 20H6a2 2 0 01-2-2v-2" /><path d="M9 10v1M15 10v1M9 15c1.5 1 4.5 1 6 0" /></>),
  fridge: ico(<><rect x="6" y="3" width="12" height="18" rx="2" /><path d="M6 11h12M9 7v1M9 14v2" /></>),
  lock: ico(<><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></>),
  image: ico(<><rect x="4" y="4" width="16" height="16" rx="2" /><circle cx="9" cy="9" r="1.5" /><path d="M20 16l-5-5-8 8" /></>),
};

/** "Nosso diferencial" da VDO Construtora. */
export function Diferenciais() {
  const itens = [
    { icon: ICONS.building, t: "Construtora boutique", d: "No máximo quatro obras simultâneas." },
    { icon: ICONS.clipboard, t: "Planejamento e gestão", d: "Organização e previsibilidade durante a execução." },
    { icon: ICONS.shield, t: "Rigor técnico", d: "Testes, inspeções e controle de qualidade." },
    { icon: ICONS.handshake, t: "Atendimento personalizado", d: "Acompanhamento próximo, da preparação da obra ao pós-venda." },
  ];
  return (
    <section className="marca-sec" aria-labelledby="diferencial-title">
      <p className="eyebrow">Nosso diferencial</p>
      <h2 id="diferencial-title" className="sr-only">
        Nosso diferencial
      </h2>
      <ul className="xgrid xgrid-2">
        {itens.map((i) => (
          <li key={i.t}>
            {i.icon}
            <h3>{i.t}</h3>
            <p>{i.d}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Executar x Viabilizar, na VDO Incorporadora. */
export function ComoAtuamos() {
  const itens = [
    { icon: ICONS.helmet, n: "VDO Construtora", v: "Executar.", d: "Planejamento, gestão e execução de obras de alto padrão." },
    { icon: ICONS.building, n: "VDO Incorporadora", v: "Viabilizar.", d: "Idealização, estruturação e desenvolvimento de empreendimentos imobiliários." },
  ];
  return (
    <section className="marca-sec" aria-label="Construtora e Incorporadora">
      <ul className="xgrid xgrid-2 xcards">
        {itens.map((i) => (
          <li key={i.n}>
            {i.icon}
            <h3>{i.n}</h3>
            <p className="xverbo">{i.v}</p>
            <p>{i.d}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "Estrutura e comodidades" do VDO HUB. */
export function Estrutura() {
  const itens = [
    { icon: ICONS.armchair, t: "Ambiente equipado" },
    { icon: ICONS.calendar, t: "Reservas flexíveis" },
    { icon: ICONS.coffee, t: "Espaço para café" },
    { icon: ICONS.face, t: "Acesso inteligente" },
    { icon: ICONS.fridge, t: "Frigobar" },
    { icon: ICONS.lock, t: "Privacidade" },
  ];
  return (
    <section className="marca-sec" aria-labelledby="estrutura-title">
      <p className="eyebrow">Estrutura e comodidades</p>
      <h2 id="estrutura-title">Tudo pronto para receber você.</h2>
      <ul className="xgrid xgrid-3 xcenter">
        {itens.map((i) => (
          <li key={i.t}>
            {i.icon}
            <h3>{i.t}</h3>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Fotos dos eventos do VDO CLUB. Sem fotos enviadas ainda, mostra os 6 espaços reservados do layout aprovado. */
export const EXPERIENCIAS_FOTOS: { src: string; alt: string }[] = [];

export function Experiencias() {
  const slots = Array.from({ length: 6 }, (_, i) => EXPERIENCIAS_FOTOS[i] ?? null);
  return (
    <section className="marca-sec" aria-labelledby="exp-title">
      <p className="eyebrow">Experiências VDO CLUB</p>
      <h2 id="exp-title">Nossos eventos e oficinas.</h2>
      <p className="muted-text">Momentos de conexão, aprendizado e troca de experiências.</p>
      <ul className="xgrid xgrid-3 xphotos">
        {slots.map((f, i) => (
          <li key={i} className={f ? "has-photo" : undefined}>
            {f ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={f.src} alt={f.alt} loading="lazy" decoding="async" />
            ) : (
              <>
                {ICONS.image}
                <span>Fotografia {i + 1}</span>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
