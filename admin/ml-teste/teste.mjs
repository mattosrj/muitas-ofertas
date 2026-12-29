import {iniciar,validar,retorno} from './fluxo.mjs';
const query=location.search;
history.replaceState(null,'',location.pathname);
const $=id=>document.getElementById(id);
const dizer=t=>$('status').textContent=t;
const chave='mo-ml-pkce';
async function testar(){
 const dados=sessionStorage.getItem(chave);
 sessionStorage.removeItem(chave);
 if(location.href!==retorno)throw Error();
 const corpo=query?validar(query,JSON.parse(dados)):null;
 const token=JSON.parse(localStorage.getItem('sb-gtifivpqkmuofhdnkotn-auth-token'))?.access_token;
 if(!token){dizer('Entre no painel administrativo antes de iniciar o teste.');return;}
 const r=await fetch('https://gtifivpqkmuofhdnkotn.supabase.co/functions/v1/ml-teste',{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(corpo||{}),signal:AbortSignal.timeout(40000)});
 if(r.status===503){dizer('Aguardando configuração da aplicação no servidor.');return;}
 if(!r.ok)throw Error();
 const result=await r.json();
 if(corpo){
  dizer(result.ok?'Anúncio e preço em reais confirmados. Nenhuma oferta foi gravada.':'Não foi possível confirmar a leitura de produto e preço.');
  return;
 }
 dizer('Informe o código de um anúncio, sem usar o ID do catálogo.');
 $('inicio').hidden=false;
 $('iniciar').onclick=async()=>{
  try{
   const {url,dados}=await iniciar(result.app,$('item').value.trim().toUpperCase().replace('-',''));
   sessionStorage.setItem(chave,JSON.stringify(dados));location.assign(url);
  }catch{dizer('Confira o código MLB do anúncio e tente novamente.');}
 };
}
testar().catch(()=>dizer('Teste não concluído. Confira a sessão administrativa e reinicie pelo endereço de teste.'));
