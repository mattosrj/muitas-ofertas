import test from 'node:test';
import assert from 'node:assert/strict';
import {api} from '../../supabase/functions/diana-ingest/api.mjs';
import {prepararLote} from '../../admin/pendentes-diana-validacao.mjs';
const token='a'.repeat(64);
const item={nome:'Teste',url_origem:'https://www.mercadolivre.com.br/p/MLB123456',preco_encontrado:12.99,coletado_em:'2025-02-01T06:00:00-03:00'};
const estado={pendentes:1,adicionados_hoje:1,vagas_disponiveis:14};
function call(body,method='POST',auth=token,rpc=()=>{throw Error()},secret=token,type='application/json'){
  return api(new Request('https://teste/functions/v1/diana-ingest',{method,headers:{authorization:'Bearer '+auth,'content-type':type},body:JSON.stringify(body)}),secret,rpc);
}
test('GET somente contadores',async()=>assert.deepEqual(await (await call(undefined,'GET',token,()=>({...estado,id:1}))).json(),estado));
test('POST e compatibilidade com formulário',async()=>{
  const lote=[item];
  assert.equal(prepararLote(JSON.stringify(lote)).length,1);
  const result=await call(lote,'POST',token,x=>{assert.deepEqual(x,lote);return {...estado,inseridos:1,duplicados:0,sem_vaga:0}});
  assert.equal((await result.json()).inseridos,1);
});
for(const [nome,args,status] of [
  ['sem token',[undefined,'GET',''],401],['token incorreto',[undefined,'GET','b'.repeat(64)],401],
  ['sem configuração',[undefined,'GET',token,null,''],503],['erro RPC',[[item]],502],
  ['retorno incompleto',[[item],'POST',token,()=>estado],502],
  ['tamanho',['x'.repeat(50000)],413],['tipo',[[item],'POST',token,null,token,'text/plain'],415],
  ['vazio',[[]],400],['16',[Array(16).fill(item)],400],
  ...['DELETE','PUT','PATCH','OPTIONS'].map(m=>[m,[undefined,m],405])
]) test(nome,async()=>assert.equal((await call(...args)).status,status));
for(const patch of [{estado:'publicado'},{nome:'x'.repeat(161)},{nome:'<script>'},{preco_encontrado:0},{preco_encontrado:0.001},{preco_encontrado:'22'},{coletado_em:'2025-02-30T01:00:00Z'},{coletado_em:'2025-02-10T01:00:00'},
  ...['https://meli.la/teste',item.url_origem+'?a=1',item.url_origem+'#a',item.url_origem.replace('.br','.br.evil'),item.url_origem.replace('www','user@www')].map(url_origem=>({url_origem}))
]) test(JSON.stringify(patch).slice(0,60),async()=>assert.equal((await call([{...item,...patch}])).status,400));
