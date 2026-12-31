-- Preserva a fila, os privilégios e o histórico de inclusões.
DO $check$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_trigger WHERE tgrelid='public.mo_achados_diana'::regclass
    AND tgname='mo_limite_achados_diana' AND tgenabled IN ('O','A'))
    OR to_regprocedure('public.mo_diana_capacidade()') IS NULL
    THEN RAISE EXCEPTION 'Fila incompatível'; END IF;
END $check$;
CREATE OR REPLACE FUNCTION public.mo_limite_achados_diana() RETURNS trigger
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
            (now() AT TIME ZONE 'America/Sao_Paulo')::date) >= 25 THEN
    RAISE EXCEPTION 'O limite de 25 novos achados de hoje foi atingido.';
  END IF;
  RETURN NEW;
END;
$$;
CREATE OR REPLACE FUNCTION public.mo_diana_capacidade() RETURNS jsonb
LANGUAGE sql VOLATILE SECURITY INVOKER SET search_path = '' AS $$
  SELECT jsonb_build_object('pendentes',p,'adicionados_hoje',h,
    'vagas_disponiveis',greatest(0,least(20-p,25-h)))
  FROM (
    SELECT count(*) FILTER (WHERE estado='pendente') p,
      count(*) FILTER (WHERE (adicionado_em AT TIME ZONE 'America/Sao_Paulo')::date
        = (now() AT TIME ZONE 'America/Sao_Paulo')::date) h
    FROM public.mo_achados_diana
  ) q
$$;
