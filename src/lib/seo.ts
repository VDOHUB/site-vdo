import { photoUrl } from "./photo";
import { OPENING, SITE } from "./site";

const FALLBACK_URL = "https://viverdeobra.com";

/** URL pública do site, sem barra final (NEXT_PUBLIC_SITE_URL ou o domínio oficial). */
export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim() || FALLBACK_URL;
  return raw.replace(/\/+$/, "");
}

function orgIds(): Record<string, string> {
  return {
    ...(SITE.razaoSocial ? { legalName: SITE.razaoSocial } : {}),
    ...(SITE.cnpj ? { taxID: SITE.cnpj } : {}),
  };
}

/** Dados estruturados (schema.org) da empresa, para a Home. Campos nulos ficam de fora. */
export function localBusinessJsonLd(): Record<string, unknown> {
  const sameAs = [SITE.social.instagram, SITE.social.google, SITE.social.facebook].filter(
    (u): u is string => Boolean(u),
  );
  const a = SITE.addressParts;
  return {
    "@context": "https://schema.org",
    "@type": ["GeneralContractor", "LocalBusiness"],
    name: SITE.legalName,
    ...orgIds(),
    description: SITE.description,
    url: siteUrl(),
    image: `${siteUrl()}/opengraph-image.png`,
    telephone: SITE.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: a.street,
      addressLocality: a.city,
      addressRegion: a.region,
      postalCode: a.postalCode,
      addressCountry: "BR",
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [...OPENING.days],
      opens: OPENING.opens,
      closes: OPENING.closes,
    },
    ...(sameAs.length ? { sameAs } : {}),
  };
}

/** Serializa JSON-LD para <script>, escapando "<". */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function sameAsList(): string[] {
  return [SITE.social.instagram, SITE.social.google, SITE.social.facebook].filter((u): u is string => Boolean(u));
}

/** Página "Quem somos": AboutPage cuja entidade principal é a empresa. */
export function aboutJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "Quem somos",
    url: `${siteUrl()}/quem-somos`,
    mainEntity: {
      "@type": "Organization",
      name: SITE.legalName,
      ...orgIds(),
      url: siteUrl(),
      sameAs: sameAsList(),
    },
  };
}

/** Visão geral das marcas: lista ordenada de marcas. */
export function marcasListJsonLd(marcas: { slug: string; name: string }[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Marcas do ecossistema Viver de Obra",
    itemListElement: marcas.map((m, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: m.name,
      url: `${siteUrl()}/marcas/${m.slug}`,
    })),
  };
}

/** Página de uma marca: Brand ligada à organização do grupo. */
export function marcaJsonLd(m: { slug: string; name: string; short: string; logo: { src: string } | null }): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Brand",
    name: m.name,
    description: m.short,
    url: `${siteUrl()}/marcas/${m.slug}`,
    ...(m.logo ? { logo: `${siteUrl()}${m.logo.src}` } : {}),
    brand: { "@type": "Organization", name: SITE.legalName, url: siteUrl() },
  };
}

/** Página de um imóvel: anúncio imobiliário com foto de capa. */
export function imovelJsonLd(o: {
  slug: string;
  titulo: string;
  descricao: string;
  fotos: { path: string }[];
}): Record<string, unknown> {
  const cover = o.fotos[0];
  const img = cover ? photoUrl(cover.path, 1600) : null;
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: o.titulo,
    url: `${siteUrl()}/imoveis/${o.slug}`,
    ...(o.descricao ? { description: o.descricao.slice(0, 300) } : {}),
    ...(img ? { image: img.startsWith("http") ? img : `${siteUrl()}${img}` } : {}),
  };
}

/** Página de um curso: Course com provedor (Viver de Obra Educação). */
export function cursoJsonLd(c: { slug: string; nome: string; descricao: string; detalhes: string; capa_path: string | null }): Record<string, unknown> {
  const img = c.capa_path ? photoUrl(c.capa_path, 1600) : null;
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: c.nome,
    description: (c.descricao || c.detalhes || c.nome).slice(0, 300),
    url: `${siteUrl()}/marcas/viver-de-obra-educacao/cursos/${c.slug}`,
    provider: { "@type": "Organization", name: "Viver de Obra Educação", url: `${siteUrl()}/marcas/viver-de-obra-educacao` },
    ...(img ? { image: img.startsWith("http") ? img : `${siteUrl()}${img}` } : {}),
  };
}
