import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    // Páginas antigas (308 mantém o SEO): portfólio e imóveis agora vivem nas páginas das marcas.
    return [
      { source: "/sobre", destination: "/quem-somos", permanent: true },
      { source: "/catalogo", destination: "/marcas/vdo-construtora#obras-realizadas", permanent: true },
      { source: "/andamento", destination: "/marcas/vdo-construtora#etapas-construtivas", permanent: true },
      { source: "/imoveis", destination: "/marcas/vdo-incorporadora#imoveis", permanent: true },
      { source: "/marcas/viver-de-obra", destination: "/marcas/vdo-construtora", permanent: true },
      { source: "/projetos", destination: "/marcas/vdo-construtora", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
