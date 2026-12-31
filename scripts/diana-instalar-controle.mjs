import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const {PROJECT,TOKEN,GITHUB_REF,GITHUB_EVENT_NAME}=process.env;
if(PROJECT!=='gtifivpqkmuofhdnkotn'||!TOKEN||GITHUB_REF!=='refs/heads/main'||GITHUB_EVENT_NAME!=='push') throw Error('Contexto inválido');
const slug='diana-coleta';
const form=new FormData();
form.set('metadata',JSON.stringify({name:slug,entrypoint_path:'index.ts',verify_jwt:false}));
for(const [path,hash] of Object.entries({
  'index.ts':'fdf702c39587038a8a5c8cf846bcf8a25c899a3b261fdc60871515180e8f4377',
  'controle.mjs':'a5ce47008798c60d2b7d8aafc7725e5ad848004fd6418afb94e860a6f9cca8ce'
})){
  const data=readFileSync('supabase/functions/'+slug+'/'+path);
  if(createHash('sha256').update(data).digest('hex')!==hash) throw Error('Arquivo divergente');
  form.append('file',new Blob([data],{type:path.endsWith('ts')?'application/typescript':'application/javascript'}),path);
}
const base='https://api.supabase.com/v1/projects/'+PROJECT+'/functions';
const opts={headers:{Authorization:'Bearer '+TOKEN},redirect:'error',signal:AbortSignal.timeout(150000)};
const current=await fetch(base,opts);
if(!current.ok) throw Error('Lista HTTP '+current.status);
const rows=await current.json();
if(!rows.some(x=>x.slug==='diana-ingest'&&x.status==='ACTIVE')) throw Error('API de destino indisponível');
if(!rows.some(x=>x.slug===slug&&x.status==='ACTIVE'&&x.verify_jwt===false)) throw Error('Controle existente não confirmado');
const res=await fetch(base+'/deploy?slug='+slug,{...opts,method:'POST',body:form});
if(!res.ok) throw Error('Deploy HTTP '+res.status);
const result=await res.json();
if(result.slug!==slug||result.verify_jwt!==false) throw Error('Implantação inconclusiva');
console.log('Controle OIDC implantado',result.version);
