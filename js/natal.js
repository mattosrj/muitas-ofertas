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

  // Topo: lâmpadas redondas e ovais, como na nova referência fotográfica.
  // Um único cordão levemente curvo, com soquetes escuros e reflexos de vidro.
  const ns = "http://www.w3.org/2000/svg";
  const luzes = document.createElementNS(ns, "svg");
  luzes.setAttribute("class", "mo-natal-luzes");
  luzes.setAttribute("aria-hidden", "true");
  const cores = ["#ff4343","#ffd32d","#21e573","#2fafff","#f36df3","#ff9334","#16ded4"];
  function desenharTopo() {
    const largura = Math.max(280, Math.round(cabecalho.getBoundingClientRect().width));
    const compacto = window.innerWidth <= 600;
    const altura = compacto ? 69 : 79;
    luzes.setAttribute("viewBox", `0 0 ${largura} ${altura}`);
    luzes.replaceChildren();
    const criar = (tipo, classe, atributos, pai = luzes) => {
      const e = document.createElementNS(ns, tipo);
      e.setAttribute("class", classe);
      for (const [k, v] of Object.entries(atributos)) e.setAttribute(k, String(v));
      pai.appendChild(e);
      return e;
    };
    // Curvatura discreta de um cordão real, sem laços nem desenho geométrico.
    const yFio = x => 13 + 8*Math.sin(Math.PI * Math.max(0, Math.min(1, x/largura))) + 2*Math.sin(x/95);
    let caminho = `M 0 ${yFio(0).toFixed(1)}`;
    for (let x=12; x<largura; x+=12) caminho += ` L ${x} ${yFio(x).toFixed(1)}`;
    caminho += ` L ${largura} ${yFio(largura).toFixed(1)}`;
    criar("path","mo-natal-fio",{d:caminho});
    // Lâmpadas espaçadas, com formatos e inclinações sutis e alternados.
    const passo = compacto ? 58 : 76;
    const total = Math.max(4, Math.floor((largura - 22)/passo));
    const escala = compacto ? .78 : 1;
    for (let i=0; i<total; i++) {
      const x = 11+(i+.5)*(largura-22)/total;
      const y = yFio(x);
      const rotacao = [-8,5,-4,7,-6,4,0][i%7];
      const grupo = criar("g","mo-natal-bulbo",{transform:`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rotacao}) scale(${escala})`});
      criar("path","mo-natal-fio",{d:"M 0 0 L 0 5"},grupo);
      criar("rect","mo-natal-soquete",{x:-5.7,y:4,width:11.4,height:10,rx:2},grupo);
      criar("path","mo-natal-soquete-ranhura",{d:"M -5 7 H 5 M -5 10 H 5"},grupo);
      // Formas de vidro arredondadas / ovais, não pontas triangulares.
      const oval = i%4===0 || i%4===3;
      const final = oval ? 43 : 37;
      const raio = oval ? 8.7 : 9.7;
      const bulb = criar("path","mo-natal-lampada mo-natal-lampada-topo",{
        d:`M -5.7 14 C -${raio} 17 -${raio+2} 25 -${raio} 30 C -${raio-2} ${final-2} -4 ${final} 0 ${final} C 4 ${final} ${raio-2} ${final-2} ${raio} 30 C ${raio+2} 25 ${raio} 17 5.7 14 Z`
      },grupo);
      bulb.style.setProperty("--lamp",cores[(i*5+2)%cores.length]);
      bulb.style.setProperty("--atraso",`-${((i*.27)%2).toFixed(2)}s`);
      criar("path","mo-natal-reflexo",{d:oval?"M -4.5 19 Q -7 24 -4.7 30":"M -5 19 Q -7.5 23 -5.8 28"},grupo);
      criar("ellipse","mo-natal-reflexo-ponto",{cx:-2.5,cy:18,rx:1.5,ry:1},grupo);
    }
  }
  desenharTopo();
  // Enfeites vetoriais locais: sem arquivos externos e sem ocupar os cards.
  const enfeites = document.createElement("div");
  enfeites.className = "mo-natal-enfeites";
  enfeites.setAttribute("aria-hidden", "true");
  enfeites.innerHTML = `<span class="mo-natal-figura mo-natal-arvore"><svg viewBox="0 0 90 100" aria-hidden="true"><defs><linearGradient id="moTreeGreen" x2="1" y2="1"><stop stop-color="#2ba66a"/><stop offset="1" stop-color="#075631"/></linearGradient></defs><path d="M40 73h10v20H40z" fill="#804c2e"/><path d="M45 8 14 48h12L9 76h72L64 48h12Z" fill="url(#moTreeGreen)" stroke="#115d38" stroke-width="2"/><path d="m45 1 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#ffd65a" stroke="#e8a62a" stroke-width="1.5"/><path d="M23 49Q45 63 67 49M17 72Q45 87 73 70" fill="none" stroke="#e3bb55" stroke-width="2.5"/><g fill="#e83e4c"><circle cx="29" cy="53" r="4"/><circle cx="58" cy="75" r="4"/></g><g fill="#ffcf42"><circle cx="52" cy="40" r="3.8"/><circle cx="38" cy="73" r="3.8"/></g><g fill="#50baff"><circle cx="58" cy="58" r="4"/><circle cx="29" cy="68" r="3"/></g><rect x="7" y="83" width="23" height="16" rx="2" fill="#d9414b"/><path d="M17 83v16M7 89h23" stroke="#f8d68c" stroke-width="3"/><rect x="59" y="86" width="23" height="13" rx="2" fill="#2d87cb"/><path d="M70 86v13M59 91h23" stroke="#f8d68c" stroke-width="3"/></svg></span><span class="mo-natal-figura mo-natal-papai"><svg viewBox="0 0 88 100" aria-hidden="true"><path d="M23 27Q27 3 56 6L73 30 61 36 28 40Z" fill="#cf2736" stroke="#9a152b" stroke-width="2"/><circle cx="73" cy="30" r="8" fill="#fff"/><rect x="18" y="29" width="51" height="12" rx="6" fill="#fff"/><ellipse cx="44" cy="51" rx="24" ry="23" fill="#f2bb90"/><path d="M20 53Q19 90 44 88Q69 89 68 53Q61 66 54 62L44 69 34 62Q27 66 20 53" fill="#fff"/><circle cx="36" cy="49" r="2.5" fill="#273447"/><circle cx="53" cy="49" r="2.5" fill="#273447"/><ellipse cx="44" cy="58" rx="5" ry="3.6" fill="#e89979"/><path d="M33 64Q44 71 55 64" fill="none" stroke="#b75549" stroke-width="2"/><path d="M21 93Q19 75 29 70L38 84 52 84 60 70Q72 78 69 93" fill="#c82632"/><path d="M45 79v16" stroke="#fff" stroke-width="5"/><rect x="23" y="88" width="43" height="5" rx="2" fill="#2b343f"/><rect x="40" y="86" width="11" height="9" rx="1" fill="#f3d26c"/></svg></span><span class="mo-natal-figura mo-natal-boneco"><svg viewBox="0 0 88 100" aria-hidden="true"><ellipse cx="44" cy="75" rx="29" ry="23" fill="#fff" stroke="#a6c9dd" stroke-width="2"/><circle cx="44" cy="37" r="22" fill="#fff" stroke="#a6c9dd" stroke-width="2"/><rect x="28" y="3" width="32" height="8" rx="2" fill="#2d455b"/><path d="M33 4v-13h22V4" transform="translate(0 10)" fill="#2d455b"/><circle cx="37" cy="34" r="2.6" fill="#26384a"/><circle cx="51" cy="34" r="2.6" fill="#26384a"/><path d="m43 41 17 5-16 2z" fill="#e78c30"/><path d="M28 58Q43 68 61 58" fill="none" stroke="#cf3743" stroke-width="9" stroke-linecap="round"/><path d="M57 63v20" stroke="#cf3743" stroke-width="8" stroke-linecap="round"/><path d="m20 69-14-6m63 6 14-9" stroke="#815a39" stroke-width="4" stroke-linecap="round"/><circle cx="44" cy="72" r="3" fill="#3c4a59"/><circle cx="44" cy="85" r="3" fill="#3c4a59"/></svg></span>`;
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
    luzes.hidden=!ligado; enfeites.hidden=!ligado; faixa.hidden=!ligado; canvas.hidden=!ligado;
    controle.textContent=ligado?"❄️ Desligar efeitos":"🎄 Ligar Natal";
    controle.setAttribute("aria-pressed",String(ligado));
    parar();
    if(ligado&&!reduzMovimento.matches&&!document.hidden&&ctx){dimensoes();animacao=requestAnimationFrame(desenhar)}
  }
  controle.addEventListener("click",()=>{ligado=!ligado;try{localStorage.setItem(chave,ligado?"on":"off")}catch{}atualizar()});
  cabecalho.prepend(luzes, enfeites);
  cabecalho.insertAdjacentElement("afterend",faixa);
  document.body.append(canvas,controle);
  window.addEventListener("resize",()=>{desenharTopo();if(ligado&&!reduzMovimento.matches)dimensoes()},{passive:true});
  document.addEventListener("visibilitychange",atualizar);
  reduzMovimento.addEventListener?.("change",atualizar);
  atualizar();
})();
