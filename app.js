/* ===========================================================
   Aperture Interface — button-ring engine

   Frame layout: 4 buttons across (top/bottom) × 3 down (sides),
   counting the shared corners. That is:
     4 corners + 2 top + 2 bottom + 1 left + 1 right = 10 buttons.

   The card size is DERIVED from the grid so every edge button is
   identical and the ring is perfectly symmetric. Buttons are fixed:
   selecting one only toggles a highlight + swaps central content.
   =========================================================== */

/* ---- ring geometry constants ---- */
const T = 42;          // button thickness
const L = 300;         // button length
const G = 16;          // gap between buttons (and button↔corner)
const A = 150;         // corner arm length (centerline) — longer corners
const D = 12;          // gap between card edge and button
const R = 34;          // card corner radius
const NT = 2;          // middle buttons per top / bottom edge
const NS = 1;          // middle buttons per left / right edge
const CAP = T / 2;     // round-cap radius
const TC = D + T / 2;  // distance from card edge to button/ribbon centerline
const ARC = R + TC;    // corner ribbon arc radius (concentric with card)

// Card size derived so the ring fits exactly with equal gaps
const W = 2 * A + 2 * CAP + NT * L + (NT + 1) * G;
const H = 2 * A + 2 * CAP + NS * L + (NS + 1) * G;

/* ---- DOM refs ---- */
const stage = document.getElementById("stage");
const panelContent = document.getElementById("panelContent");
const tabsLayer = document.getElementById("tabsLayer");
const brandMark = document.getElementById("brandMark");

/* ---- site content: humanintheloop.com.br --------------------
   Consultoria de IA para PMEs. 10 seções mapeadas nos 10 botões
   do anel; o botão em destaque (canto sup. direito) é o Início. */

const WHATS = "https://wa.me/5541999999999";
const waBtn = (txt) => `<a class="btn btn-primary" href="${WHATS}" target="_blank" rel="noopener">${txt}</a>`;
const gotoBtn = (id, txt, cls = "btn-primary") => `<button class="btn ${cls}" data-goto="${id}">${txt}</button>`;

