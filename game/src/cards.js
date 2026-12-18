// STRINGFALL card catalogue: four wind suits on a counter wheel (Gale beats
// Ember beats Dust beats Monsoon beats Gale), 36 named cards, five rivals.

export const SUITS = [
  { id: "gale",    name: "GALE",    shape: "▲", color: "#0e9f8a", beats: "ember"  },
  { id: "ember",   name: "EMBER",   shape: "◆", color: "#e85d26", beats: "dust"   },
  { id: "dust",    name: "DUST",    shape: "■", color: "#c9930a", beats: "monsoon" },
  { id: "monsoon", name: "MONSOON", shape: "●", color: "#2f6fd4", beats: "gale"   },
];

export const suitById = (id) => SUITS.find((s) => s.id === id);

// kind: climb = gain altitude + brace, cut = damage rival string,
// slack = mend your string + draw, tangle = steal rival wind.
const ROWS = [
  // Gale ▲ — fast climbs and slicing cuts
  ["gale", "First Gust",        "climb", 1, 4, "🪁"],
  ["gale", "Rooftop Sprint",    "climb", 1, 5, "🏃"],
  ["gale", "Glass-String Saw",  "cut",   2, 7, "🪚"],
  ["gale", "Tailwind Feint",    "slack", 1, 4, "🍃"],
  ["gale", "Cyclone Hook",      "tangle",2, 5, "🌀"],
  ["gale", "Skyhook Ascent",    "climb", 2, 8, "🪝"],
  ["gale", "Razor Crosswind",   "cut",   3, 11,"⚔️"],
  ["gale", "Breath Held",       "slack", 2, 7, "🌬️"],
  ["gale", "Vortex Snare",      "tangle",3, 8, "🌪️"],
  // Ember ◆ — burning pressure
  ["ember", "Lantern Drift",    "climb", 1, 4, "🏮"],
  ["ember", "Spark Shower",     "cut",   1, 5, "✨"],
  ["ember", "Chili Smoke",      "tangle",1, 4, "🌶️"],
  ["ember", "Warm Updraft",     "climb", 2, 7, "🔥"],
  ["ember", "Ember Guillotine", "cut",   2, 8, "🪓"],
  ["ember", "Festival Flare",   "slack", 2, 6, "🎆"],
  ["ember", "Phoenix Dive",     "cut",   3, 12,"🦅"],
  ["ember", "Coal Heart",       "slack", 1, 5, "❤️"],
  ["ember", "Ash Net",          "tangle",2, 6, "🕸️"],
  // Dust ■ — heavy, stubborn, mending
  ["dust", "Courtyard Rise",    "climb", 1, 4, "🏠"],
  ["dust", "Sandpaper Rub",     "cut",   1, 5, "🧱"],
  ["dust", "Grandma's Spool",   "slack", 1, 6, "🧶"],
  ["dust", "Dust Devil Waltz",  "tangle",2, 5, "💃"],
  ["dust", "Brick Kite",       "climb", 2, 8, "🪨"],
  ["dust", "Quarry Edge",       "cut",   2, 8, "⛏️"],
  ["dust", "Monsoon Shelter",   "slack", 3, 11,"☂️"],
  ["dust", "Anvil Gust",        "cut",   3, 11,"⚒️"],
  ["dust", "Old Banyan Knot",   "tangle",3, 8, "🌳"],
  // Monsoon ● — rain, weight, control
  ["monsoon", "First Rain",     "slack", 1, 5, "🌧️"],
  ["monsoon", "Wet String",     "tangle",1, 4, "💧"],
  ["monsoon", "Cloud Stair",    "climb", 2, 7, "☁️"],
  ["monsoon", "Lightning Nick", "cut",   2, 8, "⚡"],
  ["monsoon", "Puddle Mirror",  "slack", 2, 7, "🪞"],
  ["monsoon", "Storm Surge",    "climb", 3, 11,"🌊"],
  ["monsoon", "Thunder Shears", "cut",   3, 12,"✂️"],
  ["monsoon", "Rain Chain",     "tangle",2, 6, "⛓️"],
  ["monsoon", "Sky River",      "climb", 1, 5, "🏞️"],
];

export const KIND_TEXT = {
  climb:  (p) => `Climb +${p} altitude, brace +2`,
  cut:    (p) => `Cut rival string for ${p}`,
  slack:  (p) => `Mend string +${p}, draw 1`,
  tangle: (p) => `Tangle: rival loses wind, you +${Math.ceil(p / 2)} altitude`,
};

export function buildDeck() {
  return ROWS.map(([suit, name, kind, cost, power, icon], i) => ({
    id: i, suit, name, kind, cost, power, icon,
  }));
}

export const RIVALS = [
  { name: "Pip the Rooftop Kid", face: "🧒", kite: "🪁", tension: 26, skill: 1,
    taunt: "My kite has never touched a roof!" },
  { name: "Auntie Sari", face: "👵", kite: "🦋", tension: 32, skill: 1,
    taunt: "Forty monsoons, child. Forty." },
  { name: "The Twins, Bolt & Breeze", face: "👯", kite: "🦅", tension: 38, skill: 2,
    taunt: "Two hands, one string, zero mercy." },
  { name: "Captain Monsoon", face: "🧔", kite: "🐉", tension: 44, skill: 2,
    taunt: "The storm itself taught me to cut." },
  { name: "The String Saint", face: "😇", kite: "🌟", tension: 52, skill: 3,
    taunt: "Every string ends. Yours ends tonight." },
];

export const BOONS = [
  { icon: "🧵", name: "Silk-Wrapped String", text: "+10 max string tension, mend 10 now." },
  { icon: "🎐", name: "Wind Chime Charm",    text: "+1 wind every turn, forever." },
  { icon: "🪶", name: "Feather Frame",       text: "Climb cards gain +3 altitude." },
  { icon: "🔪", name: "Glass-Dust Coating",  text: "Cut cards deal +2 damage." },
  { icon: "🎒", name: "Deep Pockets",        text: "Draw +1 card each turn." },
  { icon: "🧲", name: "Storm Magnet",        text: "Gust bonus is +4 instead of +2." },
];
