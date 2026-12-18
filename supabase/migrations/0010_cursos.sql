-- 0010: cursos da Viver de Obra Educacao (cards na pagina da marca + pagina de cada curso).
-- A foto de capa fica no bucket publico "obras", prefixo cursos/ (as policies de escrita do bucket
-- ja sao admin-only para o bucket inteiro, sem regex por obra).
create table public.cursos (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  nome text not null check (char_length(nome) between 1 and 200),
  descricao text not null default '' check (char_length(descricao) <= 600),
  detalhes text not null default '' check (char_length(detalhes) <= 8000),
  capa_path text
    check (capa_path is null or capa_path ~ '^cursos/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|avif)$'),
  ordem integer not null default 0,
  publicado boolean not null default true,
  created_at timestamptz not null default now()
);

create index cursos_ordem_idx on public.cursos (ordem, created_at);

revoke all on table public.cursos from anon, authenticated;
grant select on table public.cursos to anon;
grant select, insert, update, delete on table public.cursos to authenticated;
grant select, insert, update, delete on table public.cursos to service_role;

alter table public.cursos enable row level security;

create policy "cursos: publicados para todos, tudo para admin" on public.cursos
  for select to anon, authenticated
  using (publicado or (select public.is_admin()));
create policy "cursos: admin insere" on public.cursos
  for insert to authenticated with check ((select public.is_admin()));
create policy "cursos: admin atualiza" on public.cursos
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "cursos: admin apaga" on public.cursos
  for delete to authenticated using ((select public.is_admin()));
