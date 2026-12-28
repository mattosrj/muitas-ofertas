BEGIN;
CREATE ROLE anon;
CREATE ROLE authenticated;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS int LANGUAGE sql AS $$ SELECT 1 $$;
CREATE TABLE public.perfis(id int,papel text);
CREATE TABLE public.produtos(id bigint PRIMARY KEY,publicado boolean,preco numeric,link text);
GRANT USAGE ON SCHEMA auth TO authenticated;
GRANT SELECT ON public.perfis, public.produtos TO authenticated;
INSERT INTO public.produtos VALUES (1,true,10,'a'),(2,false,20,'b');
\ir ../../supabase/whatsapp.sql
SET ROLE authenticated;
DO $$ BEGIN
 ASSERT NOT has_table_privilege('anon','public.mo_whatsapp','SELECT');
 BEGIN INSERT INTO public.mo_whatsapp(produto_id) VALUES(1); RAISE ASSERT_FAILURE;
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
INSERT INTO public.perfis VALUES (1,'admin');
SET ROLE authenticated;
INSERT INTO public.mo_whatsapp(produto_id) VALUES(1) RETURNING produto_id;
DO $$ BEGIN
 ASSERT (SELECT count(*) FROM public.mo_whatsapp)=1;
 BEGIN INSERT INTO public.mo_whatsapp(produto_id) VALUES(2); RAISE ASSERT_FAILURE;
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
DELETE FROM public.mo_whatsapp WHERE produto_id=1 RETURNING produto_id;
INSERT INTO public.mo_whatsapp(produto_id) VALUES(1);
RESET ROLE;
UPDATE public.produtos SET preco=11 WHERE id=1;
DO $$ BEGIN ASSERT NOT EXISTS(SELECT FROM public.mo_whatsapp); END $$;
ROLLBACK;