const SECTIONS = {
  /* 1 · Início — hero (botão em destaque, canto superior esquerdo) */
  "c-tl": {
    label: "Início",
    view: () => `
    <div class="view home">
      <div class="hero">
        <div>
          <div class="eyebrow">Consultoria de IA para pequenas e médias empresas</div>
          <h1 class="display">IA que trabalha para você, com gente de verdade cuidando dela.</h1>
          <p class="lead">Automação sem robô falando besteira para o seu cliente — e sem surpresa na fatura no fim do mês.</p>
        </div>
        <div class="quick-actions">
          <a data-goto="l0" href="#">Aconteceu com você?</a>
          <a data-goto="t0" href="#">Como a gente trabalha</a>
          <a data-goto="t1" href="#">Planos e contato</a>
        </div>
        <div class="cta-row">
          ${gotoBtn("b0", "Fazer meu diagnóstico")}
          <a class="btn btn-ghost" href="${WHATS}" target="_blank" rel="noopener">Chamar no WhatsApp</a>
        </div>
      </div>
    </div>`,
  },

  /* 2 · Isso já aconteceu com você? */
  "l0": {
    label: "Aconteceu com você?",
    view: () => `
    <div class="view sec">
      <div class="eyebrow">Isso já aconteceu com você?</div>
      <h2 class="display sm">IA sozinha faz bobagem. Em qualquer negócio.</h2>
      <ul class="pain-list">
        <li>O chatbot respondeu <strong>errado para um cliente</strong> — e você ficou sabendo tarde demais.</li>
        <li>Aquela assinatura de IA que <strong>ninguém usa</strong> desde a segunda semana, mas segue sendo cobrada.</li>
        <li>A conta em dólar que <strong>veio maior do que o esperado</strong>, sem você saber o porquê.</li>
        <li>A ferramenta que você testou com empolgação e <strong>abandonou</strong> porque não encaixou na rotina.</li>
      </ul>
      <p class="turn">O problema não é a IA. <strong>É deixar ela sozinha.</strong></p>
      <div class="cta-row">${gotoBtn("b0", "Quero um diagnóstico")}</div>
    </div>`,
  },

  /* 3 · Diagnóstico — porta de entrada */
  "b0": {
    label: "Diagnóstico de IA",
    view: () => `
    <div class="view sec">
      <div class="eyebrow">Por onde começar</div>
      <h2 class="display sm">Diagnóstico de IA para o seu negócio</h2>
      <p class="g-text">Preço fechado, prazo curto, resposta em linguagem simples. Você recebe:</p>
      <div class="card-grid">
        <div class="card"><h3>O que vale automatizar</h3><p>E o que não vale — no seu negócio, não no do vizinho.</p></div>
        <div class="card"><h3>Quanto custa por mês</h3><p>Em reais, sem letra miúda nem conversão surpresa.</p></div>
        <div class="card"><h3>O que sua equipe já usa</h3><p>Um mapa das IAs que o time usa por conta própria.</p></div>
        <div class="card"><h3>O que você já paga sem saber</h3><p>A IA embutida nos programas que a empresa já assina.</p></div>
      </div>
      <div class="cta-row">${waBtn("Agendar meu diagnóstico")}</div>
    </div>`,
  },

  /* 4 · WhatsApp com supervisão */
  "b1": {
    label: "Atendimento no WhatsApp",
    view: () => `
    <div class="view sec">
      <div class="eyebrow">O serviço mais procurado</div>
      <h2 class="display sm">Atendimento no WhatsApp que não te envergonha</h2>
      <p class="g-text">IA que responde as perguntas repetidas, agenda e qualifica — e passa para um humano na hora certa, antes de inventar resposta.</p>
      <ul class="check-list">
        <li>Configurada com o <strong>tom de voz do seu negócio</strong>, não frases de robô.</li>
        <li><strong>Regras claras de quando escalar</strong> para uma pessoa de verdade.</li>
        <li>Testada antes de ir ao ar e <strong>acompanhada depois</strong> — ninguém liga e esquece.</li>
      </ul>
      <div class="cta-row">${waBtn("Quero isso no meu WhatsApp")}</div>
    </div>`,
  },

  /* 5 · Rotina no automático */
  "c-br": {
    label: "Rotina no automático",
    view: () => `
    <div class="view sec">
      <div class="eyebrow">Vendas e rotina</div>
      <h2 class="display sm">Rotina no automático, decisão na sua mão</h2>
      <p class="g-text">Cobrança, follow-up de orçamento, agendamento, organização de pedidos: a IA prepara tudo — <strong>você aprova antes de qualquer mensagem sair</strong> para o cliente.</p>
      <div class="card-grid">
        <div class="card"><h3>Cobrança educada</h3><p>Lembretes prontos para você revisar e enviar.</p></div>
        <div class="card"><h3>Orçamento sem esquecer</h3><p>Follow-up automático de propostas paradas.</p></div>
        <div class="card"><h3>Agenda organizada</h3><p>Marcação e confirmação sem vai-e-vem.</p></div>
        <div class="card"><h3>Você no controle</h3><p>Nada vai para o cliente sem o seu ok.</p></div>
      </div>
      <div class="cta-row">${gotoBtn("b0", "Descobrir o que automatizar")}</div>
    </div>`,
  },

  /* 6 · Custos + independência */
  "c-bl": {
    label: "Gasto sob controle",
    view: () => `
    <div class="view sec">
      <div class="eyebrow">Sem susto na fatura</div>
      <h2 class="display sm">Gasto sob controle, sem prisão a fornecedor</h2>
      <ul class="check-list">
        <li><strong>Orçamento mensal de IA em reais</strong>, com limite de gasto para não estourar.</li>
        <li>Regra simples: usar sempre a <strong>ferramenta mais barata que resolve</strong>.</li>
        <li><strong>Plano B pronto:</strong> se a plataforma dobrar de preço, seu processo sobrevive à troca.</li>
      </ul>
      <p class="turn">Sua operação não pode depender do humor de preço de uma plataforma.</p>
      <div class="cta-row">${waBtn("Colocar meus gastos na régua")}</div>
    </div>`,
  },

  /* 7 · LGPD */
  "t0": {
    label: "Dados protegidos",
    view: () => `
    <div class="view sec">
      <div class="eyebrow">LGPD sem complicação</div>
      <h2 class="display sm">Dados do seu cliente protegidos</h2>
      <p class="g-text">Proteção contra multa — e contra perder a confiança de quem compra de você.</p>
      <div class="card-grid three">
        <div class="card"><h3>Regras simples</h3><p>O que pode e o que nunca deve ser colado em ferramenta de IA.</p></div>
        <div class="card"><h3>Política de uma página</h3><p>Para sua equipe entender e seguir, sem juridiquês.</p></div>
        <div class="card"><h3>Checklist LGPD</h3><p>Os pontos essenciais para o tamanho do seu negócio.</p></div>
      </div>
      <div class="cta-row">${waBtn("Proteger os dados dos meus clientes")}</div>
    </div>`,
  },

  /* 8 · Capacitação */
  "t1": {
    label: "Treinamento do time",
    view: () => `
    <div class="view sec">
      <div class="eyebrow">Capacitação prática</div>
      <h2 class="display sm">Seu time sabendo usar IA de verdade</h2>
      <p class="g-text">Treinamento prático de meio dia — a equipe sai usando, não só assistindo palestra.</p>
      <ul class="check-list">
        <li><strong>Revisar antes de enviar</strong> — nada sai direto da IA para o cliente.</li>
        <li><strong>Economizar créditos</strong> — tratar o uso de IA como dinheiro, porque é.</li>
        <li><strong>Reconhecer invenção</strong> — saber quando a IA está inventando informação.</li>
      </ul>
      <div class="cta-row">${waBtn("Treinar minha equipe")}</div>
    </div>`,
  },

  /* 9 · Método + quem somos */
  "c-tr": {
    label: "Como trabalhamos",
    view: () => `
    <div class="view sec">
      <div class="eyebrow">Como a gente trabalha (e quem somos)</div>
      <h2 class="display sm">A IA faz. Uma pessoa confere. O cliente recebe.</h2>
      <div class="steps">
        <div class="step"><span class="n">1</span><h3>A IA faz</h3><p>Prepara respostas, mensagens e rotinas.</p></div>
        <div class="step"><span class="n">2</span><h3>Uma pessoa confere</h3><p>Um humano no meio, antes de chegar ao cliente.</p></div>
        <div class="step"><span class="n">3</span><h3>O cliente recebe</h3><p>Rápido, no seu tom, sem constrangimento.</p></div>
      </div>
      <p class="g-text">Quem cuida: mais de <strong>20 anos em tecnologia</strong>, experiência em grandes organizações e especialização em <strong>uso responsável de IA</strong>. Consultoria, não vendedor de chatbot.</p>
      <div class="cta-row">${gotoBtn("r0", "Ver planos")}</div>
    </div>`,
  },

  /* 10 · Planos e contato */
  "r0": {
    label: "Planos e contato",
    view: () => `
    <div class="view sec">
      <div class="eyebrow">Planos e contato</div>
      <h2 class="display sm">Três jeitos de começar</h2>
      <div class="card-grid three plans">
        <div class="card plan"><h3>Diagnóstico</h3><p class="tag">pontual</p><p>Onde a IA cabe no seu negócio, quanto custa e por onde começar.</p></div>
        <div class="card plan"><h3>Implantação</h3><p class="tag">projeto</p><p>Colocamos a automação para funcionar — configurada, testada, com supervisão.</p></div>
        <div class="card plan"><h3>Acompanhamento</h3><p class="tag">mensal</p><p>Alguém de olho na sua IA e nos seus gastos, todo mês.</p></div>
      </div>
      <div class="cta-row">
        ${waBtn("Conversar no WhatsApp")}
        <a class="btn btn-ghost" href="mailto:contato@hitl.com.br">contato@hitl.com.br</a>
      </div>
    </div>`,
  },
};

