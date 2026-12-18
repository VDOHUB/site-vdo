-- 0007: garante que service_role (usado so no servidor, ex.: Server Action do formulario de Contato)
-- tenha privilegio explicito nas tabelas do site.
--
-- Contexto: o Supabase vem reduzindo os privilegios concedidos por padrao a novas tabelas do schema
-- public (e a 0004 revoga os padroes de anon/authenticated). service_role ignora RLS, mas NAO ignora
-- GRANT: sem INSERT em public.leads o formulario falha com "permission denied" (42501) e o site mostra
-- "Nao foi possivel enviar agora". Idempotente: pode rodar mesmo que o privilegio ja exista.
grant usage on schema public to service_role;
grant select, insert, update, delete on table
  public.profiles, public.obras, public.obra_fotos, public.leads, public.recursos_internos, public.club_fotos
  to service_role;
