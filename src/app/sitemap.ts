import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { MARCAS } from "@/lib/marcas";
import { listCursos } from "@/lib/cursos";
import { listObras } from "@/lib/obras";
import { siteUrl } from "@/lib/seo";

const PAGES: { path: string; priority: number; changeFrequency: "weekly" | "monthly" }[] = [
  { path: "", priority: 1, changeFrequency: "weekly" },
  { path: "/quem-somos", priority: 0.7, changeFrequency: "monthly" },
  { path: "/marcas", priority: 0.8, changeFrequency: "monthly" },
  ...MARCAS.map((m) => ({ path: `/marcas/${m.slug}`, priority: 0.6, changeFrequency: "monthly" as const })),
  { path: "/servicos", priority: 0.8, changeFrequency: "monthly" },
  { path: "/contato", priority: 0.7, changeFrequency: "monthly" },
];

// Roda por requisição (listObras lê a requisição): obras publicadas no Adm entram na hora.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Sem isso o Next geraria o sitemap uma vez no build e as obras novas não apareceriam.
  await connection();
  const base = siteUrl();
  const pages: MetadataRoute.Sitemap = PAGES.map(({ path, priority, changeFrequency }) => ({
    url: `${base}${path}`,
    changeFrequency,
    priority,
  }));
  let obras: Awaited<ReturnType<typeof listObras>> = [];
  try {
    obras = await listObras();
  } catch {
    // Sem banco: só as páginas estáticas.
  }
  let cursos: Awaited<ReturnType<typeof listCursos>> = [];
  try {
    cursos = await listCursos();
  } catch {
    // Sem banco: sem cursos no sitemap.
  }
  return [
    ...pages,
    ...cursos.map((c) => ({
      url: `${base}/marcas/viver-de-obra-educacao/cursos/${c.slug}`,
      lastModified: c.created_at ? new Date(c.created_at) : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...obras.map((o) => ({
      url: `${base}/${o.status === "a_venda" || o.status === "vendido" ? "imoveis" : "catalogo"}/${o.slug}`,
      lastModified: o.created_at ? new Date(o.created_at) : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
