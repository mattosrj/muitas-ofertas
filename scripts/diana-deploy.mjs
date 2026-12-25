import { readFileSync } from 'node:fs';
import { randomBytes, createHash } from 'node:crypto';

const project='gtifivpqkmuofhdnkotn';
const name='mo_diana_api_v1';
const slug='diana-ingest';
const key='DIANA_INGEST_TOKEN';
function checked(path,hash) {
  const data=readFileSync('supabase/'+path);
  if(createHash('sha256').update(data).digest('hex')!==hash) throw Error('Arquivo diferente do testado');
  return data.toString();
}
const sql=checked('diana-api.sql','3929f1fad982852abc13241531d44885791113f4474714ba79f74bbdb8e64197');
const index=checked('functions/diana-ingest/index.ts','64d5a09c024ca183437160b2b8a1b603034ef797769316927c4d3e24dab14ed8');
const api=checked('functions/diana-ingest/api.mjs','d8703b8b1442490264d0895d7b4bd9147688715d31e8a5e0ef78ebc902a3d054');
const form=new FormData();
form.set('metadata',JSON.stringify({name:slug,entrypoint_path:'index.ts',verify_jwt:false}));
form.append('file',new Blob([index],{type:'application/typescript'}),'index.ts');
form.append('file',new Blob([api],{type:'application/javascript'}),'api.mjs');
export async function deploy(env,request,log=()=>{}) {
  if(env.GITHUB_REF!=='refs/heads/main'||env.GITHUB_EVENT_NAME!=='push'||
     env.PROJECT!==project||!env.TOKEN) throw Error('Contexto inválido');
  async function manage(path,data) {
    const headers={Authorization:'Bearer '+env.TOKEN};
    if(data && data!==form) headers['Content-Type']='application/json';
    const res=await request('https://api.supabase.com/v1/projects/'+project+'/'+path,{
      method:data?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(180000),headers,
      body:data===form?form:JSON.stringify(data)
    });
    if(!res.ok) throw Error(path+' HTTP '+res.status);
    return res;
  }
  const list=async path=>{
    const rows=await (await manage(path)).json();
    if(!Array.isArray(rows)) throw Error('Resposta inválida');
    return rows;
  };
  const migrations='database/migrations';
  const history=await list(migrations);
  if(!history.some(x=>x.name==='mo_fila_diana_v1')) throw Error('Fila não confirmada');
  const functions=await list('functions');
  if(functions.some(x=>x.slug===slug)){ log('Função existente preservada. Sem implantação.'); return; }
  const exists=(await list('secrets')).some(x=>x.name===key);
  if(exists&&!env.DIANA_TOKEN) throw Error('Secret já existe. Preservada.');
  const token=env.DIANA_TOKEN||randomBytes(32).toString('hex');
  if(!/^[a-f0-9]{64}$/.test(token)) throw Error('Formato da secret');
  if(!exists) await manage('secrets',[{name:key,value:token}]);
  if(!history.some(x=>x.name===name)){
    const checks=`DO $check$ BEGIN
      IF NOT EXISTS (SELECT FROM pg_trigger WHERE tgrelid='public.mo_achados_diana'::regclass
        AND tgname='mo_limite_achados_diana' AND tgenabled IN ('O','A'))
        OR NOT EXISTS (SELECT FROM pg_class WHERE oid='public.mo_achados_diana'::regclass AND relrowsecurity)
        THEN RAISE EXCEPTION 'Fila incompatível'; END IF;
    END $check$;`;
    await manage(migrations,{name,query:checks+sql.trim().slice(6,-7)});
    if(!(await list(migrations)).some(x=>x.name===name)) throw Error('Migração não confirmada');
  }
  log('Migração confirmada');
  const fn=await (await manage('functions/deploy?slug='+slug,form)).json();
  if(fn.slug!==slug||fn.verify_jwt!==false) throw Error('Conferir implantação');
  log('Função implantada',fn.version);
  const url='https://'+project+'.supabase.co/functions/v1/'+slug;
  for(let i=0;i<8;i++){
    if(i) await new Promise(resolve=>setTimeout(resolve,4000));
    const get=async auth=>request(url,{redirect:'error',signal:AbortSignal.timeout(15000),
      headers:auth?{Authorization:'Bearer '+auth}:{}});
    const denied=await get();
    if(denied.status!==401) continue;
    const result=await get(token);
    if(!result.ok) continue;
    const data=await result.json();
    const {pendentes:p,adicionados_hoje:h,vagas_disponiveis:v}=data;
    if([p,h,v].every(n=>Number.isSafeInteger(n)&&n>=0)&&v===Math.max(0,Math.min(20-p,15-h))){
      log('GET sem credencial 401 e GET autenticado 200 com cota válida');
      return;
    }
  }
  throw Error('Verificação de produção inconclusiva');
}
if(process.argv[2]==='aplicar') await deploy(process.env,fetch,console.log);
