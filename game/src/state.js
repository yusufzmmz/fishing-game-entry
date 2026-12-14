// Kancil Cove v3 — game state, seeded random, save/load, quest bookkeeping.
// v3 adds the season clock, the shoal read (frenzy/scattered), the seasonal
// coat journal (384 forms) and the Season Expedition target water.
import { FISH } from "./data-fish.js";
import { SPOTS, BAITS, RODS, CHARMS, QUESTS, MODES, WEATHERS, RIVALS } from "./data-world.js";
export { FISH, SPOTS, BAITS, RODS, CHARMS, QUESTS, MODES, WEATHERS, RIVALS };

let seed = 7;
export function setSeed(n) { seed = (n >>> 0) || 7; }
export function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
export function pick(a) { return a[Math.floor(rnd() * a.length)]; }

export function newState() {
  return {
    screen: "menu", mode: 0, spot: 0, weather: 0, tab: "log", shopPage: "rods",
    coins: 120, rod: 0, ownedRods: RODS.map((_, i) => i === 0),
    bait: 1, baitStock: BAITS.map((_, i) => [9, 9, 4, 2, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 2, 2, 0, 0][i]),
    charm: -1, ownedCharms: CHARMS.map(() => false),
    clock: 6 * 60, day: 1, tourney: 90, score: 0,
    tideStep: 0, depth: 1, casts: 0,
    season: 0, seasonCasts: 0, shoalRead: "open", frenzy: false,
    expeditionTime: 0, targetSpot: 0, expeditionScore: 0,
    rivalIdx: 0, rivalScore: 0, rivalTime: 0, duelOver: "",
    phase: "aim", aim: 0.55, power: 0, chargeDir: 1,
    bobber: { x: 0, y: 0, vx: 0, vy: 0 }, waitT: 0, biteT: 0, nibbles: 0, pendingFish: null,
    fight: null, caught: null, callout: "", calloutT: 0, banner: "",
    log: [], journal: {}, forms: {},
    stats: { catch: 0, rare: 0, perfect: 0, earn: 0, night: 0, legend: 0, heavy: 0,
             spots: {}, bands: {}, slack: 0, deep: 0, surface: 0, rivalWins: 0, tourneyBest: 0,
             frenzy: 0, scattered: 0, migrants: 0, seasonsSeen: {}, legendsSeen: {},
             expeditionBest: 0 },
    questsDone: {}, particles: [], ripples: [], t: 0,
    message: "Read the tide, pick a depth (up/down), hold SPACE to cast!",
  };
}
export let S = newState();
export function resetState() { S = newState(); return S; }
export function charmFx() { return S.charm >= 0 ? CHARMS[S.charm].fx : ""; }

export function questProgress(q) {
  const st = S.stats;
  switch (q.kind) {
    case "catch": return st.catch;
    case "heavy": return Math.min(q.need, st.heavy);
    case "rare": return st.rare;
    case "spots": return Object.keys(st.spots).length;
    case "species": return Object.keys(S.journal).length;
    case "perfect": return st.perfect;
    case "earn": return st.earn;
    case "night": return st.night;
    case "legend": return st.legend;
    case "tourney": return st.tourneyBest;
    case "slack": return st.slack;
    case "deep": return st.deep;
    case "surface": return st.surface;
    case "bands": return Object.keys(st.bands).length;
    case "rival": return st.rivalWins;
    case "frenzy": return st.frenzy;
    case "scattered": return st.scattered;
    case "seasons": return Object.keys(st.seasonsSeen).length;
    case "forms": return Object.keys(S.forms).length;
    case "migrants": return st.migrants;
    case "expedition": return st.expeditionBest;
    case "legends": return Object.keys(st.legendsSeen).length;
    default: return 0;
  }
}
export function checkQuests() {
  const newly = [];
  QUESTS.forEach((q, i) => {
    if (!S.questsDone[i] && questProgress(q) >= q.need) {
      S.questsDone[i] = true; S.coins += q.reward; newly.push(q);
    }
  });
  return newly;
}
export function logWorth() { return S.log.reduce((a, c) => a + c.value, 0); }
export function save() {
  try {
    localStorage.setItem("kancil-cove-v3", JSON.stringify({
      coins: S.coins, rod: S.rod, ownedRods: S.ownedRods, baitStock: S.baitStock,
      charm: S.charm, ownedCharms: S.ownedCharms, rivalIdx: S.rivalIdx,
      journal: S.journal, forms: S.forms, season: S.season,
      stats: S.stats, questsDone: S.questsDone, day: S.day }));
  } catch (e) { /* private mode: play on without saving */ }
}
export function load() {
  try {
    const d = JSON.parse(localStorage.getItem("kancil-cove-v3")
      || localStorage.getItem("kancil-cove-v2") || "null");
    if (d) Object.assign(S, d);
    // A v1 save has shorter arrays; pad them so old players keep their cove.
    while (S.ownedRods.length < RODS.length) S.ownedRods.push(false);
    while (S.baitStock.length < BAITS.length) S.baitStock.push(0);
    if (!S.ownedCharms) S.ownedCharms = CHARMS.map(() => false);
    while (S.ownedCharms.length < CHARMS.length) S.ownedCharms.push(false);
    if (!S.forms) S.forms = {};
    S.stats = Object.assign(newState().stats, S.stats);
  } catch (e) { /* fresh cove */ }
}
