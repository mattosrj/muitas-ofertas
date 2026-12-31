(() => {
  const header = document.querySelector('header');
  if (!header) return;
  const preview = new URLSearchParams(location.search).get('tema') === 'verao';
  const dates = ['2026-12-31', '2027-01-04', '2027-03-20'].map(d => Date.parse(d + 'T00:00:00-03:00'));
  const banner = document.createElement('aside');
  banner.innerHTML = '<div><canvas aria-hidden="true"></canvas><strong></strong></div><button type="button"></button>';
  const [art, button] = banner.children;
  const [canvas, title] = art.children;
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let season, timer, frame, visible = false, last = 0, w, h;
  const randoms = Array.from({length: 300}, () => Math.random());

  function draw(ms) {
    if (!reduced.matches) frame = requestAnimationFrame(draw);
    if (ms - last < 33 && !reduced.matches) return;
    last = ms;
    ctx.clearRect(0, 0, w, h);
    if (season === 'verao') beach(ms / 1000);
    else fireworks(ms / 1000);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    if (!ctx || !visible || art.hidden || !banner.isConnected || document.hidden) return;
    w = art.clientWidth;
    h = art.clientHeight;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    ctx.scale(ratio, ratio);
    if (!reduced.matches || season === 'verao') draw(reduced.matches ? 2500 : performance.now());
  }
  new ResizeObserver(refresh).observe(art);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(art);
  reduced.addEventListener('change', refresh);

  function show(on) {
    art.hidden = !on;
    const summer = season === 'verao';
    button.textContent = on ? '×' : summer ? '☀ Verão' : '✦ Ano Novo';
    button.title = (on ? 'Ocultar' : 'Mostrar') + ' decoração de ' + (summer ? 'Verão' : 'Ano Novo');
    button.setAttribute('aria-label', button.title);
    refresh();
  }
  button.onclick = () => {
    show(art.hidden);
    if (!preview) {
      try { localStorage.setItem('mo-' + season + '-2027', art.hidden ? 'off' : 'on'); } catch {}
    }
  };
  function sync() {
    clearTimeout(timer);
    const now = Date.now();
    const next = dates.find(date => date > now);
    const active = !next ? null : preview || now >= dates[1] ? 'verao' : now >= dates[0] ? 'virada' : null;
    if (active !== season) {
      season = active;
      if (!active) banner.remove();
      else {
        const summer = active === 'verao';
        banner.className = 'mo-cena ' + (summer ? 'mo-verao' : 'virada');
        banner.setAttribute('aria-label', summer ? 'Verão' : 'Ano Novo');
        art.className = summer ? 'mo-praia' : 'virada-arte';
        title.innerHTML = summer ? 'Verão <i>de</i> Ofertas' : 'Feliz <b>2027</b>';
        let on = true;
        if (!preview) {
          try { on = localStorage.getItem('mo-' + season + '-2027') !== 'off'; } catch {}
        }
        show(on);
        if (!banner.isConnected) header.before(banner);
      }
    }
    refresh();
    if (next) timer = setTimeout(sync, Math.min(86400000, next - now));
  }
  sync();
  window.addEventListener('pageshow', sync);
  document.addEventListener('visibilitychange', sync);

  function fireworks(t) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const radius = Math.min(w * .125, h * .46);
    for (let i = 0; i < 4; i++) {
      const age = (t + i * 1.15) % 4.6;
      if (age > 2.65) continue;
      const x = w * [0.21, 0.86, 0.11, 0.77][i];
      const y = h * [.33,.28,.24,.39][i];
      const r = radius * [.88,1,.7,.76][i];
      if (age < .58) {
        const top = y + (h * .65 - y) * (1 - age / .58) ** 1.5;
        const trail = ctx.createLinearGradient(x,top,x,top+32);
        trail.addColorStop(0,'#fffad6');
        trail.addColorStop(1,'#ffa24100');
        ctx.fillStyle = trail;
        ctx.fillRect(x,top,1.65,32);
        continue;
      }
      const u = (age - .58) / 2.07;
      const glow = ctx.createRadialGradient(x,y,0,x,y,r);
      glow.addColorStop(0,'#ffbf73');
      glow.addColorStop(1,'#f7713000');
      ctx.fillStyle = glow;
      ctx.globalAlpha = .68 * (1-u) ** 5;
      ctx.fillRect(x-r,y-r,r*2,r*2);
      for (let j = 0; j < 116; j++) {
        const angle = j * 2.4 + i;
        const speed = r * (.28 + randoms[j] * .93);
        const dx = Math.cos(angle) * speed, dy = Math.sin(angle) * speed;
        const reach = 1 - Math.exp(-4*u);
        const px = x + dx * reach, py = y + dy * reach + r * u*u * .86;
        ctx.globalAlpha = (1-u) * (.7 + .3 * Math.sin(35*u+j));
        ctx.strokeStyle = j%4 ? '#ffb145' : i%2 ? '#ff788a' : '#fff4c2';
        ctx.lineWidth = .9;
        ctx.beginPath();
        ctx.moveTo(px,py);
        for (let k = 1; k <= 4; k++) {
          const v = Math.max(0,u-k*.035);
          ctx.lineTo(x+dx*(1-Math.exp(-4*v)),y+dy*(1-Math.exp(-4*v))+r*v*v*.86);
        }
        ctx.stroke();
        ctx.fillStyle = '#fff4ba';
        ctx.fillRect(px,py,1.6,1.6);
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function beach(t) {
    ctx.save();
    // Faíscas na trilha do sol e pequenas cristas que avançam em direção à areia.
    ctx.fillStyle = '#fffce1';
    for (let j = 0; j < 100; j++) {
      const phase = (t*.23 + randoms[j]) % 1;
      const x = .193 + (randoms[j+100]-.5)*(.07+.28*phase);
      ctx.globalAlpha = Math.sin(phase*Math.PI) * (.5+.5*Math.sin(j+t*5)) ** 3;
      ctx.fillRect(w*x,h*(.675+phase*.29),1+phase*3,1.1);
    }
    for (let i = 0; i < 4; i++) {
      const p = (t*.18 + i*.25) % 1;
      ctx.beginPath();
      for (let j = 0; j <= 350; j++) {
        const x = j/390;
        const y = .67 + p*(.43-.27*x) + .016*Math.sin(x*24+t+i) + .008*Math.sin(74*x-t*2);
        ctx.lineTo(x*w, y*h+Math.sin(j*1.8+t*3));
      }
      ctx.strokeStyle = '#fff9e8';
      ctx.lineWidth = 1.3;
      ctx.globalAlpha = Math.sin(p*Math.PI) ** 2 * .17;
      ctx.stroke();
      for (let j=0; j<240; j++) {
        const x = j/265;
        const crest = .67 + p*(.43-.27*x) + .016*Math.sin(x*24+t+i) + .008*Math.sin(74*x-t*2);
        ctx.globalAlpha = (.055+.17*randoms[j]) * Math.sin(p*Math.PI) ** 2;
        ctx.fillRect(x*w,crest*h+randoms[(j+i)%240]*3,1+randoms[j]*2,.7+randoms[j]*.75);
      }
    }
    ctx.restore();
    for (let i = 0; i < 5; i++) {
      const x = ((t*.041 + .27 + i*.077) % 1.2) - .1;
      const y = [.19,.28,.13,.22,.105][i] + .032*Math.sin(t*.9+i*2);
      const flap = Math.sin(t*5+i)*Math.max(0,Math.sin(t*1.4+i))*.58;
      ctx.save();
      ctx.translate(w*x,h*y);
      ctx.rotate(.12*Math.sin(t+i));
      const scale = Math.min(w/650,1.4) * [.85,.6,1,.7,.54][i];
      ctx.scale(scale,scale);
      ctx.fillStyle = '#122c42';
      ctx.beginPath();
      ctx.moveTo(-15,-3+flap*13);
      ctx.quadraticCurveTo(-7,-8+flap*7,0,-1);
      ctx.quadraticCurveTo(7,-9+flap*7,15,-4+flap*13);
      ctx.quadraticCurveTo(6,-6+flap*7,0,2);
      ctx.quadraticCurveTo(-6,-5+flap*7,-15,-3+flap*13);
      ctx.fill();
      ctx.restore();
    }
  }
})();