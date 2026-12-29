import {api} from './api.mjs';
async function admin(Authorization:string){
 const url=Deno.env.get('SUPABASE_URL'),apikey=Deno.env.get('SUPABASE_ANON_KEY');
 if(!url||!apikey)return false;
 const get=(path:string)=>fetch(url+path,{headers:{Authorization,apikey},redirect:'error',signal:AbortSignal.timeout(5000)});
 const user=await get('/auth/v1/user');
 if(!user.ok)return false;
 const {id}=await user.json();
 if(typeof id!=='string'||!/^[0-9a-f-]{36}$/.test(id))return false;
 const r=await get('/rest/v1/perfis?select=papel&id=eq.'+id);
 return r.ok&&(await r.json())[0]?.papel==='admin';
}
Deno.serve((req:Request)=>api(req,(k:string)=>Deno.env.get(k),admin));
