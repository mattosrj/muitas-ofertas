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

  const luzes = document.createElement("div");
  luzes.className = "mo-natal-luzes";
  luzes.setAttribute("aria-hidden", "true");
  const cores = ["#ff5b58","#ffd369","#52e5a0","#9bd8ff"];
  for (let i = 0; i < 34; i++) {
    const lampada = document.createElement("span");
    lampada.className = "mo-natal-lampada";
    lampada.style.setProperty("--lamp", cores[i % cores.length]);
    lampada.style.setProperty("--atraso", `-${(i * 0.37).toFixed(2)}s`);
    luzes.appendChild(lampada);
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
    ctx.fillStyle="rgba(255,255,255,.68)";
    for (const f of flocos) {
      f.y += f.v*dt; f.x += Math.sin(f.onda+f.y/55)*0.15*dt;
      if(f.y>innerHeight+5){f.y=-5;f.x=Math.random()*innerWidth}
      ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();
    }
    animacao=requestAnimationFrame(desenhar);
  }
  function parar(){cancelAnimationFrame(animacao);animacao=0;ultimo=0;ctx?.clearRect(0,0,innerWidth,innerHeight)}
  function atualizar(){
    document.body.classList.toggle("mo-natal-ativo",ligado);
    luzes.hidden=!ligado; faixa.hidden=!ligado; canvas.hidden=!ligado;
    controle.textContent=ligado?"❄️ Desligar efeitos":"🎄 Ligar Natal";
    controle.setAttribute("aria-pressed",String(ligado));
    parar();
    if(ligado&&!reduzMovimento.matches&&!document.hidden&&ctx){dimensoes();animacao=requestAnimationFrame(desenhar)}
  }
  controle.addEventListener("click",()=>{ligado=!ligado;try{localStorage.setItem(chave,ligado?"on":"off")}catch{}atualizar()});
  cabecalho.parentNode.insertBefore(luzes,cabecalho);
  cabecalho.insertAdjacentElement("afterend",faixa);
  document.body.append(canvas,controle);
  window.addEventListener("resize",()=>{if(ligado&&!reduzMovimento.matches)dimensoes()},{passive:true});
  document.addEventListener("visibilitychange",atualizar);
  reduzMovimento.addEventListener?.("change",atualizar);
  atualizar();
})();
