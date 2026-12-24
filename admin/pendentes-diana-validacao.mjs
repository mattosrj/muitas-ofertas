function urlHttps(value) {
  if (typeof value !== 'string' || value.trim().length > 2000) throw new Error('URL inválida.');
  let url;
  try { url = new URL(value.trim()); } catch { throw new Error('URL inválida.'); }
  if (url.protocol !== 'https:' || url.username || url.password || url.port) throw new Error('Use um link HTTPS válido.');
  return url;
}
const hostMl = h => h === 'mercadolivre.com.br' || h.endsWith('.mercadolivre.com.br');
export function urlAfiliado(value, origem) {
  const url = urlHttps(value);
  const curto = url.hostname === 'meli.la' && /^\/[a-z0-9]+\/?$/i.test(url.pathname) && !url.search && !url.hash;
  const completo = hostMl(url.hostname) && Boolean(url.searchParams.get('matt_word')) &&
    (url.pathname.startsWith('/social/') || Boolean(url.searchParams.get('matt_tool')));
  if (!(curto || completo) || url.href === origem) throw new Error('Cole o link de afiliado gerado no Portal do Afiliado.');
  return url.href;
}
export function validarPreco(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0 || n > 999999.99 || Math.abs(n * 100 - Math.round(n * 100)) > 0.00001) {
    throw new Error('Informe um preço positivo com até duas casas decimais.');
  }
  return Math.round(n * 100) / 100;
}
export function prepararLote(raw) {
  let lote;
  try { lote = JSON.parse(raw); } catch { throw new Error('O lote precisa estar em JSON válido.'); }
  if (!Array.isArray(lote) || lote.length < 1 || lote.length > 15) throw new Error('Envie de 1 a 15 achados por lote.');
  const rows = new Map();
  for (const [i, item] of lote.entries()) {
    if (!item || typeof item.nome !== 'string' || !item.nome.trim() || item.nome.trim().length > 160 ||
        typeof item.coletado_em !== 'string' || !Number.isFinite(Date.parse(item.coletado_em))) throw new Error('Nome ou data inválida no item ' + (i + 1) + '.');
    const url = urlHttps(item.url_origem);
    if (!hostMl(url.hostname) || url.pathname === '/') throw new Error('Use o endereço completo do anúncio do Mercado Livre.');
    url.hash = '';
    for (const key of Array.from(url.searchParams.keys())) if (/^(utm_.+|matt_.+|tracking_id|reco_id)$/i.test(key)) url.searchParams.delete(key);
    url.searchParams.sort();
    const normalized = url.href;
    if (!rows.has(normalized)) rows.set(normalized, {
      nome: item.nome.trim(), url_origem: normalized, preco_encontrado: validarPreco(item.preco_encontrado),
      coletado_em: new Date(item.coletado_em).toISOString()
    });
  }
  return [...rows.values()];
}