/* ---- button definitions (fixed positions around the ring) ---- */
function buildButtonDefs() {
  const defs = [];
  const start = A + CAP + G;   // first button offset along an edge

  // top (left → right)
  for (let i = 0; i < NT; i++) {
    defs.push({ id: `t${i}`, kind: "btn", orient: "h",
      style: `left:${start + i * (L + G)}px; top:${-(D + T)}px; width:${L}px; height:${T}px;` });
  }
  // bottom (left → right)
  for (let i = 0; i < NT; i++) {
    defs.push({ id: `b${i}`, kind: "btn", orient: "h",
      style: `left:${start + i * (L + G)}px; top:${H + D}px; width:${L}px; height:${T}px;` });
  }
  // left
  for (let j = 0; j < NS; j++) {
    defs.push({ id: `l${j}`, kind: "btn", orient: "v", side: "left",
      style: `top:${start + j * (L + G)}px; left:${-(D + T)}px; width:${T}px; height:${L}px;` });
  }
  // right
  for (let j = 0; j < NS; j++) {
    defs.push({ id: `r${j}`, kind: "btn", orient: "v", side: "right",
      style: `top:${start + j * (L + G)}px; left:${W + D}px; width:${T}px; height:${L}px;` });
  }

  // corner ribbons — each has a centerline (anchors the curved label) and a
  // closed offset outline (the visible body: translucent fill + thin rim, so
  // it matches the straight buttons instead of bleeding a bright stroke).
  const corners = [
    { id: "c-tl", P0: { x: -TC, y: A }, turn: { x: -TC, y: R }, center: { x: R, y: R }, arcEnd: { x: R, y: -TC }, P1: { x: A, y: -TC }, sweep: 1 },
    { id: "c-tr", P0: { x: W - A, y: -TC }, turn: { x: W - R, y: -TC }, center: { x: W - R, y: R }, arcEnd: { x: W + TC, y: R }, P1: { x: W + TC, y: A }, sweep: 1 },
    { id: "c-bl", P0: { x: -TC, y: H - A }, turn: { x: -TC, y: H - R }, center: { x: R, y: H - R }, arcEnd: { x: R, y: H + TC }, P1: { x: A, y: H + TC }, sweep: 0 },
    { id: "c-br", P0: { x: W - A, y: H + TC }, turn: { x: W - R, y: H + TC }, center: { x: W - R, y: H - R }, arcEnd: { x: W + TC, y: H - R }, P1: { x: W + TC, y: H - A }, sweep: 0 },
  ];
  corners.forEach(c => {
    const centerline = `M ${c.P0.x} ${c.P0.y} L ${c.turn.x} ${c.turn.y} A ${ARC} ${ARC} 0 0 ${c.sweep} ${c.arcEnd.x} ${c.arcEnd.y} L ${c.P1.x} ${c.P1.y}`;
    defs.push({ id: c.id, kind: "corner", d: centerline, outline: cornerOutline(c) });
  });

  return defs;
}

