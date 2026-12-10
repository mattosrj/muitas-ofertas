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

  // O fio fica dentro de uma faixa reservada NO cabeçalho: não cobre a marca.
  // Lâmpadas em forma de gota/ponta, semelhantes ao pisca-pisca de árvore.
  const ns = "http://www.w3.org/2000/svg";
  const luzes = document.createElementNS(ns, "svg");
  luzes.setAttribute("viewBox", "0 0 1200 54");
  luzes.setAttribute("preserveAspectRatio", "none");
  luzes.setAttribute("class", "mo-natal-luzes");
  luzes.setAttribute("aria-hidden", "true");
  const fio = document.createElementNS(ns, "path");
  const curvas = Array.from({length:12},(_,i)=>
    `Q ${i*100+50} 36 ${(i+1)*100} 5`).join(" ");
  fio.setAttribute("d", "M 0 5 " + curvas);
  fio.setAttribute("class", "mo-natal-fio");
  luzes.appendChild(fio);
  const cores = ["#ff5b58","#ffe27a","#56ffb0","#9bd8ff","#ff95d5"];
  for (let i = 0; i <= 48; i++) {
    const x = i * 25;
    const posicao = (x % 100) / 100;
    const yFio = 5 + 62 * posicao * (1-posicao);
    const soquete = document.createElementNS(ns, "rect");
    soquete.setAttribute("class", "mo-natal-soquete");
    soquete.setAttribute("x", String(x-3.2));
    soquete.setAttribute("y", String(yFio+1));
    soquete.setAttribute("width", "6.4");
    soquete.setAttribute("height", "5");
    soquete.setAttribute("rx", "1.3");
    // Base arredondada perto do soquete e ponta afilada voltada para baixo.
    const lampada = document.createElementNS(ns, "path");
    lampada.setAttribute("class", "mo-natal-lampada");
    lampada.setAttribute("d", `M ${x-5.6} ${yFio+7} Q ${x-8} ${yFio+11} ${x-4.7} ${yFio+17} L ${x} ${yFio+25} L ${x+4.7} ${yFio+17} Q ${x+8} ${yFio+11} ${x+5.6} ${yFio+7} Z`);
    lampada.style.setProperty("--lamp", cores[i % cores.length]);
    lampada.style.setProperty("--atraso", `-${(i * 0.37).toFixed(2)}s`);
    luzes.append(soquete,lampada);
  }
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
    luzes.hidden=!ligado; faixa.hidden=!ligado; canvas.hidden=!ligado;
    controle.textContent=ligado?"❄️ Desligar efeitos":"🎄 Ligar Natal";
    controle.setAttribute("aria-pressed",String(ligado));
    parar();
    if(ligado&&!reduzMovimento.matches&&!document.hidden&&ctx){dimensoes();animacao=requestAnimationFrame(desenhar)}
  }
  controle.addEventListener("click",()=>{ligado=!ligado;try{localStorage.setItem(chave,ligado?"on":"off")}catch{}atualizar()});
  cabecalho.prepend(luzes);
  cabecalho.insertAdjacentElement("afterend",faixa);
  document.body.append(canvas,controle);
  window.addEventListener("resize",()=>{if(ligado&&!reduzMovimento.matches)dimensoes()},{passive:true});
  document.addEventListener("visibilitychange",atualizar);
  reduzMovimento.addEventListener?.("change",atualizar);
  atualizar();
})();
