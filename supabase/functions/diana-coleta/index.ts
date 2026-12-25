import {createRemoteJWKSet, jwtVerify} from 'npm:jose@6.1.3';
import {permitido, consultar} from './controle.mjs';

const issuer = 'https://token.actions.githubusercontent.com';
const jwks = createRemoteJWKSet(new URL(issuer+'/.well-known/jwks'),{timeoutDuration:5000});
const fail=(status:number)=>new Response(null,{status});
Deno.serve(async req=>{
  if(req.method!=='GET') return fail(405);
  const url=new URL(req.url);
  if(url.search || !/^\/(functions\/v1\/)?diana-coleta\/?$/.test(url.pathname)) return fail(404);
  const auth=req.headers.get('Authorization')||'';
  if(!auth.startsWith('Bearer ') || auth.length>10000) return fail(401);
  try {
    const {payload}=await jwtVerify(auth.slice(7),jwks,{
      issuer, algorithms:['RS256'], audience:'https://gtifivpqkmuofhdnkotn.supabase.co/functions/v1/diana-coleta',
      requiredClaims:['exp','iat','nbf','sub'],maxTokenAge:'5m',clockTolerance:5
    });
    if(!permitido(payload)) return fail(403);
  } catch {return fail(401);}
  try {
    const result=await consultar(Deno.env.get('DIANA_INGEST_TOKEN'),fetch);
    return Response.json(result,{headers:{'Cache-Control':'no-store'}});
  } catch {return fail(502);}
});
