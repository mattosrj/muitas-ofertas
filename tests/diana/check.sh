#!/bin/bash
set -euo pipefail
[[ "$PGHOST" == localhost && "$PGDATABASE" == diana_teste ]]
psql -X -v ON_ERROR_STOP=1 -f tests/diana/banco.sql
# O painel ocupa a última vaga enquanto a API aguarda o mesmo lock.
psql -X -v ON_ERROR_STOP=1 -c "BEGIN; SET ROLE authenticated; INSERT INTO public.mo_achados_diana(nome,url_origem,preco_encontrado,coletado_em) VALUES ('Painel','https://www.mercadolivre.com.br/p/MLB999999',12,now()); SELECT pg_sleep(2); COMMIT;" &
pid=$!
for i in {1..50}; do
  if [[ $(psql -XAtc "SELECT count(*) FROM pg_locks WHERE locktype='advisory' AND objid=1521202601 AND granted") == 1 ]]; then break; fi
  sleep .02
done
psql -X -v ON_ERROR_STOP=1 <<'SQL'
SET ROLE service_role;
DO $$ BEGIN
 ASSERT (public.mo_diana_inserir(jsonb_build_array(amostra(50)))->>'inseridos')='0';
 ASSERT (public.mo_diana_capacidade()->>'pendentes')='20';
END $$;
RESET ROLE;
DO $$ BEGIN ASSERT NOT EXISTS (SELECT FROM public.produtos); END $$;
SQL
wait "$pid"
