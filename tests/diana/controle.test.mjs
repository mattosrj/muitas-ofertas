import {permitido,consultar} from '../../supabase/functions/diana-coleta/controle.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
const claims={repository_id:'1458431118',repository_owner_id:'56598989',repository:'mattosrj/muitas-ofertas',ref:'refs/heads/main',workflow_ref:'mattosrj/muitas-ofertas/.github/workflows/diana-coleta.yml@refs/heads/main',runner_environment:'github-hosted',event_name:'workflow_dispatch'};
test('somente fluxo autorizado',()=>assert.ok(permitido(claims)));
for(const k in claims) test('rejeita alteração de '+k,()=>assert.ok(!permitido({...claims,[k]:'outro'})));
const token='a'.repeat(64);
test('leitura sem expor dados privados',async()=>{
 const r=await consultar(token,async(url,opts)=>{
   assert.equal(opts.method,'GET');
   assert.equal(opts.redirect,'error');
   assert.equal(opts.headers.Authorization,'Bearer '+token);
   assert.equal(url,'https://gtifivpqkmuofhdnkotn.supabase.co/functions/v1/diana-ingest');
   return Response.json({pendentes:19,adicionados_hoje:5,vagas_disponiveis:1,nome:'privado'});
 });
 assert.deepEqual(r,{pendentes:19,adicionados_hoje:5,vagas_disponiveis:1});
});
test('sem credencial local',()=>assert.rejects(consultar(undefined,assert.fail),/Credencial/));
test('cota incorreta',()=>assert.rejects(consultar(token,()=>Response.json({pendentes:20,adicionados_hoje:0,vagas_disponiveis:15})),/Cota/));
