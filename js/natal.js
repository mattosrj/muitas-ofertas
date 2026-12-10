/* Decoração leve e temporária. Não altera cards, links nem o Supabase. */
(() => {
  const agora = new Date();
  // Natal 2026 até 05/01/2027; a partir de 06/01 o visual volta ao padrão.
  const diaLocal = agora.getFullYear() * 10000 + (agora.getMonth() + 1) * 100 + agora.getDate();
  if (diaLocal < 20261201 || diaLocal >= 20270106) return;
  if (document.body.dataset.moNatal === "off") return;
  const chave = "muitas-ofertas-natal-2026";
  let ligado = true;
  try { ligado = localStorage.getItem(chave) !== "off"; } catch {}
  const cabecalho = document.querySelector("header");
  if (!cabecalho) return;

  // Pisca-pisca multicolorido: fio irregular e lâmpadas variadas.
  // Fica na área reservada sobre a marca, sem cobrir o título do site.
  const ns = "http://www.w3.org/2000/svg";
  const luzes = document.createElementNS(ns, "svg");
  luzes.setAttribute("viewBox", "0 0 1200 48");
  luzes.setAttribute("preserveAspectRatio", "none");
  luzes.setAttribute("class", "mo-natal-luzes");
  luzes.setAttribute("aria-hidden", "true");
  const controles = [29,35,25,37,31,27,39,28,34,26,36,30];
  const fio = document.createElementNS(ns, "path");
  const curvas = controles.map((profundidade,i) =>
    `Q ${i * 100 + 50} ${profundidade} ${(i + 1) * 100} 5`).join(" ");
  fio.setAttribute("d", "M 0 5 " + curvas);
  fio.setAttribute("class", "mo-natal-fio");
  luzes.appendChild(fio);
  const cores = ["#ff4343","#ffd32d","#21e573","#2fafff","#f36df3","#ff9334","#16ded4"];
  for (let i = 0; i <= 48; i++) {
    const x = i * 25;
    const segmento = Math.min(Math.floor(x / 100), 11);
    const t = (x % 100) / 100;
    const yFio = 5 + 2 * (controles[segmento] - 5) * t * (1 - t);
    const soquete = document.createElementNS(ns, "rect");
    soquete.setAttribute("class", "mo-natal-soquete");
    soquete.setAttribute("x", String(x-3));
    soquete.setAttribute("y", String(yFio+1));
    soquete.setAttribute("width", "6");
    soquete.setAttribute("height", "4.5");
    soquete.setAttribute("rx", "1.2");
    const lampada = document.createElementNS(ns, "path");
    lampada.setAttribute("class", "mo-natal-lampada");
    const y = yFio + 5;
    // Mescla as referências: pequenas gotas pontudas e lâmpadas clássicas.
    const formato = i % 5 === 0
      ? `M ${x-5} ${y} Q ${x-8} ${y+8} ${x-4} ${y+13} Q ${x} ${y+20} ${x+4} ${y+13} Q ${x+8} ${y+8} ${x+5} ${y} Z`
      : `M ${x-4.5} ${y} Q ${x-8} ${y+5} ${x-5} ${y+10} L ${x} ${y+20} L ${x+5} ${y+10} Q ${x+8} ${y+5} ${x+4.5} ${y} Z`;
    lampada.setAttribute("d", formato);
    lampada.style.setProperty("--lamp", cores[(i * 3) % cores.length]);
    lampada.style.setProperty("--atraso", `-${((i * 0.29) % 2.2).toFixed(2)}s`);
    const brilho = document.createElementNS(ns, "path");
    brilho.setAttribute("class", "mo-natal-reflexo");
    brilho.setAttribute("d", `M ${x-2.8} ${y+4} Q ${x-4.6} ${y+7} ${x-2.5} ${y+10}`);
    luzes.append(soquete,lampada,brilho);
  }
  // Moldura com pisca-pisca nas laterais e na borda inferior da tela.
  // Elementos SVG, sem bibliotecas, capturas de clique ou imagens externas.
  const moldura = document.createElementNS(ns, "svg");
  moldura.setAttribute("class", "mo-natal-moldura");
  moldura.setAttribute("aria-hidden", "true");
  function desenharMoldura() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (w < 250 || h < 250) return;
    moldura.setAttribute("viewBox", `0 0 ${w} ${h}`);
    moldura.replaceChildren();
    const compacto = w <= 600;
    const borda = compacto ? 5 : 9;
    const intervalo = compacto ? 95 : 66;
    let indice = 0;
    function adicionarFio(d) {
      const p = document.createElementNS(ns, "path");
      p.setAttribute("d", d);
      p.setAttribute("class", "mo-natal-fio");
      moldura.appendChild(p);
    }
    function adicionarLampada(x, y, angulo = 0) {
      const grupo = document.createElementNS(ns, "g");
      grupo.setAttribute("transform", `translate(${x} ${y}) rotate(${angulo}) scale(${compacto ? 0.67 : 0.85})`);
      const soquete = document.createElementNS(ns, "rect");
      soquete.setAttribute("class", "mo-natal-soquete");
      soquete.setAttribute("x", "-3");
      soquete.setAttribute("y", "0");
      soquete.setAttribute("width", "6");
      soquete.setAttribute("height", "5");
      soquete.setAttribute("rx", "1.1");
      const lampada = document.createElementNS(ns, "path");
      lampada.setAttribute("class", "mo-natal-lampada");
      lampada.setAttribute("d", "M -4.5 5 Q -8 10 -4 16 L 0 25 L 4 16 Q 8 10 4.5 5 Z");
      lampada.style.setProperty("--lamp", cores[(indice * 3 + 2) % cores.length]);
      lampada.style.setProperty("--atraso", `-${((indice * 0.31) % 2.4).toFixed(2)}s`);
      const reflexo = document.createElementNS(ns, "path");
      reflexo.setAttribute("class", "mo-natal-reflexo");
      reflexo.setAttribute("d", "M -2.3 9 Q -4.5 12 -2.1 15");
      grupo.append(soquete, lampada, reflexo);
      moldura.appendChild(grupo);
      indice++;
    }
    // Os fios acompanham a borda, com pequenas curvas irregulares.
    const inicio = compacto ? 82 : 104;
    const fim = h - (compacto ? 58 : 66);
    for (const lado of ["esquerdo", "direito"]) {
      const x = lado === "esquerdo" ? borda : w - borda;
      let d = `M ${x} ${inicio}`;
      for (let y = inicio; y < fim; y += intervalo) {
        const proximo = Math.min(y + intervalo, fim);
        const desvio = (Math.floor((y-inicio)/intervalo) % 2 === 0 ? 4 : -4);
        d += ` Q ${x + (lado === "esquerdo" ? desvio : -desvio)} ${(y+proximo)/2} ${x} ${proximo}`;
      }
      adicionarFio(d);
      for (let y = inicio + 18; y < fim - 8; y += intervalo) {
        adicionarLampada(x, y, lado === "esquerdo" ? -80 : 80);
      }
    }
    const yBase = h - borda;
    let d = `M ${borda} ${yBase}`;
    const passos = Math.max(3, Math.ceil((w - 2*borda) / intervalo));
    for (let i=0;i<passos;i++) {
      const x0=borda+i*(w-2*borda)/passos;
      const x1=borda+(i+1)*(w-2*borda)/passos;
      d += ` Q ${(x0+x1)/2} ${yBase - (i%2===0?7:3)} ${x1} ${yBase}`;
    }
    adicionarFio(d);
    for (let i=1;i<passos;i++) {
      const x=borda+i*(w-2*borda)/passos;
      adicionarLampada(x,yBase-7,180);
    }
  }
  desenharMoldura();
  const faixa = document.createElement("div");
  faixa.className = "mo-natal-faixa";
  faixa.innerHTML = '🎄 <strong>Natal de Ofertas!</strong> Encontre promoções e cupons para economizar neste fim de ano. ✨';
  const controle = document.createElement("button");
  controle.type = "button";
  controle.className = "mo-natal-controle";
  controle.setAttribute("aria-label", "Ativar ou desativar decoração de Natal");
  const canvas = document.createElement("canvas");
  canvas.className = "mo-natal-neve";
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  const reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
  let flocos = [], animacao = 0, ultimo = 0;
  const quantidade = () => Math.min(window.innerWidth < 700 ? 24 : 55, Math.round(window.innerWidth / 17));
  function dimensoes() {
    const escala = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * escala);
    canvas.height = Math.round(innerHeight * escala);
    canvas.style.width = innerWidth + "px";
    canvas.style.height = innerHeight + "px";
    ctx?.setTransform(escala,0,0,escala,0,0);
    flocos = Array.from({length:quantidade()},()=>({
      x:Math.random()*innerWidth,y:Math.random()*innerHeight,
      r:1+Math.random()*2.5,v:0.25+Math.random()*0.6,onda:Math.random()*6.28
    }));
  }
  function desenhar(t) {
    if (!ligado || reduzMovimento.matches || !ctx || document.hidden) { animacao=0; return; }
    const dt = Math.min((t - (ultimo || t))/16.67,2); ultimo=t;
    ctx.clearRect(0,0,innerWidth,innerHeight);
    ctx.fillStyle="rgba(255,255,255,.88)";
    ctx.strokeStyle="rgba(45,88,125,.45)";
    ctx.lineWidth=.65;
    for (const f of flocos) {
      f.y += f.v*dt; f.x += Math.sin(f.onda+f.y/55)*0.15*dt;
      if(f.y>innerHeight+5){f.y=-5;f.x=Math.random()*innerWidth}
      ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();ctx.stroke();
    }
    animacao=requestAnimationFrame(desenhar);
  }
  function parar(){cancelAnimationFrame(animacao);animacao=0;ultimo=0;ctx?.clearRect(0,0,innerWidth,innerHeight)}
  function atualizar(){
    document.body.classList.toggle("mo-natal-ativo",ligado);
    cabecalho.classList.toggle("mo-natal-cabecalho",ligado);
    luzes.hidden=!ligado; moldura.hidden=!ligado; faixa.hidden=!ligado; canvas.hidden=!ligado;
    controle.textContent=ligado?"❄️ Desligar efeitos":"🎄 Ligar Natal";
    controle.setAttribute("aria-pressed",String(ligado));
    parar();
    if(ligado&&!reduzMovimento.matches&&!document.hidden&&ctx){dimensoes();animacao=requestAnimationFrame(desenhar)}
  }
  controle.addEventListener("click",()=>{ligado=!ligado;try{localStorage.setItem(chave,ligado?"on":"off")}catch{}atualizar()});
  cabecalho.prepend(luzes);
  cabecalho.insertAdjacentElement("afterend",faixa);
  document.body.append(moldura,canvas,controle);
  window.addEventListener("resize",()=>{desenharMoldura();if(ligado&&!reduzMovimento.matches)dimensoes()},{passive:true});
  document.addEventListener("visibilitychange",atualizar);
  reduzMovimento.addEventListener?.("change",atualizar);
  atualizar();
})();
