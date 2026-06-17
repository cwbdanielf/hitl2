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

/* ---- content views ---- */
function homeView() {
  return `
  <div class="view home">
    <div class="hero">
      <div>
        <div class="eyebrow">Aloha · Welcome back</div>
        <h1 class="display">Find your island escape.</h1>
      </div>
      <div class="quick-actions">
        <a href="#">Check-in</a>
        <a href="#">My trips</a>
        <a href="#">Flight status</a>
      </div>
      <div class="booking">
        <div class="field"><span class="lbl">Trip</span><span class="val">Round trip</span></div>
        <div class="field"><span class="lbl">From</span><span class="val">Honolulu</span></div>
        <div class="field"><span class="lbl">To</span><span class="val">San Francisco</span></div>
        <div class="field"><span class="lbl">Dates</span><span class="val">Jun 24 – Jul 02</span></div>
        <div class="field"><span class="lbl">Guests</span><span class="val">1 adult</span></div>
        <button class="go" aria-label="Search flights">
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </button>
      </div>
    </div>
    <div class="hero-strip" data-cap="Nā Pali Coast · Kauaʻi" style="background-image:linear-gradient(120deg,rgba(8,40,30,.25),rgba(8,40,30,.05)),linear-gradient(135deg,#0f5132,#2bb673 55%,#7fe0a8)"></div>
  </div>`;
}

function genericView(n) {
  return `
  <div class="view generic">
    <div>
      <div class="eyebrow">Conteúdo do botão</div>
      <h2 class="display">Botão ${n}</h2>
      <p class="g-text">Esta área central exibe o conteúdo do botão destacado. A página inicial fica no botão em destaque do canto superior direito — os demais são botões genéricos por enquanto.</p>
    </div>
  </div>`;
}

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

const HOME_ID = "c-tr";   // highlighted by default → shows the homepage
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
      tp.textContent = `Botão ${n}`;
      t.appendChild(tp);
      t.addEventListener("click", () => activate(d.id));
      svg.appendChild(t);
    } else {
      const btn = document.createElement("button");
      btn.className = "ring-btn" + (d.orient === "v" ? " v " + d.side : "") + (d.id === active ? " is-active" : "");
      btn.style.cssText = d.style;
      btn.dataset.id = d.id;
      btn.innerHTML = `<span class="blabel">Botão ${n}</span>`;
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
  const html = id === HOME_ID ? homeView() : genericView(numOf[id]);
  panelContent.insertAdjacentHTML("beforeend", html);
  const next = panelContent.lastElementChild;
  next.offsetWidth; // reflow
  requestAnimationFrame(() => {
    next.classList.add("is-active");
    prevs.forEach(prev => {
      prev.classList.remove("is-active");
      setTimeout(() => prev.remove(), 520);
    });
  });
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

renderRing();
setContent(active);
fit();
window.addEventListener("resize", fit);
