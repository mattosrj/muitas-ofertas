import { urlAfiliado } from './pendentes-diana-validacao.mjs?v=cota25';

export function separar(texto){
  const linhas=texto.trim().split(/\s+/).filter(Boolean);
  if(!linhas.length || linhas.length>5) throw Error('Cole de 1 a 5 links do gerador.');
  const links=linhas.map((s,i)=>{
    try{return urlAfiliado(s);}
    catch{throw Error('Confira o link '+(i+1)+'. Use um link curto ou completo do gerador.');}
  });
  if(new Set(links.map(l=>l.replace(/\/$/,''))).size!==links.length)
    throw Error('Há links repetidos. Remova as duplicatas antes de identificar.');
  return links;
}

export function detalhes(titulo){
  const texto=String(titulo||'').trim();
  const fim=/\s+[-–—]\s*R\$\s*([\d.]+(?:,\d{2})?)\s*$/i.exec(texto);
  return {nome:fim?texto.slice(0,fim.index):texto,
    preco:fim?Number(fim[1].replaceAll('.','').replace(',','.')):null};
}

function normalizar(s){
  return s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
    .replace(/\s*\(\s*(?:no\s+)?pix\s*\)\s*$/,'')
    .replace(/[^\p{L}\p{N}+,.-]+/gu,' ').trim().replace(/\s+/g,' ');
}
function codigo(link){
  try{
    const url=new URL(link);
    if(!/^(?:www\.|produto\.)?mercadolivre\.com\.br$/.test(url.hostname))return '';
    const m=url.pathname.match(/(?:\/p\/|^\/)MLB-?(\d{6,15})(?:\/|$|-)/i);
    return m?m[1]:'';
  }catch{return '';}
}

export function associar(rows,previews){
  const sugestoes=previews.map(p=>{
    const id=codigo(p.url), nome=normalizar(p.nome);
    const porNome=rows.filter(r=>{
      const n=normalizar(r.nome);
      return (n.length>=10 && nome===n) ||
        (n.length>=65 && nome.startsWith(n+' ') && p.preco===Number(r.preco_encontrado));
    });
    const candidatos=id?rows.filter(r=>codigo(r.url_origem)===id):porNome;
    if(candidatos.length!==1)return null;
    const row=candidatos[0];
    if(id && porNome.length && !porNome.includes(row))return null;
    return row;
  });
  return sugestoes.map(r=>r && sugestoes.filter(x=>x===r).length===1?r:null);
}
