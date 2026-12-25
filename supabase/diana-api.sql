BEGIN;
-- Mesma trava da importação administrativa. RLS e trigger originais permanecem.
CREATE FUNCTION public.mo_diana_capacidade() RETURNS jsonb
LANGUAGE sql VOLATILE SECURITY INVOKER SET search_path = '' AS $$
  SELECT jsonb_build_object('pendentes',p,'adicionados_hoje',h,
    'vagas_disponiveis',greatest(0,least(20-p,15-h)))
  FROM (
    SELECT count(*) FILTER (WHERE estado='pendente') p,
      count(*) FILTER (WHERE (adicionado_em AT TIME ZONE 'America/Sao_Paulo')::date
        = (now() AT TIME ZONE 'America/Sao_Paulo')::date) h
    FROM public.mo_achados_diana
  ) q
$$;
CREATE FUNCTION public.mo_diana_inserir(lote jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  item jsonb;
  vagas int;
  novos int := 0;
  repetidos int := 0;
  codigo text;
  titulo text;
BEGIN
  IF lote IS NULL OR jsonb_typeof(lote)<>'array' OR jsonb_array_length(lote) NOT BETWEEN 1 AND 15 THEN
    RAISE EXCEPTION 'Lote inválido';
  END IF;
  PERFORM pg_advisory_xact_lock(1521202601::bigint);
  vagas := (public.mo_diana_capacidade()->>'vagas_disponiveis')::int;
  FOR item IN SELECT value FROM jsonb_array_elements(lote) LOOP
    IF NOT (item ?& ARRAY['nome','url_origem','preco_encontrado','coletado_em'])
      OR item - ARRAY['nome','url_origem','preco_encontrado','coletado_em'] <> '{}'::jsonb
      OR jsonb_typeof(item->'nome') <> 'string'
      OR jsonb_typeof(item->'preco_encontrado') <> 'number'
      OR (item->>'preco_encontrado')::numeric <> round((item->>'preco_encontrado')::numeric,2)
      OR (item->>'url_origem') IS NULL
      OR (item->>'url_origem') !~ '^https://(www\.mercadolivre\.com\.br/([a-z0-9-]+/)?p/MLB[0-9]{6,15}/?|produto\.mercadolivre\.com\.br/MLB-[0-9]{6,15}-[a-zA-Z0-9-]+-_JM)$'
      OR (item->>'coletado_em') IS NULL
      OR (item->>'coletado_em') !~ '(Z|[+-][0-9]{2}:[0-9]{2})$' THEN
      RAISE EXCEPTION 'Dados inválidos';
    END IF;
    codigo := substring(item->>'url_origem' FROM '/MLB-?([0-9]+)');
    titulo := regexp_replace(lower(item->>'nome'),'([[:space:]]*[-–—]?[[:space:]]*[(]?no pix[)]?[[:space:]]*)$','','g');
    IF EXISTS (SELECT 1 FROM public.mo_achados_diana a
        WHERE a.url_origem=item->>'url_origem'
          OR substring(upper(a.url_origem) FROM '/MLB-?([0-9]+)')=codigo
          OR regexp_replace(regexp_replace(lower(a.nome),'([[:space:]]*[-–—]?[[:space:]]*[(]?no pix[)]?[[:space:]]*)$',''),'[^[:alnum:]]','','g')
             =regexp_replace(titulo,'[^[:alnum:]]','','g')) THEN
      repetidos := repetidos+1;
    ELSIF novos<vagas THEN
      INSERT INTO public.mo_achados_diana(nome,url_origem,preco_encontrado,coletado_em)
        VALUES(item->>'nome',item->>'url_origem',(item->>'preco_encontrado')::numeric,(item->>'coletado_em')::timestamptz);
      novos := novos+1;
    END IF;
  END LOOP;
  RETURN public.mo_diana_capacidade() || jsonb_build_object('inseridos',novos,'duplicados',repetidos,
    'sem_vaga',jsonb_array_length(lote)-novos-repetidos);
END;
$$;
REVOKE ALL ON FUNCTION public.mo_diana_capacidade(),public.mo_diana_inserir(jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mo_diana_capacidade(),public.mo_diana_inserir(jsonb) TO service_role;
GRANT SELECT, INSERT(nome,url_origem,preco_encontrado,coletado_em) ON public.mo_achados_diana TO service_role;
COMMIT;
