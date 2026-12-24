const {chromium}=require('playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const p=await browser.newPage();
p.setDefaultTimeout(5500);
const errors=[];
p.on('pageerror',e=>errors.push(e.message));
p.on('dialog',async d=>{errors.push(d.message());await d.dismiss()});
const fixture=`
export function createClient(){
const prod={id:1,nome:'Teste',loja:'Mercado Livre',preco:10,criado_em:new Date().toISOString(),publicado:true,link:'https://meli.la/teste'};
return {
auth:{getUser:async()=>({data:{user:{id:'a',email:'test@example.org'}}})},
rpc:async(name,args)=>{
 if(name==='mo_coleta_diana')return {data:{novos:0,pendentes:1,hoje:1,vagas:14}};
 if(name!=='mo_publicar_achado_diana'||args.p_link!==prod.link)throw Error('RPC');
 localStorage.setItem('aprovada','1');return {};
},
from(table){
let update=false;
const data={perfis:{papel:'admin'},categorias:[],produtos:[prod,{...prod,id:2,nome:'Manual'}],mo_achados_diana:location.pathname.includes('pendentes')?(localStorage.aprovada?[]:[{id:1,nome:'Teste',url_origem:'https://www.mercadolivre.com.br/p/MLB123',preco_encontrado:10,coletado_em:prod.criado_em}]):[{produto_id:'1',copiado_em:localStorage.copia||null}]}[table];
return {select(){return this},eq(){return this},limit(){return this},gte(){return this},order(){return this},in(){return this},update(){update=true;return this},single(){if(update){localStorage.copia='1';return {data:{id:1}}}return {data}},then(cb){cb({data,count:1})}};
}};
}`;
await p.route('**/*',r=>{
const u=new URL(r.request().url()),path=u.pathname.slice(1);
if(u.hostname==='esm.sh')return r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:fixture});
if(u.hostname==='muitas-ofertas-imagens.mattosde.workers.dev')return r.fulfill({headers:{'access-control-allow-origin':'*'},json:{sucesso:true,imagem:'https://qa.invalid/foto.svg'}});
if(u.hostname!=='qa.invalid')return r.abort();
if(path==='foto.svg')return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><circle r="12" cx="16" cy="16"/></svg>'});
if(!/^(admin|css|js)\/[\w.-]+$/.test(path))return r.abort();
const file=path.startsWith('admin/coleta-diana')?'coleta/'+path:path;
if(!fs.existsSync(file))return r.abort();
return r.fulfill({path:file,contentType:path.endsWith('js')?'text/javascript':path.endsWith('css')?'text/css':'text/html'});
});
const base='https://qa.invalid/admin/';
await p.goto(base+'pendentes-diana.html');
await p.locator('input[type=url]').fill('https://meli.la/teste');
await p.locator('article img').waitFor();
const approve=p.getByText('Aprovar e publicar',{exact:true});
assert(await approve.isDisabled());await p.locator('input[type=checkbox]').check();await approve.click();
await p.getByText(/Oferta publicada/).waitFor();
console.log('PASS prévia e publicação');
await p.goto(base+'index.html?pendentes=mattos');
await p.getByText('Ver todas',{exact:true}).click();
await p.locator('.selo-diana').waitFor();
assert.equal(await p.locator('.copia-diana').count(),1);
assert.equal(await p.locator('.card-produto').count(),2);
await p.context().grantPermissions(['clipboard-write','clipboard-read']);
await p.locator('.copia-diana').click();
await p.getByText('✓ Copiado!',{exact:true}).waitFor();
await p.reload();await p.getByText('Ver todas',{exact:true}).click();
await p.locator('.selo-diana').waitFor();assert.equal(await p.locator('.copia-diana').count(),0);
console.log('PASS cópia, selo e recarga');
await p.goto(base+'coleta-diana.html');await p.getByText(/Vagas disponíveis agora: 14/).waitFor();
assert.deepEqual(errors,[]);console.log('PASS painel de coleta');
}finally{await browser.close()}
})()