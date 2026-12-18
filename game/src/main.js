// STRINGFALL entry point: screens, mouse + keyboard input, campaign flow,
// and deterministic demo states used for the entry screenshots (?shot=...).

import { RIVALS, BOONS } from "./cards.js";
import { newDuel, playCard, rivalTurn, hintIndex } from "./duel.js";
import { duelHtml, titleHtml, boonHtml, lossHtml } from "./render.js";

const app = document.getElementById("app");
const status = document.getElementById("status");

// Small seeded RNG so demo states and screenshots are identical every load.
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let screen = "title";
let rung = 0;
let boons = [];
let state = null;
let hint = -1;

function startDuel() {
  state = newDuel(RIVALS[rung], boons, mulberry32(1000 + rung * 77 + Date.now() % 997));
  if (boons.includes("Silk-Wrapped String")) {
    state.player.maxTension += 10;
    state.player.tension += 10;
  }
  hint = -1;
  screen = "duel";
  draw();
}

function draw() {
  if (screen === "title") {
    app.innerHTML = titleHtml(RIVALS, rung);
    document.getElementById("start").onclick = startDuel;
    status.textContent = "STRINGFALL title screen. Press start to duel.";
  } else if (screen === "duel") {
    app.innerHTML = duelHtml(state, rung, hint);
    app.querySelectorAll("[data-play]").forEach((el) => {
      el.onclick = () => { playCard(state, Number(el.dataset.play)); hint = -1; afterPlay(); };
    });
    document.getElementById("endturn").onclick = endTurn;
    document.getElementById("hintbtn").onclick = () => { hint = hintIndex(state); draw(); };
    status.textContent = state.log.replace(/<[^>]+>/g, "");
  } else if (screen === "boon") {
    const last = rung >= RIVALS.length - 1;
    const offered = BOONS.filter((b) => !boons.includes(b.name)).slice(0, 3);
    app.innerHTML = boonHtml(state, offered, last);
    if (last) {
      document.getElementById("again").onclick = () => { rung = 0; boons = []; screen = "title"; draw(); };
    } else {
      app.querySelectorAll("[data-boon]").forEach((el) => {
        el.onclick = () => { boons.push(offered[Number(el.dataset.boon)].name); rung += 1; startDuel(); };
      });
    }
  } else if (screen === "loss") {
    app.innerHTML = lossHtml(state);
    document.getElementById("rematch").onclick = startDuel;
    document.getElementById("totitle").onclick = () => { screen = "title"; draw(); };
  }
}

function afterPlay() {
  if (state.over === "win") { screen = "boon"; }
  else if (state.over === "loss") { screen = "loss"; }
  draw();
}

function endTurn() {
  if (screen !== "duel" || state.over) return;
  rivalTurn(state);
  hint = -1;
  afterPlay();
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { screen = "title"; draw(); return; }
  if (screen === "title" && (e.key === "Enter" || e.key === " ")) { startDuel(); return; }
  if (screen !== "duel") return;
  if (e.key === "Enter") endTurn();
  const n = Number(e.key);
  if (n >= 1 && n <= state.hand.length) {
    playCard(state, n - 1);
    hint = -1;
    afterPlay();
  }
});

// Decorative clouds, placed once.
const sky = document.getElementById("sky");
[[8, 12, 260, 44], [62, 6, 340, 52], [38, 24, 200, 36], [84, 30, 220, 38]].forEach(([x, y, w, h]) => {
  const c = document.createElement("div");
  c.className = "cloud";
  c.style.cssText = `left:${x}%;top:${y}%;width:${w}px;height:${h}px`;
  sky.appendChild(c);
});

// Deterministic demo states for screenshots: rich mid-duel cover, title,
// win + boon draft, and the loss screen — all real game renders.
const shot = new URLSearchParams(location.search).get("shot");
if (shot === "title") {
  rung = 2;
  screen = "title";
  draw();
} else if (shot === "cover" || shot === "win" || shot === "loss") {
  rung = 2;
  boons = ["Glass-Dust Coating"];
  state = newDuel(RIVALS[2], boons, mulberry32(4242));
  state.turn = 6;
  state.gust = "gale";
  state.intent = "cutting";
  state.wind = 3;
  state.player = { tension: 24, maxTension: 34, altitude: 47, brace: 2 };
  state.foe = { tension: 17, maxTension: 38, altitude: 39, brace: 0 };
  state.log = `<span class="combo">SAW COMBO +4!</span> You saw 11 off the Twins' string.`;
  if (shot === "win") { state.foe.tension = 0; state.over = "win"; screen = "boon"; }
  else if (shot === "loss") { state.player.tension = 0; state.over = "loss"; screen = "loss"; }
  else screen = "duel";
  draw();
} else {
  draw();
}
