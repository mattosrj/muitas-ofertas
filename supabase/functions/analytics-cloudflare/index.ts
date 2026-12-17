// Muitas Ofertas — API privada de métricas Cloudflare.
// Deploy com --no-verify-jwt: o próprio código valida o token do usuário no Supabase Auth.
// Nunca exponha CF_ANALYTICS_TOKEN no site, no repositório ou em mensagens.
const corsHeaders = (origem: string | null) => {
  const permitido = origem === 'https://mattosrj.github.io' || origem === 'https://muitasofertas.mattosinfra.com.br' || /^http:\/\/(localhost|127\.0\.0\.1):\d{2,5}$/.test(origem || '');
  return {
    'Access-Control-Allow-Origin': permitido && origem ? origem : 'https://mattosrj.github.io',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    // Cobrir os cabeçalhos enviados pelo SDK Supabase atual e futuro.
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-retry-count, traceparent, tracestate, baggage, x-supabase-api-version',
    'Vary': 'Origin',
    'Cache-Control': 'private, no-store',
  };
};
const resposta = (status: number, dados: unknown, cabecalhos: Record<string,string>) =>
  new Response(JSON.stringify(dados), {status,headers:{...cabecalhos,'Content-Type':'application/json; charset=utf-8'}});
const QUERY = `query Analiticos($account: string!, $site: string!, $start: Date!, $end: Date!) {
  viewer { accounts(filter: { accountTag: $account }) {
    dias: rumPageloadEventsAdaptiveGroups(filter: {siteTag:$site,date_geq:$start,date_leq:$end}, limit:35,orderBy:[date_ASC]) {
      count sum { visits } dimensions { date }
    }
    paginas: rumPageloadEventsAdaptiveGroups(filter: {siteTag:$site,date_geq:$start,date_leq:$end}, limit:50,orderBy:[count_DESC]) {
      count dimensions { requestHost requestPath }
    }
    origens: rumPageloadEventsAdaptiveGroups(filter: {siteTag:$site,date_geq:$start,date_leq:$end}, limit:30,orderBy:[count_DESC]) {
      count dimensions { refererHost }
    }
  } }
}`;
Deno.serve(async (req) => {
  const headers = corsHeaders(req.headers.get('Origin'));
  if (req.method === 'OPTIONS') return new Response(null,{status:204,headers});
  if (req.method !== 'POST') return resposta(405,{erro:'Método não permitido.'},headers);
  const sbUrl=Deno.env.get('SUPABASE_URL');
  const sbKey=Deno.env.get('SUPABASE_ANON_KEY');
  const cfToken=Deno.env.get('CF_ANALYTICS_TOKEN');
  const cfAccount=Deno.env.get('CF_ACCOUNT_ID');
  const cfSite=Deno.env.get('CF_SITE_TAG');
  if(!sbUrl||!sbKey||!cfToken||!cfAccount||!cfSite) return resposta(503,{erro:'Integração não configurada no Supabase: faltam as variáveis de ambiente.'},headers);
  const auth=req.headers.get('Authorization')||'';
  if(!/^Bearer\s+\S+$/i.test(auth))return resposta(401,{erro:'É necessário entrar no Admin.'},headers);
  const authHeaders={apikey:sbKey,Authorization:auth};
  try {
    const verifica=await fetch(`${sbUrl}/auth/v1/user`,{headers:authHeaders});
    if(!verifica.ok)return resposta(401,{erro:'Sessão expirada. Entre novamente no Admin.'},headers);
    const usuario=await verifica.json();
    if(!usuario?.id)return resposta(401,{erro:'Usuário não identificado.'},headers);
    const perfis=await fetch(`${sbUrl}/rest/v1/perfis?select=papel&id=eq.${encodeURIComponent(usuario.id)}&limit=1`,{headers:authHeaders});
    if(!perfis.ok)return resposta(403,{erro:'Não foi possível confirmar a permissão administrativa.'},headers);
    const papeis=await perfis.json();
    if(!Array.isArray(papeis)||papeis[0]?.papel!=='admin')return resposta(403,{erro:'Acesso exclusivo ao administrador.'},headers);
    const body=await req.json().catch(()=>({}));
    const n=body?.dias===30?30:7;
    const hoje=new Date();
    const fim=hoje.toISOString().slice(0,10);
    const inicio=new Date(hoje.getTime()-(n-1)*86400000).toISOString().slice(0,10);
    const cf=await fetch('https://api.cloudflare.com/client/v4/graphql',{
      method:'POST',headers:{Authorization:`Bearer ${cfToken}`,'Content-Type':'application/json'},
      body:JSON.stringify({query:QUERY,variables:{account:cfAccount,site:cfSite,start:inicio,end:fim}})
    });
    const json=await cf.json().catch(()=>({}));
    if(!cf.ok||json.errors?.length)return resposta(502,{erro:'Cloudflare recusou a consulta: '+(json.errors?.[0]?.message||`HTTP ${cf.status}`)},headers);
    const account=json.data?.viewer?.accounts?.[0];
    if(!account)return resposta(502,{erro:'Cloudflare não retornou a conta esperada; confira Account ID e Site Tag.'},headers);
    const dias=Array.isArray(account.dias)?account.dias:[];
    const serie=dias.map((x:{dimensions?:{date?:string},count?:number,sum?:{visits?:number}})=>({
      data:x.dimensions?.date||'',visitas:Number(x.sum?.visits||0),visualizacoes:Number(x.count||0)
    })).filter((x:{data:string})=>/^\d{4}-\d{2}-\d{2}$/.test(x.data));
    const totalVisitas=serie.reduce((t:number,x:{visitas:number})=>t+x.visitas,0);
    const totalPaginas=serie.reduce((t:number,x:{visualizacoes:number})=>t+x.visualizacoes,0);
    const paginas=(account.paginas||[]).filter((x:{dimensions?:{requestPath?:string,requestHost?:string}})=>
      ((x.dimensions?.requestHost==='mattosrj.github.io' && (x.dimensions?.requestPath||'').startsWith('/muitas-ofertas/')) ||
       (x.dimensions?.requestHost==='muitasofertas.mattosinfra.com.br' && !(x.dimensions?.requestPath||'').startsWith('/admin/')))
      .map((x:{dimensions:{requestPath:string},count?:number})=>({nome:x.dimensions.requestPath,visualizacoes:Number(x.count||0)}))
      .slice(0,10);
    const origens=(account.origens||[]).map((x:{dimensions?:{refererHost?:string},count?:number})=>({
      nome:x.dimensions?.refererHost||'Direto / não identificado',visualizacoes:Number(x.count||0)
    })).slice(0,10);
    return resposta(200,{totalVisitas,totalPaginas,serie,paginas,origens},headers);
  }catch(e){console.error(e);return resposta(500,{erro:'Erro interno ao consultar estatísticas.'},headers);}
});
