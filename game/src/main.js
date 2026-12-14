// Kancil Cove v4 — boot, input (keyboard + mouse), clock, seven modes, the
// rival duel, Season Expedition and Legend Hunt timers, the racing moon,
// and deterministic screenshot setups staged on the new systems.
import { S, resetState, setSeed, load, save, BAITS, RODS, CHARMS, SPOTS, WEATHERS, RIVALS, FISH } from "./state.js";
import { draw, W, H, PANEL_X } from "./render.js";
import { startCharge, releaseCast, hook, setReel, setLean, sellAll,
  buyBait, buyRod, buyCharm, callout, updateFishing, updateDuel,
  turnSeason, WATER_Y } from "./mechanics.js";
import { tideAt } from "./tide.js";
import { shoalAt } from "./seasons.js";
import { DEPTHS } from "./data-fish.js";
import { sfx } from "./audio.js";

const canvas = document.createElement("canvas");
canvas.width = W; canvas.height = H;
document.getElementById("app").appendChild(canvas);
const c = canvas.getContext("2d");
load();

const keys = {};
function startMode(m) {
  S.mode = m; S.screen = "play"; S.phase = "aim"; S.fight = null; S.caught = null;
  if (m === 0) { S.clock = 6 * 60; S.message = "Day Trip: fish until 20:00, then sell the day. Read the tide!"; }
  if (m === 1) { S.tourney = 90; S.score = 0; S.message = "Tournament! 90 seconds — cast fast, reel in the green!"; }
  if (m === 2) { S.spot = 6; S.message = "Night Lantern: glow-fish bite twice as often. Hold SPACE to cast!"; }
  if (m === 3) { S.tab = "quests"; S.message = "Quest Board: pick a quest, then cast. Hold SPACE!"; }
  if (m === 4) {
    const rival = RIVALS[Math.min(S.rivalIdx, RIVALS.length - 1)];
    S.rivalTime = 120; S.rivalScore = 0; S.score = 0; S.duelOver = "";
    S.message = `Rival Duel vs ${rival.name}: "${rival.taunt}" Outscore them in 120s!`;
  }
  if (m === 5) {
    S.expeditionTime = 180; S.expeditionScore = 0; S.score = 0;
    S.targetSpot = (S.spot + 5) % SPOTS.length; S.tab = "spots";
    S.message = `Season Expedition: 180s chasing the migration — fish ${SPOTS[S.targetSpot].name} (🎯) for +250 a catch!`;
  }
  if (m === 6) {
    S.huntTime = 150; S.huntScore = 0; S.huntLegends = 0; S.score = 0;
    S.moonStep = 3; S.moonCasts = 0; S.tab = "log";
    S.message = "Legend Hunt! 150s, the moon races: legends 1000+, epics 300, the rest 10. Full moon soon!";
  }
  sfx.click();
}
addEventListener("keydown", e => {
  if (e.repeat) { keys[e.key.toLowerCase()] = true; return; }
  keys[e.key.toLowerCase()] = true;
  const k = e.key.toLowerCase();
  if (S.screen === "menu") {
    if (["1", "2", "3", "4", "5", "6", "7"].includes(k)) S.mode = +k - 1;
    if (k === "enter" || k === " ") startMode(S.mode);
    return;
  }
  if (k === " ") {
    e.preventDefault();
    if (S.phase === "aim" || S.phase === "caught") { S.caught = null; startCharge(); }
    else if (S.phase === "bite" || S.phase === "waiting") hook();
    else if (S.phase === "fight") setReel(true);
  }
  if (k === "arrowleft") S.aim = Math.max(0, S.aim - 0.07);
  if (k === "arrowright") S.aim = Math.min(1, S.aim + 0.07);
  if (k === "arrowup" || k === "arrowdown") {
    e.preventDefault();
    S.depth = Math.max(0, Math.min(2, S.depth + (k === "arrowdown" ? 1 : -1)));
    const t = tideAt(S.tideStep);
    S.message = `Depth: ${DEPTHS[S.depth]} · ${t.name} — ${t.note}.`;
    sfx.click();
  }
  if (k === "a") setLean(-1);
  if (k === "d") setLean(1);
  const tabs = ["log", "shop", "journal", "quests", "spots"];
  if (["1", "2", "3", "4", "5"].includes(k)) S.tab = tabs[+k - 1];
  if (k === "s") sellAll();
  if (k === "q" || k === "e") {
    S.bait = (S.bait + (k === "e" ? 1 : BAITS.length - 1)) % BAITS.length;
    S.message = `Bait: ${BAITS[S.bait].name} ×${S.baitStock[S.bait]} — ${BAITS[S.bait].desc}`;
    sfx.click();
  }
  if (k === "m") S.screen = "menu";
});
addEventListener("keyup", e => {
  const k = e.key.toLowerCase(); keys[k] = false;
  if (k === " ") {
    if (S.phase === "charging") releaseCast();
    setReel(false);
  }
  if (k === "a" || k === "d") setLean(keys["a"] ? -1 : keys["d"] ? 1 : 0);
});
canvas.addEventListener("mousedown", e => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  if (S.screen === "menu") {
    if (x < PANEL_X) {
      for (let i = 0; i < 7; i++)
        if (x > 16 + i * 123 && x < 16 + i * 123 + 114 && y > 262 && y < 422) { S.mode = i; sfx.click(); return; }
      if (y > 442 && y < 500 && x > PANEL_X / 2 - 170 && x < PANEL_X / 2 + 170) startMode(S.mode);
    }
    return;
  }
  if (x >= PANEL_X) {
    const tabs = ["log", "shop", "journal", "quests", "spots"];
    tabs.forEach((t, i) => { if (x > PANEL_X + 12 + i * 76 && x < PANEL_X + 82 + i * 76 && y > 12 && y < 46) S.tab = t; });
    const px = PANEL_X + 20, pw = W - PANEL_X - 40;
    if (S.tab === "log" && y > 632 && y < 680) sellAll();
    if (S.tab === "shop") {
      ["rods", "baits", "charms"].forEach((p, i) => {
        const bx = px + i * (pw / 3);
        if (x > bx && x < bx + pw / 3 - 6 && y > 118 && y < 148) { S.shopPage = p; sfx.click(); }
      });
      if (S.shopPage === "rods") RODS.forEach((rod, i) => {
        const ry = 154 + i * 28; if (y > ry && y < ry + 24) buyRod(i);
      });
      if (S.shopPage === "baits") BAITS.forEach((b, i) => {
        const ry = 154 + i * 21; if (y > ry && y < ry + 18) buyBait(i);
      });
      if (S.shopPage === "charms") CHARMS.forEach((ch, i) => {
        const ry = 154 + i * 28; if (y > ry && y < ry + 24) buyCharm(i);
      });
    }
    if (S.tab === "spots") SPOTS.forEach((s, i) => {
      const ry = 116 + i * 34;
      if (y > ry && y < ry + 30 && S.phase !== "fight") {
        S.spot = i; S.phase = "aim";
        S.message = `${s.name} — ${s.sub}. Hold SPACE to cast!`; sfx.click();
      }
    });
    return;
  }
  if (y > WATER_Y - 40) S.aim = Math.max(0, Math.min(1, (x - 450) / 430));
  if (S.phase === "aim" || S.phase === "caught") { S.caught = null; startCharge(); }
  else if (S.phase === "bite" || S.phase === "waiting") hook();
  else if (S.phase === "fight") setReel(true);
});
addEventListener("mouseup", () => {
  if (S.phase === "charging") releaseCast();
  setReel(false);
});

