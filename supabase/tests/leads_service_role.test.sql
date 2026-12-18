-- pgTAP: service_role grava leads (0007) e anon/authenticated nao. Roda em transacao com rollback.
begin;
create extension if not exists pgtap with schema extensions;

select plan(7);

select ok(has_table_privilege('service_role', 'public.leads', 'INSERT'), 'service_role: INSERT em leads');
select ok(has_table_privilege('service_role', 'public.leads', 'SELECT'), 'service_role: SELECT em leads (retorno do insert)');
select ok(not has_table_privilege('anon', 'public.leads', 'INSERT'), 'anon: sem INSERT em leads');
select ok(not has_table_privilege('authenticated', 'public.leads', 'INSERT'), 'authenticated: sem INSERT em leads');

set local role service_role;
select lives_ok(
  $$insert into public.leads (topico, nome, whatsapp, mensagem, status)
    values ('Sugestões', 'joao teste teste', '62986295836', 'testando', 'nova')$$,
  'service_role grava lead com assunto acentuado');
select lives_ok(
  $$insert into public.leads (topico, nome, whatsapp, mensagem, status) values ('Orçamento', 'A', '6299999999', 'x', 'nova')$$,
  'service_role grava lead Orcamento');
select lives_ok(
  $$insert into public.leads (topico, nome, whatsapp, mensagem, status) values ('Dúvidas', 'A', '62999999999', 'x', 'nova')$$,
  'service_role grava lead Duvidas');
reset role;

select * from finish();
rollback;
