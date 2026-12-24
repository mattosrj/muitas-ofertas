CREATE ROLE authenticated;
CREATE ROLE anon;
CREATE SCHEMA auth;
CREATE TABLE auth.users(id uuid primary key);
INSERT INTO auth.users SELECT ('00000000-0000-0000-0000-00000000000'||i)::uuid FROM generate_series(1,3) i;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT current_setting('qa.uid')::uuid $$;
GRANT USAGE ON SCHEMA auth TO authenticated;
CREATE TABLE public.perfis(id uuid, papel text);
INSERT INTO public.perfis VALUES ('00000000-0000-0000-0000-000000000001','admin');
GRANT SELECT ON public.perfis TO authenticated;
CREATE TABLE public.produtos(id bigint generated always as identity primary key,nome text,preco numeric,loja text,link text,publicado boolean);
GRANT SELECT,INSERT ON public.produtos TO authenticated;
\i supabase/fila-diana-v1.sql
\i supabase/fila-diana-origem.sql
\i coleta/supabase/coleta-diana.sql
INSERT INTO public.mo_conta_coleta(usuario) VALUES ('00000000-0000-0000-0000-000000000002');
SET ROLE authenticated;
SET qa.uid='00000000-0000-0000-0000-000000000003';
DO $$ BEGIN
 BEGIN PERFORM public.mo_coleta_diana(); RAISE EXCEPTION 'acesso sem vínculo'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SET qa.uid='00000000-0000-0000-0000-000000000002';
DO $$ DECLARE lote jsonb; resposta jsonb; BEGIN
 SELECT jsonb_agg(jsonb_build_object('nome','Teste','url_origem','https://www.mercadolivre.com.br/p/MLB'||i,'preco_encontrado',10,'coletado_em',now())) INTO lote FROM generate_series(1,15) i;
 resposta:=public.mo_coleta_diana(lote);
 ASSERT (resposta->>'novos')::int=15 AND (resposta->>'vagas')::int=0;
 ASSERT (public.mo_coleta_diana(lote)->>'novos')::int=0;
 ASSERT NOT EXISTS(SELECT FROM public.mo_achados_diana);
 UPDATE public.mo_achados_diana SET estado='descartado', produto_id='1',copiado_em=now();
 ASSERT NOT FOUND;
 BEGIN DELETE FROM public.mo_achados_diana; RAISE EXCEPTION 'exclusão indevida'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.mo_publicar_achado_diana(1,'https://meli.la/abc',10); RAISE EXCEPTION 'publicação indevida'; EXCEPTION WHEN raise_exception THEN IF SQLERRM NOT LIKE 'Acesso administrativo%' THEN RAISE; END IF; END;
END $$;
SET qa.uid='00000000-0000-0000-0000-000000000001';
SELECT public.mo_publicar_achado_diana(1,'https://meli.la/abc',10);
DO $$ BEGIN
 ASSERT (SELECT count(*) FROM public.produtos)=1;
 ASSERT EXISTS(SELECT FROM public.mo_achados_diana WHERE produto_id='1' AND estado='publicado' AND copiado_em IS NULL);
 UPDATE public.mo_achados_diana SET copiado_em=now() WHERE produto_id='1';
 ASSERT EXISTS(SELECT FROM public.mo_achados_diana WHERE produto_id='1' AND copiado_em IS NOT NULL);
 BEGIN INSERT INTO public.mo_achados_diana(nome,url_origem,preco_encontrado,coletado_em) VALUES ('extra','https://www.mercadolivre.com.br/p/extra',10,now()); RAISE EXCEPTION 'cota ignorada'; EXCEPTION WHEN raise_exception THEN IF SQLERRM NOT LIKE 'O limite de 15%' THEN RAISE; END IF; END;
END $$;
RESET ROLE;
UPDATE public.mo_achados_diana SET adicionado_em=now()-interval '2 days';
INSERT INTO public.mo_achados_diana(nome,url_origem,preco_encontrado,coletado_em) SELECT 'teste','https://www.mercadolivre.com.br/p/x'||i,12,now() FROM generate_series(1,6)i;
DO $$ BEGIN
 BEGIN INSERT INTO public.mo_achados_diana(nome,url_origem,preco_encontrado,coletado_em) VALUES ('extra','https://www.mercadolivre.com.br/p/extra',10,now()); RAISE EXCEPTION 'limite ignorado'; EXCEPTION WHEN raise_exception THEN IF SQLERRM NOT LIKE 'A fila da Diana%' THEN RAISE; END IF; END;
END $$;
DELETE FROM public.mo_conta_coleta;
SET ROLE authenticated;
SET qa.uid='00000000-0000-0000-0000-000000000002';
DO $$ BEGIN
 BEGIN PERFORM public.mo_coleta_diana(); RAISE EXCEPTION 'revogação falhou'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SELECT 'PASS SQL';