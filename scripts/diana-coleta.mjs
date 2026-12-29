// A função fonte deve retornar somente ofertas verificadas de origem autorizada.
// Nenhuma chave do Supabase é necessária no executor.
import {valido} from '../supabase/functions/diana-ingest/api.mjs';

export async function executar(fonte,token,request=fetch) {
  if (!/^[a-f0-9]{64}$/.test(token)) throw Error('Credencial ausente ou inválida');
  async function chamar(lote) {
    const res=await request('https://gtifivpqkmuofhdnkotn.supabase.co/functions/v1/diana-ingest',{
      method:lote?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(20000),
      headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
      body:lote?JSON.stringify(lote):undefined
    });
    if (res.status!==200) throw Error('Sem confirmação da API');
    const data=await res.json();
    const {pendentes:p,adicionados_hoje:h,vagas_disponiveis:v}=data;
    if (![p,h,v].every(n=>Number.isSafeInteger(n)&&n>=0)||p>20||h>15||v!==Math.min(20-p,15-h))
      throw Error('Cota inconsistente');
    if(lote){
      const {inseridos:i,duplicados:d,sem_vaga:s}=data;
      if(![i,d,s].every(n=>Number.isSafeInteger(n)&&n>=0)||i+d+s!==lote.length||i>h||i>p)
        throw Error('Lote sem confirmação');
    }
    return data;
  }
  const inicial=await chamar();
  if(!inicial.vagas_disponiveis) return inicial;
  const limite=Math.min(3,inicial.vagas_disponiveis);
  const itens=await fonte(limite);
  if(!Array.isArray(itens)||!itens.length||!itens.every(valido)) throw Error('Fonte sem lote válido');
  const atual=await chamar();
  if(!atual.vagas_disponiveis) return atual;
  return chamar(itens.slice(0,Math.min(limite,atual.vagas_disponiveis)));
}
