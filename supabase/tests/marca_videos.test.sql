-- pgTAP: tabela marca_videos e bucket videos (0009). Roda em transacao com rollback.
begin;
create extension if not exists pgtap with schema extensions;

select plan(15);

insert into auth.users (id, aud, role, email)
values
  ('aaaaaaaa-0000-4000-8000-0000000000f1', 'authenticated', 'authenticated', 'admin.vid@example.test'),
  ('bbbbbbbb-0000-4000-8000-0000000000f2', 'authenticated', 'authenticated', 'user.vid@example.test');
insert into public.profiles (id, role) values ('aaaaaaaa-0000-4000-8000-0000000000f1', 'admin');

insert into public.marca_videos (marca, bloco, titulo, formato, path, publicado) values
  ('vdo-club', 'muito-alem-do-networking', 'Publicado', 'vertical', 'vdo-club/11111111-1111-4111-8111-111111111111.mp4', true),
  ('vdo-club', 'muito-alem-do-networking', 'Oculto', 'horizontal', 'vdo-club/22222222-2222-4222-8222-222222222222.mp4', false);

select has_table('public', 'marca_videos', 'marca_videos existe');
select is((select file_size_limit from storage.buckets where id = 'videos'), 52428800::bigint, 'bucket videos: limite de 50 MB');
select ok((select public from storage.buckets where id = 'videos'), 'bucket videos e publico');
select throws_ok(
  $$insert into public.marca_videos (marca, bloco, titulo, formato, path) values ('vdo-club', 'muito-alem-do-networking', 'x', 'quadrado', 'vdo-club/33333333-3333-4333-8333-333333333333.mp4')$$,
  '23514', null, 'formato invalido e rejeitado');
select throws_ok(
  $$insert into public.marca_videos (marca, bloco, titulo, formato, path) values ('vdo-club', 'muito-alem-do-networking', 'x', 'vertical', 'outro/arquivo.mp4')$$,
  '23514', null, 'path fora do padrao e rejeitado');

set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select is((select count(*)::int from public.marca_videos), 1, 'anon: so video publicado');
select throws_ok($$delete from public.marca_videos$$, '42501', null, 'anon: sem permissao de delete');
reset role;

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"bbbbbbbb-0000-4000-8000-0000000000f2","role":"authenticated"}', true);
select is((select count(*)::int from public.marca_videos), 1, 'usuario comum: so publicado');
select throws_ok(
  $$insert into public.marca_videos (marca, bloco, titulo, formato, path) values ('vdo-club', 'muito-alem-do-networking', 'x', 'vertical', 'vdo-club/44444444-4444-4444-8444-444444444444.mp4')$$,
  '42501', null, 'usuario comum: insert barrado');
update public.marca_videos set titulo = 'hack';
reset role;
select is((select count(*)::int from public.marca_videos where titulo = 'hack'), 0, 'usuario comum: update nao aplicado');

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"aaaaaaaa-0000-4000-8000-0000000000f1","role":"authenticated"}', true);
select is((select count(*)::int from public.marca_videos), 2, 'admin: ve tudo');
select lives_ok($$update public.marca_videos set publicado = true where titulo = 'Oculto'$$, 'admin: atualiza');
select lives_ok($$delete from public.marca_videos where titulo = 'Oculto'$$, 'admin: apaga');
reset role;

select ok(has_table_privilege('service_role', 'public.marca_videos', 'SELECT'), 'service_role: privilegio explicito');

select * from finish();
rollback;
