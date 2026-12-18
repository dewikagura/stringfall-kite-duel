// STRINGFALL duel rules: one shared sky, two strings, three wind a turn.
// ride the rotating gust, read the rival's intent, and cut their string
// tension to zero before yours snaps. Altitude is score and tiebreak pride.

import { SUITS, buildDeck, suitById } from "./cards.js";

export function shuffled(deck, rng) {
  const a = [...deck];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function newDuel(rival, boons, rng) {
  const deck = shuffled(buildDeck(), rng);
  const rivalDeck = shuffled(buildDeck(), rng);
  return {
    rival,
    boons,
    turn: 1,
    gust: SUITS[Math.floor(rng() * 4)].id,
    intent: pickIntent(rng),
    wind: 3 + (boons.includes("Wind Chime Charm") ? 1 : 0),
    deck: deck.slice(5),
    hand: deck.slice(0, 5),
    discard: [],
    rivalDeck: rivalDeck.slice(5),
    rivalHand: rivalDeck.slice(0, 5),
    player: { tension: 34, maxTension: 34, altitude: 12, brace: 0 },
    foe: { tension: rival.tension, maxTension: rival.tension, altitude: 14, brace: 0 },
    playedKinds: [],
    log: `${rival.name} grins: “${rival.taunt}”`,
    over: null,
    rng,
  };
}

function pickIntent(rng) {
  return ["cutting", "climbing", "tangling"][Math.floor(rng() * 3)];
}

export function gustBonus(state, card) {
  if (card.suit !== state.gust) return 0;
  return state.boons.includes("Storm Magnet") ? 4 : 2;
}

export function cardPower(state, card) {
  let p = card.power + gustBonus(state, card);
  if (card.kind === "climb" && state.boons.includes("Feather Frame")) p += 3;
  if (card.kind === "cut" && state.boons.includes("Glass-Dust Coating")) p += 2;
  return p;
}

// Combos: cards combine two ways — Climb then Cut saws deeper,
// Slack then Tangle springs a snare.
export function comboFor(state, card) {
  const prev = state.playedKinds[state.playedKinds.length - 1];
  if (prev === "climb" && card.kind === "cut") return { name: "SAW COMBO", bonus: 4 };
  if (prev === "slack" && card.kind === "tangle") return { name: "SNARE COMBO", bonus: 4 };
  if (prev === "tangle" && card.kind === "cut") return { name: "HELD-FAST COMBO", bonus: 3 };
  return null;
}

export function playCard(state, index) {
  const card = state.hand[index];
  if (!card || state.over || card.cost > state.wind) return state;
  const combo = comboFor(state, card);
  const power = cardPower(state, card) + (combo ? combo.bonus : 0);
  state.wind -= card.cost;
  state.hand.splice(index, 1);
  state.discard.push(card);
  state.playedKinds.push(card.kind);
  const suit = suitById(card.suit);
  let note = "";
  if (card.kind === "climb") {
    state.player.altitude += power;
    state.player.brace += 2;
    note = `You climb ${power} — the crowd gasps.`;
  } else if (card.kind === "cut") {
    const counter = suit.beats === state.gust ? 3 : 0;
    const dmg = Math.max(1, power + counter - state.foe.brace);
    state.foe.tension -= dmg;
    state.foe.brace = 0;
    note = `You saw ${dmg} off ${state.rival.name}'s string${counter ? " (counter-wheel!)" : ""}.`;
  } else if (card.kind === "slack") {
    state.player.tension = Math.min(state.player.maxTension, state.player.tension + power);
    drawCards(state, 1);
    note = `You slacken and mend +${power}, drawing a fresh card.`;
    if (state.intent === "cutting") { state.player.brace += 4; note += " Braced against the coming cut!"; }
  } else if (card.kind === "tangle") {
    state.player.altitude += Math.ceil(power / 2);
    state.foe.brace = 0;
    state.rivalWindPenalty = (state.rivalWindPenalty || 0) + 1;
    note = `Tangled! ${state.rival.name} loses wind next turn.`;
  }
  if (combo) note = `<span class="combo">${combo.name} +${combo.bonus}!</span> ` + note;
  state.log = note;
  checkOver(state);
  return state;
}

export function drawCards(state, n) {
  for (let i = 0; i < n; i++) {
    if (state.deck.length === 0) {
      state.deck = shuffled(state.discard, state.rng);
      state.discard = [];
    }
    if (state.deck.length) state.hand.push(state.deck.pop());
  }
}

// The rival telegraphs one intent, then plays toward it — readable and
// counterable: slacken against cutting, cut a climber, climb past a tangler.
export function rivalTurn(state) {
  if (state.over) return state;
  let wind = Math.max(1, 2 + state.rival.skill - (state.rivalWindPenalty || 0));
  state.rivalWindPenalty = 0;
  const want = { cutting: "cut", climbing: "climb", tangling: "tangle" }[state.intent];
  const notes = [];
  let guard = 0;
  while (wind > 0 && guard++ < 4) {
    const playable = state.rivalHand.filter((c) => c.cost <= wind);
    if (!playable.length) break;
    playable.sort((a, b) =>
      (b.kind === want) - (a.kind === want) || b.power - a.power);
    const card = playable[0];
    wind -= card.cost;
    state.rivalHand.splice(state.rivalHand.indexOf(card), 1);
    const p = card.power + (card.suit === state.gust ? 2 : 0);
    if (card.kind === "cut") {
      const dmg = Math.max(1, p - state.player.brace);
      state.player.tension -= dmg;
      state.player.brace = 0;
      notes.push(`${state.rival.name} cuts you for ${dmg}`);
    } else if (card.kind === "climb") {
      state.foe.altitude += p;
      state.foe.brace += 2;
      notes.push(`${state.rival.name} climbs +${p}`);
    } else if (card.kind === "slack") {
      state.foe.tension = Math.min(state.foe.maxTension, state.foe.tension + p);
      notes.push(`${state.rival.name} mends +${p}`);
    } else {
      state.windPenalty = (state.windPenalty || 0) + 1;
      notes.push(`${state.rival.name} tangles your line`);
    }
  }
  while (state.rivalHand.length < 5 && state.rivalDeck.length) {
    state.rivalHand.push(state.rivalDeck.pop());
  }
  state.log = notes.length ? notes.join(" · ") + "." : `${state.rival.name} waits for wind.`;
  checkOver(state);
  if (!state.over) {
    state.turn += 1;
    const gi = SUITS.findIndex((s) => s.id === state.gust);
    state.gust = SUITS[(gi + 1) % 4].id;
    state.intent = pickIntent(state.rng);
    state.wind = Math.max(1,
      3 + (state.boons.includes("Wind Chime Charm") ? 1 : 0) - (state.windPenalty || 0));
    state.windPenalty = 0;
    state.playedKinds = [];
    drawCards(state, state.boons.includes("Deep Pockets") ? 3 : 2);
    while (state.hand.length > 7) state.discard.push(state.hand.pop());
  }
  return state;
}

function checkOver(state) {
  if (state.foe.tension <= 0) state.over = "win";
  else if (state.player.tension <= 0) state.over = "loss";
}

// Hint: the strongest legal play right now, combos and gust included.
export function hintIndex(state) {
  let best = -1, bestScore = -1;
  state.hand.forEach((card, i) => {
    if (card.cost > state.wind) return;
    let score = cardPower(state, card) + (comboFor(state, card)?.bonus || 0);
    if (card.kind === "cut") score += 3;
    if (card.kind === "slack" && state.intent === "cutting") score += 4;
    if (score > bestScore) { bestScore = score; best = i; }
  });
  return best;
}
