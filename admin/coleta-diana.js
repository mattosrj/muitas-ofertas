import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { prepararLote } from './pendentes-diana-validacao.mjs';
const SUPABASE_URL = "https://gtifivpqkmuofhdnkotn.supabase.co";
const SUPABASE_KEY = "sb_publishable_5NSEEZgb_TsEucB0-_OCog_re5mvf-O";
const db=createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{
  storageKey:'mo-coleta-diana-v1',autoRefreshToken:true,persistSession:true,detectSessionInUrl:false
}});
const $=id=>document.getElementById(id);
const informar=t=>{$('status').textContent=t;};
async function atualizar(lote=[]){
  $('fila').hidden=true;
  $('login').hidden=true;
  const {data:{user},error}=await db.auth.getUser();
  if(error||!user){
    $('login').hidden=false;
    informar('Entre com a conta exclusiva da coleta.');
    return;
  }
  $('sair').hidden=false;
  const {data,error:falha}=await db.rpc('mo_coleta_diana',{lote});
  if(falha||!Number.isInteger(data?.vagas)){
    informar('Operação não confirmada. Verifique a conta, o lote e a cota antes de tentar novamente.');
    return;
  }
  if(lote.length)$('lote').value='';
  informar((lote.length?data.novos+' adicionado(s). ':'')+data.pendentes+' de 20 pendentes. '+
    data.hoje+' de 15 adicionados hoje (Brasília). Vagas disponíveis agora: '+data.vagas+'.');
  $('fila').hidden=data.vagas===0;
}
$('login').addEventListener('submit',async e=>{
  e.preventDefault();
  const {error}=await db.auth.signInWithPassword({email:$('email').value.trim(),password:$('senha').value});
  $('senha').value='';
  if(error){informar('Falha ao entrar. Confira a conta de coleta.');return;}
  await atualizar();
});
$('fila').addEventListener('submit',async e=>{
  e.preventDefault();
  if($('adicionar').disabled)return;
  $('adicionar').disabled=true;
  try{await atualizar(prepararLote($('lote').value));}
  catch{informar('Lote inválido ou envio não confirmado. Confira a fila.');}
  finally{$('adicionar').disabled=false;}
});
$('sair').onclick=async()=>{
  const {error}=await db.auth.signOut({scope:'local'});
  if(error){informar('Saída não confirmada.');return;}
  location.reload();
};
atualizar().catch(()=>informar('Não foi possível consultar a fila.'));
