-- Consulta de auditoria v5.4: somente leitura, NÃO republica nem apaga ofertas.
-- Use os resultados para revisar o anúncio e o preço antes de republicar pelo Admin.
SELECT
  COUNT(*) FILTER (WHERE publicado = true) AS ofertas_ml_ativas,
  COUNT(*) FILTER (WHERE publicado = false AND encerrado_em IS NOT NULL) AS ofertas_ml_fora_do_ar
FROM public.produtos
WHERE lower(btrim(coalesce(loja,''))) = 'mercado livre';

SELECT id, nome, preco, link, publicado_em, postagem_em, encerrado_em, motivo_fora_ar
FROM public.produtos
WHERE lower(btrim(coalesce(loja,''))) = 'mercado livre'
  AND publicado = false AND encerrado_em IS NOT NULL
ORDER BY encerrado_em DESC
LIMIT 200;
