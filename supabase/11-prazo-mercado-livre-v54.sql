-- Muitas Ofertas v5.4 — aumenta prazo editorial de exibição do Mercado Livre para 30 dias.
-- 24 horas após o clique é uma janela de atribuição de comissão, NÃO a validade do link.
-- A mudança só se aplica a ofertas ainda publicadas; NÃO republica arquivadas.
-- Executar no SQL Editor após backup. Não é necessário reagendar o cron.
-- Não reexecutar 08-prazos-por-loja-v51.sql após esta atualização.
BEGIN;

CREATE OR REPLACE FUNCTION public.mo_prazo_loja_v51(p_loja text)
RETURNS interval
LANGUAGE sql IMMUTABLE SET search_path=public AS $$
  SELECT CASE lower(btrim(coalesce(p_loja,'')))
    WHEN 'mercado livre' THEN interval '30 days'
    WHEN 'amazon' THEN interval '24 hours'
    WHEN 'magalu' THEN interval '24 hours'
    WHEN 'shopee' THEN interval '7 days'
    WHEN 'shoppee' THEN interval '7 days'
    WHEN 'aliexpress' THEN interval '3 days'
    ELSE NULL::interval
  END;
$$;

-- Mantém a permissão necessária aos triggers acionados pelo Admin autenticado.
GRANT EXECUTE ON FUNCTION public.mo_prazo_loja_v51(text) TO authenticated;

COMMIT;

-- Consultas somente de leitura para conferir o resultado:
SELECT public.mo_prazo_loja_v51('Mercado Livre') AS prazo_ml,
       public.mo_prazo_loja_v51('Amazon') AS prazo_amazon,
       public.mo_prazo_loja_v51('Shopee') AS prazo_shopee;
SELECT * FROM public.mo_previa_rotina_v5();
