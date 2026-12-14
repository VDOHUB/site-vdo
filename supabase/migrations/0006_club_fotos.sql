-- 0006_club_fotos: fotos dos eventos e oficinas do VDO CLUB (carrossel da pagina /marcas/vdo-club).
--
-- Gerenciadas em "Fotos do CLUB" no Adm. Os arquivos ficam no bucket publico "obras" sob
-- o prefixo club/ (club/<uuid>.<jpg|png|webp|avif>). As policies de escrita do bucket
-- (0002_storage) ja sao admin-only para o bucket inteiro, sem regex por obra; nada a
-- alterar no Storage.
--
-- Leitura publica: so fotos com publicado = true. Admin (is_admin()) le e escreve tudo.
create table public.club_fotos (
  id uuid primary key default gen_random_uuid(),
  path text not null unique
    check (path ~ '^club/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|avif)$'),
  alt text check (alt is null or char_length(alt) <= 300),
  ordem integer not null default 0,
  publicado boolean not null default true,
  created_at timestamptz not null default now()
);

create index club_fotos_ordem_idx on public.club_fotos (ordem, created_at);

-- Privilegios minimos (o Supabase concede ALL por padrao a anon/authenticated).
revoke all on table public.club_fotos from anon, authenticated;
grant select on table public.club_fotos to anon;
grant select, insert, update, delete on table public.club_fotos to authenticated;

alter table public.club_fotos enable row level security;

create policy "club_fotos: publicadas para todos, tudo para admin" on public.club_fotos
  for select to anon, authenticated
  using (publicado or (select public.is_admin()));
create policy "club_fotos: admin insere" on public.club_fotos
  for insert to authenticated with check ((select public.is_admin()));
create policy "club_fotos: admin atualiza" on public.club_fotos
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "club_fotos: admin apaga" on public.club_fotos
  for delete to authenticated using ((select public.is_admin()));
