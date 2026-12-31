import {prepararWhatsApp} from './compartilhar-publicada.mjs';
import {separar,detalhes,associar} from './associar-links.mjs?v=1';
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
        const data=await consultar(url,ctrl.signal);
        if(!data.imagem)throw new Error();
        const src=new URL(data.imagem);
        if(src.protocol!=='https:'||src.username||src.password||src.port)throw new Error();
        const img=el('img');
        img.alt='Prévia do produto do link de afiliado';
        img.referrerPolicy='no-referrer';
        img.src=src.href;
        await img.decode();
        if(current!==ctrl||ctrl.signal.aborted)return;
        const info=detalhes(data.titulo);
        const title=el('strong',info.nome);
        box.replaceChildren(img,title,status);
        if(info.preco && Number(link.form.querySelector('input[type=number]').value)!==info.preco){
          status.textContent='Preço diferente na prévia: '+brl.format(info.preco)+'. Confira o valor no anúncio.';
          return;
        }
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
const cards=new Map(), cache=new Map();
let owner, revision=0;
const chave=row=>'mo:diana:rascunho:'+owner+':'+row.id;
function salvar(row,price,link){
  try{
    if(!link.value && Number(price.value)===Number(row.preco_encontrado))sessionStorage.removeItem(chave(row));
    else sessionStorage.setItem(chave(row),JSON.stringify({url:row.url_origem,price:price.value,link:link.value}));
  }catch{}
}
async function consultar(url,signal){
  const prev=cache.get(url);
  if(prev && Date.now()-prev.when<120000)return prev.data;
  const r=await fetch('https://muitas-ofertas-imagens.mattosde.workers.dev/?url='+encodeURIComponent(url),
    {signal,referrerPolicy:'no-referrer'});
  const data=await r.json();
  if(!r.ok||!data.sucesso)throw Error('Prévia indisponível');
  cache.set(url,{when:Date.now(),data});
  return data;
}
function ocupado(url,except){
  return [...cards.values()].some(c=>c!==except && c.link.value.trim() &&
    c.link.value.trim().replace(/\/$/,'')===url.replace(/\/$/,''));
}
function aplicar(row,url){
  const c=cards.get(row.id);
  if(!c||!c.article.isConnected||ocupado(url,c))return false;
  if(c.link.value.trim() && c.link.value.trim()!==url)return false;
  if(c.link.value.trim()===url)return true;
  c.link.value=url;
  c.link.dispatchEvent(new Event('input',{bubbles:true}));
  return true;
}
function resultado(p,row,rows){
  const li=el('li'), note=el('span'), jump=el('a','Revisar cartão ↓');
  const ref=el('a',p.url.length>48?'Abrir link de afiliado':p.url);
  ref.href=p.url;ref.target='_blank';ref.rel='noopener noreferrer';
  li.append(el('strong',p.nome||'Sem título disponível'),ref,note);
  function pronto(r){
    note.textContent='Rascunho de '+r.nome;
    if(p.preco && p.preco!==Number(r.preco_encontrado))
      note.textContent+=' • Preço diferente na prévia: '+brl.format(p.preco)+'. Confira antes de aprovar.';
    jump.href='#achado-'+r.id;
    li.append(jump);
  }
  if(row && aplicar(row,p.url)){pronto(row);return li;}
  li.className='rever';
  note.textContent='Sem associação segura. Abra o link e confira o produto. Nenhum campo foi substituído.';
  const select=el('select'), apply=el('button','Usar neste cartão');
  select.setAttribute('aria-label','Escolher produto para '+ref.textContent);
  select.add(new Option('Escolha o produto após conferir…',''));
  rows.forEach(r=>select.add(new Option(r.nome,String(r.id))));
  apply.type='button';apply.disabled=true;
  select.onchange=()=>{apply.disabled=!select.value;};
  apply.onclick=()=>{
    const chosen=rows.find(r=>String(r.id)===select.value);
    if(!chosen||!aplicar(chosen,p.url)){
      note.textContent='Produto ou link já preenchido. Revise o cartão antes de trocar.';
      return;
    }
    select.remove();apply.remove();li.className='';pronto(chosen);
  };
  li.append(select,apply);
  return li;
}
function configurarRetorno(rows){
  const input=$('retorno-links'), button=$('identificar'), status=$('resumo-retorno'), list=$('resultados');
  function limpar(){
    revision++;
    list.replaceChildren();status.textContent='';button.disabled=false;
  }
  limpar();input.oninput=limpar;
  button.onclick=async()=>{
    limpar();
    let links;
    try{links=separar(input.value);}catch(e){status.textContent=e.message;return;}
    const ticket=revision;
    button.disabled=true;
    status.textContent='Consultando '+links.length+' link(s)…';
    try{
      const previews=await Promise.all(links.map(async url=>{
        try{
          const data=await consultar(url,AbortSignal.timeout(15000));
          return {url,...detalhes(data.titulo)};
        }catch{return {url,nome:''};}
      }));
      if(revision!==ticket)return;
      const matches=associar(rows,previews);
      previews.forEach((p,i)=>list.append(resultado(p,matches[i],rows)));
      const duvidas=list.querySelectorAll('.rever').length;
      status.textContent=(links.length-duvidas)+' de '+links.length+' associados. '+
        (duvidas?duvidas+' para conferir manualmente. ':'')+'Nada foi publicado.';
    }finally{if(revision===ticket)button.disabled=false;}
  };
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
  article.id='achado-'+row.id;
  cards.set(row.id,{article,link});
  try{
    const draft=JSON.parse(sessionStorage.getItem(chave(row)));
    if(draft?.url===row.url_origem){
      price.value=draft.price;
      link.value=draft.link;
    }
  }catch{}
  for(const field of [price,link])field.addEventListener('input',()=>{
    agree.checked=false;
    salvar(row,price,link);
  });
  let working=false;
  const buttons=()=>{publish.disabled=working||!agree.checked||!link.value.trim();discard.disabled=working;};
  form.addEventListener('input',buttons);
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(working||!agree.checked)return;
    try{
      const preco=validarPreco(price.value), afiliado=urlAfiliado(link.value,row.url_origem);
      if(ocupado(afiliado,cards.get(row.id)))throw Error('Link repetido em outra oferta. Confira antes de publicar.');
      working=true;buttons();feedback.textContent='Publicando…';
      const {error}=await db.rpc('mo_publicar_achado_diana',{p_id:row.id,p_link:afiliado,p_preco:preco});
      if(error)throw error;
      prepararWhatsApp({nome:row.nome,loja:'Mercado Livre',preco,link:afiliado});
      try{sessionStorage.removeItem(chave(row));}catch{}
      $('retorno-links').value='';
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
      try{sessionStorage.removeItem(chave(row));}catch{}
      await carregar('Achado descartado.');
    }catch(err){feedback.textContent=err.message||'Falha ao descartar.';}
    finally{working=false;buttons();}
  });
  form.append(label('Preço conferido (R$)',price),label('Seu link de afiliado',link),previaAfiliado(link,row.url_origem),label('Confirmei o preço e as condições atuais no anúncio. ',agree),publish,discard,feedback);
  article.append(el('h3',row.nome),el('p','Mercado Livre · '+brl.format(row.preco_encontrado)+' encontrado em '+date.format(new Date(row.coletado_em))+' (Brasília)'),original,form);
  if(link.value)link.dispatchEvent(new Event('input',{bubbles:true}));
  return article;
}
async function carregar(notice=''){
  const {data,error}=await db.from(table).select('id,nome,url_origem,preco_encontrado,coletado_em').eq('estado','pendente').order('coletado_em',{ascending:false}).order('id',{ascending:true}).limit(200);
  if(error){msg((notice?notice+' ':'')+'Não foi possível carregar a fila. Confira a migração e sua sessão.');return;}
  cards.clear();
  configurarRetorno(data);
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
    owner=data.user.id;
    $('painel').hidden=false;await carregar();
  }catch{msg('Não foi possível verificar o acesso administrativo.');}
}
iniciar();

const painelGerador=$('janela-gerador');
const destinoGerador='https://www.mercadolivre.com.br/afiliados/linkbuilder';
const enderecoGerador=$('endereco-gerador');
enderecoGerador.value=destinoGerador;
$('abrir-gerador').onclick=()=>{
  const frame=document.createElement('iframe');
  frame.title='Gerador de links do Mercado Livre';
  frame.referrerPolicy='no-referrer';
  frame.allow='clipboard-write';
  frame.setAttribute('sandbox','allow-forms allow-scripts allow-same-origin');
  frame.src=destinoGerador;
  $('quadro-gerador').replaceChildren(frame);
  painelGerador.showModal();
};
painelGerador.addEventListener('close',()=>{
  $('quadro-gerador').replaceChildren();
  if(painelGerador.returnValue==='colar')$('retorno-links').focus();
});
$('copiar-gerador').onclick=async()=>{
  try{
    await navigator.clipboard.writeText(destinoGerador);
    $('info-gerador').textContent='Endereço copiado. Cole na barra do navegador e depois copie as ofertas novamente.';
  }catch{
    enderecoGerador.focus();enderecoGerador.select();
    $('info-gerador').textContent='Copie o endereço selecionado e cole na barra do navegador.';
  }
};
