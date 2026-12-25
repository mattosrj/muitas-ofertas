import { timingSafeEqual } from 'node:crypto';

const direto = /^https:\/\/(www\.mercadolivre\.com\.br\/([a-z0-9-]+\/)?p\/MLB\d{6,15}\/?|produto\.mercadolivre\.com\.br\/MLB-\d{6,15}-[a-zA-Z0-9-]+-_JM)$/;
const iso = /^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,6})?(?:Z|[+-](?:0\d|1[0-3]):[0-5]\d)$/;
export function valido(x) {
  if (!x || Object.keys(x).sort().join() !== 'coletado_em,nome,preco_encontrado,url_origem') return false;
  const {nome:n,url_origem:u,preco_encontrado:p,coletado_em:t}=x;
  return typeof n==='string' && n===n.trim() && n.length<=160 && /[\p{L}\d]/u.test(n)
    && !/[<>\p{Cc}\p{Cf}]/u.test(n) && typeof u==='string' && u.length<=2000 && direto.test(u)
    && typeof p==='number' && p>0 && p<=999999.99 && Number(p.toFixed(2))===p
    && typeof t==='string' && iso.test(t) && Number.isFinite(Date.parse(t))
    && new Date(t.slice(0,10)+'T00:00:00Z').toISOString().startsWith(t.slice(0,10))
    && Date.parse(t)<=Date.now()+60000;
}
const reply=(status,data)=>Response.json(data,{status,headers:{'cache-control':'no-store'}});
const bytes=new TextEncoder();
export async function api(req,token,rpc) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return reply(503,{erro:'config'});
  const sent=bytes.encode(req.headers.get('authorization')||'');
  const expected=bytes.encode('Bearer '+token);
  if (sent.length!==expected.length || !timingSafeEqual(sent,expected)) return reply(401,{erro:'token'});
  if (!['GET','POST'].includes(req.method)) return reply(405,{erro:'metodo'});
  const url=new URL(req.url);
  if (url.search || !/^\/(?:functions\/v1\/)?diana-ingest\/?$/.test(url.pathname)) return reply(400,{erro:'rota'});
  let lote;
  if (req.method==='POST') {
    if (req.headers.get('content-type')?.split(';')[0].trim()!=='application/json') return reply(415,{erro:'tipo'});
    try {
      const buf=new Uint8Array(49152);
      let size=0;
      for await (const part of req.body) {
        if (size+part.length>buf.length) return reply(413,{erro:'tamanho'});
        buf.set(part,size);
        size+=part.length;
      }
      lote=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buf.subarray(0,size)));
      if (!Array.isArray(lote)||!lote.length||lote.length>15||!lote.every(valido)) throw Error();
    } catch {return reply(400,{erro:'lote'});}
  }
  try {
    const data=await rpc(lote);
    const fields=['pendentes','adicionados_hoje','vagas_disponiveis'];
    if(lote) fields.push('inseridos','duplicados','sem_vaga');
    if(!fields.every(k=>Number.isSafeInteger(data[k])&&data[k]>=0)
      ||data.vagas_disponiveis!==Math.max(0,Math.min(20-data.pendentes,15-data.adicionados_hoje))
      ||(lote&&data.inseridos+data.duplicados+data.sem_vaga!==lote.length)) throw Error();
    return reply(200,Object.fromEntries(fields.map(k=>[k,data[k]])));
  } catch {return reply(502,{erro:'sem_confirmacao'});}
}
