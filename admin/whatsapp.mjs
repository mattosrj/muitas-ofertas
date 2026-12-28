export function pendente(p){
  return Boolean(p.publicado && !p.encerrado_em && p.compartilhado===false);
}

export async function carregarEnvios(db,produtos){
  const ativos=produtos.filter(p=>p.publicado&&!p.encerrado_em);
  const enviados=new Set();
  for(let i=0;i<ativos.length;i+=50){
    const {data,error}=await db.from('mo_whatsapp').select('produto_id')
      .in('produto_id',ativos.slice(i,i+50).map(p=>p.id));
    if(error||!Array.isArray(data))throw Error('Consulta indisponível');
    for(const r of data)enviados.add(String(r.produto_id));
  }
  for(const p of ativos)p.compartilhado=enviados.has(String(p.id));
}

export async function alternarEnvio(db,p){
  if(!p.publicado||p.encerrado_em||typeof p.compartilhado!=='boolean')throw Error('Estado inválido');
  const tabela=db.from('mo_whatsapp');
  const salvar=!p.compartilhado;
  const op=salvar?tabela.insert({produto_id:p.id}):tabela.delete().eq('produto_id',p.id);
  const {data,error}=await op.select('produto_id').single();
  if(error||!data||String(data.produto_id)!==String(p.id))throw Error('Sem confirmação');
  p.compartilhado=salvar;
}
