// Kancil Cove v2 — casting, the tide turning, biting, the tension fight,
// landing, selling, buying gear, and the rival duel clock.
import { S, FISH, SPOTS, BAITS, RODS, CHARMS, WEATHERS, RIVALS, rnd, checkQuests, save, charmFx } from "./state.js";
import { tideAt, isSlack, depthWeight, legendWeight } from "./tide.js";
import { DEPTHS } from "./data-fish.js";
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
export function turnTide() {
  S.tideStep++;
  const t = tideAt(S.tideStep);
  if (isSlack(S.tideStep)) callout("SLACK TIDE — LEGENDS BITE!");
  return t;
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
    if (f.rarity === 4) w *= legendWeight(S.tideStep, charmFx());
    if (S.weather >= 2 && f.name === "Storm Mackerel") w *= 6;
    if (S.mode === 2 && f.pattern === "glow") w *= 3;
    return w;
  });
  let sum = weights.reduce((a, b) => a + b, 0), r = rnd() * sum;
  for (let i = 0; i < pool.length; i++) { r -= weights[i]; if (r <= 0) return pool[i]; }
  return pool[0];
}
function scheduleBite() {
  const bait = BAITS[S.bait], wth = WEATHERS[S.weather];
  const charm = charmFx() === "bite" ? 1.35 : 1;
  S.waitT = (2.2 + rnd() * 4.5) / (bait.bite * wth.bite * charm);
  S.nibbles = 0;
}
export function updateFishing(dt) {
  const b = S.bobber;
  if (S.phase === "charging") {
    S.power += S.chargeDir * dt * 1.15;
    if (S.power > 1) { S.power = 1; S.chargeDir = -1; }
    if (S.power < 0) { S.power = 0; S.chargeDir = 1; }
  }
  if (S.phase === "flying") {
    b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.y >= WATER_Y + 8) {
      b.y = WATER_Y + 8; S.phase = "waiting"; scheduleBite();
      splash(S.particles, b.x, WATER_Y + 6, 18);
      S.ripples.push({ x: b.x, y: WATER_Y + 10, r: 6, a: 0.8 });
      S.message = `${tideAt(S.tideStep).name} · fishing ${DEPTHS[S.depth]} — watch for the !`;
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
    if (S.biteT <= 0) { S.phase = "aim"; S.message = "It slipped away… cast again!"; callout("TOO SLOW!"); turnTide(); }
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
    callout("TOO EARLY!"); turnTide();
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
    if (rnd() < 0.3) { F.surge = 0.7; callout(F.fish.name.toUpperCase() + " SURGES!"); }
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
    sfx.snap(); turnTide(); return;
  }
  if (F.dist > 760) {
    S.phase = "aim"; S.fight = null; callout("IT ESCAPED!");
    S.message = "It ran to deep water and shook the hook. Reel in the green zone!";
    turnTide(); return;
  }
  if (F.dist <= 26 || F.stamina <= 0) landFish();
}
function landFish() {
  const F = S.fight, f = F.fish;
  const purse = charmFx() === "value" ? 1.2 : 1;
  const value = Math.max(2, Math.round(f.price * (F.kg / f.kg) * (F.perfect ? 1.25 : 1) * purse));
  const entry = { name: f.name, kg: F.kg, value, rarity: f.rarity,
    spot: SPOTS[S.spot].name, perfect: F.perfect, depth: f.depth };
  S.log.unshift(entry); S.caught = { ...entry, fish: f };
  S.journal[f.id] = (S.journal[f.id] || 0) + 1;
  S.stats.catch++; S.stats.spots[S.spot] = true; S.stats.bands[f.depth] = true;
  if (f.rarity >= 2) S.stats.rare++;
  if (f.rarity === 4) S.stats.legend++;
  if (S.spot === 6) S.stats.night++;
  if (isSlack(S.tideStep)) S.stats.slack++;
  if (f.depth === 2) S.stats.deep++;
  if (f.depth === 0) S.stats.surface++;
  if (F.kg > S.stats.heavy) S.stats.heavy = F.kg;
  if (S.mode === 1 || S.mode === 4) S.score += Math.round(F.kg * 100) + f.rarity * 60;
  S.phase = "caught"; S.fight = null; S.tab = "log";
  callout(f.rarity === 4 ? `LEGENDARY! +${value} coins` : `CAUGHT! +${value} coins of fish`);
  S.message = `${f.name} — ${F.kg} kg from the ${DEPTHS[f.depth]} band. Log #${S.stats.catch}. SPACE to cast.`;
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
