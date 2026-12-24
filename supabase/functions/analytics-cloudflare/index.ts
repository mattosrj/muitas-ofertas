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
    trafego: rumPageloadEventsAdaptiveGroups(filter: {siteTag:$site,date_geq:$start,date_leq:$end}, limit:1000) {
      count sum { visits } dimensions { date requestHost requestPath refererHost }
    }
  } }
}`;
type Grupo = {
  dimensions: {date:string, requestHost:string, requestPath:string, refererHost?:string},
  count:number, sum:{visits:number}
};

function paginaPublica(host:string, path:string) {
  if (host === 'mattosrj.github.io' && path.startsWith('/muitas-ofertas/')) {
    path = path.slice('/muitas-ofertas'.length);
  } else if (host !== 'muitasofertas.mattosinfra.com.br') {
    return null;
  }
  if (/^\/(?:index\.html)?$/.test(path)) return '/';
  if (/^\/cupons(?:\.html|\/)?$/.test(path)) return '/cupons';
  return null;
}

function ranking(mapa:Map<string,number>) {
  return Array.from(mapa, ([nome,visualizacoes])=>({nome,visualizacoes}))
    .sort((a,b)=>b.visualizacoes-a.visualizacoes).slice(0,10);
}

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
    const agora=Date.now();
    const dataUTC=(atras:number)=>new Date(agora-atras*86400000).toISOString().slice(0,10);
    const serie=Array.from({length:n},(_,i)=>({data:dataUTC(n-1-i),visitas:0,visualizacoes:0}));
    const porDia=new Map(serie.map(d=>[d.data,d]));
    const porPagina=new Map<string,number>();
    const porOrigem=new Map<string,number>();
    // A janela mais recente é idêntica nos dois períodos. Não somar estimativas de consultas distintas para o mesmo dia.
    for(let offset=0;offset<n;offset+=7){
      const start=dataUTC(Math.min(n-1,offset+6)), end=dataUTC(offset);
      const cf=await fetch('https://api.cloudflare.com/client/v4/graphql',{
        method:'POST',headers:{Authorization:`Bearer ${cfToken}`,'Content-Type':'application/json'},
        body:JSON.stringify({query:QUERY,variables:{account:cfAccount,site:cfSite,start,end}})
      });
      const json=await cf.json().catch(()=>({}));
      if(!cf.ok||json.errors?.length)return resposta(502,{erro:'Cloudflare recusou a consulta: '+(json.errors?.[0]?.message||`HTTP ${cf.status}`)},headers);
      const grupos:Grupo[]=json.data?.viewer?.accounts?.[0]?.trafego;
      if(!Array.isArray(grupos)||grupos.length>=1000)
        return resposta(502,{erro:'Resposta incompleta da Cloudflare. Não foi possível calcular o período.'},headers);
      for(const grupo of grupos){
        const {date,requestHost,requestPath,refererHost}=grupo.dimensions;
        const dia=porDia.get(date);
        const pagina=paginaPublica(requestHost,requestPath||'');
        if(!pagina||!dia||date<start||date>end)continue;
        const origem=refererHost||'Direto / não identificado';
        const views=Number(grupo.count);
        dia.visualizacoes+=views;
        dia.visitas+=Number(grupo.sum.visits);
        porPagina.set(pagina,(porPagina.get(pagina)||0)+views);
        porOrigem.set(origem,(porOrigem.get(origem)||0)+views);
      }
    }
    const totalVisitas=serie.reduce((t,d)=>t+d.visitas,0);
    const totalPaginas=serie.reduce((t,d)=>t+d.visualizacoes,0);
    return resposta(200,{totalVisitas,totalPaginas,serie,paginas:ranking(porPagina),origens:ranking(porOrigem)},headers);
  }catch(e){console.error(e);return resposta(500,{erro:'Erro interno ao consultar estatísticas.'},headers);}
});

