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
  // Luzes laterais somente: sem fileira inferior.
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
  window.addEventListener("resize",()=>{desenharTopo();desenharMoldura();if(ligado&&!reduzMovimento.matches)dimensoes()},{passive:true});
  document.addEventListener("visibilitychange",atualizar);
  reduzMovimento.addEventListener?.("change",atualizar);
  atualizar();
})();
