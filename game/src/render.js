// STRINGFALL rendering: dusk rooftops, two kites, one shared sky,
// a fan of big readable cards, and every number the judge needs on screen.

import { SUITS, KIND_TEXT, suitById } from "./cards.js";
import { cardPower, gustBonus } from "./duel.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function cardHtml(state, card, i, hint) {
  const suit = suitById(card.suit);
  const cant = card.cost > state.wind ? " cant" : "";
  const gust = gustBonus(state, card) ? " 🌬️+" + gustBonus(state, card) : "";
  return `<div class="card${cant}${i === hint ? " hint" : ""}" data-play="${i}" role="button"
      aria-label="${esc(card.name)}, ${suit.name} ${card.kind}, cost ${card.cost}">
    <div class="cost">${card.cost}</div>
    <div class="band" style="background:${suit.color}"><span>${suit.shape} ${suit.name}</span><span>${gust}</span></div>
    <div class="icon">${card.icon}</div>
    <div class="cname">${esc(card.name)}</div>
    <div class="kind" style="color:${suit.color}">${card.kind.toUpperCase()}</div>
    <div class="text">${KIND_TEXT[card.kind](cardPower(state, card))}</div>
    <div class="power">${cardPower(state, card)}</div>
  </div>`;
}

function fighterHtml(face, name, who, sub) {
  const pct = Math.max(0, Math.round((who.tension / who.maxTension) * 100));
  const alt = Math.min(100, who.altitude);
  return `<div class="fighter">
    <div class="avatar">${face}</div>
    <div>
      <div class="name">${esc(name)} <span class="nums">${sub}</span></div>
      <div class="bar" title="String tension"><i style="width:${pct}%"></i></div>
      <div class="nums">🧵 String ${Math.max(0, who.tension)}/${who.maxTension}
        &nbsp;🪁 Altitude ${who.altitude}${who.brace ? ` &nbsp;🛡️ Brace ${who.brace}` : ""}</div>
      <div class="bar alt" style="height:8px;margin-top:3px"><i style="width:${alt}%"></i></div>
    </div>
  </div>`;
}

export function duelHtml(state, rung, hint) {
  const gust = suitById(state.gust);
  const intentIcon = { cutting: "✂️ CUTTING — slacken to brace!",
    climbing: "🪁 CLIMBING — cut them down!",
    tangling: "🌀 TANGLING — climb past it!" }[state.intent];
  const backs = state.rivalHand.map(() => `<span class="back">🪁</span>`).join("");
  const wheel = SUITS.map((s) =>
    `<span style="color:${s.color};font-weight:900">${s.shape} ${s.name}</span>`).join(" beats ");
  return `
  <div id="topbar">
    ${fighterHtml(state.rival.face, state.rival.name, state.foe, `· Rival ${rung + 1} of 5`)}
    <div style="text-align:center">${backs}<div class="keys">rival hand · deck ${state.rivalDeck.length}</div></div>
    ${fighterHtml("🦸", "You, the String Runner", state.player, `· Turn ${state.turn}`)}
  </div>
  <div id="mid">
    <div class="kitewrap">
      <div class="kite rival${state.over === "win" ? " fall" : ""}">${state.rival.kite}</div>
      <div class="tail">🎀🪢🎀</div><div class="keys">${esc(state.rival.name)}'s kite</div>
    </div>
    <div id="arena">
      <div id="gust" style="border-color:${gust.color}">${gust.shape} GUST: ${gust.name} cards +${state.boons.includes("Storm Magnet") ? 4 : 2}</div>
      <div id="intent">⚠️ Rival intent: <b>${intentIcon}</b></div>
      <div id="log">${state.log}</div>
      <div class="keys" style="margin-top:8px">Counter wheel: ${wheel} beats ${SUITS[0].shape} ${SUITS[0].name}<br>
      Combos: Climb→Cut = SAW +4 · Slack→Tangle = SNARE +4 · Tangle→Cut = HELD-FAST +3</div>
    </div>
    <div class="kitewrap">
      <div class="kite player${state.over === "loss" ? " fall" : ""}">🪁</div>
      <div class="tail">🎀🪢🎀</div><div class="keys">your kite · wind 🌬️ ${state.wind}</div>
    </div>
  </div>
  <div id="handzone">
    <div id="side">
      <div class="pile">Deck<b>${state.deck.length}</b></div>
      <div class="pile">Discard<b>${state.discard.length}</b></div>
    </div>
    <div id="hand">${state.hand.map((c, i) => cardHtml(state, c, i, hint)).join("")}</div>
    <div id="side">
      <button class="btn" id="endturn">End Turn ⏎</button>
      <button class="btn ghost" id="hintbtn">💡 Hint</button>
      <div class="keys" style="text-align:center">Keys 1–5 play · Enter ends turn · Esc title</div>
    </div>
  </div>`;
}

