(() => {
  const start = Date.parse('2026-12-31T00:00:00-03:00');
  const end = Date.parse('2027-01-04T00:00:00-03:00');
  const now = Date.now();
  const header = document.querySelector('header');
  if (new URLSearchParams(location.search).get('tema') === 'verao') return;
  if (!header || now < start || now >= end) return;

  const key = 'mo-virada-2027';
  const banner = document.createElement('aside');
  banner.className = 'virada';
  banner.setAttribute('aria-label', 'Ano Novo');
  banner.innerHTML = `
    <div class="virada-arte">
      <strong>Feliz <b>2027</b></strong>
      <span>Que venham novas conquistas!</span>
    </div>
    <button type="button"></button>`;
  const art = banner.firstElementChild;
  const toggle = banner.lastElementChild;
  function burst(x, y, size, delay, color) {
    const firework = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    firework.setAttribute('viewBox', '-100 -100 200 200');
    firework.setAttribute('aria-hidden', 'true');
    firework.style.cssText = `left:${x}%;top:${y}%;width:${size}em;color:${color};animation-delay:-${delay}s`;
    for (let i = 0; i < 42; i++) {
      const path = document.createElementNS(firework.namespaceURI, 'path');
      const length = 48 + (i * 23 % 45);
      path.setAttribute('transform', 'rotate(' + i * 360 / 42 + ')');
      path.setAttribute('d', `M0 13 L0 ${length - 14} m0 5 v3 m0 5 v1`);
      path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', i % 2 ? '1.3' : '2');
      path.setAttribute('stroke-linecap', 'round');
      firework.append(path);
    }
    art.append(firework);
  }
  burst(17, 48, 11, 0.5, '#ffcd64');
  burst(29, 80, 6, 2.1, '#ff9664');
  burst(81, 40, 10, 1.6, '#ffe194');
  burst(71, 78, 5, 3, '#ff9664');

  function display(enabled) {
    art.hidden = !enabled;
    toggle.textContent = enabled ? '×' : '✦ Ano Novo';
    toggle.title = enabled ? 'Ocultar decoração de Ano Novo' : 'Mostrar decoração de Ano Novo';
    toggle.setAttribute('aria-label', toggle.title);
  }
  let enabled = true;
  try { enabled = localStorage.getItem(key) !== 'off'; } catch {}
  display(enabled);
  toggle.onclick = () => {
    display(art.hidden);
    try { localStorage.setItem(key, art.hidden ? 'off' : 'on'); } catch {}
  };
  header.before(banner);
  function expire() {
    if (Date.now() >= end) banner.remove();
  }
  setTimeout(expire, end - now);
  window.addEventListener('pageshow', expire);
})();