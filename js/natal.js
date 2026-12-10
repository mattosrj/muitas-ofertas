/* Decoração leve e temporária. Não altera cards, links nem o Supabase. */
(() => {
  const agora = new Date();
  // Natal 2026 até 05/01/2027; a partir de 06/01 o visual volta ao padrão.
  const diaLocal = agora.getFullYear() * 10000 + (agora.getMonth() + 1) * 100 + agora.getDate();
  if (diaLocal < 20261201 || diaLocal >= 20270106) return;
  if (document.body.dataset.moNatal === "off") return;
  const chave = "muitas-ofertas-neve-2026";
  let ligado = true;
  try { ligado = localStorage.getItem(chave) !== "off"; } catch {}
  const cabecalho = document.querySelector("header");
  if (!cabecalho) return;
  // Na página principal, usamos as duas composições originais aprovadas.
  // A navegação continua HTML real; apenas o cenário natalino é uma imagem.
  const topoMarca = cabecalho.querySelector(".topo-marca");
  const topoConteudo = cabecalho.querySelector(".topo-conteudo");
  // O mesmo cabeçalho ilustrado aparece na página inicial e na página de cupons.
  const paginaCupons = cabecalho.classList.contains("cabecalho");
  const banner = ((topoMarca && topoConteudo) || paginaCupons) ? document.createElement("div") : null;
  const tema = topoMarca?.querySelector(".tema-controle");
  const temaOriginal = tema?.parentElement;
  if (banner) {
    banner.className = "mo-natal-banner";
    const linkLogo = document.createElement("button");
    linkLogo.type = "button";
    linkLogo.className = "mo-natal-banner-inicio";
    linkLogo.setAttribute("aria-label", "Ir ao início do Muitas Ofertas");
    linkLogo.addEventListener("click", () => {
      if (paginaCupons) window.location.assign("index.html");
      else document.querySelector("#navInicio")?.click();
    });
    banner.appendChild(linkLogo);

    // Brilho pulsante posicionado SOBRE as lâmpadas originais da fotografia.
    // Coordenadas medidas na arte de 2048 px; a faixa visível tem 445 px de altura.
    // Nenhum pixel do arquivo enviado é alterado nem é necessário carregar um GIF.
    const lampadas = [
      [298,35,"76,250,78"], [383,57,"255,55,68"],
      [556,52,"255,206,58"], [653,36,"27,128,255"],
      [735,51,"255,66,63"], [829,63,"255,199,58"],
      [925,57,"255,62,70"], [1025,33,"67,245,74"],
      [1118,57,"255,65,69"], [1209,60,"255,198,58"],
      [1303,30,"24,129,255"], [1391,40,"255,64,73"],
      [1498,61,"70,239,86"], [1592,60,"255,202,66"],
      [1680,37,"36,142,255"], [1764,34,"78,239,84"],
      [1873,61,"255,67,71"], [1977,57,"255,198,59"]
    ];
    const brilho = document.createElement("span");
    brilho.className = "mo-natal-brilhos";
    brilho.setAttribute("aria-hidden", "true");
    lampadas.forEach(([x,y,cor],indice) => {
      const foco = document.createElement("span");
      foco.className = "mo-natal-brilho";
      foco.style.left = (x / 2048 * 100).toFixed(3) + "%";
      foco.style.top = (y / 445 * 100).toFixed(3) + "%";
      foco.style.setProperty("--mo-cor",cor);
      foco.style.setProperty("--mo-atraso",(-((indice*0.43)%2.8)).toFixed(2)+"s");
      foco.style.setProperty("--mo-duracao",(1.6+(indice%5)*0.32).toFixed(2)+"s");
      brilho.appendChild(foco);
    });
    banner.appendChild(brilho);
  }
  function organizarTema() {
    if (!banner || !tema || !temaOriginal) return;
    // Controle do tema fora da arte; nenhum botão cobre o banner original.
    const navegacao = cabecalho.querySelector(".topo-navegacao");
    if (window.innerWidth > 600 && navegacao) {
      if (tema.parentElement !== navegacao) navegacao.appendChild(tema);
    } else if (tema.parentElement !== temaOriginal) {
      temaOriginal.appendChild(tema);
    }
  }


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
  // Personagens temporariamente omitidos até integrar os arquivos originais aprovados.
  // Não usar imagens externas genéricas nem SVG infantil em seu lugar.
  const enfeites = document.createElement("div");
  enfeites.className = "mo-natal-enfeites";
  enfeites.setAttribute("aria-hidden", "true");
  enfeites.hidden = true;
  const faixa = document.createElement("div");
  faixa.className = "mo-natal-faixa";
  faixa.innerHTML = '🎄 <strong>Natal de Ofertas!</strong> Encontre promoções e cupons para economizar neste fim de ano. ✨';
  const controle = document.createElement("button");
  controle.type = "button";
  controle.className = "mo-natal-controle";
  controle.setAttribute("aria-label", "Ativar ou desativar somente a neve");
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
  // Banner, decoração e faixa original permanecem sempre visíveis no Natal.
  // Este botão altera apenas a neve; o estado antigo "desligar Natal" não é reutilizado.
  function atualizar(){
    document.body.classList.add("mo-natal-ativo");
    cabecalho.classList.add("mo-natal-cabecalho");
    luzes.hidden = !!banner;
    enfeites.hidden = true;
    faixa.hidden = !!banner;
    if (banner) banner.hidden = false;
    canvas.hidden = !ligado;
    organizarTema();
    controle.textContent = ligado ? "❄️ Desligar neve" : "❄️ Ligar neve";
    controle.setAttribute("aria-label", ligado ? "Desligar apenas a neve" : "Ligar a neve");
    controle.setAttribute("aria-pressed", String(ligado));
    parar();
    if (ligado && !reduzMovimento.matches && !document.hidden && ctx) {
      dimensoes();
      animacao = requestAnimationFrame(desenhar);
    }
  }
  controle.addEventListener("click",()=>{
    ligado = !ligado;
    try { localStorage.setItem(chave, ligado ? "on" : "off"); } catch {}
    atualizar();
  });
  cabecalho.prepend(luzes, enfeites);
  if (banner && topoConteudo) {
    cabecalho.insertBefore(banner, topoConteudo);
    cabecalho.insertBefore(faixa, topoConteudo);
  } else if (banner && paginaCupons) {
    // A navegação da página de cupons continua totalmente clicável abaixo da arte.
    cabecalho.insertBefore(banner, cabecalho.firstChild);
  } else {
    cabecalho.insertAdjacentElement("afterend", faixa);
  }
  document.body.append(canvas,controle);
  window.addEventListener("resize",()=>{desenharTopo();organizarTema();if(ligado&&!reduzMovimento.matches)dimensoes()},{passive:true});
  document.addEventListener("visibilitychange",atualizar);
  reduzMovimento.addEventListener?.("change",atualizar);
  atualizar();
})();
