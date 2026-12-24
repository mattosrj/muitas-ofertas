// Somente em rede local descartável. Chaves de teste geradas durante o job.
import {randomBytes,createHmac} from 'node:crypto';
import {spawn,execFileSync} from 'node:child_process';
import {setTimeout as sleep} from 'node:timers/promises';
import {createServer,request as httpRequest} from 'node:http';
import assert from 'node:assert/strict';
import {executar} from '../../scripts/diana-coleta.mjs';
assert.equal(process.env.PGDATABASE,'diana_teste');
assert.equal(process.env.PGHOST,'localhost');
const secret=randomBytes(32).toString('hex');
const token=randomBytes(32).toString('hex');
const b64=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
const msg=b64({alg:'HS256',typ:'JWT'})+'.'+b64({role:'service_role',exp:Math.floor(Date.now()/1000)+300});
const jwt=msg+'.'+createHmac('sha256',secret).update(msg).digest('base64url');
const docker=(...args)=>execFileSync('docker',args,{stdio:'inherit'});
const pg=sql=>execFileSync('psql',['-XAt','-v','ON_ERROR_STOP=1','-c',sql],{encoding:'utf8'}).trim();
assert.equal(pg('select current_database()'),'diana_teste');
pg('TRUNCATE public.mo_achados_diana');
const url='http://127.0.0.1:8000/diana-ingest';
const request=(_,opts)=>fetch(url,opts);
const item={nome:'Teste isolado',url_origem:'https://www.mercadolivre.com.br/p/MLB777777',preco_encontrado:22.33,coletado_em:new Date().toISOString()};
const gateway=createServer((req,res)=>{
  if(!/^\/rest\/v1\/rpc\/mo_diana_(capacidade|inserir)$/.test(req.url)||req.headers.apikey!==jwt){
    res.writeHead(403).end();
    return;
  }
  const proxy=httpRequest({host:'127.0.0.1',port:3000,path:req.url.slice(8),method:req.method,headers:req.headers},r=>{
    res.writeHead(r.statusCode,r.headers);
    r.pipe(res);
  });
  proxy.on('error',()=>res.writeHead(502).end());
  req.pipe(proxy);
});
gateway.listen(3333,'127.0.0.1');
let server;
try {
  docker('run','-d','--rm','--name','diana-rest','--network','host',
    '-e','PGRST_DB_URI=postgres://postgres:teste_local@127.0.0.1:5432/diana_teste',
    '-e','PGRST_DB_ANON_ROLE=anon','-e','PGRST_JWT_SECRET='+secret,'postgrest/postgrest:v12.2.3');
  server=spawn('docker',['run','--rm','--name','diana-edge','--network','host',
    '-v',process.cwd()+'/supabase/functions/diana-ingest:/app:ro',
    '-e','DIANA_INGEST_TOKEN='+token,'-e','SUPABASE_SERVICE_ROLE_KEY='+jwt,
    '-e','SUPABASE_URL=http://127.0.0.1:3333','denoland/deno:2.2.12',
    'run','--allow-net','--allow-env','/app/index.ts'],{stdio:'inherit'});
  for(let i=0;i<120;i++){
    if(server.exitCode!==null) throw Error('Falha Deno');
    if(await fetch(url).then(r=>r.status===401).catch(()=>false)) break;
    await sleep(500);
  }
  assert.equal((await fetch(url)).status,401);
  const result=await executar(()=>[item],token,request);
  assert.equal(result.inseridos,1);
  assert.equal((await executar(()=>[item],token,request)).duplicados,1);
  assert.equal(pg("select count(*) from public.mo_achados_diana where estado='pendente' and preco_encontrado=22.33"),'1');
  assert.equal(pg('select count(*) from public.produtos'),'0');
  console.log('Integração local confirmada');
} finally {
  gateway.close();
  for(const name of ['diana-edge','diana-rest']) try{docker('rm','-f',name)}catch{}
}