let last = performance.now(), weatherT = 50;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!window.__shotFrozen) {
    S.t += dt;
    if (S.calloutT > 0) S.calloutT -= dt;
    if (S.screen === "play") {
      weatherT -= dt;
      if (weatherT <= 0) {
        weatherT = 45 + Math.random() * 40;
        S.weather = Math.floor(Math.random() * WEATHERS.length);
        S.message = `Weather turns ${WEATHERS[S.weather].name} — bite rate changes!`;
      }
      if (S.mode === 0) {
        S.clock += dt * 2.2;
        if (S.clock >= 20 * 60) {
          S.day++; S.clock = 6 * 60;
          S.banner = `Day ${S.day - 1} done — sell your catch! Day ${S.day} begins.`;
          setTimeout(() => S.banner = "", 6000); save();
        }
      }
      if (S.mode === 1 && S.tourney > 0) {
        S.tourney -= dt;
        if (S.tourney <= 0) {
          S.tourney = 0;
          if (S.score > S.stats.tourneyBest) S.stats.tourneyBest = S.score;
          callout(`TIME! SCORE ${S.score}`);
          S.message = `Tournament over — score ${S.score}. Press M for modes, or keep fishing.`;
          save();
        }
      }
      if (S.mode === 5 && S.expeditionTime > 0) {
        const before = Math.ceil(S.expeditionTime / 45);
        S.expeditionTime -= dt;
        // the season turns every 45 expedition seconds, target water moves
        if (S.expeditionTime > 0 && Math.ceil(S.expeditionTime / 45) < before)
          turnSeason();
        if (S.expeditionTime <= 0) {
          S.expeditionTime = 0;
          callout(`EXPEDITION SCORE ${S.expeditionScore}`);
          S.message = `Expedition over — score ${S.expeditionScore}. Press M for modes, or keep fishing.`;
          save();
        }
      }
      if (S.mode === 6 && S.huntTime > 0) {
        S.huntTime -= dt;
        if (S.huntTime <= 0) {
          S.huntTime = 0;
          callout(`HUNT SCORE ${S.huntScore}`);
          S.message = `Legend Hunt over — ${S.huntScore} pts, ${S.huntLegends} legends. Press M for modes.`;
          save();
        }
      }
      updateDuel(dt);
      updateFishing(dt);
    }
    S.particles = S.particles.filter(p => {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; return p.life > 0;
    });
    S.ripples = S.ripples.filter(r => { r.r += dt * 46; r.a -= dt * 0.7; return r.a > 0; });
  }
  draw(c);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- deterministic screenshot setups: real states, seeded ----
