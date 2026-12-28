import { readFileSync } from 'node:fs';
const {PROJECT,TOKEN,GITHUB_REF,GITHUB_EVENT_NAME}=process.env;
if(PROJECT!=='gtifivpqkmuofhdnkotn'||!TOKEN||GITHUB_REF!=='refs/heads/main'||GITHUB_EVENT_NAME!=='push')throw Error('Contexto inválido');
const name='mo_whatsapp_v1';
async function api(body){
  const r=await fetch('https://api.supabase.com/v1/projects/'+PROJECT+'/database/migrations',{
    method:body?'POST':'GET',headers:{Authorization:'Bearer '+TOKEN,'Content-Type':'application/json'},
    body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(90000)
  });
  if(!r.ok)throw Error('Migrações HTTP '+r.status);
  return r;
}
const listar=async()=>await (await api()).json();
const antes=await listar();
if(!antes.some(m=>m.name==='mo_fila_diana_v1')) throw Error('Projeto não confirmado');
if(!antes.some(m=>m.name===name)) await api({name,query:readFileSync('supabase/whatsapp.sql','utf8')});
if(!(await listar()).some(m=>m.name===name))throw Error('Migração sem confirmação');
console.log('Migração de compartilhamento confirmada');
