-- 0008: fotos por marca. A tabela club_fotos (0006) passa a guardar tambem as fotos do VDO HUB.
-- Mantem o nome da tabela e todas as linhas existentes (viram marca = 'club'); RLS e grants da 0006
-- continuam valendo (a coluna nova herda os privilegios da tabela).
alter table public.club_fotos
  add column marca text not null default 'club' check (marca in ('club', 'hub'));

drop index if exists public.club_fotos_ordem_idx;
create index club_fotos_marca_ordem_idx on public.club_fotos (marca, ordem, created_at);
