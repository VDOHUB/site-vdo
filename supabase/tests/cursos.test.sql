-- pgTAP: tabela cursos (0010). Roda em transacao com rollback.
begin;
create extension if not exists pgtap with schema extensions;

select plan(13);

insert into auth.users (id, aud, role, email)
values
  ('aaaaaaaa-0000-4000-8000-0000000000c1', 'authenticated', 'authenticated', 'admin.curso@example.test'),
  ('bbbbbbbb-0000-4000-8000-0000000000c2', 'authenticated', 'authenticated', 'user.curso@example.test');
insert into public.profiles (id, role) values ('aaaaaaaa-0000-4000-8000-0000000000c1', 'admin');

insert into public.cursos (slug, nome, descricao, publicado) values
  ('curso-publicado', 'Curso publicado', 'x', true),
  ('curso-oculto', 'Curso oculto', 'y', false);

select has_table('public', 'cursos', 'cursos existe');
select throws_ok($$insert into public.cursos (slug, nome) values ('Slug Invalido', 'x')$$, '23514', null, 'slug fora do padrao e rejeitado');
select throws_ok($$insert into public.cursos (slug, nome) values ('curso-publicado', 'dup')$$, '23505', null, 'slug duplicado e rejeitado');
select throws_ok(
  $$insert into public.cursos (slug, nome, capa_path) values ('c-capa', 'x', 'uploads/x.webp')$$,
  '23514', null, 'capa fora de cursos/<uuid>.<ext> e rejeitada');

set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select is((select count(*)::int from public.cursos), 1, 'anon: so curso publicado');
select throws_ok($$update public.cursos set nome = 'x'$$, '42501', null, 'anon: sem permissao de update');
reset role;

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"bbbbbbbb-0000-4000-8000-0000000000c2","role":"authenticated"}', true);
select is((select count(*)::int from public.cursos), 1, 'usuario comum: so publicado');
select throws_ok($$insert into public.cursos (slug, nome) values ('hack', 'hack')$$, '42501', null, 'usuario comum: insert barrado');
update public.cursos set nome = 'hack';
delete from public.cursos;
reset role;
select is((select count(*)::int from public.cursos where nome = 'hack'), 0, 'usuario comum: update nao aplicado');
select is((select count(*)::int from public.cursos), 2, 'usuario comum: delete nao aplicado');

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"aaaaaaaa-0000-4000-8000-0000000000c1","role":"authenticated"}', true);
select is((select count(*)::int from public.cursos), 2, 'admin: ve publicados e ocultos');
select lives_ok($$update public.cursos set publicado = true where slug = 'curso-oculto'$$, 'admin: atualiza');
reset role;

select * from finish();
rollback;
