\set ON_ERROR_STOP on
-- Banco descartável criado pelo job, sem credenciais externas
DO $$ BEGIN IF current_database()<>'diana_teste' THEN RAISE EXCEPTION 'Somente em teste'; END IF; END $$;
CREATE ROLE anon;
CREATE ROLE authenticated;
CREATE ROLE service_role BYPASSRLS;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT '00000000-0000-0000-0000-000000000001'::uuid $$;
CREATE TABLE public.perfis(id uuid,papel text);
INSERT INTO public.perfis VALUES(auth.uid(),'admin');
GRANT USAGE ON SCHEMA auth TO authenticated;
GRANT SELECT ON public.perfis TO authenticated;
CREATE TABLE public.produtos(id bigint GENERATED ALWAYS AS IDENTITY,nome text,preco numeric,loja text,link text,publicado boolean);
\ir ../../supabase/fila-diana-v1.sql
\ir ../../supabase/fila-diana-origem.sql
\ir ../../supabase/diana-api.sql
\ir ../../supabase/diana-cota25.sql
CREATE FUNCTION amostra(i integer) RETURNS jsonb LANGUAGE sql AS $$
 SELECT jsonb_build_object('nome','Item '||i,'url_origem','https://www.mercadolivre.com.br/p/MLB'||(100000+i),'preco_encontrado',1.23,'coletado_em','2025-01-01T12:00:00Z')
$$;
SET ROLE service_role;
DO $$
DECLARE r jsonb;
BEGIN
  ASSERT NOT has_function_privilege('anon','public.mo_diana_capacidade()','EXECUTE');
  ASSERT NOT has_function_privilege('authenticated','public.mo_diana_inserir(jsonb)','EXECUTE');
  ASSERT NOT has_function_privilege('service_role','public.mo_publicar_achado_diana(bigint,text,numeric)','EXECUTE');
  ASSERT (public.mo_diana_capacidade()->>'vagas_disponiveis')::int=20;
  r:=public.mo_diana_inserir(jsonb_build_array(amostra(1),amostra(1),
    amostra(2)||jsonb_build_object('nome','ITEM-1 (no Pix)'),
    amostra(3)||jsonb_build_object('url_origem','https://produto.mercadolivre.com.br/MLB-100001-teste-_JM')));
  ASSERT r->>'inseridos'='1' AND r->>'duplicados'='3';
  BEGIN
    PERFORM public.mo_diana_inserir(jsonb_build_array(amostra(2),amostra(3)||'{"estado":"publicado"}'::jsonb));
    RAISE ASSERT_FAILURE;
  EXCEPTION WHEN raise_exception THEN NULL; END;
  ASSERT (public.mo_diana_capacidade()->>'pendentes')='1';
  r:=public.mo_diana_inserir((SELECT jsonb_agg(amostra(i)) FROM generate_series(2,16) i));
  ASSERT r->>'inseridos'='15' AND r->>'sem_vaga'='0';
  r:=public.mo_diana_inserir((SELECT jsonb_agg(amostra(i)) FROM generate_series(17,21) i));
  ASSERT r->>'inseridos'='4' AND r->>'sem_vaga'='1';
END $$;
RESET ROLE;
UPDATE public.mo_achados_diana SET estado=CASE WHEN id%2=0 THEN 'descartado' ELSE 'publicado' END;
DO $$ BEGIN
  ASSERT (public.mo_diana_capacidade()->>'vagas_disponiveis')='5';
  ASSERT (public.mo_diana_inserir((SELECT jsonb_agg(amostra(i)) FROM generate_series(21,26) i))->>'inseridos')='5';
  BEGIN
    INSERT INTO public.mo_achados_diana(nome,url_origem,preco_encontrado,coletado_em)
    VALUES ('Excesso','https://www.mercadolivre.com.br/p/MLB123456',12,now());
    RAISE ASSERT_FAILURE;
  EXCEPTION WHEN raise_exception THEN ASSERT SQLERRM LIKE '%25 novos%'; END;
  ASSERT (public.mo_diana_capacidade()->>'vagas_disponiveis')='0'; END $$;
DELETE FROM public.mo_achados_diana WHERE id NOT IN (SELECT id FROM public.mo_achados_diana ORDER BY id LIMIT 15);
UPDATE public.mo_achados_diana SET estado='pendente',adicionado_em=(date_trunc('day',now() AT TIME ZONE 'America/Sao_Paulo') AT TIME ZONE 'America/Sao_Paulo')-interval '1 second';
DO $$ BEGIN
  ASSERT (public.mo_diana_capacidade()->>'vagas_disponiveis')='5';
  PERFORM public.mo_diana_inserir((SELECT jsonb_agg(amostra(i)) FROM generate_series(35,38) i));
  ASSERT (public.mo_diana_capacidade()->>'vagas_disponiveis')='1';
END $$;
