/* ===========================================================
   Dynamic background carousel with a "Vortex" transition
   (inspired by PowerPoint 365's Vortex): the incoming image is
   split into a grid of square tiles that spin in along a spiral
   and assemble into place.

   - Always starts on aperture.jpg when the page opens.
   - Advances every 20s: aperture → cosmic → pratica → string → (restart)
   =========================================================== */

const BG_IMAGES = ["aperture.jpg", "cosmic.jpg", "pratica.jpg", "string.jpg"];
const BG_INTERVAL = 20000;   // 20 seconds

const bgBase = document.getElementById("bgBase");
const bgFx = document.getElementById("bgFx");

let bgIndex = 0;
let transitioning = false;

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// preload everything so transitions are smooth
BG_IMAGES.forEach(src => { const im = new Image(); im.src = src; });

// initial state — aperture, no transition
bgBase.style.backgroundImage = `url("${BG_IMAGES[0]}")`;

function crossfadeTo(src) {
  // graceful fallback for reduced-motion users
  transitioning = true;
  const layer = document.createElement("div");
  layer.className = "bg-tile";
  layer.style.inset = "0";
  layer.style.width = "100%";
  layer.style.height = "100%";
  layer.style.backgroundImage = `url("${src}")`;
  layer.style.backgroundSize = "100% 100%";
  bgFx.innerHTML = "";
  bgFx.appendChild(layer);
  const a = layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: "ease", fill: "both" });
  a.finished.then(() => {
    bgBase.style.backgroundImage = `url("${src}")`;
    bgFx.innerHTML = "";
    transitioning = false;
  });
}

function vortexTo(src) {
  if (reduceMotion && !window.__forceVortex) {
    crossfadeTo(src);
    return;
  }
  transitioning = true;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const vx = vw / 2;
  const vy = vh / 2;

  // grid of tiles (square-ish), sized so they assemble into the viewport
  // denser grid → each tile ~30% smaller, more particles on screen
  const cols = 13;
  const rows = 9;
  const tw = vw / cols;
  const th = vh / rows;
  const sizeCss = `${vw}px ${vh}px`;
  const maxDist = Math.hypot(vx, vy);
  const diag = Math.hypot(vw, vh);

  bgFx.innerHTML = "";
  const frag = document.createDocumentFragment();
  const tiles = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tile = document.createElement("div");
      tile.className = "bg-tile";
      tile.style.left = (c * tw) + "px";
      tile.style.top = (r * th) + "px";
      // +1px overlap to avoid hairline seams between tiles
      tile.style.width = Math.ceil(tw) + 1 + "px";
      tile.style.height = Math.ceil(th) + 1 + "px";
      tile.style.backgroundImage = `url("${src}")`;
      tile.style.backgroundSize = sizeCss;
      tile.style.backgroundPosition = `${-c * tw}px ${-r * th}px`;
      frag.appendChild(tile);

      const cx = c * tw + tw / 2;
      const cy = r * th + th / 2;
      const ang = Math.atan2(cy - vy, cx - vx);          // tile angle from centre
      const dist = Math.hypot(cx - vx, cy - vy);

      // start point: pushed out along a swirled radial → vortex inflow
      const swirl = ang + Math.PI * 0.85;
      const push = 0.55 * diag;
      const dx = Math.cos(swirl) * push;
      const dy = Math.sin(swirl) * push;

      // stagger: outer tiles + angular sweep create the rotating vortex wave
      // (timings scaled ×0.75 → transition is 25% faster)
      const delay = (dist / maxDist) * 330 + ((ang + Math.PI) / (2 * Math.PI)) * 270;

      tiles.push({ tile, dx, dy, delay });
    }
  }
  bgFx.appendChild(frag);

  const DUR = 713;   // 950 × 0.75 → 25% faster
  let endMax = 0;
  tiles.forEach(({ tile, dx, dy, delay }) => {
    endMax = Math.max(endMax, delay + DUR);
    tile.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) rotate(540deg) scale(0.06)`, opacity: 0, filter: "blur(8px)", offset: 0 },
        { opacity: 1, offset: 0.3 },
        { transform: "translate(0px, 0px) rotate(0deg) scale(1)", opacity: 1, filter: "blur(0px)", offset: 1 },
      ],
      { duration: DUR, delay, easing: "cubic-bezier(0.2, 0.72, 0.22, 1)", fill: "both" }
    );
  });

  // once assembled, commit to the base layer and clear the tiles
  window.setTimeout(() => {
    bgBase.style.backgroundImage = `url("${src}")`;
    bgFx.innerHTML = "";
    transitioning = false;
  }, endMax + 90);
}

function advance() {
  if (transitioning) return;
  bgIndex = (bgIndex + 1) % BG_IMAGES.length;
  vortexTo(BG_IMAGES[bgIndex]);
}

window.setInterval(advance, BG_INTERVAL);

// expose for manual testing in the preview console
window.__bgNext = advance;
