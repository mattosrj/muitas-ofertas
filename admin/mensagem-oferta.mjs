const moeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL"
});
function gerarMensagem(produto) {
  const preco = moeda.format(produto.preco);

  return [
    `🛍️ ${produto.nome}`,
    "",
    `👉 Veja esta oferta em ${produto.loja}`,
    "",
    produto.preco_anterior != null && Number(produto.preco_anterior)>Number(produto.preco)
      ? `💰 De: ~${moeda.format(produto.preco_anterior)}~ por *${preco}*`
      : `💰 ${preco}`,
    ...(produto.codigo_cupom ? ["", `🎟️ Cupom: ${produto.codigo_cupom}`] : []),
    "",
    `🔗 ${produto.link}`,
    "",
    "#publi - Comprando pelo link você economiza e ajuda nosso trabalho.",
    "Produto sujeito a alterações de preço e estoque"
  ].join("\n");
}

// Confirmação discreta no próprio botão, sem interromper o usuário com um popup.
function feedbackCopiaWhatsApp(botao, copiado) {
  clearTimeout(botao._timerFeedbackCopia);
  botao.classList.remove('copia-confirmada', 'copia-falhou');
  botao.classList.add(copiado ? 'copia-confirmada' : 'copia-falhou');
  botao.textContent = copiado ? '✓ Copiado!' : 'Não foi possível copiar';
  botao._timerFeedbackCopia = setTimeout(() => {
    botao.classList.remove('copia-confirmada', 'copia-falhou');
    botao.textContent = '📋 Copiar WhatsApp';
  }, 1900);
}

async function copiarMensagem(produto, botao) {
  if (botao.disabled) return;
  botao.disabled = true;
  try {
    await navigator.clipboard.writeText(gerarMensagem(produto));
    feedbackCopiaWhatsApp(botao, true);
    return true;
  } catch (erro) {
    console.error('Falha ao copiar mensagem para o WhatsApp:', erro);
    feedbackCopiaWhatsApp(botao, false);
    return false;
  } finally {
    botao.disabled = false;
  }
}

export { gerarMensagem, copiarMensagem };
