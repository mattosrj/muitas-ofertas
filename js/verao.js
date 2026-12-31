(() => {
  const start = Date.parse('2027-01-04T00:00:00-03:00');
  const end = Date.parse('2027-03-20T00:00:00-03:00');
  const preview = new URLSearchParams(location.search).get('tema') === 'verao';
  const header = document.querySelector('header');
  if (!header) return;

  const banner = document.createElement('aside');
  banner.className = 'mo-verao';
  banner.setAttribute('aria-label', 'Verão');
  banner.innerHTML = `
    <div class="mo-praia">
      <i aria-hidden="true"></i>
      <svg class="mo-palmas" aria-hidden="true" viewBox="0 0 240 150">
        <defs>
          <path id="mo-folha" d="M0 0 Q35 -35 74 6 Q54 -4 44 0 L38 -6 40 0 29 -1 22 -7 25 -1 Q8 -4 0 0"/>
          <g id="mo-palmeira">
            <path d="M0 0 Q30 38 28 115 L15 115 Q24 60 0 0"/>
            <use href="#mo-folha" transform="rotate(-24)"/>
            <use href="#mo-folha" transform="rotate(12)"/>
            <use href="#mo-folha" transform="rotate(50) scale(.85)"/>
            <use href="#mo-folha" transform="scale(-1 1) rotate(-35) scale(.8)"/>
            <use href="#mo-folha" transform="scale(-1 1) rotate(4)"/>
            <use href="#mo-folha" transform="scale(-1 1) rotate(39) scale(.9)"/>
          </g>
        </defs>
        <use href="#mo-palmeira" transform="translate(80 46)"/>
        <use href="#mo-palmeira" transform="translate(158 78) scale(-.68 .68)"/>
      </svg>
      <svg aria-hidden="true" class="mo-mar" viewBox="0 0 1200 50" preserveAspectRatio="none">
        <path fill="#83efe1" d="M0 5 Q110 -5 250 21 T600 30 T940 18 T1200 8 V50 H0Z"/>
        <path fill="#00aebe" d="M0 9 Q110 0 250 24 T600 33 T940 21 T1200 12 V50 H0Z"/>
        <path fill="#00658b" d="M0 34 Q180 6 355 32 T735 35 T1050 26 T1200 29 V50 H0Z"/>
      </svg>
      <strong>Verão de <em>Ofertas</em></strong>
    </div>
    <button type="button"></button>`;
  const art = banner.firstElementChild;
  const button = banner.lastElementChild;
  const key = 'mo-verao-2027';
  function show(on) {
    art.hidden = !on;
    button.textContent = on ? '×' : '☀ Verão';
    button.title = (on ? 'Ocultar' : 'Mostrar') + ' decoração de Verão';
    button.setAttribute('aria-label', button.title);
  }
  show(true);
  button.onclick = () => {
    show(art.hidden);
    if (!preview) {
      try { localStorage.setItem(key, art.hidden ? 'off' : 'on'); } catch {}
    }
  };

  let timer;
  function sync() {
    clearTimeout(timer);
    const now = Date.now();
    if (now >= end) {
      banner.remove();
      return;
    }
    if (now >= start || preview) {
      if (!preview) {
        try { show(localStorage.getItem(key) !== 'off'); } catch {}
      }
      if (!banner.isConnected) header.before(banner);
    }
    // Evita exceder o limite de duração de setTimeout em abas abertas por semanas.
    timer = setTimeout(sync, Math.min(86400000, (now < start ? start : end) - now));
  }
  sync();
  window.addEventListener('pageshow', sync);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) sync();
  });
})();