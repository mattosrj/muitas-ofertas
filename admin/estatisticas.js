import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const supabase = createClient('https://gtifivpqkmuofhdnkotn.supabase.co', 'sb_publishable_5NSEEZgb_TsEucB0-_OCog_re5mvf-O');
const $ = id => document.getElementById(id);
const numero = x => new Intl.NumberFormat('pt-BR').format(x || 0);
let dias = 7, carregando = false;
const SVG = 'http://www.w3.org/2000/svg';
function svg(tag, attrs={}, texto) {
  const el = document.createElementNS(SVG, tag);
  Object.entries(attrs).forEach(([chave, valor])=>el.setAttribute(chave, String(valor)));
  if (texto !== undefined) el.textContent = texto;
  return el;
}
function linhaTabela(alvo, registros, nome, quantidade) {
  alvo.replaceChildren();
  if (!registros?.length) {
    const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=2;td.className='vazio';td.textContent='Nenhum dado disponível';tr.append(td);alvo.append(tr);return;
  }
  registros.forEach(x=>{
    const tr=document.createElement('tr'),td=document.createElement('td'),total=document.createElement('td');
    td.textContent=String(x[nome]||'Direto / não informado');td.title=td.textContent;
    total.textContent=numero(Number(x[quantidade])||0);tr.append(td,total);alvo.append(tr);
  });
}
function desenharGrafico(dados) {
  const area=$('grafico');area.replaceChildren();
  $('grafico-vazio').hidden = dados.length > 0;
  if (!dados.length) return;
  const W=900,H=240,L=55,R=20,T=18,B=40, gw=W-L-R,gh=H-T-B;
  const maximo=Math.max(1,...dados.map(x=>Math.max(Number(x.visitas)||0,Number(x.visualizacoes)||0)));
  for(let k=0;k<=4;k++){
    const y=T+gh*(k/4),valor=Math.round(maximo*(1-k/4));
    area.append(svg('line',{x1:L,y1:y,x2:W-R,y2:y,class:'grade-grafico'}));
    area.append(svg('text',{x:L-9,y:y+4,'text-anchor':'end',class:'eixo'},String(valor)));
  }
  const passo=dados.length>1?gw/(dados.length-1):0;
  const pontos=chave=>dados.map((x,i)=>`${L+i*passo},${T+gh-gh*(Number(x[chave])||0)/maximo}`).join(' ');
  area.append(svg('polyline',{points:pontos('visualizacoes'),fill:'none',stroke:'#64748b','stroke-width':2.5,'stroke-linecap':'round','stroke-linejoin':'round'}));
  area.append(svg('polyline',{points:pontos('visitas'),fill:'none',stroke:'var(--linha)','stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round'}));
  const labels=[0,Math.floor((dados.length-1)/2),dados.length-1].filter((v,i,a)=>a.indexOf(v)===i);
  labels.forEach(i=>{
    const d=dados[i].data, s=/^\d{4}-\d{2}-\d{2}$/.test(d)?`${d.slice(8,10)}/${d.slice(5,7)}`:d;
    area.append(svg('text',{x:L+i*passo,y:H-13,'text-anchor':i===0?'start':i===dados.length-1?'end':'middle',class:'eixo'},s));
  });
  area.append(svg('line',{x1:660,y1:12,x2:686,y2:12,stroke:'var(--linha)','stroke-width':3}));
  area.append(svg('text',{x:691,y:16,class:'eixo'},'Visitas'));
  area.append(svg('line',{x1:772,y1:12,x2:798,y2:12,stroke:'#64748b','stroke-width':3}));
  area.append(svg('text',{x:803,y:16,class:'eixo'},'Páginas'));
}
async function confirmarAdministrador(){
  const {data:{user},error}=await supabase.auth.getUser();
  if (error||!user) return false;
  const {data:perfil,error:e}=await supabase.from('perfis').select('papel').eq('id',user.id).single();
  return !e&&perfil?.papel==='admin';
}
async function carregar(){
  if(carregando)return;carregando=true;
  $('status').textContent='Consultando as estatísticas da Cloudflare...';
  try {
    const {data,error}=await supabase.functions.invoke('analytics-cloudflare',{body:{dias}});
    if(error){
      let detalhe=error.message || 'Falha desconhecida.';
      // Mensagem "Failed to send..." normalmente indica rede, preflight CORS
      // ou function não encontrada. O servidor da Cloudflare pode nem ter sido consultado.
      if(error.name === 'FunctionsFetchError') {
        detalhe='Não foi possível conectar à Edge Function analytics-cloudflare. '
          +'Confira se ela está publicada no Supabase. Se estiver, pressione F12, '
          +'abra a aba Rede/Network e verifique a chamada OPTIONS (CORS).';
      } else if(error.name === 'FunctionsHttpError') {
        const status=error.context?.status;
        try {
          if(error.context?.json){
            const resposta=await error.context.json();
            detalhe=resposta.erro || resposta.message || detalhe;
          }
        } catch {}
        if(status && !/HTTP\s*\d+/i.test(detalhe)) detalhe+=` (HTTP ${status})`;
      }
      throw Error(detalhe);
    }
    if(data?.erro)throw Error(data.erro);
    const serie=data?.serie||[];
    $('total-visitas').textContent=numero(data.totalVisitas);
    $('total-paginas').textContent=numero(data.totalPaginas);
    $('paginas-por-visita').textContent=data.totalVisitas?new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2}).format(data.totalPaginas/data.totalVisitas):'0';
    desenharGrafico(serie);
    linhaTabela($('paginas'),data.paginas,'nome','visualizacoes');
    linhaTabela($('origens'),data.origens,'nome','visualizacoes');
    $('status').textContent=`Dados recebidos para os últimos ${dias} dias.`;
  }catch(e){console.error(e);$('status').textContent='Não foi possível carregar os dados: '+e.message;}
  finally{carregando=false;}
}
document.querySelectorAll('[data-dias]').forEach(botao=>botao.addEventListener('click',()=>{
  dias=Number(botao.dataset.dias);document.querySelectorAll('[data-dias]').forEach(b=>b.setAttribute('aria-pressed',String(b===botao)));carregar();
}));
$('atualizar').addEventListener('click',carregar);
(async()=>{
  try {if(!await confirmarAdministrador()){$('aviso-login').hidden=false;return;} $('conteudo').hidden=false;await carregar();}
  catch(e){console.error(e);$('aviso-login').hidden=false;}
})();
