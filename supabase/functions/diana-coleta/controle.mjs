export function permitido(p){
  return p.repository_id==='1458431118' && p.repository_owner_id==='56598989' &&
    p.repository==='mattosrj/muitas-ofertas' && p.ref==='refs/heads/main' &&
    p.workflow_ref==='mattosrj/muitas-ofertas/.github/workflows/diana-coleta.yml@refs/heads/main' &&
    p.runner_environment==='github-hosted' && ['push','workflow_dispatch','schedule'].includes(p.event_name);
}

// Nenhum dado da requisição externa define destino, cabeçalho ou corpo.
export async function consultar(token,request){
  if(!token || !/^[a-f0-9]{64}$/.test(token)) throw Error('Credencial ausente');
  const res=await request('https://gtifivpqkmuofhdnkotn.supabase.co/functions/v1/diana-ingest',{
    method:'GET',redirect:'error',signal:AbortSignal.timeout(15000),
    headers:{Authorization:'Bearer '+token}
  });
  if(res.status!==200) throw Error('Fila indisponível');
  const {pendentes:p,adicionados_hoje:h,vagas_disponiveis:v}=await res.json();
  if(![p,h,v].every(n=>Number.isSafeInteger(n)&&n>=0)||p>20||h>15||v!==Math.min(20-p,15-h))
    throw Error('Cota inválida');
  return {pendentes:p,adicionados_hoje:h,vagas_disponiveis:v};
}
