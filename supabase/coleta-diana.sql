BEGIN;
-- A autorização começa vazia. Somente o operador do banco pode vincular uma conta.
CREATE TABLE public.mo_conta_coleta (
  unica boolean PRIMARY KEY DEFAULT true CHECK (unica),
  usuario uuid UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
);
ALTER TABLE public.mo_conta_coleta ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.mo_conta_coleta FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.mo_coleta_diana(lote jsonb DEFAULT '[]'::jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  uid_atual uuid := auth.uid();
  novos integer := 0;
  pendentes integer;
  hoje integer;
BEGIN
  IF uid_atual IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.mo_conta_coleta WHERE usuario=uid_atual
  ) OR EXISTS (
    SELECT 1 FROM public.perfis WHERE id=uid_atual AND papel='admin'
  ) THEN
    RAISE EXCEPTION 'Conta de coleta não autorizada' USING ERRCODE='42501';
  END IF;
  IF lote IS NULL OR jsonb_typeof(lote) <> 'array' OR jsonb_array_length(lote)>15 THEN
    RAISE EXCEPTION 'Lote inválido';
  END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(1521202601::bigint);
  -- O trigger da fila continua verificando os dois limites para cada inserção.
  INSERT INTO public.mo_achados_diana(nome,url_origem,preco_encontrado,coletado_em)
    SELECT btrim(x.nome),x.url_origem,x.preco_encontrado,x.coletado_em
    FROM jsonb_to_recordset(lote) AS x(nome text,url_origem text,preco_encontrado numeric,coletado_em timestamptz)
    ON CONFLICT (url_origem) DO NOTHING;
  GET DIAGNOSTICS novos = ROW_COUNT;
  SELECT count(*) FILTER (WHERE estado='pendente'),
         count(*) FILTER (WHERE (adicionado_em AT TIME ZONE 'America/Sao_Paulo')::date =
                                (now() AT TIME ZONE 'America/Sao_Paulo')::date)
    INTO pendentes,hoje FROM public.mo_achados_diana;
  RETURN jsonb_build_object('novos',novos,'pendentes',pendentes,'hoje',hoje,
    'vagas',greatest(0,least(20-pendentes,15-hoje)));
END;
$$;
REVOKE ALL ON FUNCTION public.mo_coleta_diana(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mo_coleta_diana(jsonb) TO authenticated;
COMMIT;
