import {deploy} from '../../scripts/diana-deploy.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const env={GITHUB_REF:'refs/heads/main',GITHUB_EVENT_NAME:'push',PROJECT:'gtifivpqkmuofhdnkotn',TOKEN:'teste'};
test('impede implantação fora da main',()=>assert.rejects(deploy({...env,GITHUB_REF:'dev'},assert.fail),/Contexto/));
test('simula implantação e só faz GET no painel',async()=>{
  let token,applied=false,reads=0;
  const rows=[{name:'mo_fila_diana_v1'}];
  await deploy(env,async(url,opt)=>{
    const path=new URL(url).pathname;
    if(path.endsWith('/diana-ingest')){
      assert.equal(opt.method,undefined);
      reads++;
      return opt.headers.Authorization==='Bearer '+token?Response.json({pendentes:0,adicionados_hoje:0,vagas_disponiveis:20}):new Response(null,{status:401});
    }
    if(path.endsWith('/database/migrations')){
      if(opt.body){
        const {name,query}=JSON.parse(opt.body);
        if(name==='mo_diana_cota_25') assert.match(query,/25-h/);
        else assert.match(query,/CREATE FUNCTION public.mo_diana_inserir/);
        assert.doesNotMatch(query,/COMMIT;/);
        rows.push({name});
        applied=true;
      }
      return Response.json(rows);
    }
    if(path.endsWith('/secrets')&&opt.body) token=JSON.parse(opt.body)[0].value;
    if(path.endsWith('/deploy')){
      assert.ok(applied&&token);
      assert.equal(opt.body.getAll('file').length,2);
      return Response.json({slug:'diana-ingest',version:1,verify_jwt:false});
    }
    return Response.json([]);
  });
  assert.equal(reads,2);
});

test('atualiza instalação existente sem trocar segredos ou escrever produtos',async()=>{
  const rows=[{name:'mo_fila_diana_v1'},{name:'mo_diana_api_v1'}];
  const writes=[];
  await deploy(env,async(url,opt)=>{
    const path=new URL(url).pathname;
    if(opt.method==='POST') writes.push(path.split('/').pop());
    if(path.endsWith('/database/migrations')){
      if(opt.body) rows.push({name:JSON.parse(opt.body).name});
      return Response.json(rows);
    }
    if(path.endsWith('/functions')) return Response.json([{slug:'diana-ingest',status:'ACTIVE',verify_jwt:false}]);
    if(path.endsWith('/secrets')) return Response.json([{name:'DIANA_INGEST_TOKEN'}]);
    if(path.endsWith('/deploy')) return Response.json({slug:'diana-ingest',verify_jwt:false});
    assert.fail();
  });
  assert.deepEqual(writes,['migrations','deploy']);
});
