export const retorno='https://muitasofertas.mattosinfra.com.br/admin/ml-teste/';
const base64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
const aleatorio=()=>base64(crypto.getRandomValues(new Uint8Array(32)));
export async function iniciar(app,item){
 if(!/^\d{5,24}$/.test(app)||!/^MLB\d{6,15}$/.test(item))throw Error();
 const verifier=aleatorio(),state=aleatorio();
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier));
 const u=new URL('https://auth.mercadolivre.com.br/authorization');
 u.search=new URLSearchParams({client_id:app,response_type:'code',redirect_uri:retorno,state,code_challenge:base64(hash),code_challenge_method:'S256'});
 return {url:u.href,dados:{state,verifier,item,inicio:Date.now()}};
}
export function validar(query,dados){
 const q=new URLSearchParams(query);
 if(!dados||q.has('error')||q.getAll('code').length!==1||!q.get('code')||q.getAll('state').length!==1||q.get('state')!==dados.state||!Number.isFinite(dados.inicio)||Date.now()-dados.inicio>600000||dados.inicio>Date.now())throw Error();
 return {code:q.get('code'),verifier:dados.verifier,item:dados.item};
}
