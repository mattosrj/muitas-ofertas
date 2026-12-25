import { api } from './api.mjs';

Deno.serve((request: Request) => api(request, Deno.env.get('DIANA_INGEST_TOKEN'), async (lote?: unknown[]) => {
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const base = Deno.env.get('SUPABASE_URL');
  if (!key || !base) throw Error();
  const fn = lote ? 'mo_diana_inserir' : 'mo_diana_capacidade';
  const res = await fetch(base + '/rest/v1/rpc/' + fn, {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(12000),
    headers: { 'Content-Type': 'application/json', apikey: key, Authorization: 'Bearer ' + key },
    body: JSON.stringify(lote ? { lote } : {})
  });
  if (!res.ok) throw Error();
  return res.json();
}));
