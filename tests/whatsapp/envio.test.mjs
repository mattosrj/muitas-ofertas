import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pendente,carregarEnvios,alternarEnvio} from '../../admin/whatsapp.mjs';

const produto=()=>({publicado:true,id:7,compartilhado:false});
test('cópia não confirma envio, qualquer origem publicada fica verde',()=>{
  for(const achadoDiana of [true,false]){
    assert.ok(pendente({...produto(),achadoDiana,copiaDianaPendente:false}));
  }
  for(const p of [{publicado:false},{encerrado_em:'2026-12-28'},{compartilhado:true},{compartilhado:undefined}]){
    assert.ok(!pendente({...produto(),...p}));
  }
});
test('leitura em lotes e confirmação de outro aparelho',async()=>{
  const lista=Array.from({length:101},(_,id)=>({id,publicado:true}));
  const grupos=[];
  const db={from:()=>({select:()=>({in:(campo,ids)=>{
    grupos.push(ids.length);
    return {data:ids.includes(50)?[{produto_id:'50'}]:[]};
  }})})};
  await carregarEnvios(db,lista);
  assert.deepEqual(grupos,[50,50,1]);
  assert.equal(lista.filter(pendente).length,100);
  assert.equal(lista[50].compartilhado,true);
});
test('falha de leitura não mostra confirmação falsa',async()=>{
  const p={publicado:true,id:8};
  await assert.rejects(carregarEnvios({from:()=>{throw Error()}},[p]));
  assert.equal(p.compartilhado,undefined);
});
test('confirmar, desfazer e rejeitar gravações sem retorno',async()=>{
  let resposta={data:{produto_id:7}};
  const ops=[];
  const q={insert:r=>{ops.push(r.produto_id);return q},delete:()=>q,eq:(k,v)=>{ops.push(-v);return q},select:()=>q,single:()=>resposta};
  const db={from:()=>q},p=produto();
  await alternarEnvio(db,p);
  assert.ok(!pendente(p));
  await alternarEnvio(db,p);
  assert.ok(pendente(p));
  assert.deepEqual(ops,[7,-7]);
  for(resposta of [{error:true},{data:null},{data:{produto_id:8}}]){
    await assert.rejects(alternarEnvio(db,p));
    assert.ok(pendente(p));
  }
});
