-- 0005_imovel_fields: ficha completa dos imoveis (pagina /imoveis/[slug]).
--
-- Colunas novas e opcionais em `obras`; as existentes (area = area construida, quartos, vagas,
-- preco) continuam como estao. RLS e grants de obras ja cobrem colunas novas: leitura publica
-- so de obras publicadas, escrita so de admin.
alter table public.obras
  add column tipo_imovel text
    check (tipo_imovel is null or tipo_imovel in ('casa', 'sobrado', 'apartamento', 'cobertura', 'terreno', 'sala_comercial', 'outro')),
  add column area_lote_m2 numeric
    check (area_lote_m2 is null or (area_lote_m2 > 0 and area_lote_m2 <= 10000000)),
  add column suites int check (suites is null or suites >= 0),
  add column banheiros int check (banheiros is null or banheiros >= 0),
  add column andar_posicao text check (andar_posicao is null or char_length(andar_posicao) <= 60),
  add column bairro text check (bairro is null or char_length(bairro) <= 120),
  add column situacao text check (situacao is null or situacao in ('em_planta', 'em_construcao', 'pronto')),
  add column diferenciais text[] not null default '{}' check (cardinality(diferenciais) <= 30);
