import test from 'node:test';
import assert from 'node:assert/strict';
import {executar} from '../../scripts/diana-coleta.mjs';
import {api} from '../../supabase/functions/diana-ingest/api.mjs';
const token='1'.repeat(64);
const item={nome:'Teste',url_origem:'https://www.mercadolivre.com.br/p/MLB123456',preco_encontrado:22,coletado_em:new Date().toISOString()};
const cota=n=>({pendentes:n,adicionados_hoje:n,vagas_disponiveis:15-n});
function mock(...seq){
  return (url,opts)=>api(new Request(url,opts),token,lote=>{
    const value=seq.shift();
    return typeof value==='function'?value(lote):value;
  });
}
test('não coleta sem vaga',async()=>assert.deepEqual(await executar(assert.fail,token,mock(cota(15))),cota(15)));
test('última vaga ocupada durante a coleta',async()=>assert.deepEqual(await executar(()=>[item],token,mock(cota(14),cota(15))),cota(15)));
test('reduz lote e confirma escrita',async()=>{
  const r=await executar(()=>[item,item],token,mock(cota(0),cota(14),lote=>{
    assert.deepEqual(lote,[item]);
    return {...cota(15),inseridos:1,duplicados:0,sem_vaga:0};
  }));
  assert.equal(r.inseridos,1);
});
test('cota ilegível',()=>assert.rejects(executar(assert.fail,token,mock({})),/Sem confirmação/));
test('falha da fonte',()=>assert.rejects(executar(()=>[],token,mock(cota(0))),/Fonte/));
test('sem confirmação de gravação',()=>assert.rejects(executar(()=>[item],token,mock(cota(0),cota(0),{})),/Sem confirmação/));
test('no máximo três por execução mesmo se a fonte devolver mais',async()=>{
  const itens=Array.from({length:6},(_,n)=>({...item,nome:'Amostra '+n,url_origem:item.url_origem+n}));
  const r=await executar(limite=>{
    assert.equal(limite,3);
    return itens;
  },token,mock(cota(0),cota(0),lote=>{
    assert.deepEqual(lote,itens.slice(0,3));
    return {...cota(3),inseridos:3,duplicados:0,sem_vaga:0};
  }));
  assert.equal(r.inseridos,3);
});