function fishByName(name) { return FISH.find(f => f.name === name); }
function seedJournal(species, coats) {
  S.journal = {}; S.forms = {};
  const sorted = [...FISH].sort((a, b) => a.spot - b.spot || a.rarity - b.rarity);
  // spread the seeded journal across all sixteen waters, like real play
  for (let i = 0; i < species; i++)
    S.journal[sorted[Math.floor(i * sorted.length / species)].id] = 1;
  const forms = [];
  for (const f of sorted) for (let sIdx = 0; sIdx < 4; sIdx++) forms.push(`${f.id}:${sIdx}`);
  for (let i = 0; i < coats; i++)
    S.forms[forms[Math.floor(i * forms.length / coats)]] = 1;
}
function shotSetup(kind) {
  resetState(); setSeed(11); window.__shotFrozen = true;
  if (kind === "cover") {
    // FULL MOON over Moonfall Lagoon: Mother of Tides leaping on the line
    // at any tide, chain x4 burning, frenzy at the shoal's edge, log panel
    // showing the day's worth. Every v4 system in one frame.
    Object.assign(S, { screen: "play", mode: 0, spot: 12, weather: 6, tab: "log",
      coins: 2840, rod: 14, bait: 20, clock: 21 * 60 + 12, phase: "fight", t: 4.2,
      tideStep: 3, depth: 2, season: 1, frenzy: true, shoalRead: "frenzy",
      moonStep: 4, chain: 4 });
    S.ownedRods = RODS.map((_, i) => i <= 14);
    S.baitStock = BAITS.map((_, i) => [9, 12, 4, 7, 3, 3, 6, 2, 1, 0, 5, 6, 0, 0, 4, 3, 5, 2, 6, 0, 8, 4, 3, 2][i] || 0);
    S.stats.catch = 87; S.stats.rare = 24; S.stats.perfect = 13; S.stats.heavy = 19.4;
    S.stats.frenzy = 14; S.stats.migrants = 11; S.stats.chainBest = 6;
    S.stats.moon = 9; S.stats.moonLegend = 1;
    S.stats.spots = { 0: 1, 1: 1, 2: 1, 3: 1, 6: 1, 9: 1, 10: 1, 11: 1, 12: 1, 14: 1 };
    S.stats.legend = 3; S.stats.seasonsSeen = { 0: 1, 1: 1, 2: 1, 3: 1 };
    S.questsDone = { 0: true, 1: true, 2: true, 3: true, 9: true, 24: true, 36: true, 39: true };
    seedJournal(74, 196);
    S.log = [
      { name: "Silver Eclipse Carp", kg: 5.2, value: 512, rarity: 3, spot: "Moonfall Lagoon", perfect: true, frenzy: true },
      { name: "Starwake Squid", kg: 2.9, value: 388, rarity: 3, spot: "Moonfall Lagoon", frenzy: true },
      { name: "Lagoon Lantern Ray", kg: 6.1, value: 264, rarity: 2, spot: "Moonfall Lagoon" },
      { name: "Drowned Bell Eel", kg: 3.7, value: 198, rarity: 2, spot: "Moonfall Lagoon" },
      { name: "Moonfall Mackerel", kg: 2.2, value: 84, rarity: 1, spot: "Moonfall Lagoon" }];
    const mother = fishByName("Mother of Tides");
    S.stats.legendsSeen = { [mother.id]: 1 }; S.journal[mother.id] = 1;
    S.fight = { fish: mother, kg: 23.6, dist: 380, stamina: 74, maxStamina: 180,
      tension: 0.62, dir: 1, dirT: 1, perfect: true, surge: 0.4,
      x: 612, y: WATER_Y + 2, leap: 0.62 };
    S.callout = "FULL MOON LEGEND ON THE LINE!";
    S.calloutT = 1.5;
    S.message = "Full moon + frenzy + chain x4! Hold SPACE, reel in the GREEN!";
  }
  if (kind === "caught") {
    // Heart of the Caldera landed at Caldera Mirror, journal panel showing
    // 128 species in 512 seasonal coats, quest banner paying out.
    Object.assign(S, { screen: "play", mode: 0, spot: 15, weather: 4, tab: "journal",
      coins: 3412, rod: 15, bait: 23, clock: 18 * 60 + 5, phase: "caught", t: 2.6,
      tideStep: 5, depth: 2, season: 2, moonStep: 4, chain: 5 });
    S.ownedRods = RODS.map((_, i) => i <= 15);
    S.baitStock = BAITS.map((_, i) => [9, 12, 4, 7, 3, 3, 6, 5, 1, 0, 4, 3, 6, 0, 2, 2, 3, 4, 1, 0, 5, 4, 3, 6][i] || 0);
    S.stats.catch = 112; S.stats.rare = 31; S.stats.perfect = 16; S.stats.heavy = 24.8;
    S.stats.frenzy = 19; S.stats.migrants = 15; S.stats.chainBest = 8;
    S.stats.spots = { 0: 1, 2: 1, 3: 1, 6: 1, 9: 1, 10: 1, 12: 1, 13: 1, 14: 1, 15: 1 };
    S.stats.legend = 5; S.stats.moon = 12; S.stats.moonLegend = 2;
    S.stats.seasonsSeen = { 0: 1, 1: 1, 2: 1, 3: 1 };
    S.questsDone = { 0: true, 1: true, 2: true, 3: true, 4: true, 9: true, 24: true, 27: true, 37: true, 39: true };
    seedJournal(104, 301);
    const heart = fishByName("Heart of the Caldera");
    S.stats.legendsSeen = { [heart.id]: 1 }; S.journal[heart.id] = 1;
    S.forms[`${heart.id}:2`] = 1;
    S.log = [{ name: heart.name, kg: 24.8, value: 2140, rarity: 4, spot: "Caldera Mirror", perfect: true }];
    S.caught = { name: heart.name, kg: 24.8, value: 2140, rarity: 4, perfect: true, fish: heart };
    S.callout = "LEGENDARY! +2140 coins"; S.calloutT = 1.5;
    S.banner = "QUEST DONE: Full-Moon Legend (+1500 coins)";
    S.message = "Heart of the Caldera - 24.8 kg, Amber coat, chain x5. Log #112. SPACE to cast.";
  }
  if (kind === "duel") {
    // Rival Duel vs The Moon Reader at Aurora Fjord, bite flashing at the
    // shoal's edge, charm shop showing all 18 rule-bending charms.
    Object.assign(S, { screen: "play", mode: 4, spot: 14, weather: 3, tab: "shop",
      shopPage: "charms", coins: 1940, rod: 14, bait: 22, clock: 22 * 60 + 40,
      phase: "bite", t: 5.1, tideStep: 1, depth: 0, season: 3, frenzy: true,
      moonStep: 3, chain: 3,
      rivalIdx: 8, rivalScore: 1240, rivalTime: 47, score: 1388 });
    S.ownedRods = RODS.map((_, i) => i <= 14);
    S.ownedCharms = CHARMS.map((_, i) => i <= 2 || i === 8 || i === 14);
    S.charm = 14;
    S.baitStock = BAITS.map((_, i) => [9, 12, 4, 7, 8, 3, 6, 2, 1, 0, 3, 2, 0, 0, 2, 4, 1, 0, 3, 0, 6, 4, 7, 2][i] || 0);
    S.stats.catch = 96; S.stats.rivalWins = 8; S.stats.frenzy = 17;
    const shoal = shoalAt(S.t, S.spot, S.season);
    S.bobber = { x: shoal.x + 92, y: WATER_Y + 8 }; S.biteT = 0.7;
    S.callout = ""; S.message = "!! BITE !! SPACE to hook - beat The Moon Reader!";
  }
  if (kind === "hunt") {
    // Legend Hunt at Tideclock Harbor under a waxing gibbous moon: bite at
    // the shoal's edge, waters panel listing all sixteen waters and their
    // migrations, hunt score and legend count in the HUD.
    Object.assign(S, { screen: "play", mode: 6, spot: 13, weather: 1, tab: "spots",
      coins: 2210, rod: 15, bait: 21, clock: 20 * 60 + 30,
      phase: "bite", t: 6.4, tideStep: 4, depth: 1, season: 0, frenzy: true,
      moonStep: 3, chain: 2,
      huntTime: 96, huntScore: 3420, huntLegends: 2, score: 3420 });
    S.ownedRods = RODS.map((_, i) => i <= 15);
    S.baitStock = BAITS.map((_, i) => [9, 12, 4, 7, 3, 3, 6, 5, 1, 0, 4, 3, 6, 0, 2, 2, 3, 4, 1, 0, 5, 8, 3, 2][i] || 0);
    S.stats.catch = 104; S.stats.frenzy = 21; S.stats.migrants = 14;
    S.stats.huntBest = 3420; S.stats.legend = 4;
    seedJournal(88, 244);
    const shoal = shoalAt(S.t, S.spot, S.season);
    S.bobber = { x: shoal.x - 96, y: WATER_Y + 8 }; S.biteT = 0.7;
    S.callout = "SHOAL EDGE - FRENZY!"; S.calloutT = 1.5;
    S.message = "Legend Hunt 3420 pts, 2 legends - full moon in 4 casts! SPACE to hook!";
  }
  if (kind === "menu") {
    Object.assign(S, { screen: "menu", mode: 6, spot: 12, weather: 6, tab: "quests",
      coins: 2840, t: 3.3, tideStep: 2, depth: 2, season: 1, moonStep: 4,
      rivalTime: 120, score: 0 });
    S.stats.catch = 87; S.stats.heavy = 23.6; S.stats.rare = 24; S.stats.perfect = 13;
    S.stats.spots = { 0: 1, 2: 1, 3: 1, 9: 1, 12: 1 }; S.stats.slack = 6; S.stats.deep = 11;
    S.stats.surface = 9; S.stats.bands = { 0: 1, 1: 1, 2: 1 }; S.stats.frenzy = 14;
    seedJournal(74, 196);
    S.questsDone = { 0: true, 2: true, 3: true, 9: true, 10: true, 24: true, 36: true };
  }
}
const shot = new URLSearchParams(location.search).get("shot");
if (shot) shotSetup(shot);
window.__kancil = { S, startMode };
