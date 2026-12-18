-- pgTAP: tabela club_fotos (0006). Roda em transacao com rollback.
begin;
create extension if not exists pgtap with schema extensions;

select plan(20);

insert into auth.users (id, aud, role, email)
values
  ('aaaaaaaa-0000-4000-8000-0000000000e1', 'authenticated', 'authenticated', 'admin.club@example.test'),
  ('bbbbbbbb-0000-4000-8000-0000000000e2', 'authenticated', 'authenticated', 'user.club@example.test');
insert into public.profiles (id, role) values ('aaaaaaaa-0000-4000-8000-0000000000e1', 'admin');

insert into public.club_fotos (path, alt, ordem, publicado) values
  ('club/11111111-1111-4111-8111-111111111111.webp', 'Publicada', 1, true),
  ('club/22222222-2222-4222-8222-222222222222.webp', 'Oculta', 2, false);

select has_table('public', 'club_fotos', 'club_fotos existe');
select has_column('public', 'club_fotos', 'publicado', 'tem publicado');
select has_column('public', 'club_fotos', 'marca', 'tem marca (0008)');
select col_default_is('public', 'club_fotos', 'marca', 'club', 'fotos antigas ficam como club');
select throws_ok(
  $$insert into public.club_fotos (path, marca) values ('club/55555555-5555-4555-8555-555555555555.webp', 'outra')$$,
  '23514', null, 'marca fora de club/hub e rejeitada');
select lives_ok(
  $$insert into public.club_fotos (path, marca, publicado) values ('club/66666666-6666-4666-8666-666666666666.webp', 'hub', false)$$,
  'aceita marca hub');
select col_not_null('public', 'club_fotos', 'path', 'path e obrigatorio');
select throws_ok(
  $$insert into public.club_fotos (path) values ('uploads/x.webp')$$,
  '23514', null, 'path fora do formato club/<uuid>.<ext> e rejeitado');
select throws_ok(
  $$insert into public.club_fotos (path) values ('club/11111111-1111-4111-8111-111111111111.webp')$$,
  '23505', null, 'path duplicado e rejeitado');

-- anon: so ve publicadas, nao escreve
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select is((select count(*)::int from public.club_fotos), 1, 'anon: so a foto publicada');
select throws_ok(
  $$insert into public.club_fotos (path) values ('club/33333333-3333-4333-8333-333333333333.webp')$$,
  '42501', null, 'anon: sem permissao de insert');
select throws_ok($$update public.club_fotos set alt = 'x'$$, '42501', null, 'anon: sem permissao de update');
select throws_ok($$delete from public.club_fotos$$, '42501', null, 'anon: sem permissao de delete');
reset role;

-- usuario comum: ve so publicadas, escritas nao aplicam
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"bbbbbbbb-0000-4000-8000-0000000000e2","role":"authenticated"}', true);
select is((select count(*)::int from public.club_fotos), 1, 'usuario comum: so a foto publicada');
select throws_ok(
  $$insert into public.club_fotos (path) values ('club/44444444-4444-4444-8444-444444444444.webp')$$,
  '42501', null, 'usuario comum: insert barrado pelo RLS');
update public.club_fotos set alt = 'hack';
delete from public.club_fotos;
reset role;
select is((select count(*)::int from public.club_fotos where alt = 'hack'), 0, 'usuario comum: update nao aplicado');
select is((select count(*)::int from public.club_fotos), 3, 'usuario comum: delete nao aplicado');

-- admin: ve tudo e escreve
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"aaaaaaaa-0000-4000-8000-0000000000e1","role":"authenticated"}', true);
select is((select count(*)::int from public.club_fotos), 3, 'admin: ve publicadas e ocultas');
select lives_ok($$update public.club_fotos set publicado = true, alt = 'Editada' where alt = 'Oculta'$$, 'admin: atualiza');
select lives_ok($$delete from public.club_fotos where alt = 'Editada'$$, 'admin: apaga');
reset role;

select * from finish();
rollback;
