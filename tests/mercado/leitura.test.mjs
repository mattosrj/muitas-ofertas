import test from 'node:test';
import assert from 'node:assert/strict';
import {consultar} from '../../supabase/functions/ml-teste/api.mjs';
const id='MLB12345678', item={id,site_id:'MLB',currency_id:'BRL',status:'active',title:'Teste'},valor={amount:10,regular_amount:20,currency_id:'BRL'};
const mock=(v=valor,i=item)=>async(url,opts)=>{
 assert.equal(opts.method,'GET');assert.equal(opts.redirect,'error');assert.equal(opts.headers.Authorization,'Bearer teste');
 assert.ok(url.startsWith('https://api.mercadolibre.com/items/'+id));
 return Response.json(url.endsWith(id)?i:v);
};
test('leitura de anúncio e preço',async()=>assert.ok((await consultar(id,'teste',mock())).descontoIndicado));
for (const status of [401,403,429])test('interrompe em '+status,()=>assert.rejects(consultar(id,'teste',async()=>new Response(null,{status})),new RegExp(String(status))));
test('sem token',()=>assert.rejects(consultar(id,'',assert.fail),/credencial/));
test('moeda estrangeira',()=>assert.rejects(consultar(id,'teste',mock({...valor,currency_id:'USD'})),/Preço/));
test('sem preço de referência',async()=>assert.equal((await consultar(id,'teste',mock({amount:10,currency_id:'BRL'}))).descontoIndicado,false));
test('item inativo',()=>assert.rejects(consultar(id,'teste',mock(valor,{...item,status:'paused'})),/Anúncio/));
import {iniciar,validar,retorno} from '../../admin/ml-teste/fluxo.mjs';
import {api} from '../../supabase/functions/ml-teste/api.mjs';
const app='123456789';
const {url,dados}=await iniciar(app,id);
const query='?code=teste&state='+dados.state;
const body=validar(query,dados);
test('PKCE e retorno fixo',()=>{
 const q=new URL(url).searchParams;
 assert.equal(q.get('redirect_uri'),retorno);
 assert.equal(q.get('code_challenge_method'),'S256');
 assert.ok(!url.includes(dados.verifier));
 assert.equal(q.get('code_challenge').length,43);
});
test('rejeita estado incorreto e autorização vencida',()=>{
 assert.throws(()=>validar(query,{...dados,state:'outra'}));
 assert.throws(()=>validar(query,{...dados,inicio:Date.now()-700000}));
 assert.throws(()=>validar(query+'&code=teste',dados));
});
const req=(payload=body)=>new Request('https://example.org',{method:'POST',headers:{origin:new URL(retorno).origin,authorization:'Bearer teste','content-type':'application/json'},body:JSON.stringify(payload)});
const cfg=k=>k.endsWith('ID')?app:'segredo';
test('requer admin',async()=>assert.equal((await api(req(),cfg,()=>false,assert.fail)).status,403));
test('sem credencial não conecta',async()=>assert.equal((await api(req(),()=>undefined,()=>true,assert.fail)).status,503));
test('troca limitada e sem exposição do token',async()=>{
 const calls=[];
 const res=await api(req(),cfg,()=>true,async(u,o)=>{
  calls.push(o.method);
  if(u==='https://api.mercadolibre.com/oauth/token'){
   assert.equal(o.body.get('redirect_uri'),retorno);
   return Response.json({access_token:'teste'});
  }
  return mock()(u,o);
 });
 assert.deepEqual(await res.json(),{ok:true});
 assert.deepEqual(calls,['POST','GET','GET']);
});
