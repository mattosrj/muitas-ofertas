import {gerarMensagem,copiarMensagem} from './mensagem-oferta.mjs';

export function prepararWhatsApp(produto){
  // A gravação já terminou. Uma falha ao montar a prévia não pode repetir a publicação.
  try {
    const box=document.createElement('dialog');
    box.className='mo-publicada';
    box.setAttribute('aria-label','Compartilhar oferta publicada');
    box.innerHTML=`<form method="dialog"><button aria-label="Fechar" value="fechar">×</button></form>
      <h2>Oferta publicada no site</h2>
      <p>Selecione o grupo <strong>Muitas Ofertas</strong> no WhatsApp e confirme o envio.</p>
      <textarea aria-label="Mensagem para o WhatsApp" rows="9" readonly></textarea>
      <a target="_blank" rel="noopener noreferrer">Abrir WhatsApp com a mensagem</a>
      <button type="button">Copiar mensagem</button>
      <small>Abrir ou copiar não marca a oferta como enviada.</small>`;
    const text=gerarMensagem(produto);
    const area=box.querySelector('textarea');
    area.value=text;
    box.querySelector('a').href='https://api.whatsapp.com/send?text='+encodeURIComponent(text);
    const copy=box.querySelector('button[type=button]');
    copy.onclick=async()=>{if(!await copiarMensagem(produto,copy)){area.focus();area.select();}};
    box.addEventListener('close',()=>box.remove(),{once:true});
    document.body.append(box);
    box.showModal();
  }catch{console.warn('A mensagem continua disponível no painel de ofertas.');}
}