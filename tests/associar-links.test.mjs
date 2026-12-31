import test from 'node:test';
import assert from 'node:assert/strict';
import {separar,detalhes,associar} from '../admin/associar-links.mjs';

const row={id:1,nome:'Ventilador de Mesa 127 V (Pix)',url_origem:'https://www.mercadolivre.com.br/p/MLB12345678',preco_encontrado:129};
const outro={...row,id:2,nome:'Ventilador de Mesa 220 V',url_origem:'https://www.mercadolivre.com.br/p/MLB22345678'};
const itens=[row,outro];
const p=detalhes('Ventilador de Mesa 127 V - R$ 129,00');
test('ordem invertida e preço alterado',()=>{
  const q=detalhes('Ventilador de Mesa 220 V - R$ 1.234,56');
  assert.equal(q.preco,1234.56);
  assert.deepEqual(associar(itens,[q,p]),[outro,row]);
});
test('sem prévia ou sem correspondência',()=>{
  assert.deepEqual(associar(itens,[{nome:''},{nome:'Ventilador de Mesa'}]),[null,null]);
});
test('títulos ambíguos e colisões',()=>{
  assert.deepEqual(associar([row,{...row,id:3}],[p]),[null]);
  assert.deepEqual(associar(itens,[p,p]),[null,null]);
});
test('código divergente prevalece sobre título semelhante',()=>{
  assert.deepEqual(associar(itens,[{...p,url:outro.url_origem}]),[null]);
});
test('recusa lista repetida, domínios externos e excesso de links',()=>{
  const a='https://meli.la/Abc123';
  assert.deepEqual(separar(a+'\r\n'+a+'X'),[a,a+'X']);
  for(const s of ['',a+' '+a,'https://example.org/',Array(6).fill(a).join(' ')])assert.throws(()=>separar(s));
});
test('título abreviado exige preço correspondente e prefixo longo',()=>{
  const longo={...row,nome:'Mini ventilador de mesa com suporte de alumínio e três velocidades bivolt'};
  const preview={nome:longo.nome+' para escritório',preco:129};
  assert.deepEqual(associar([longo],[preview]),[longo]);
  assert.deepEqual(associar([longo],[{...preview,preco:179}]),[null]);
});