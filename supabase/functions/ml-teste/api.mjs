export async function consultar(id,token,request=fetch){
 if(!/^MLB[0-9]{6,15}$/.test(id)||typeof token!=='string'||!token.trim()||/\s/.test(token)) throw Error('Informe um ID de anúncio MLB e credencial válida');
 const get=async path=>{
  const r=await request('https://api.mercadolibre.com/items/'+id+path,{method:'GET',redirect:'error',headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(12000)});
  if(r.status!==200)throw Error('Consulta recusada HTTP '+r.status);
  return r.json();
 };
 const item=await get('');
 if(item.id!==id||item.site_id!=='MLB'||item.status!=='active'||!item.title||item.currency_id!=='BRL')throw Error('Anúncio não confirmado');
 const valor=await get('/sale_price?context=channel_marketplace');
 const {amount,regular_amount,currency_id}=valor;
 if(currency_id!=='BRL'||!Number.isFinite(amount)||amount<=0)throw Error('Preço não confirmado');
 return {anuncio:id,produtoLido:true,precoEmReaisLido:true,descontoIndicado:Number.isFinite(regular_amount)&&regular_amount>amount};
}
const site='https://muitasofertas.mattosinfra.com.br';
const headers={'Access-Control-Allow-Origin':site,'Access-Control-Allow-Headers':'authorization,content-type','Access-Control-Allow-Methods':'POST,OPTIONS','Cache-Control':'no-store'};
export async function api(req,env,admin,request=fetch){
 const reply=(status,data={})=>Response.json(data,{status,headers});
 if(req.headers.get('origin')!==site)return reply(403);
 if(req.method==='OPTIONS')return reply(200);
 if(req.method!=='POST')return reply(405);
 try{
  const auth=req.headers.get('Authorization');
  if(!auth?.startsWith('Bearer ')||!await admin(auth))return reply(403);
  const app=env('ML_TEST_CLIENT_ID'),secret=env('ML_TEST_CLIENT_SECRET');
  if(!app||!/^\d{5,24}$/.test(app)||!secret)return reply(503);
  if(!req.headers.get('content-type')?.startsWith('application/json')||Number(req.headers.get('content-length'))>4096)return reply(400);
  const body=await req.json();
  if(!Object.keys(body).length)return reply(200,{app});
  const {code,verifier,item}=body;
  if(![code,verifier,item].every(x=>typeof x==='string')||!/^MLB\d{6,15}$/.test(item)||!/^[\w-]{43}$/.test(verifier)||!/^[-\w.]{5,500}$/.test(code))return reply(400);
  const response=await request('https://api.mercadolibre.com/oauth/token',{method:'POST',redirect:'error',signal:AbortSignal.timeout(10000),headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'authorization_code',client_id:app,client_secret:secret,code,redirect_uri:site+'/admin/ml-teste/',code_verifier:verifier})});
  if(!response.ok)return reply(200,{ok:false});
  const {access_token}=await response.json();
  await consultar(item,access_token,request);
  return reply(200,{ok:true});
 }catch{return reply(200,{ok:false});}
}
