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

  // Pisca-pisca inspirado no fio real: cabo torcido, laços e gotas inclinadas.
  // Desenhado de acordo com a largura real, evitando distorcer lâmpadas no celular.
  const ns = "http://www.w3.org/2000/svg";
  const luzes = document.createElementNS(ns, "svg");
  luzes.setAttribute("class", "mo-natal-luzes");
  luzes.setAttribute("aria-hidden", "true");
  const cores = ["#ff4343","#ffd32d","#21e573","#2fafff","#f36df3","#ff9334","#16ded4"];
  function desenharTopo() {
    const largura = Math.max(280, Math.round(cabecalho.getBoundingClientRect().width));
    const altura = window.innerWidth <= 600 ? 62 : 76;
    luzes.setAttribute("viewBox", `0 0 ${largura} ${altura}`);
    luzes.replaceChildren();
    const criar = (tipo, classe, atributos, pai = luzes) => {
      const e = document.createElementNS(ns, tipo);
      e.setAttribute("class", classe);
      for (const [k,v] of Object.entries(atributos)) e.setAttribute(k,String(v));
      pai.appendChild(e);
      return e;
    };
    // Pequenas ondulações e voltas soltas: não é moldura nem barra reta.
    const passo = window.innerWidth <= 600 ? 72 : 94;
    const total = Math.max(4, Math.ceil(largura / passo));
    const yFio = x => 17 + Math.sin(x / 43) * 4 + Math.sin(x / 91 + 1.4) * 3;
    let caminho = `M -10 ${yFio(-10).toFixed(1)}`;
    for (let x = 0; x <= largura + 15; x += 12) caminho += ` L ${x} ${yFio(x).toFixed(1)}`;
    criar("path","mo-natal-fio",{d:caminho});
    // O segundo traço dá aparência de cabo elétrico com dois fios entrelaçados.
    let tranca = `M -10 ${(yFio(-10)+1.5).toFixed(1)}`;
    for (let x = 0; x <= largura + 15; x += 7) tranca += ` L ${x} ${(yFio(x)+1.7*Math.sin(x/5)).toFixed(1)}`;
    criar("path","mo-natal-fio-secundario",{d:tranca});
    for (let i=0; i<total; i++) {
      const x = (i+.45) * largura/total;
      const y = yFio(x);
      // Loops irregulares de cabo, como a referência enviada.
      if (i===1 || (i===Math.floor(total*.68) && total>5)) {
        const loop = `M ${x-23} ${y.toFixed(1)} C ${x-38} ${y-30}, ${x+12} ${y-37}, ${x+4} ${y-10} C ${x-3} ${y+16}, ${x-25} ${y+18}, ${x-16} ${y+2}`;
        criar("path","mo-natal-fio",{d:loop});
      }
      const inclinacao = [-17,13,-9,20,-14,9][i%6];
      const pendurada = (i%3===0 ? 6 : i%3===1 ? -5 : 2);
      const grupo = criar("g","mo-natal-bulbo",{transform:`translate(${x.toFixed(1)} ${(y+pendurada).toFixed(1)}) rotate(${inclinacao})`});
      criar("path","mo-natal-fio",{d:"M 0 -3 Q -2 1 0 7"},grupo);
      criar("rect","mo-natal-soquete",{x:-5,y:5,width:10,height:9,rx:1.8},grupo);
      const lamp = criar("path","mo-natal-lampada",{
        d:"M -5.5 14 C -8 19 -7.4 24 -4.3 30 C -2.4 34 -1.3 38 0 42 C 1.3 38 2.4 34 4.3 30 C 7.4 24 8 19 5.5 14 Z"
      },grupo);
      lamp.style.setProperty("--lamp",cores[(i*3+2)%cores.length]);
      lamp.style.setProperty("--atraso",`-${((i*.37)%2.3).toFixed(2)}s`);
      criar("path","mo-natal-reflexo",{d:"M -3.3 19 Q -5 23 -2.7 27"},grupo);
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
