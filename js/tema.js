
/* Muitas Ofertas - tema automático, claro e escuro */
(() => {
  'use strict';

  const CHAVE = 'muitas-ofertas-tema';
  const temaSistema = window.matchMedia(
    '(prefers-color-scheme: dark)'
  );

  const botoes = document.querySelectorAll(
    '.tema-botao[data-tema]'
  );

  const seletores = document.querySelectorAll(
    '.tema-mobile-select'
  );

  let preferencia = 'auto';

  try {
    const salva = localStorage.getItem(CHAVE);

    if (salva === 'light' || salva === 'dark') {
      preferencia = salva;
    }
  } catch (erro) {
    console.debug('Preferência não disponível');
  }

  function aplicarTema() {
    if (preferencia === 'auto') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute(
        'data-theme',
        preferencia
      );
    }

    botoes.forEach(botao => {
      const selecionado =
        botao.dataset.tema === preferencia;

      botao.setAttribute(
        'aria-pressed',
        String(selecionado)
      );
    });

    seletores.forEach(seletor => {
      seletor.value = preferencia;
    });
  }

  function escolherTema(tema) {
    if (!['auto', 'light', 'dark'].includes(tema)) {
      return;
    }

    preferencia = tema;

    try {
      if (tema === 'auto') {
        localStorage.removeItem(CHAVE);
      } else {
        localStorage.setItem(CHAVE, tema);
      }
    } catch (erro) {
      console.debug('Não foi possível salvar o tema');
    }

    aplicarTema();
  }

  botoes.forEach(botao => {
    botao.addEventListener('click', () => {
      const tema = botao.dataset.tema;

      // Repetir o clique restaura o automático.
      escolherTema(
        preferencia === tema ? 'auto' : tema
      );
    });
  });

  seletores.forEach(seletor => {
    seletor.addEventListener('change', () => {
      escolherTema(seletor.value);
    });
  });

  if (typeof temaSistema.addEventListener === 'function') {
    temaSistema.addEventListener(
      'change',
      aplicarTema
    );
  } else {
    temaSistema.addListener(aplicarTema);
  }

  aplicarTema();
})();
