-- pgTAP: colunas da ficha do imovel (0005). Roda em transacao com rollback.
begin;
create extension if not exists pgtap with schema extensions;

select plan(12);

select has_column('public', 'obras', 'tipo_imovel', 'obras.tipo_imovel existe');
select has_column('public', 'obras', 'area_lote_m2', 'obras.area_lote_m2 existe');
select has_column('public', 'obras', 'suites', 'obras.suites existe');
select has_column('public', 'obras', 'banheiros', 'obras.banheiros existe');
select has_column('public', 'obras', 'andar_posicao', 'obras.andar_posicao existe');
select has_column('public', 'obras', 'bairro', 'obras.bairro existe');
select has_column('public', 'obras', 'situacao', 'obras.situacao existe');
select has_column('public', 'obras', 'diferenciais', 'obras.diferenciais existe');

insert into public.obras (slug, titulo, tipo, status, publicado)
values ('imv-a', 'Imovel A', 'residencial', 'a_venda', true);

select is((select diferenciais from public.obras where slug = 'imv-a'), '{}'::text[], 'diferenciais padrao e vazio');
select throws_ok(
  $$update public.obras set tipo_imovel = 'castelo' where slug = 'imv-a'$$,
  '23514', null, 'tipo_imovel rejeita valor fora da lista');
select throws_ok(
  $$update public.obras set situacao = 'quase' where slug = 'imv-a'$$,
  '23514', null, 'situacao rejeita valor fora da lista');
select lives_ok(
  $$update public.obras set tipo_imovel = 'casa', area_lote_m2 = 300.5, suites = 1, banheiros = 3,
      situacao = 'pronto', diferenciais = array['Piscina', 'Churrasqueira'] where slug = 'imv-a'$$,
  'aceita ficha completa');

select * from finish();
rollback;
