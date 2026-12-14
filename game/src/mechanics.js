// Kancil Cove v4 — casting, three clocks turning (tide every cast, moon
// every four casts, seasons every eight), the shoal read (edge = frenzy,
// middle = scattered), the catch chain that pays more until a snap breaks
// it, biting, the tension fight, landing, selling, gear, duel and hunt.
import { S, FISH, SPOTS, BAITS, RODS, CHARMS, WEATHERS, RIVALS, rnd, checkQuests, save, charmFx } from "./state.js";
import { tideAt, isSlack, depthWeight, legendWeight } from "./tide.js";
import { seasonAt, castAgainstShoal, seasonWeight, isMigrant, MIGRATIONS } from "./seasons.js";
import { DEPTHS } from "./data-fish.js";
import { moonAt, isFullMoon, isNewMoon, moonWeight, legendMoonWeight,
  moonBiteRate, moonValueRate } from "./moon.js";
import { splash } from "./art.js";
import { sfx } from "./audio.js";

export const WATER_Y = 452, DOCK_X = 120, DOCK_Y = 430;
export function callout(s) { S.callout = s; S.calloutT = 1.6; }
export function rodTip() { return { x: DOCK_X + 168, y: DOCK_Y - 196 }; }

export function startCharge() {
  if (S.phase !== "aim") return;
  if (S.baitStock[S.bait] <= 0) {
    S.message = `Out of ${BAITS[S.bait].name}! Buy bait in the Shop (2) or pick another (Q/E).`;
    sfx.click(); return;
  }
  S.phase = "charging"; S.power = 0; S.chargeDir = 1;
}
export function releaseCast() {
  if (S.phase !== "charging") return;
  S.baitStock[S.bait]--;
  S.casts++;
  const p = 0.25 + S.power * 0.75, tip = rodTip();
  S.bobber = { x: tip.x, y: tip.y, vx: 120 + 260 * p * (0.7 + S.aim * 0.5), vy: -220 - 140 * p };
  S.phase = "flying"; S.message = ""; sfx.cast();
}
// The tide turns after every cast, so the next decision is a new reading.
// The season turns every eight casts (six with the Four Seasons Wheel):
// new coats, new migrants, the shoal moves to a new depth.
export function turnMoon() {
  S.moonStep++; S.moonCasts = 0;
  const m = moonAt(S.moonStep);
  if (isFullMoon(S.moonStep)) {
    callout("FULL MOON - LEGENDS BITE AT ANY TIDE!");
    S.message = "Full moon! The 16 legends rise whatever the tide says. Cast deep!";
  } else if (isNewMoon(S.moonStep)) {
    callout("NEW MOON - DARK, RICH WATER");
    S.message = "New moon: slow bites, but every catch is worth more.";
  }
  return m;
}
export function breakChain() {
  if (S.chain >= 3) callout(`CHAIN x${S.chain} BROKEN!`);
  S.chain = 0;
}
// The chain multiplier: each consecutive catch pays +25% more, to double
// at a chain of five. The Chain Keeper's Knot adds another +10% a link.
export function chainRate() {
  const per = charmFx() === "chain" ? 0.35 : 0.25;
  return 1 + per * Math.min(Math.max(S.chain - 1, 0), 4);
}
export function turnTide() {
  S.frenzy = false; S.shoalRead = "open";
  S.tideStep++;
  S.moonCasts += S.mode === 6 ? 2 : 1; // in Legend Hunt the moon races
  if (S.moonCasts >= 4) turnMoon();
  const t = tideAt(S.tideStep);
  S.seasonCasts++;
  const span = charmFx() === "wheel" ? 6 : 8;
  if (S.seasonCasts >= span) turnSeason();
  else if (isSlack(S.tideStep)) callout("SLACK TIDE — LEGENDS BITE!");
  return t;
}
export function turnSeason() {
  S.season = (S.season + 1) % 4;
  S.seasonCasts = 0;
  const s = seasonAt(S.season);
  callout(`${s.icon} ${s.name} — ${MIGRATIONS[S.spot]}!`);
  S.message = `${s.name}: ${s.note}. Cast the shoal's EDGE, not its middle!`;
  if (S.mode === 5) advanceExpeditionTarget();
  return s;
}
export function advanceExpeditionTarget() {
  S.targetSpot = (S.targetSpot + 5) % SPOTS.length;
}
export function rollFish() {
  const bait = BAITS[S.bait], wth = WEATHERS[S.weather], tide = tideAt(S.tideStep);
  let rareBoost = bait.rare + wth.rare + tide.rare + (S.mode === 2 ? 0.10 : 0)
    + (charmFx() === "rare" ? 0.08 : 0);
  const pool = FISH.filter(f => f.spot === S.spot);
  const weights = pool.map(f => {
    let w = [46, 26, 13, 5, 2.6][f.rarity];
    w *= 1 + rareBoost * f.rarity * 3.2;
    w *= depthWeight(f.depth, S.depth, S.tideStep, charmFx());
    w *= seasonWeight(f, S.season, S.frenzy);
    if (charmFx() === "migrant" && isMigrant(f, S.season)) w *= 2;
    w *= moonWeight(f, S.moonStep);
    if (f.rarity === 4) {
      // Two legend windows: slack tide, or the full moon at any tide.
      const window = Math.max(legendWeight(S.tideStep, charmFx()),
        legendMoonWeight(S.moonStep) * (charmFx() === "moon" ? 2 : 1));
      w *= window * (S.frenzy ? 1.8 : 1);
    }
    if (S.weather >= 2 && f.name === "Storm Mackerel") w *= 6;
    if (S.mode === 2 && f.pattern === "glow") w *= 3;
    if (S.weather === 6 && f.pattern === "glow") w *= 2.5; // Moonshower
    return w;
  });
  let sum = weights.reduce((a, b) => a + b, 0), r = rnd() * sum;
  for (let i = 0; i < pool.length; i++) { r -= weights[i]; if (r <= 0) return pool[i]; }
  return pool[0];
}
function scheduleBite() {
  const bait = BAITS[S.bait], wth = WEATHERS[S.weather];
  const charm = charmFx() === "bite" ? 1.35 : 1;
  const shoalFx = S.frenzy ? 1.9 : S.shoalRead === "scattered" ? 0.55 : 1;
  S.waitT = (2.2 + rnd() * 4.5) / (bait.bite * wth.bite * charm * shoalFx * moonBiteRate(S.moonStep));
  S.nibbles = 0;
}
// The splash is the read: where the bobber lands against the shoal decides
// whether predators strike in a frenzy or the bait ball scatters.
export function readShoal() {
  const wide = charmFx() === "shoal" ? 46 : 0;
  const read = castAgainstShoal(S.bobber.x, S.depth, S.t, S.spot, S.season, wide);
  S.shoalRead = read.kind;
  S.frenzy = read.kind === "frenzy";
  if (read.kind === "frenzy") {
    callout("SHOAL EDGE — FRENZY!");
    splash(S.particles, S.bobber.x, WATER_Y + 4, 30, "#ffd166");
  } else if (read.kind === "scattered") {
    callout("TOO CLOSE — SHOAL SCATTERS!");
    S.stats.scattered++;
  }
  return read;
}
export function updateFishing(dt) {
  const b = S.bobber;
  if (S.phase === "charging") {
    S.power += S.chargeDir * dt * 1.15;
    if (S.power > 1) { S.power = 1; S.chargeDir = -1; }
    if (S.power < 0) { S.power = 0; S.chargeDir = 1; }
  }
  if (S.phase === "flying") {
    b.vy += 620 * dt; b.x = Math.min(852, b.x + b.vx * dt); b.y += b.vy * dt;
    if (b.y >= WATER_Y + 8) {
      b.y = WATER_Y + 8; S.phase = "waiting";
      const read = readShoal(); scheduleBite();
      splash(S.particles, b.x, WATER_Y + 6, 18);
      S.ripples.push({ x: b.x, y: WATER_Y + 10, r: 6, a: 0.8 });
      S.message = read.kind === "frenzy"
        ? "FRENZY at the shoal's edge — predators strike fast and rich!"
        : read.kind === "scattered"
          ? "You landed in the shoal's middle — it scattered. Cast the EDGE."
          : `${tideAt(S.tideStep).name} · ${seasonAt(S.season).name} · fishing ${DEPTHS[S.depth]} — watch for the !`;
      sfx.splash();
    }
  }
  if (S.phase === "waiting") {
    S.waitT -= dt;
    if (S.waitT < 0.9 && S.nibbles === 0) {
      S.nibbles = 1; sfx.nibble();
      S.ripples.push({ x: b.x, y: WATER_Y + 10, r: 4, a: 0.6 });
    }
    if (S.waitT <= 0) {
      S.phase = "bite"; S.biteT = 0.85; S.pendingFish = rollFish();
      splash(S.particles, b.x, WATER_Y + 4, 12); sfx.bite();
      S.message = "!! BITE !! SPACE to hook!";
    }
  }
  if (S.phase === "bite") {
    S.biteT -= dt;
    if (S.biteT <= 0) { S.phase = "aim"; S.message = "It slipped away… cast again!"; callout("TOO SLOW!"); breakChain(); turnTide(); }
  }
  if (S.phase === "fight") updateFight(dt);
}
export function hook() {
  if (S.phase === "bite") {
    const perfect = S.biteT > 0.55;
    const f = S.pendingFish;
    const kg = +(f.kg * (0.65 + rnd() * 0.9)).toFixed(2);
    S.fight = { fish: f, kg, dist: Math.min(400, Math.max(140, S.bobber.x - (DOCK_X + 60))),
      stamina: 26 + f.fight * 13 + kg * 4, maxStamina: 26 + f.fight * 13 + kg * 4,
      tension: 0.45, dir: 1, dirT: 1.2, perfect, surge: 0,
      x: S.bobber.x, y: WATER_Y + 26, leap: 0 };
    S.phase = "fight";
    callout(perfect ? "PERFECT HOOK!" : "HOOKED!");
    S.message = "Hold SPACE to reel — keep tension in the GREEN. A/D to lean with the fish!";
    if (perfect) S.stats.perfect++;
    splash(S.particles, S.bobber.x, WATER_Y + 4, 26);
  } else if (S.phase === "waiting") {
    S.phase = "aim"; S.message = "Too early — you yanked the bait away. Cast again!";
    callout("TOO EARLY!"); breakChain(); turnTide();
  }
}
let reelHeld = false, lean = 0;
export function setReel(v) { reelHeld = v; }
export function setLean(v) { lean = v; }
function updateFight(dt) {
  const F = S.fight, rod = RODS[S.rod];
  F.dirT -= dt;
  if (F.dirT <= 0) {
    F.dir = rnd() < 0.5 ? -1 : 1; F.dirT = 0.8 + rnd() * 1.4;
    const surgeOdds = S.frenzy ? (charmFx() === "predator" ? 0.3 : 0.48) : 0.3;
    if (rnd() < surgeOdds) { F.surge = 0.7; callout(F.fish.name.toUpperCase() + " SURGES!"); }
  }
  F.surge = Math.max(0, F.surge - dt);
  const pull = (F.fish.fight * 0.055 + F.surge * 0.35)
    * (lean === F.dir ? 0.55 : lean === -F.dir ? 1.35 : 1);
  if (reelHeld) {
    const calm = charmFx() === "calm" ? 0.75 : 1;
    F.tension += dt * (0.34 + pull) / rod.power * calm;
    F.dist -= dt * (88 * rod.power) * (F.tension > 0.92 ? 0.25 : 1);
    F.stamina -= dt * (8.5 * rod.power) * (F.tension >= 0.35 && F.tension <= 0.8 ? 1.5 : 0.7);
    if (Math.random() < 0.5) sfx.reel();
  } else {
    F.tension -= dt * 0.62;
    F.dist += dt * (6 + F.fish.fight * 1.5 + F.surge * 26);
    F.stamina += dt * 1.6;
  }
  F.tension = Math.max(0, Math.min(1.15, F.tension));
  F.stamina = Math.min(F.maxStamina, F.stamina);
  F.x = DOCK_X + 60 + F.dist;
  F.leap = Math.max(0, F.leap - dt * 1.4);
  if (F.surge > 0.55 && F.leap === 0) F.leap = 1;
  F.y = WATER_Y + 30 - Math.sin(Math.min(1, F.leap) * Math.PI) * (F.leap > 0 ? 86 : 0)
    + Math.sin(S.t * 6) * 4;
  if (Math.random() < 0.25) splash(S.particles, F.x, WATER_Y + 8, 2);
  if (F.tension >= 1.12) {
    S.phase = "aim"; S.fight = null; callout("LINE SNAPPED!");
    S.message = "The line snapped! Ease off when tension hits red — or buy a stronger rod.";
    sfx.snap(); breakChain(); turnTide(); return;
  }
  if (F.dist > 760) {
    S.phase = "aim"; S.fight = null; callout("IT ESCAPED!");
    S.message = "It ran to deep water and shook the hook. Reel in the green zone!";
    breakChain(); turnTide(); return;
  }
  if (F.dist <= 26 || F.stamina <= 0) landFish();
}
function landFish() {
  const F = S.fight, f = F.fish;
  const purse = charmFx() === "value" ? 1.2 : 1;
  const frenzyFx = S.frenzy ? (charmFx() === "frenzy" ? 1.95 : 1.3) : 1;
  const migrant = isMigrant(f, S.season);
  S.chain++;
  if (S.chain > S.stats.chainBest) S.stats.chainBest = S.chain;
  const darkFx = isNewMoon(S.moonStep) && charmFx() === "dark" ? 1.4 : 1;
  const value = Math.max(2, Math.round(f.price * (F.kg / f.kg)
    * (F.perfect ? 1.25 : 1) * purse * frenzyFx * (migrant ? 1.15 : 1)
    * chainRate() * moonValueRate(S.moonStep) * darkFx));
  const entry = { name: f.name, kg: F.kg, value, rarity: f.rarity,
    spot: SPOTS[S.spot].name, perfect: F.perfect, depth: f.depth,
    frenzy: S.frenzy, season: S.season };
  S.log.unshift(entry); S.caught = { ...entry, fish: f };
  S.journal[f.id] = (S.journal[f.id] || 0) + 1;
  // The seasonal coat journals as its own form: 128 species x 4 seasons.
  S.forms[`${f.id}:${S.season}`] = (S.forms[`${f.id}:${S.season}`] || 0)
    + (charmFx() === "coat" ? 2 : 1);
  S.stats.catch++; S.stats.spots[S.spot] = true; S.stats.bands[f.depth] = true;
  S.stats.seasonsSeen[S.season] = true;
  if (S.frenzy) S.stats.frenzy++;
  if (migrant) S.stats.migrants++;
  if (f.rarity === 4) S.stats.legendsSeen[f.id] = true;
  if (S.mode === 5) {
    const onTarget = S.spot === S.targetSpot;
    S.expeditionScore += Math.round(F.kg * 100) + f.rarity * 60
      + (S.frenzy ? 150 : 0) + (onTarget ? 250 : 0);
    if (S.expeditionScore > S.stats.expeditionBest)
      S.stats.expeditionBest = S.expeditionScore;
    if (onTarget) advanceExpeditionTarget();
  }
  if (f.rarity >= 2) S.stats.rare++;
  if (f.rarity === 4) S.stats.legend++;
  if (S.spot === 6) S.stats.night++;
  if (isSlack(S.tideStep)) S.stats.slack++;
  if (f.depth === 2) S.stats.deep++;
  if (f.depth === 0) S.stats.surface++;
  if (F.kg > S.stats.heavy) S.stats.heavy = F.kg;
  if (isFullMoon(S.moonStep)) { S.stats.moon++; if (f.rarity === 4) S.stats.moonLegend++; }
  if (isNewMoon(S.moonStep)) S.stats.dark++;
  if (S.mode === 1 || S.mode === 4) S.score += Math.round(F.kg * 100) + f.rarity * 60;
  if (S.mode === 6) {
    // Legend Hunt: only legends really count, epics help, the rest is bait.
    const pts = f.rarity === 4
      ? Math.round((1000 + F.kg * 50) * (charmFx() === "hunt" ? 2 : 1))
      : f.rarity === 3 ? 300 : 10;
    S.huntScore += pts; S.score = S.huntScore;
    if (f.rarity === 4) S.huntLegends++;
    if (S.huntScore > S.stats.huntBest) S.stats.huntBest = S.huntScore;
  }
  S.phase = "caught"; S.fight = null; S.tab = "log";
  callout(f.rarity === 4 ? `LEGENDARY! +${value} coins`
    : S.chain >= 3 ? `CHAIN x${S.chain}! +${value} coins`
    : S.frenzy ? `FRENZY CATCH! +${value} coins` : `CAUGHT! +${value} coins of fish`);
  S.message = `${f.name} — ${F.kg} kg, ${seasonAt(S.season).short} coat`
    + `${migrant ? " (migrant in season!)" : ""}. Log #${S.stats.catch}. SPACE to cast.`;
  S.frenzy = false; S.shoalRead = "open";
  splash(S.particles, DOCK_X + 120, WATER_Y + 4, 34);
  sfx.catch(f.rarity);
  const done = checkQuests();
  if (done.length) {
    S.banner = `QUEST DONE: ${done.map(q => q.name).join(", ")} (+${done.reduce((a, q) => a + q.reward, 0)} coins)`;
    sfx.quest();
  }
  turnTide();
  save();
}
export function sellAll() {
  const worth = S.log.reduce((a, c) => a + c.value, 0);
  if (!worth) { S.message = "Nothing to sell yet — catch something first!"; return; }
  S.coins += worth; S.stats.earn += worth;
  S.message = `Sold ${S.log.length} fish for ${worth} coins. The day was worth it.`;
  S.log = []; sfx.coin(); checkQuests(); save();
}
export function buyBait(i) {
  const b = BAITS[i];
  if (S.coins < b.cost) { S.message = `Need ${b.cost} coins for ${b.name}.`; return; }
  S.coins -= b.cost; S.baitStock[i] += 5; S.bait = i;
  S.message = `Bought 5x ${b.name}. Equipped.`; sfx.coin(); save();
}
export function buyRod(i) {
  const r = RODS[i];
  if (S.ownedRods[i]) { S.rod = i; S.message = `Equipped ${r.name}.`; sfx.click(); return; }
  if (S.coins < r.cost) { S.message = `${r.name} costs ${r.cost} coins — sell fish first!`; return; }
  S.coins -= r.cost; S.ownedRods[i] = true; S.rod = i;
  S.message = `Bought the ${r.name}! Tension is ${r.power}x easier to hold.`; sfx.coin(); save();
}
export function buyCharm(i) {
  const ch = CHARMS[i];
  if (S.ownedCharms[i]) {
    S.charm = S.charm === i ? -1 : i;
    S.message = S.charm === i ? `Equipped ${ch.name}: ${ch.desc}` : `Unequipped ${ch.name}.`;
    sfx.click(); save(); return;
  }
  if (S.coins < ch.cost) { S.message = `${ch.name} costs ${ch.cost} coins — sell fish first!`; return; }
  S.coins -= ch.cost; S.ownedCharms[i] = true; S.charm = i;
  S.message = `Bought the ${ch.name}! ${ch.desc}`; sfx.coin(); save();
}
// Rival Duel: the named rival scores at their own pace while you fish.
// Returns "win" / "lose" on the tick the clock runs out, else "".
export function updateDuel(dt) {
  if (S.mode !== 4 || S.rivalTime <= 0) return "";
  const rival = RIVALS[Math.min(S.rivalIdx, RIVALS.length - 1)];
  const slow = charmFx() === "rival" ? 0.7 : 1;
  S.rivalScore += rival.pace * slow * dt * (0.8 + rnd() * 0.4);
  S.rivalTime -= dt;
  if (S.rivalTime > 0) return "";
  S.rivalTime = 0;
  if (S.score > S.rivalScore) {
    S.stats.rivalWins++;
    const beaten = rival.name;
    S.rivalIdx = Math.min(S.rivalIdx + 1, RIVALS.length - 1);
    S.coins += 200 + S.rivalIdx * 100;
    callout(`YOU BEAT ${beaten.toUpperCase()}!`);
    S.message = `Duel won ${S.score} - ${Math.round(S.rivalScore)}! Next rival: ${RIVALS[S.rivalIdx].name}. Press M, then 5 to duel again.`;
    checkQuests(); save();
    return "win";
  }
  callout(`${rival.name.toUpperCase()} WINS`);
  S.message = `Duel lost ${S.score} - ${Math.round(S.rivalScore)}. "${rival.taunt}" Press M, then 5 to retry.`;
  save();
  return "lose";
}
