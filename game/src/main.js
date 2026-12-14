// Kancil Cove v3 — boot, input (keyboard + mouse), clock, six modes, the
// rival duel and Season Expedition timers, deterministic screenshot setups.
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
  sfx.click();
}
addEventListener("keydown", e => {
  if (e.repeat) { keys[e.key.toLowerCase()] = true; return; }
  keys[e.key.toLowerCase()] = true;
  const k = e.key.toLowerCase();
  if (S.screen === "menu") {
    if (["1", "2", "3", "4", "5", "6"].includes(k)) S.mode = +k - 1;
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
      for (let i = 0; i < 6; i++)
        if (x > 22 + i * 144 && x < 22 + i * 144 + 132 && y > 262 && y < 412) { S.mode = i; sfx.click(); return; }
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
        const ry = 156 + i * 35; if (y > ry && y < ry + 30) buyRod(i);
      });
      if (S.shopPage === "baits") BAITS.forEach((b, i) => {
        const ry = 156 + i * 25; if (y > ry && y < ry + 21) buyBait(i);
      });
      if (S.shopPage === "charms") CHARMS.forEach((ch, i) => {
        const ry = 156 + i * 36; if (y > ry && y < ry + 31) buyCharm(i);
      });
    }
    if (S.tab === "spots") SPOTS.forEach((s, i) => {
      const ry = 120 + i * 44;
      if (y > ry && y < ry + 39 && S.phase !== "fight") {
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
  sorted.slice(0, species).forEach(f => { S.journal[f.id] = 1; });
  let n = 0;
  for (const f of sorted) for (let sIdx = 0; sIdx < 4 && n < coats; sIdx++, n++)
    S.forms[`${f.id}:${sIdx}`] = 1;
}
function shotSetup(kind) {
  resetState(); setSeed(11); window.__shotFrozen = true;
  if (kind === "cover") {
    // Amber season, slack tide, frenzy at the shoal's edge: the Captain's
    // Marlin leaping on the line over Shipwreck Reef, log worth 583.
    Object.assign(S, { screen: "play", mode: 0, spot: 9, weather: 4, tab: "log",
      coins: 1240, rod: 6, bait: 18, clock: 17 * 60 + 24, phase: "fight", t: 4.2,
      tideStep: 2, depth: 1, season: 2, frenzy: true, shoalRead: "frenzy" });
    S.ownedRods = RODS.map((_, i) => i <= 6);
    S.baitStock = BAITS.map((_, i) => [9, 12, 4, 7, 3, 3, 6, 2, 1, 0, 5, 6, 0, 0, 4, 3, 5, 2, 6, 0][i]);
    S.stats.catch = 41; S.stats.rare = 11; S.stats.perfect = 7; S.stats.heavy = 8.8;
    S.stats.frenzy = 6; S.stats.migrants = 5;
    S.stats.spots = { 0: 1, 1: 1, 2: 1, 3: 1, 6: 1, 9: 1 };
    S.stats.legend = 1; S.stats.legendsSeen = {};
    S.stats.seasonsSeen = { 0: 1, 1: 1, 2: 1 };
    S.questsDone = { 0: true, 1: true, 2: true, 3: true, 9: true, 24: true };
    seedJournal(38, 74);
    S.log = [
      { name: "Ghost Moray", kg: 5.1, value: 267, rarity: 3, spot: "Shipwreck Reef", perfect: true, frenzy: true },
      { name: "Anchor Angelfish", kg: 1.4, value: 96, rarity: 2, spot: "Shipwreck Reef" },
      { name: "Cannonball Puffer", kg: 2.3, value: 104, rarity: 2, spot: "Shipwreck Reef", frenzy: true },
      { name: "Doubloon Damsel", kg: 0.4, value: 48, rarity: 1, spot: "Shipwreck Reef" },
      { name: "Rusty Grouper", kg: 5.6, value: 68, rarity: 1, spot: "Shipwreck Reef" }];
    const marlin = fishByName("Captain's Marlin");
    S.stats.legendsSeen[marlin.id] = 1; S.journal[marlin.id] = 1;
    S.fight = { fish: marlin, kg: 19.4, dist: 380, stamina: 62, maxStamina: 160,
      tension: 0.62, dir: 1, dirT: 1, perfect: true, surge: 0.4,
      x: 612, y: WATER_Y + 2, leap: 0.62 };
    S.callout = "LEGENDARY ON THE LINE!"; S.calloutT = 1.5;
    S.message = "Frenzy at the shoal's edge + slack tide! Hold SPACE, reel in the GREEN!";
  }
  if (kind === "caught") {
    Object.assign(S, { screen: "play", mode: 0, spot: 10, weather: 4, tab: "journal",
      coins: 1612, rod: 6, bait: 12, clock: 18 * 60 + 5, phase: "caught", t: 2.6,
      tideStep: 5, depth: 2, season: 3 });
    S.ownedRods = RODS.map((_, i) => i <= 6);
    S.baitStock = BAITS.map((_, i) => [9, 12, 4, 7, 3, 3, 6, 5, 1, 0, 4, 3, 6, 0, 2, 2, 3, 4, 1, 0][i]);
    S.stats.catch = 47; S.stats.rare = 13; S.stats.perfect = 8; S.stats.heavy = 15.2;
    S.stats.frenzy = 9; S.stats.migrants = 8;
    S.stats.spots = { 0: 1, 2: 1, 3: 1, 6: 1, 9: 1, 10: 1 }; S.stats.legend = 1;
    const king = fishByName("Sunken King Coelacanth");
    S.stats.legendsSeen = { [king.id]: 1 };
    S.stats.seasonsSeen = { 0: 1, 1: 1, 2: 1, 3: 1 };
    S.questsDone = { 0: true, 1: true, 2: true, 3: true, 4: true, 9: true, 24: true, 27: true };
    seedJournal(71, 168); S.journal[king.id] = 1; S.forms[`${king.id}:3`] = 1;
    S.log = [{ name: king.name, kg: 15.2, value: 1063, rarity: 4, spot: "Sunken Temple", perfect: true }];
    S.caught = { name: king.name, kg: 15.2, value: 1063, rarity: 4, perfect: true, fish: king };
    S.callout = "LEGENDARY! +1063 coins"; S.calloutT = 1.5;
    S.banner = "QUEST DONE: Legend Hunter (+600 coins)";
    S.message = "Sunken King Coelacanth — 15.2 kg, Frost coat. Log #47. SPACE to cast.";
  }
  if (kind === "duel") {
    Object.assign(S, { screen: "play", mode: 4, spot: 6, weather: 3, tab: "shop",
      shopPage: "charms", coins: 940, rod: 6, bait: 4, clock: 21 * 60 + 40,
      phase: "bite", t: 5.1, tideStep: 1, depth: 1, season: 1, frenzy: true,
      rivalIdx: 6, rivalScore: 612, rivalTime: 47, score: 688 });
    S.ownedRods = RODS.map((_, i) => i <= 6);
    S.ownedCharms = CHARMS.map((_, i) => i <= 2 || i === 8); S.charm = 8;
    S.baitStock = BAITS.map((_, i) => [9, 12, 4, 7, 8, 3, 6, 2, 1, 0, 3, 2, 0, 0, 2, 4, 1, 0, 3, 0][i]);
    S.stats.catch = 52; S.stats.rivalWins = 6; S.stats.frenzy = 11;
    const shoal = shoalAt(S.t, S.spot, S.season);
    S.bobber = { x: shoal.x + 92, y: WATER_Y + 8 }; S.biteT = 0.7;
    S.callout = ""; S.message = "!! BITE !! SPACE to hook — beat The Shoal Reader!";
  }
  if (kind === "expedition") {
    // Season Expedition in Bloom season at Mangrove Maze: bite at the
    // shoal's edge, waters panel showing every migration + the target.
    Object.assign(S, { screen: "play", mode: 5, spot: 8, weather: 1, tab: "spots",
      coins: 1480, rod: 11, bait: 14, clock: 9 * 60 + 12,
      phase: "bite", t: 6.4, tideStep: 3, depth: 0, season: 0, frenzy: true,
      expeditionTime: 132, expeditionScore: 1240, targetSpot: 1, score: 0 });
    S.ownedRods = RODS.map((_, i) => i <= 11);
    S.baitStock = BAITS.map((_, i) => [9, 12, 4, 7, 3, 3, 6, 5, 1, 0, 4, 3, 2, 0, 6, 3, 2, 1, 2, 0][i]);
    S.stats.catch = 63; S.stats.frenzy = 14; S.stats.migrants = 11;
    S.stats.expeditionBest = 1240;
    seedJournal(58, 121);
    const shoal = shoalAt(S.t, S.spot, S.season);
    S.bobber = { x: shoal.x - 96, y: WATER_Y + 8 }; S.biteT = 0.7;
    S.callout = "SHOAL EDGE — FRENZY!"; S.calloutT = 1.5;
    S.message = "Expedition 1240 pts — next target Bramble River (\u{1F3AF} +250). SPACE to hook!";
  }
  if (kind === "menu") {
    Object.assign(S, { screen: "menu", mode: 5, spot: 2, weather: 4, tab: "quests",
      coins: 1240, t: 3.3, tideStep: 2, depth: 2, season: 2, rivalTime: 120, score: 0 });
    S.stats.catch = 41; S.stats.heavy = 8.8; S.stats.rare = 11; S.stats.perfect = 7;
    S.stats.spots = { 0: 1, 2: 1, 3: 1, 9: 1 }; S.stats.slack = 3; S.stats.deep = 5;
    S.stats.surface = 5; S.stats.bands = { 0: 1, 1: 1, 2: 1 }; S.stats.frenzy = 6;
    seedJournal(38, 74);
    S.questsDone = { 0: true, 2: true, 3: true, 9: true, 10: true, 24: true };
  }
}
const shot = new URLSearchParams(location.search).get("shot");
if (shot) shotSetup(shot);
window.__kancil = { S, startMode };