/* Build the closed outline of a corner ribbon by offsetting its centerline
   ±half-thickness, with concentric arcs and round end caps. */
function cornerOutline(c) {
  const HW = T / 2, RO = ARC + HW, RI = ARC - HW;
  const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
  const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
  const mul = (a, s) => ({ x: a.x * s, y: a.y * s });
  const u = (p) => { const L = Math.hypot(p.x, p.y); return { x: p.x / L, y: p.y / L }; };
  const rotcw = (v) => ({ x: -v.y, y: v.x });   // 90° clockwise in SVG (y-down)
  const dot = (a, b) => a.x * b.x + a.y * b.y;

  const uTurn = u(sub(c.turn, c.center));   // center → arc tangent on leg 1 (outward)
  const uEnd = u(sub(c.arcEnd, c.center));  // center → arc tangent on leg 2 (outward)
  const P0o = add(c.P0, mul(uTurn, HW)), P0i = add(c.P0, mul(uTurn, -HW));
  const turnO = add(c.center, mul(uTurn, RO)), turnI = add(c.center, mul(uTurn, RI));
  const endO = add(c.center, mul(uEnd, RO)), endI = add(c.center, mul(uEnd, RI));
  const P1o = add(c.P1, mul(uEnd, HW)), P1i = add(c.P1, mul(uEnd, -HW));

  const d1 = u(sub(c.P0, c.turn));   // outward leg-1 direction (away from the body)
  const d2 = u(sub(c.P1, c.arcEnd)); // outward leg-2 direction
  // pick cap sweep so the semicircle bulges outward past the cap
  const swP1 = dot(rotcw(u(sub(P1o, c.P1))), d2) > 0 ? 1 : 0;
  const swP0 = dot(rotcw(u(sub(P0i, c.P0))), d1) > 0 ? 1 : 0;

  const f = (n) => Math.round(n * 100) / 100;
  const pt = (p) => `${f(p.x)} ${f(p.y)}`;
  return `M ${pt(P0o)} L ${pt(turnO)} A ${RO} ${RO} 0 0 ${c.sweep} ${pt(endO)} L ${pt(P1o)} ` +
    `A ${HW} ${HW} 0 0 ${swP1} ${pt(P1i)} L ${pt(endI)} ` +
    `A ${RI} ${RI} 0 0 ${1 - c.sweep} ${pt(turnI)} L ${pt(P0i)} ` +
    `A ${HW} ${HW} 0 0 ${swP0} ${pt(P0o)} Z`;
}

const DEFS = buildButtonDefs();

/* clockwise numbering starting at the top-left corner */
const ORDER = ["c-tl", "t0", "t1", "c-tr", "r0", "c-br", "b1", "b0", "c-bl", "l0"];
const numOf = {};
ORDER.forEach((id, i) => { numOf[id] = i + 1; });

