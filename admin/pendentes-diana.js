import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { prepararLote, urlAfiliado, validarPreco } from './pendentes-diana-validacao.mjs?v=cota25';
const SUPABASE_URL = "https://gtifivpqkmuofhdnkotn.supabase.co";
const SUPABASE_KEY = "sb_publishable_5NSEEZgb_TsEucB0-_OCog_re5mvf-O";
const db=createClient(SUPABASE_URL,SUPABASE_KEY), table='mo_achados_diana';
const $=id=>document.getElementById(id);
const msg=t=>{ $('status').textContent=t; };
const brl=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const date=new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'});
function el(tag,text){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;}
function label(text,field){const n=el('label',text);n.append(field);return n;}
function previaAfiliado(link,origem){
  const box=el('div'), status=el('p','Cole o link para conferir a foto do produto.');
  status.setAttribute('role','status');
  let timer, current;
  box.append(status);
  link.addEventListener('input',()=>{
    clearTimeout(timer);
    current?.abort();
    box.replaceChildren(status);
    status.textContent=link.value.trim()?'Confira o formato do link de afiliado.':'Cole o link para conferir a foto do produto.';
    let url;
    try { url=urlAfiliado(link.value,origem); } catch { return; }
    const ctrl=new AbortController();
    current=ctrl;
    status.textContent='Buscando foto do anúncio…';
    timer=setTimeout(async()=>{
      const timeout=setTimeout(()=>ctrl.abort(),12000);
      try{
        const r=await fetch('https://muitas-ofertas-imagens.mattosde.workers.dev/?url='+encodeURIComponent(url),
          {signal:ctrl.signal,referrerPolicy:'no-referrer'});
        const data=await r.json();
        if(!r.ok||!data.sucesso||!data.imagem)throw new Error();
        const src=new URL(data.imagem);
        if(src.protocol!=='https:'||src.username||src.password||src.port)throw new Error();
        const img=el('img');
        img.alt='Prévia do produto do link de afiliado';
        img.referrerPolicy='no-referrer';
        img.src=src.href;
        await img.decode();
        if(current!==ctrl||ctrl.signal.aborted)return;
        box.replaceChildren(img,status);
        status.textContent='Confira se a foto corresponde ao anúncio original.';
      }catch{
        if(current===ctrl)status.textContent='Foto indisponível. Confira o anúncio antes de publicar.';
      }finally{clearTimeout(timeout);}
    },450);
    ctrl.signal.addEventListener('abort',()=>{
      status.textContent='Foto indisponível. Confira o anúncio antes de publicar.';
    },{once:true});
  });
  return box;
}
function prepararGerador(rows){
  const select=$('grupo-links'), copy=$('copiar-links'), status=$('aviso-links'), manual=$('manual-links');
  $('gerador').hidden=!rows.length;
  select.replaceChildren();
  for(let i=0;i<rows.length;i+=5){
    select.add(new Option((i+1)+' a '+Math.min(i+5,rows.length)+' de '+rows.length,String(i)));
  }
  function atualizar(){
    const start=Number(select.value), grupo=rows.slice(start,start+5);
    const lista=$('nomes-links');
    lista.start=start+1;
    lista.replaceChildren(...grupo.map(row=>el('li',row.nome)));
    status.textContent='';
    manual.hidden=true;
    manual.value='';
    copy.disabled=!grupo.length;
    copy.textContent=grupo.length===1?'Copiar 1 endereço':'Copiar '+grupo.length+' endereços';
    copy.onclick=async()=>{
      const urls=grupo.map(row=>row.url_origem);
      if(!urls.every(url=>/^https:\/\/(?:www|produto)\.mercadolivre\.com\.br\/[^\s?#]+$/.test(url))){
        status.textContent='Confira os links originais deste grupo. Nenhum endereço foi copiado.';
        return;
      }
      const text=urls.join('\n');
      try{
        await navigator.clipboard.writeText(text);
        status.textContent='Copiado! Agora abra o gerador e cole a lista.';
        manual.hidden=true;
      }catch{
        manual.value=text;
        manual.hidden=false;
        manual.focus();
        manual.select();
        status.textContent='Copie manualmente os endereços selecionados abaixo.';
      }
    };
  }
  select.onchange=atualizar;
  atualizar();
}
function card(row){
  const article=el('article'), original=el('a','Conferir anúncio original'), form=el('form');
  original.href=row.url_origem;original.target='_blank';original.rel='noopener noreferrer';
  const price=el('input');price.type='number';price.min='0.01';price.max='999999.99';price.step='0.01';price.required=true;price.value=String(row.preco_encontrado);
  const link=el('input');link.type='url';link.required=true;link.maxLength=2000;link.placeholder='https://meli.la/…';
  const agree=el('input');agree.type='checkbox';agree.required=true;
  const publish=el('button','Aprovar e publicar');publish.type='submit';publish.disabled=true;
  const discard=el('button','Descartar achado');discard.type='button';
  const feedback=el('p');feedback.setAttribute('role','status');
  let working=false;
  const buttons=()=>{publish.disabled=working||!agree.checked||!link.value.trim();discard.disabled=working;};
  form.addEventListener('input',buttons);
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(working||!agree.checked)return;
    try{
      const preco=validarPreco(price.value), afiliado=urlAfiliado(link.value,row.url_origem);
      working=true;buttons();feedback.textContent='Publicando…';
      const {error}=await db.rpc('mo_publicar_achado_diana',{p_id:row.id,p_link:afiliado,p_preco:preco});
      if(error)throw error;
      feedback.textContent='Oferta publicada.';await carregar('Oferta publicada.');
    }catch(err){feedback.textContent=err.message||'Falha ao publicar.';}
    finally{working=false;buttons();}
  });
  discard.addEventListener('click', async()=>{
    if(working||!confirm('Retirar este achado da fila sem publicar?'))return;
    working=true;buttons();
    try{
      const {data,error}=await db.from(table).update({estado:'descartado'}).eq('id',row.id).eq('estado','pendente').select('id').maybeSingle();
      if(error||!data)throw error||new Error('Achado não está mais pendente.');
      await carregar('Achado descartado.');
    }catch(err){feedback.textContent=err.message||'Falha ao descartar.';}
    finally{working=false;buttons();}
  });
  form.append(label('Preço conferido (R$)',price),label('Seu link de afiliado',link),previaAfiliado(link,row.url_origem),label('Confirmei o preço e as condições atuais no anúncio. ',agree),publish,discard,feedback);
  article.append(el('h3',row.nome),el('p','Mercado Livre · '+brl.format(row.preco_encontrado)+' encontrado em '+date.format(new Date(row.coletado_em))+' (Brasília)'),original,form);
  return article;
}
async function carregar(notice=''){
  const {data,error}=await db.from(table).select('id,nome,url_origem,preco_encontrado,coletado_em').eq('estado','pendente').order('coletado_em',{ascending:false}).order('id',{ascending:true}).limit(200);
  if(error){msg((notice?notice+' ':'')+'Não foi possível carregar a fila. Confira a migração e sua sessão.');return;}
  prepararGerador(data);
  $('lista').replaceChildren(...(data.length?data.map(card):[el('p','Nenhum achado pendente.')]));
  // Inclui também os achados de hoje que já foram publicados ou descartados.
  const hoje=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date());
  const inicio=hoje+'T00:00:00-03:00';
  const {count,error:falha}=await db.from(table).select('id',{count:'exact',head:true}).gte('adicionado_em',inicio);
  const resumo=(notice?notice+' ':'')+data.length+' de 20 pendentes da Diana. ';
  if(falha||count===null){msg(resumo+'Cota diária indisponível. Atualize a página.');return;}
  const vagas=Math.max(0,Math.min(25-count,20-data.length));
  msg(resumo+count+' de 25 adicionados hoje (Brasília). Vagas disponíveis agora: '+vagas+'.');
}
$('import-form').addEventListener('submit',async e=>{
  e.preventDefault();
  const b=e.submitter;
  try{
    const rows=prepararLote($('lote').value);b.disabled=true;
    const {data,error}=await db.from(table).upsert(rows,{onConflict:'url_origem',ignoreDuplicates:true}).select('id');
    if(error)throw error;
    $('lote').value='';await carregar(data.length+' adicionado(s); '+(rows.length-data.length)+' já existente(s).');
  }catch(err){msg(err.message||'Falha ao importar.');}finally{b.disabled=false;}
});
async function iniciar(){
  try{
    const {data,error}=await db.auth.getUser();
    if(error||!data.user){msg('Entre pelo painel administrativo para abrir a fila.');return;}
    const {data:perfil,error:bad}=await db.from('perfis').select('papel').eq('id',data.user.id).single();
    if(bad||perfil?.papel!=='admin'){msg('Acesso administrativo necessário.');return;}
    $('painel').hidden=false;await carregar();
  }catch{msg('Não foi possível verificar o acesso administrativo.');}
}
iniciar();
