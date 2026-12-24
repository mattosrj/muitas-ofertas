BEGIN;
CREATE TABLE public.mo_achados_diana (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome text NOT NULL CHECK (char_length(btrim(nome)) BETWEEN 1 AND 160),
  url_origem text NOT NULL UNIQUE CHECK (
    char_length(url_origem) <= 2000 AND
    url_origem ~ '^https://([a-z0-9-]+\.)*mercadolivre\.com\.br/[^[:space:]]+$'
  ),
  preco_encontrado numeric(8,2) NOT NULL CHECK (preco_encontrado > 0),
  coletado_em timestamptz NOT NULL,
  adicionado_em timestamptz NOT NULL DEFAULT now(),
  estado text NOT NULL DEFAULT 'pendente' CHECK (estado IN ('pendente','publicado','descartado'))
);
ALTER TABLE public.mo_achados_diana ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.mo_achados_diana FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.mo_achados_diana TO authenticated;
GRANT INSERT (nome,url_origem,preco_encontrado,coletado_em) ON public.mo_achados_diana TO authenticated;
GRANT UPDATE (estado) ON public.mo_achados_diana TO authenticated;
CREATE POLICY mo_achados_diana_admin ON public.mo_achados_diana
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.perfis p WHERE p.id = (SELECT auth.uid()) AND p.papel = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.perfis p WHERE p.id = (SELECT auth.uid()) AND p.papel = 'admin'));
CREATE FUNCTION public.mo_limite_achados_diana() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
  PERFORM pg_catalog.pg_advisory_xact_lock(1521202601::bigint);
  IF EXISTS (SELECT 1 FROM public.mo_achados_diana WHERE url_origem=NEW.url_origem) THEN
    RETURN NEW;
  END IF;
  IF (SELECT count(*) FROM public.mo_achados_diana WHERE estado='pendente') >= 20 THEN
    RAISE EXCEPTION 'A fila da Diana já tem 20 pendentes. Aprove ou descarte um achado antes de adicionar outro.';
  END IF;
  IF (SELECT count(*) FROM public.mo_achados_diana
      WHERE (adicionado_em AT TIME ZONE 'America/Sao_Paulo')::date =
            (now() AT TIME ZONE 'America/Sao_Paulo')::date) >= 15 THEN
    RAISE EXCEPTION 'O limite de 15 novos achados de hoje foi atingido.';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.mo_limite_achados_diana() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mo_limite_achados_diana() TO authenticated;
CREATE TRIGGER mo_limite_achados_diana BEFORE INSERT ON public.mo_achados_diana
  FOR EACH ROW EXECUTE FUNCTION public.mo_limite_achados_diana();
CREATE FUNCTION public.mo_publicar_achado_diana(p_id bigint,p_link text,p_preco numeric)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE achado public.mo_achados_diana%ROWTYPE;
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
  VALUES (achado.nome,p_preco,'Mercado Livre',p_link,true);
  UPDATE public.mo_achados_diana SET estado='publicado' WHERE id=achado.id;
END;
$$;
REVOKE ALL ON FUNCTION public.mo_publicar_achado_diana(bigint,text,numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mo_publicar_achado_diana(bigint,text,numeric) TO authenticated;
COMMIT;
