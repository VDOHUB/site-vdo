-- 0009: videos das paginas de marca (HUB, CLUB, Incorporadora e Educacao), gerenciados no Adm.
--
-- Bucket publico "videos": os arquivos sao servidos pela URL publica; so admin (is_admin()) envia,
-- altera ou apaga. LIMITE DE 50 MB por arquivo: e o teto do plano gratuito do Supabase (o projeto
-- tambem tem um teto global em Storage > Settings). Peca ao cliente clipes curtos exportados <= 50 MB.
-- Alem de video, o bucket aceita jpeg/webp: o Adm gera uma capa (poster) a partir do primeiro quadro.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'videos',
  'videos',
  true,
  52428800,
  array['video/mp4', 'video/webm', 'video/quicktime', 'image/jpeg', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "videos bucket: admin lista" on storage.objects
  for select to authenticated
  using (bucket_id = 'videos' and (select public.is_admin()));
create policy "videos bucket: admin envia" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'videos' and (select public.is_admin()));
create policy "videos bucket: admin atualiza" on storage.objects
  for update to authenticated
  using (bucket_id = 'videos' and (select public.is_admin()))
  with check (bucket_id = 'videos' and (select public.is_admin()));
create policy "videos bucket: admin apaga" on storage.objects
  for delete to authenticated
  using (bucket_id = 'videos' and (select public.is_admin()));

create table public.marca_videos (
  id uuid primary key default gen_random_uuid(),
  marca text not null check (marca in ('vdo-hub', 'vdo-club', 'vdo-incorporadora', 'viver-de-obra-educacao')),
  -- bloco com titulo na pagina da marca (ex.: 'muito-alem-do-networking')
  bloco text not null check (bloco in (
    'muito-alem-do-networking', 'uma-nova-forma-de-trabalhar',
    'oportunidades-que-ganham-forma', 'a-experiencia-de-quem-vive-a-obra'
  )),
  titulo text not null check (char_length(titulo) between 1 and 200),
  descricao text check (descricao is null or char_length(descricao) <= 1000),
  formato text not null check (formato in ('vertical', 'horizontal')),
  path text not null unique
    check (path ~ '^(vdo-hub|vdo-club|vdo-incorporadora|viver-de-obra-educacao)/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4|webm|mov)$'),
  poster_path text
    check (poster_path is null or poster_path ~ '^(vdo-hub|vdo-club|vdo-incorporadora|viver-de-obra-educacao)/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-poster\.(jpg|webp)$'),
  ordem integer not null default 0,
  publicado boolean not null default true,
  created_at timestamptz not null default now()
);

create index marca_videos_marca_bloco_idx on public.marca_videos (marca, bloco, ordem, created_at);

revoke all on table public.marca_videos from anon, authenticated;
grant select on table public.marca_videos to anon;
grant select, insert, update, delete on table public.marca_videos to authenticated;
grant select, insert, update, delete on table public.marca_videos to service_role;

alter table public.marca_videos enable row level security;

create policy "marca_videos: publicados para todos, tudo para admin" on public.marca_videos
  for select to anon, authenticated
  using (publicado or (select public.is_admin()));
create policy "marca_videos: admin insere" on public.marca_videos
  for insert to authenticated with check ((select public.is_admin()));
create policy "marca_videos: admin atualiza" on public.marca_videos
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "marca_videos: admin apaga" on public.marca_videos
  for delete to authenticated using ((select public.is_admin()));
