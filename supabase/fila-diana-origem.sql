BEGIN;
ALTER TABLE public.mo_achados_diana ADD COLUMN produto_id text UNIQUE,
  ADD COLUMN copiado_em timestamptz;
GRANT UPDATE (produto_id, copiado_em) ON public.mo_achados_diana TO authenticated;
-- Sem vínculo confiável nos registros anteriores. Manter NULL.
CREATE OR REPLACE FUNCTION public.mo_publicar_achado_diana(p_id bigint,p_link text,p_preco numeric)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE achado public.mo_achados_diana%ROWTYPE;
  novo_id text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.perfis p WHERE p.id = (SELECT auth.uid()) AND p.papel = 'admin') THEN
    RAISE EXCEPTION 'Acesso administrativo necessário.';
  END IF;
  SELECT * INTO achado FROM public.mo_achados_diana WHERE id=p_id AND estado='pendente' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Achado não está mais pendente.'; END IF;
  IF p_preco IS NULL OR p_preco <= 0 OR p_preco > 999999.99 OR p_preco <> round(p_preco,2) THEN
    RAISE EXCEPTION 'Informe um preço válido.';
  END IF;
  IF p_link IS NULL OR char_length(p_link) > 2000 OR p_link=achado.url_origem OR NOT (
    p_link ~ '^https://meli\.la/[a-zA-Z0-9]+/?$' OR
    (p_link ~ '^https://([a-z0-9-]+\.)*mercadolivre\.com\.br/[^[:space:]]+[?&]matt_word=[^&#[:space:]]+' AND
     (p_link ~ '^https://([a-z0-9-]+\.)*mercadolivre\.com\.br/social/' OR p_link ~ '[?&]matt_tool=[^&#[:space:]]+'))
  ) THEN RAISE EXCEPTION 'Cole seu link de afiliado do Mercado Livre.'; END IF;
  INSERT INTO public.produtos (nome,preco,loja,link,publicado)
  VALUES (achado.nome,p_preco,'Mercado Livre',p_link,true) RETURNING id::text INTO novo_id;
  UPDATE public.mo_achados_diana SET estado='publicado', produto_id=novo_id WHERE id=achado.id;
END;
$$;
REVOKE ALL ON FUNCTION public.mo_publicar_achado_diana(bigint,text,numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mo_publicar_achado_diana(bigint,text,numeric) TO authenticated;
COMMIT;