const HOME_ID = "c-tl";   // highlighted by default → shows the homepage
let active = HOME_ID;

/* ---- render ring ---- */
function renderRing() {
  tabsLayer.innerHTML = "";

  const PAD = 90;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "corner-svg");
  svg.setAttribute("viewBox", `${-PAD} ${-PAD} ${W + 2 * PAD} ${H + 2 * PAD}`);
  svg.style.cssText = `left:${-PAD}px; top:${-PAD}px; width:${W + 2 * PAD}px; height:${H + 2 * PAD}px;`;
  tabsLayer.appendChild(svg);

  DEFS.forEach(d => {
    const n = numOf[d.id];
    if (d.kind === "corner") {
      const pathId = `rib-${d.id}`;
      // invisible centerline — only anchors the curved label
      const anchor = document.createElementNS("http://www.w3.org/2000/svg", "path");
      anchor.setAttribute("id", pathId);
      anchor.setAttribute("class", "corner-anchor");
      anchor.setAttribute("d", d.d);
      svg.appendChild(anchor);

      // visible body — closed outline: translucent fill + thin rim (== straight buttons)
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("class", "corner-rib" + (d.id === active ? " is-active" : ""));
      p.setAttribute("d", d.outline);
      p.dataset.id = d.id;
      p.addEventListener("click", () => activate(d.id));
      svg.appendChild(p);

      const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
      t.setAttribute("class", "corner-label");
      t.dataset.id = d.id;
      const tp = document.createElementNS("http://www.w3.org/2000/svg", "textPath");
      tp.setAttribute("href", `#${pathId}`);
      tp.setAttribute("startOffset", "50%");
      tp.textContent = SECTIONS[d.id].label;
      t.appendChild(tp);
      t.addEventListener("click", () => activate(d.id));
      svg.appendChild(t);
    } else {
      const btn = document.createElement("button");
      btn.className = "ring-btn" + (d.orient === "v" ? " v " + d.side : "") + (d.id === active ? " is-active" : "");
      btn.style.cssText = d.style;
      btn.dataset.id = d.id;
      btn.innerHTML = `<span class="blabel">${SECTIONS[d.id].label}</span>`;
      btn.addEventListener("click", () => activate(d.id));
      tabsLayer.appendChild(btn);
    }
  });
}

/* ---- content swap ---- */
function setContent(id) {
  // every view currently in the panel must go — capture them all so rapid
  // clicks don't leave stale views stacked behind the new one
  const prevs = [...panelContent.querySelectorAll(".view")];
  const html = SECTIONS[id].view();
  panelContent.insertAdjacentHTML("beforeend", html);
  const next = panelContent.lastElementChild;
  next.offsetWidth; // reflow
  // rAF gives the browser a painted "from" frame for the transition, but it
  // never fires in background tabs — the timeout fallback guarantees the view
  // still activates there.
  let done = false;
  const show = () => {
    if (done) return;
    done = true;
    next.classList.add("is-active");
    prevs.forEach(prev => {
      prev.classList.remove("is-active");
      setTimeout(() => prev.remove(), 520);
    });
  };
  requestAnimationFrame(show);
  setTimeout(show, 80);
}

function setActiveHighlight(id) {
  tabsLayer.querySelectorAll(".ring-btn, .corner-rib").forEach(el => {
    el.classList.toggle("is-active", el.dataset.id === id);
  });
}

function activate(id) {
  if (id === active) return;
  active = id;
  setActiveHighlight(id);
  setContent(id);
}

/* ---- fit-to-viewport scaling ---- */
function fit() {
  const footW = W + 2 * (D + T) + 24;
  const footH = H + 2 * (D + T) + 24;
  const s = Math.min(1, (window.innerWidth * 0.94) / footW, (window.innerHeight * 0.94) / footH);
  stage.style.transform = `scale(${s})`;
}

/* ---- init ---- */
stage.style.width = W + "px";
stage.style.height = H + "px";
brandMark.style.fontSize = "14px";
brandMark.textContent = "✦";

// internal navigation: any element with data-goto activates that section
panelContent.addEventListener("click", (e) => {
  const el = e.target.closest("[data-goto]");
  if (!el) return;
  e.preventDefault();
  activate(el.dataset.goto);
});

renderRing();
setContent(active);
fit();
window.addEventListener("resize", fit);
