/** Horário de atendimento: fonte única para o texto exibido e para o JSON-LD. */
export const OPENING = {
  days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
  opens: "08:00",
  closes: "17:00",
  label: "Seg a Sex, 8h às 17h",
} as const;

const PHONE = "5562992445881";

export const SITE = {
  name: "Viver de Obra",
  legalName: "Viver de Obra Engenharia",
  /** Dados cadastrais: o rodapé só os mostra quando preenchidos (o cliente deve fornecer). */
  razaoSocial: "Viver de Obra Construções Ltda" as string | null,
  cnpj: "44.735.677/0001-43" as string | null,
  email: null as string | null,
  description:
    "Construtora boutique em Anápolis, Goiás. Alto padrão além do que se vê: planejamento, controle técnico e cuidado em cada etapa.",
  whatsapp: "(62) 99244-5881",
  whatsappUrl(msg?: string): string {
    const base = `https://api.whatsapp.com/send?phone=${PHONE}`;
    return msg ? `${base}&text=${encodeURIComponent(msg)}` : base;
  },
  address:
    "Av. São Francisco de Assis, 181, Galeria Nazir, Sala 05, 2º piso, Jundiaí, Anápolis-GO, 75110-810",
  addressParts: {
    street: "Av. São Francisco de Assis, 181, Galeria Nazir, Sala 05, 2º piso, Jundiaí",
    city: "Anápolis",
    region: "GO",
    postalCode: "75110-810",
  },
  phone: "+" + PHONE,
  hours: OPENING.label,
  social: {
    instagram: "https://www.instagram.com/viverdeobraconstrutora/",
    google: "https://g.page/viver-de-obra-engenharia",
    // URL limpa (sem parametros de rastreio do link compartilhado); a variavel de ambiente tem prioridade.
    facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "https://www.facebook.com/viverdobra",
  },
};
