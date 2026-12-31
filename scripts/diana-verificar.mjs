import {setTimeout as sleep} from 'node:timers/promises';
const target='https://gtifivpqkmuofhdnkotn.supabase.co/functions/v1/diana-coleta';
const url=new URL(process.env.ACTIONS_ID_TOKEN_REQUEST_URL);
url.searchParams.set('audience',target);
const response=await fetch(url,{redirect:'error',headers:{Authorization:'Bearer '+process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}});
if(!response.ok) throw Error('Emissão OIDC recusada');
const {value}=await response.json();
if(!value) throw Error('Credencial ausente');
console.log('::add-mask::'+value);
const call=headers=>fetch(target,{headers,redirect:'error',signal:AbortSignal.timeout(22000)});
for(let i=0;i<20;i++){
  if(i) await sleep(5000);
  const anon=await call({});
  if(anon.status===404) continue;
  if(anon.status!==401) throw Error('Acesso anônimo inesperado '+anon.status);
  const res=await call({Authorization:'Bearer '+value});
  if(res.status>=500 && process.env.GITHUB_EVENT_NAME==='push') continue;
  if(res.status!==200) throw Error('Consulta autenticada HTTP '+res.status);
  const {pendentes:p,adicionados_hoje:h,vagas_disponiveis:v}=await res.json();
  if(![p,h,v].every(n=>Number.isSafeInteger(n)&&n>=0)||v!==Math.min(20-p,25-h)) throw Error('Cota inválida');
  console.log('Sem token 401. OIDC 200. Capacidade validada, sem gravação.');
  process.exit(0);
}
throw Error('Função ainda indisponível');