export function titleHtml(rivals, rung) {
  const ladder = rivals.map((r, i) => `
    <div class="rung${i < rung ? " done" : i === rung ? " now" : ""}">
      <b>${r.face} ${esc(r.name)}</b><span>Rival ${i + 1} · string ${r.tension}</span>
    </div>`).join("");
  return `<div class="center">
    <div style="font-size:54px">🪁 🌇 🪁</div>
    <h1 class="logo">STRINGFALL</h1>
    <div class="hook">Every card climbs, cuts, or tangles <b>one shared kite string</b> —
      saw a rival's line out of the monsoon sky. <b>36 cards · 4 wind suits · 5 rivals · boon drafts.</b></div>
    <div class="ladder">${ladder}</div>
    <div class="howto">
      <div><b>🌬️ Wind:</b> spend 3 wind a turn. The gust suit gets +2 — ride it or counter it.</div>
      <div><b>✂️ Cut</b> their string to 0 to win. <b>🪁 Climb</b> for altitude, <b>🧵 Slack</b> to mend, <b>🌀 Tangle</b> to steal wind.</div>
      <div><b>⚠️ Read the intent:</b> rivals telegraph cutting, climbing, or tangling. Counter it, combo Climb→Cut, draft a boon after every win.</div>
    </div>
    <button class="btn" id="start">▶ Start the Duel</button>
    <div class="keys">Mouse or keys 1–5 + Enter · a complete card game in your browser, no downloads</div>
  </div>`;
}

export function boonHtml(state, boons, last) {
  const cards = boons.map((b, i) => `
    <div class="panel boon" data-boon="${i}" role="button">
      <div class="icon">${b.icon}</div><h3>${esc(b.name)}</h3><p>${esc(b.text)}</p>
    </div>`).join("");
  return `<div class="center">
    <div style="font-size:64px">🏆🪁💥</div>
    <h2 class="big">${last ? "STRING SAINT DOWN!" : "RIVAL KITE DOWN!"}</h2>
    <div class="hook">${esc(state.rival.name)}'s kite spirals onto the rooftops.
      Your altitude <b>${state.player.altitude}</b> · string left <b>${Math.max(0, state.player.tension)}</b>.
      ${last ? "The monsoon sky is yours, champion!" : "Draft one boon, then climb to the next rooftop."}</div>
    ${last ? `<button class="btn" id="again">▶ Play Again</button>`
           : `<div class="boons">${cards}</div>`}
  </div>`;
}

export function lossHtml(state) {
  return `<div class="center">
    <div style="font-size:64px">💔🪁🌧️</div>
    <h2 class="big">YOUR STRING SNAPPED</h2>
    <div class="hook">${esc(state.rival.name)} saws through your line on turn ${state.turn}.
      Your kite drifts over the wet rooftops at altitude <b>${state.player.altitude}</b> —
      but the monsoon always gives another gust.</div>
    <div style="display:flex;gap:14px">
      <button class="btn" id="rematch">↻ Rematch ${esc(state.rival.name)}</button>
      <button class="btn ghost" id="totitle">Title Screen</button>
    </div>
    <div class="keys">Tip: slacken when the intent says CUTTING, and save a Cut for the gust suit.</div>
  </div>`;
}
