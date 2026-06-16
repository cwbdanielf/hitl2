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

  // corner ribbons — path direction chosen so curved text reads upright
  defs.push({ id: "c-tl", kind: "corner",
    d: `M ${-TC} ${A} L ${-TC} ${R} A ${ARC} ${ARC} 0 0 1 ${R} ${-TC} L ${A} ${-TC}` });
  defs.push({ id: "c-tr", kind: "corner",
    d: `M ${W - A} ${-TC} L ${W - R} ${-TC} A ${ARC} ${ARC} 0 0 1 ${W + TC} ${R} L ${W + TC} ${A}` });
  defs.push({ id: "c-bl", kind: "corner",
    d: `M ${-TC} ${H - A} L ${-TC} ${H - R} A ${ARC} ${ARC} 0 0 0 ${R} ${H + TC} L ${A} ${H + TC}` });
  defs.push({ id: "c-br", kind: "corner",
    d: `M ${W - A} ${H + TC} L ${W - R} ${H + TC} A ${ARC} ${ARC} 0 0 0 ${W + TC} ${H - R} L ${W + TC} ${H - A}` });

  return defs;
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
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("id", pathId);
      p.setAttribute("class", "corner-rib" + (d.id === active ? " is-active" : ""));
      p.setAttribute("d", d.d);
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
  const prev = panelContent.querySelector(".view");
  const html = id === HOME_ID ? homeView() : genericView(numOf[id]);
  panelContent.insertAdjacentHTML("beforeend", html);
  const next = panelContent.lastElementChild;
  next.offsetWidth; // reflow
  requestAnimationFrame(() => {
    next.classList.add("is-active");
    if (prev) {
      prev.classList.remove("is-active");
      setTimeout(() => prev.remove(), 520);
    }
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
