# Site Viver de Obra

Site institucional da Viver de Obra Engenharia (Next.js 16, React 19, Tailwind 4, Supabase).
Páginas públicas (Home de uma tela só com o slideshow das obras, Quem somos com o vídeo institucional, Nossas marcas e uma página por marca, Serviços, Contato). O portfólio de obras fica em `/marcas/vdo-construtora`, e os imóveis à venda em `/marcas/vdo-incorporadora` (cada imóvel em `/imoveis/[slug]`); `/catalogo`, `/andamento`, `/imoveis` e `/projetos` redirecionam (308) e a área
interna `/admin`.

Para publicar o site, veja [docs/DEPLOY.md](docs/DEPLOY.md). Para aplicar a logo nos outros sistemas,
veja [docs/LOGO-NOS-SISTEMAS.md](docs/LOGO-NOS-SISTEMAS.md). As logos prontas ficam em `entrega/logos/`.

## Como rodar

Requisitos: Node 22+, npm e, para o Adm e os testes com banco, Docker.

```bash
npm install
cp .env.example .env.local   # preencha o que for usar (sem Supabase o site abre, só sem obras)
npm run dev                  # http://localhost:3000
```

Sem as variáveis do Supabase o site público abre normalmente, com listas vazias. O Adm precisa do
Supabase.

### Testes

```bash
npm test                     # unitários (Vitest)
npx tsc --noEmit             # tipos
npm run lint
npm run e2e                  # Playwright, site sem banco (inclui e2e/a11y.spec.ts, acessibilidade com axe)
```

Lighthouse (mobile, na Home, contra o build de produção):

```bash
npm run build
npm run test:lighthouse      # sobe `next start`, mede e falha se ficar abaixo dos mínimos
```

### Supabase local e e2e do Adm

```bash
npx supabase@latest start    # sobe o banco local (Docker); aplica migrações e supabase/seed.sql
npm run e2e:admin            # Playwright do Adm contra o Supabase local (cria usuários de teste)
npx supabase@latest test db  # testes pgTAP das regras de segurança (supabase/tests)
npx supabase@latest stop
```

### Pipeline de mídia

`scripts/optimize-media.mjs` gera as imagens e vídeos otimizados a partir das fotos e do vídeo originais,
seguindo `scripts/media-manifest.json` (que também guarda o texto alternativo de cada foto):

- fotos: `public/obras/<slug>/<n>-800|1600.(webp|avif)`;
- vídeo institucional (seção logo abaixo do topo): `public/hero/` (MP4 720p/1080p, WebM).

As imagens dos sócios (topo da Home em dupla exposição, foto limpa da página Quem somos e poster do vídeo) vêm de
`node scripts/build-socios.mjs` (precisa de ffmpeg e do vídeo original em `HERO_SOURCE`); ele também gera
`src/lib/hero-blur.generated.ts`. O recorte dos sócios (`scripts/socios-matte.png`) foi gerado uma vez, só como
ferramenta de desenvolvimento, com `@imgly/background-removal-node` (segmentação local; não faz parte do site).
O script limpa o recorte e monta a dupla exposição (foto de obra dentro das silhuetas, painel creme com arco amarelo).

O `supabase/seed.sql` repete as legendas do manifesto. Ao mudar um texto alternativo, altere os dois
(há um teste em `src/lib/seo.test.ts` que confere se continuam iguais).

```bash
node --test scripts/optimize-media.test.mjs   # testes do pipeline (precisa do vídeo original, ver HERO_SOURCE)
```

## Estrutura

- `src/app`: rotas (páginas públicas, `/admin`, `sitemap.ts`, `robots.ts`, ícones e imagem de compartilhamento).
- `src/lib`: dados (obras, leads), Supabase, SEO (`seo.ts`) e configurações do site (`site.ts`).
- `src/components`: interface; `reactbits/` traz componentes do React Bits (veja o README da pasta).
- `supabase/`: migrações, seed e testes SQL.
- Adm: **Fotos do CLUB** (`/admin/club`) gerencia as fotos do carrossel de `/marcas/vdo-club` (tabela `club_fotos`, migração `0006`; arquivos no bucket `obras`, prefixo `club/`). Sem fotos publicadas, a seção não aparece.
- Adm: **Fotos do HUB** (`/admin/hub`, mesma tabela `club_fotos` com coluna `marca`, migração `0008`), **Vídeos** (`/admin/videos`, tabela `marca_videos` e bucket `videos` com limite de 50 MB, migração `0009`) e **Cursos** (`/admin/cursos`, tabela `cursos`, migração `0010`; página `/marcas/viver-de-obra-educacao/cursos/<slug>`). A `0007` dá privilégio explícito de `service_role` (formulário de Contato). Seções sem conteúdo publicado não aparecem.
- `e2e/`: testes de ponta a ponta.
