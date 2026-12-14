// Kancil Cove v4 — rendering: the 16 waters in their 4 seasons under 8
// moon phases, the tide dial, the migrating shoal and its predator, depth
// bands, the tension fight, the catch-chain counter, the rival on the far
// dock, HUD, and the five side panels (log, shop, journal, quests, waters).
import { S, FISH, SPOTS, BAITS, RODS, CHARMS, QUESTS, MODES, WEATHERS, RIVALS,
  questProgress, logWorth } from "./state.js";
import { RARITY, RARITY_COLOR, DEPTHS } from "./data-fish.js";
import { tideAt, isSlack } from "./tide.js";
import { seasonAt, shoalAt, MIGRATIONS } from "./seasons.js";
import { rr, text, drawFish, drawAngler, drawDock, drawLandmark, drawShoal } from "./art.js";
import { WATER_Y, DOCK_X, DOCK_Y, rodTip, chainRate } from "./mechanics.js";
import { moonAt, isFullMoon, castsToFullMoon } from "./moon.js";

export const W = 1280, H = 720, PANEL_X = 884;
const BAND_Y = [WATER_Y + 52, WATER_Y + 140, WATER_Y + 222];
function clockStr() {
  const h = Math.floor(S.clock / 60), m = Math.floor(S.clock % 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function draw(c) {
  const spot = SPOTS[S.spot];
  const sky = c.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, spot.sky[0]); sky.addColorStop(1, spot.sky[1]);
  c.fillStyle = sky; c.fillRect(0, 0, PANEL_X, WATER_Y);
  const sx = 120 + spot.sun * 640, sy = spot.night || S.mode === 2 ? 86 : 104;
  const g = c.createRadialGradient(sx, sy, 4, sx, sy, 90);
  g.addColorStop(0, spot.night || S.mode === 2 ? "rgba(240,244,255,0.9)" : "rgba(255,224,130,0.95)");
  g.addColorStop(1, "rgba(255,224,130,0)"); c.fillStyle = g;
  c.beginPath(); c.arc(sx, sy, 90, 0, 7); c.fill();
  c.fillStyle = spot.night || S.mode === 2 ? "#f4f6ff" : "#ffd93b";
  c.beginPath(); c.arc(sx, sy, spot.night || S.mode === 2 ? 26 : 34, 0, 7); c.fill();
  drawMoon(c, 78, 248);
  if (spot.night || S.mode === 2) {
    c.fillStyle = "rgba(255,255,255,0.85)";
    for (let i = 0; i < 70; i++) c.fillRect((i * 137) % PANEL_X, (i * 89) % 300, 2, 2);
  }
  c.fillStyle = "rgba(255,255,255,0.75)";
  [[180, 84], [430, 60], [660, 110]].forEach(([x, y], i) => {
    const dx = Math.sin(S.t * 0.12 + i * 2) * 16;
    c.beginPath(); c.ellipse(x + dx, y, 58, 17, 0, 0, 7);
    c.ellipse(x + 36 + dx, y - 9, 40, 14, 0, 0, 7); c.fill();
  });
  c.strokeStyle = "rgba(20,40,60,0.65)"; c.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    const x = 240 + i * 130 + Math.sin(S.t + i) * 8, y = 140 + (i % 2) * 26 + Math.sin(S.t * 2 + i) * 4;
    c.beginPath(); c.arc(x - 9, y, 9, 3.4, 5.9); c.arc(x + 9, y, 9, 3.4, 5.9); c.stroke();
  }
  // layered hills + trees
  c.fillStyle = spot.hill;
  c.beginPath(); c.moveTo(0, WATER_Y);
  c.quadraticCurveTo(180, WATER_Y - 150, 400, WATER_Y - 64);
  c.quadraticCurveTo(620, WATER_Y - 170, PANEL_X, WATER_Y - 40);
  c.lineTo(PANEL_X, WATER_Y); c.closePath(); c.fill();
  c.fillStyle = "rgba(0,0,0,0.18)";
  c.beginPath(); c.moveTo(0, WATER_Y);
  c.quadraticCurveTo(300, WATER_Y - 96, 560, WATER_Y - 34);
  c.quadraticCurveTo(760, WATER_Y - 84, PANEL_X, WATER_Y - 16);
  c.lineTo(PANEL_X, WATER_Y); c.closePath(); c.fill();
  for (let i = 0; i < 9; i++) {
    const x = 36 + i * 98, y = WATER_Y - 46 - ((i * 53) % 66);
    c.fillStyle = "#4a3220"; c.fillRect(x, y, 6, 26);
    c.fillStyle = spot.night ? "#1d3557" : "#2d6a4f";
    c.beginPath(); c.arc(x + 3, y - 12, 19, 0, 7);
    c.arc(x - 13, y - 2, 13, 0, 7); c.arc(x + 19, y - 2, 13, 0, 7); c.fill();
  }
  if (S.spot === 4) {
    c.fillStyle = "rgba(255,255,255,0.8)";
    for (let i = 0; i < 26; i++)
      c.fillRect((i * 173 + S.t * 30) % PANEL_X, (i * 97 + S.t * 46) % WATER_Y, 3, 3);
  }
  if (S.weather === 2 || S.weather === 5) {
    c.strokeStyle = "rgba(200,230,255,0.55)"; c.lineWidth = 2;
    for (let i = 0; i < 46; i++) {
      const x = (i * 197 + S.t * 420) % PANEL_X, y = (i * 131 + S.t * 640) % WATER_Y;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - 7, y + 17); c.stroke();
    }
  }
  if (S.weather === 3) { c.fillStyle = "rgba(240,248,255,0.35)"; c.fillRect(0, WATER_Y - 170, PANEL_X, 170); }
  // the season repaints the whole cove: tint + drifting petals/leaves/snow
  const season = seasonAt(S.season);
  c.fillStyle = season.tint; c.fillRect(0, 0, PANEL_X, H);
  c.fillStyle = season.particle;
  for (let i = 0; i < 34; i++) {
    const px = (i * 173 + S.t * (18 + (i % 4) * 7)) % PANEL_X;
    const py = (i * 97 + S.t * (26 + (i % 3) * 9)) % (WATER_Y + 60);
    c.save(); c.translate(px, py); c.rotate(S.t + i);
    c.globalAlpha = 0.75; c.beginPath(); c.ellipse(0, 0, 5, 2.6, 0, 0, 7);
    c.fill(); c.restore();
  }
  c.globalAlpha = 1;
  // water + depth bands: the three feeding lanes, labelled, tide-lit
  const wat = c.createLinearGradient(0, WATER_Y, 0, H);
  wat.addColorStop(0, spot.water[0]); wat.addColorStop(1, spot.water[1]);
  c.fillStyle = wat; c.fillRect(0, WATER_Y, PANEL_X, H - WATER_Y);
  const tide = tideAt(S.tideStep);
  BAND_Y.forEach((y, d) => {
    const feeding = tide.feeds === d || tide.feeds === -1;
    if (feeding) {
      c.fillStyle = tide.feeds === -1 ? "rgba(255,209,102,0.13)" : "rgba(255,255,255,0.10)";
      c.fillRect(0, y - 40, PANEL_X, 82);
    }
    c.strokeStyle = "rgba(255,255,255,0.22)"; c.setLineDash([8, 9]); c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(0, y + 41); c.lineTo(PANEL_X, y + 41); c.stroke(); c.setLineDash([]);
  });
  // god rays slanting through the water: mood the interface stays out of
  c.save(); c.beginPath(); c.rect(0, WATER_Y, PANEL_X, H - WATER_Y); c.clip();
  c.fillStyle = spot.night ? "rgba(180,210,255,0.05)" : "rgba(255,244,190,0.09)";
  for (let i = 0; i < 5; i++) {
    const rx = 90 + i * 185 + Math.sin(S.t * 0.3 + i) * 14;
    c.beginPath(); c.moveTo(rx, WATER_Y); c.lineTo(rx + 54, WATER_Y);
    c.lineTo(rx + 150, H); c.lineTo(rx + 40, H); c.closePath(); c.fill();
  }
  c.restore();
  drawLandmark(c, spot.scene, PANEL_X, WATER_Y, S.t);
  c.strokeStyle = "rgba(255,255,255,0.4)"; c.lineWidth = 2.4;
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) {
    const x = 40 + i * 96 + Math.sin(S.t * 1.6 + r + i) * 12, y = WATER_Y + 20 + r * 46;
    c.beginPath(); c.arc(x, y, 17, 3.3, 5.9); c.stroke();
  }
  // this water's eight species in their seasonal coats, in their depth bands
  FISH.filter(f => f.spot === S.spot).forEach((f, i) => {
    const x = ((i * 173 + S.t * (14 + i * 3)) % (PANEL_X + 160)) - 80;
    const y = BAND_Y[f.depth] + Math.sin(S.t * 1.4 + i * 2) * 7;
    drawFish(c, f, x, y, 0.82, 1, f.pattern === "glow" ? 0.98 : 0.55, season.coat);
  });
  // the migrating shoal + its predator: the read every cast answers to
  const shoal = shoalAt(S.t, S.spot, S.season);
  const shoalY = BAND_Y[shoal.depth];
  drawShoal(c, shoal.x, shoalY, S.t, season.coat, S.frenzy);
  const labelX = Math.max(196, Math.min(PANEL_X - 196, shoal.x));
  const labelY = shoalY > 600 ? shoalY - 60 : shoalY + 58;
  c.fillStyle = S.frenzy ? "#ffd166" : "rgba(6,30,44,0.85)";
  rr(c, labelX - 188, labelY - 14, 376, 28, 9); c.fill();
  text(c, S.frenzy ? "⚡ FRENZY — predators feeding at the shoal's edge!"
      : `SHOAL · ${MIGRATIONS[S.spot]} — cast the EDGE`,
    labelX, labelY, 13.5, S.frenzy ? "#17324a" : "#ffe9a8", "center", 900);
  S.ripples.forEach(r => {
    c.strokeStyle = `rgba(255,255,255,${r.a})`; c.lineWidth = 2.4;
    c.beginPath(); c.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, 7); c.stroke();
  });
  S.particles.forEach(p => {
    c.globalAlpha = Math.max(0, p.life / p.max);
    c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill();
  });
  c.globalAlpha = 1;
  drawDock(c, 44, DOCK_Y, 250);
  const lean = S.fight ? S.fight.dir * 0.7 : 0;
  const hand = drawAngler(c, DOCK_X + 96, DOCK_Y, S.t, lean, S.phase === "fight");
  if (S.mode === 4 && S.screen === "play") drawRival(c);
  BAND_Y.forEach((y, d) => {
    const label = DEPTHS[d] + (tide.feeds === d ? " · FEEDING" : tide.feeds === -1 ? " · STIRRING" : "");
    c.fillStyle = S.depth === d ? "#ffd166" : "rgba(6,30,44,0.72)";
    rr(c, 66, y - 15, 182, 30, 9); c.fill();
    text(c, (S.depth === d ? "▶ " : "") + label, 157, y, 14.5,
      S.depth === d ? "#17324a" : "#dff3ff", "center", 800);
  });
  const tip = rodTip();
  const bend = S.phase === "charging" ? S.power * 36 : S.phase === "fight" ? S.fight.tension * 44 : 6;
  c.strokeStyle = "#5d3720"; c.lineWidth = 5; c.lineCap = "round";
  c.beginPath(); c.moveTo(hand.handX, hand.handY);
  c.quadraticCurveTo(hand.handX + 92, hand.handY - 86, tip.x, tip.y + bend * 0.4); c.stroke();
  const target = lineTarget();
  if (target) {
    const sag = S.phase === "fight" ? 2 : 44;
    // dark under-stroke + bright core so the line reads at thumbnail size
    for (const [style, width] of [["rgba(6,30,44,0.75)", 5], ["#ffffff", 2.6]]) {
      c.strokeStyle = style; c.lineWidth = width; c.lineCap = "round";
      c.beginPath(); c.moveTo(tip.x, tip.y + bend * 0.4);
      c.quadraticCurveTo((tip.x + target.x) / 2,
        Math.max(tip.y, target.y) + sag, target.x, target.y);
      c.stroke();
    }
    if (S.phase === "fight") { // hook glint at the fish's mouth
      c.fillStyle = "#ffd166"; c.beginPath();
      c.arc(target.x, target.y, 5, 0, 7); c.fill();
    }
  }
  if (S.phase === "aim" || S.phase === "charging") {
    const tx = DOCK_X + 330 + S.aim * 430;
    c.strokeStyle = "rgba(255,255,255,0.75)"; c.setLineDash([6, 7]); c.lineWidth = 2.4;
    c.beginPath(); c.ellipse(tx, WATER_Y + 12, 44, 11, 0, 0, 7); c.stroke(); c.setLineDash([]);
    text(c, "cast zone", tx, WATER_Y + 36, 14, "#eaf7ff", "center");
    if (S.phase === "charging") {
      c.fillStyle = "rgba(6,30,44,0.82)"; rr(c, DOCK_X + 40, 214, 300, 34, 10); c.fill();
      const grad = c.createLinearGradient(DOCK_X + 48, 0, DOCK_X + 332, 0);
      grad.addColorStop(0, "#57cc99"); grad.addColorStop(0.72, "#ffd166"); grad.addColorStop(1, "#ef476f");
      c.fillStyle = grad; rr(c, DOCK_X + 48, 222, 284 * S.power, 18, 8); c.fill();
      text(c, "CAST POWER — release!", DOCK_X + 190, 204, 17, "#ffffff", "center", 800);
    }
  }
  if (["flying", "waiting", "bite"].includes(S.phase)) {
    const b = S.bobber, bob = S.phase === "bite" ? Math.sin(S.t * 26) * 5 : Math.sin(S.t * 3) * 2.4;
    c.fillStyle = "#ef476f"; c.beginPath(); c.arc(b.x, b.y + bob, 9, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(b.x, b.y + bob - 3, 9, Math.PI, 0); c.fill();
    if (S.phase === "bite") {
      const s = 1 + Math.sin(S.t * 18) * 0.14;
      c.save(); c.translate(b.x, b.y - 64); c.scale(s, s);
      c.fillStyle = "#ffd166"; c.beginPath(); c.arc(0, 0, 27, 0, 7); c.fill();
      c.strokeStyle = "#7a4a00"; c.lineWidth = 4; c.stroke();
      text(c, "!", 0, 2, 40, "#7a2d00", "center", 900); c.restore();
      text(c, "SPACE — HOOK IT!", b.x, b.y - 112, 21, "#ffffff", "center", 900);
    }
  }
  if (S.phase === "fight") drawFight(c);
  if (S.phase === "caught" && S.caught) drawCaught(c);
  drawHud(c);
  drawPanel(c);
  if (S.screen === "menu") drawMenu(c);
  if (S.calloutT > 0 && S.screen !== "menu") {
    c.save(); c.translate(PANEL_X / 2, 130);
    const s = 1 + Math.max(0, S.calloutT - 1.35) * 0.8; c.scale(s, s);
    c.font = "900 32px system-ui"; const w = c.measureText(S.callout).width + 44;
    c.fillStyle = "rgba(6,30,44,0.88)"; rr(c, -w / 2, -26, w, 52, 16); c.fill();
    c.strokeStyle = "#ffd166"; c.lineWidth = 3; rr(c, -w / 2, -26, w, 52, 16); c.stroke();
    text(c, S.callout, 0, 2, 32, "#ffd166", "center", 900); c.restore();
  }
  if (S.banner) {
    c.fillStyle = "rgba(20,83,45,0.94)"; rr(c, 90, 640, PANEL_X - 180, 42, 12); c.fill();
    text(c, "★ " + S.banner, PANEL_X / 2, 661, 18, "#d8f3dc", "center", 800);
  }
}
// The moon in the sky, shaded to its phase: the third clock, readable at
// a glance. Full moon glows gold - legends bite at any tide tonight.
function drawMoon(c, x, y) {
  const phase = ((S.moonStep % 8) + 8) % 8;
  const full = isFullMoon(S.moonStep);
  if (full) {
    const g = c.createRadialGradient(x, y, 6, x, y, 86);
    g.addColorStop(0, "rgba(255,230,150,0.75)");
    g.addColorStop(1, "rgba(255,230,150,0)");
    c.fillStyle = g; c.beginPath(); c.arc(x, y, 86, 0, 7); c.fill();
  }
  c.fillStyle = full ? "#ffe9a8" : "#e8eef4";
  c.beginPath(); c.arc(x, y, 30, 0, 7); c.fill();
  c.fillStyle = "rgba(160,170,185,0.5)";
  [[-10, -6, 6], [8, 4, 8], [-2, 12, 5], [13, -11, 4]].forEach(([dx, dy, r]) => {
    c.beginPath(); c.arc(x + dx, y + dy, r, 0, 7); c.fill();
  });
  const shadowX = x + [0, -22, -34, -50, 72, 50, 34, 22][phase];
  c.save(); c.beginPath(); c.arc(x, y, 30, 0, 7); c.clip();
  c.fillStyle = "rgba(10,25,45,0.82)";
  c.beginPath(); c.arc(shadowX, y, 30, 0, 7); c.fill(); c.restore();
  c.strokeStyle = full ? "#ffd166" : "rgba(255,255,255,0.65)";
  c.lineWidth = 2.4; c.beginPath(); c.arc(x, y, 30, 0, 7); c.stroke();
  const label = full ? "FULL MOON!" : moonAt(S.moonStep).name;
  c.font = "900 13px system-ui";
  const w = c.measureText(label).width + 22;
  c.fillStyle = full ? "#ffd166" : "rgba(6,30,44,0.85)";
  rr(c, x - w / 2, y + 38, w, 24, 8); c.fill();
  text(c, label, x, y + 50, 13, full ? "#17324a" : "#eaf7ff", "center", 900);
}
function lineTarget() {
  if (["flying", "waiting", "bite"].includes(S.phase)) return S.bobber;
  if (S.phase === "fight") return { x: S.fight.x - 78, y: S.fight.y - 4 };
  if (S.phase === "caught") return { x: DOCK_X + 210, y: DOCK_Y - 120 };
  return null;
}
function drawRival(c) {
  const rival = RIVALS[Math.min(S.rivalIdx, RIVALS.length - 1)];
  drawDock(c, PANEL_X - 196, DOCK_Y, 170);
  const hand = drawAngler(c, PANEL_X - 118, DOCK_Y, S.t + 2, 0, true, rival.hat, "#7f5539");
  c.strokeStyle = "#5d3720"; c.lineWidth = 4; c.lineCap = "round";
  c.beginPath(); c.moveTo(hand.handX, hand.handY);
  c.quadraticCurveTo(hand.handX + 60, hand.handY - 70, hand.handX + 96, hand.handY - 104); c.stroke();
  c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(hand.handX + 96, hand.handY - 104);
  c.quadraticCurveTo(hand.handX + 120, WATER_Y - 60, hand.handX + 104, WATER_Y + 10); c.stroke();
  // duel scoreboard: you vs the named rival, clock in the middle
  const x = 252, y = 204, w = 380;
  c.fillStyle = "rgba(6,30,44,0.9)"; rr(c, x, y, w, 62, 13); c.fill();
  c.strokeStyle = "#ffd166"; c.lineWidth = 2.5; rr(c, x, y, w, 62, 13); c.stroke();
  text(c, `YOU ${S.score}`, x + 18, y + 22, 20, "#a7f3d0", "left", 900);
  text(c, `${Math.round(S.rivalScore)} ${rival.name.toUpperCase()}`, x + w - 18, y + 22, 17, "#ff8fa3", "right", 900);
  text(c, `RIVAL DUEL · ${Math.ceil(S.rivalTime)}s left · outscore them!`, x + w / 2, y + 46, 14.5, "#eaf7ff", "center", 700);
}
function drawFight(c) {
  const F = S.fight;
  const scale = Math.min(2.1, 1.05 + F.kg * 0.09);
  // splash ring where the fish breaks the surface: weight you can see
  c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = 3.4;
  c.beginPath(); c.ellipse(F.x, WATER_Y + 10, 74, 15, 0, 0, 7); c.stroke();
  c.strokeStyle = "rgba(255,209,102,0.8)"; c.lineWidth = 2.4;
  c.beginPath(); c.ellipse(F.x, WATER_Y + 10, 104, 21, 0, 0, 7); c.stroke();
  drawFish(c, F.fish, F.x, F.y, scale, -1, 1, seasonAt(S.season).coat);
  const fl = `${F.fish.name} · ${F.kg} kg · ${RARITY[F.fish.rarity]}`;
  c.font = "900 20px system-ui"; const fw = c.measureText(fl).width + 28;
  c.fillStyle = "rgba(6,30,44,0.85)"; rr(c, F.x - fw / 2, F.y + 42, fw, 34, 10); c.fill();
  text(c, fl, F.x, F.y + 60, 20, "#ffffff", "center", 900);
  const x = 262, y = 234, w = 360;
  c.fillStyle = "rgba(6,30,44,0.88)"; rr(c, x - 14, y - 42, w + 28, 96, 14); c.fill();
  text(c, "LINE TENSION — hold SPACE, stay in the GREEN", x + w / 2, y - 22, 16, "#ffffff", "center", 800);
  c.fillStyle = "#3a506b"; rr(c, x, y, w, 22, 10); c.fill();
  c.fillStyle = "#57cc99"; rr(c, x + w * 0.35, y, w * 0.45, 22, 6); c.fill();
  c.fillStyle = "#ffd166"; rr(c, x + w * 0.8, y, w * 0.12, 22, 4); c.fill();
  c.fillStyle = "#ef476f"; rr(c, x + w * 0.92, y, w * 0.08, 22, 4); c.fill();
  const nx = x + Math.min(1, F.tension) * w;
  c.fillStyle = "#fff";
  c.beginPath(); c.moveTo(nx, y - 8); c.lineTo(nx - 9, y - 20); c.lineTo(nx + 9, y - 20); c.fill();
  c.fillRect(nx - 2.4, y - 4, 4.8, 30);
  text(c, F.tension > 0.92 ? "EASE OFF!" : F.tension >= 0.35 && F.tension <= 0.8
      ? "PERFECT ZONE — REEL!" : "REEL!",
    x + w / 2, y + 40, 17, F.tension > 0.92 ? "#ff8fa3" : "#a7f3d0", "center", 900);
  c.fillStyle = "rgba(6,30,44,0.85)"; rr(c, x - 14, y + 58, w + 28, 52, 12); c.fill();
  text(c, "Fish stamina", x, y + 76, 14, "#cfe8ff");
  text(c, `Distance ${Math.max(0, Math.round(F.dist / 9))} m`, x + w, y + 76, 14, "#cfe8ff", "right");
  c.fillStyle = "#22384a"; rr(c, x, y + 88, w, 12, 6); c.fill();
  c.fillStyle = "#5ec8e6"; rr(c, x, y + 88, w * Math.max(0, F.stamina / F.maxStamina), 12, 6); c.fill();
  c.fillStyle = "rgba(6,30,44,0.85)"; rr(c, x + 52, y + 112, w - 104, 28, 9); c.fill();
  text(c, F.dir < 0 ? "◀ it runs LEFT — lean A" : "it runs RIGHT — lean D ▶",
    x + w / 2, y + 126, 17, "#ffd166", "center", 800);
}
function drawCaught(c) {
  const e = S.caught, x = 322, y = 238, w = 540, h = 210;
  c.fillStyle = "rgba(255,251,235,0.97)"; rr(c, x, y, w, h, 18); c.fill();
  c.strokeStyle = RARITY_COLOR[e.rarity]; c.lineWidth = 5; rr(c, x, y, w, h, 18); c.stroke();
  text(c, e.rarity === 4 ? "LEGENDARY CATCH!" : e.perfect ? "PERFECT CATCH!" : "CAUGHT!",
    x + w / 2, y + 34, 31, "#7a2d00", "center", 900);
  drawFish(c, e.fish, x + 104, y + 112, 1.12, 1, 1, seasonAt(S.season).coat);
  text(c, e.name, x + 212, y + 78, e.name.length > 18 ? 23 : 28, "#17324a", "left", 900);
  text(c, `${RARITY[e.rarity]} · ${e.kg} kg · worth ${e.value} coins`, x + 212, y + 110, 17.5, "#49657c");
  text(c, `Catch #${S.stats.catch} counted in the log →${S.chain >= 2 ? ` 🔥 x${S.chain}` : ""}`, x + 212, y + 138, 16.5, "#177e70", "left", 800);
  text(c, e.fish.flavor, x + w / 2, y + 182, 15.5, "#6b7f8f", "center", 600);
}
function drawHud(c) {
  c.fillStyle = "rgba(6,30,44,0.88)"; rr(c, 14, 12, PANEL_X - 28, 58, 14); c.fill();
  text(c, "KANCIL COVE", 30, 41, 24, "#ffd166", "left", 900);
  const spot = SPOTS[S.spot], wth = WEATHERS[S.weather];
  const time = S.mode === 1 ? `⏱ ${Math.ceil(S.tourney)}s`
    : S.mode === 4 ? `⏱ ${Math.ceil(S.rivalTime)}s`
    : S.mode === 5 ? `⏱ ${Math.ceil(S.expeditionTime)}s · 🎯 ${SPOTS[S.targetSpot].name.split(" ")[0]}`
    : S.mode === 6 ? `⏱ ${Math.ceil(S.huntTime)}s · ${S.huntLegends} legends`
    : `Day ${S.day} · ${clockStr()}`;
  text(c, `${MODES[S.mode].name} · ${spot.name} · ${time}`,
    238, 32, 16, "#eaf7ff", "left", 700);
  text(c, `🎣 ${RODS[S.rod].name}  🪱 ${BAITS[S.bait].name} ×${S.baitStock[S.bait]}  ${wth.icon} ${wth.name}`,
    238, 55, 13.5, "#bfe3f5", "left", 600);
  text(c, `🪙 ${S.coins}`, PANEL_X - 30, 32, 21, "#ffd166", "right", 900);
  text(c, `🐟 ${S.stats.catch} · worth ${logWorth()}${S.mode === 1 || S.mode === 4 ? ` · score ${S.score}` : S.mode === 5 ? ` · ${S.expeditionScore} pts` : S.mode === 6 ? ` · HUNT ${S.huntScore} pts` : ""}`,
    PANEL_X - 30, 56, 15, "#eaf7ff", "right", 700);
  // tide + season dials and the scale strip: mechanics and scale on screen
  const tide = tideAt(S.tideStep), season = seasonAt(S.season);
  c.fillStyle = isSlack(S.tideStep) ? "rgba(122,74,0,0.92)" : "rgba(6,30,44,0.88)";
  rr(c, 14, 74, 452, 36, 12); c.fill();
  c.strokeStyle = "#ffd166"; c.lineWidth = 2; rr(c, 14, 74, 452, 36, 12); c.stroke();
  text(c, `${tide.icon} ${tide.name} — ${tide.note}`, 28, 92, 16, "#ffd166", "left", 900);
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i === ((S.tideStep % 6) + 6) % 6 ? "#ffd166" : "rgba(255,255,255,0.35)";
    c.beginPath(); c.arc(392 + i * 12, 92, 4.2, 0, 7); c.fill();
  }
  c.fillStyle = "rgba(6,30,44,0.88)"; rr(c, 474, 74, PANEL_X - 488, 36, 12); c.fill();
  c.strokeStyle = season.coat; rr(c, 474, 74, PANEL_X - 488, 36, 12); c.stroke();
  text(c, `${season.icon} ${season.name} · 128 FISH · 512 COATS · 48 QUESTS · 60 GEAR`,
    474 + (PANEL_X - 488) / 2, 92, 12.5, "#eaf7ff", "center", 800);
  // moon + chain pills: the two v4 systems, always on screen
  const moon = moonAt(S.moonStep), full = isFullMoon(S.moonStep);
  c.fillStyle = full ? "rgba(122,74,0,0.94)" : "rgba(6,30,44,0.88)";
  rr(c, 14, 158, 452, 34, 12); c.fill();
  c.strokeStyle = full ? "#ffd166" : "#a2d2ff"; c.lineWidth = 2;
  rr(c, 14, 158, 452, 34, 12); c.stroke();
  const toFull = castsToFullMoon(S.moonStep);
  text(c, full ? `${moon.icon} FULL MOON - LEGENDS BITE AT ANY TIDE!`
      : `${moon.icon} ${moon.name} - full moon in ${toFull * 4} casts`,
    28, 175, 15.5, full ? "#ffe9a8" : "#cfe8ff", "left", 900);
  for (let i = 0; i < 8; i++) {
    c.fillStyle = i === ((S.moonStep % 8) + 8) % 8 ? "#ffd166" : "rgba(255,255,255,0.35)";
    c.beginPath(); c.arc(378 + i * 11, 175, 3.8, 0, 7); c.fill();
  }
  c.fillStyle = S.chain >= 3 ? "rgba(122,45,0,0.94)" : "rgba(6,30,44,0.88)";
  rr(c, 474, 158, PANEL_X - 488, 34, 12); c.fill();
  c.strokeStyle = S.chain >= 3 ? "#ffb703" : "rgba(255,255,255,0.4)";
  rr(c, 474, 158, PANEL_X - 488, 34, 12); c.stroke();
  text(c, S.chain >= 2
      ? `🔥 CHAIN x${S.chain} - catches worth +${Math.round((chainRate() - 1) * 100)}%`
      : "🔥 CHAIN - land catches back-to-back for +25% each",
    474 + (PANEL_X - 488) / 2, 175, 13, S.chain >= 3 ? "#ffe9a8" : "#eaf7ff", "center", 800);
  if (S.message && S.screen !== "menu") {
    c.fillStyle = "rgba(6,30,44,0.82)"; rr(c, 54, 690, PANEL_X - 108, 26, 9); c.fill();
    text(c, S.message, PANEL_X / 2, 703, 15.5, "#ffffff", "center", 700);
  }
}
const TABS = [["log", "1 Log"], ["shop", "2 Shop"], ["journal", "3 Journal"], ["quests", "4 Quests"], ["spots", "5 Waters"]];
function drawPanel(c) {
  c.fillStyle = "#0d2b3e"; c.fillRect(PANEL_X, 0, W - PANEL_X, H);
  c.fillStyle = "#123a52"; c.fillRect(PANEL_X, 0, 4, H);
  TABS.forEach(([id, label], i) => {
    const x = PANEL_X + 12 + i * 76;
    c.fillStyle = S.tab === id ? "#ffd166" : "#1d4e68"; rr(c, x, 12, 70, 34, 9); c.fill();
    text(c, label, x + 35, 29, 14.5, S.tab === id ? "#17324a" : "#dff3ff", "center", 800);
  });
  const x = PANEL_X + 20, w = W - PANEL_X - 40;
  if (S.tab === "log") panelLog(c, x, w);
  if (S.tab === "shop") panelShop(c, x, w);
  if (S.tab === "journal") panelJournal(c, x, w);
  if (S.tab === "quests") panelQuests(c, x, w);
  if (S.tab === "spots") panelSpots(c, x, w);
  text(c, "SPACE cast/hook/reel · ←→ aim · ↑↓ depth · A/D lean",
    PANEL_X + (W - PANEL_X) / 2, 700, 13, "#8fb8cc", "center", 600);
}
function panelTitle(c, x, title, sub) {
  text(c, title, x, 76, 25, "#ffd166", "left", 900);
  text(c, sub, x, 102, 14, "#a9cbdd", "left", 600);
}
function panelLog(c, x, w) {
  panelTitle(c, x, "Catch Log",
    `${S.stats.catch} caught all-time · ${Object.keys(S.journal).length}/128 species · ${Object.keys(S.forms).length}/512 coats`);
  if (!S.log.length) text(c, "No fish in the bucket yet. Cast!", x, 150, 17, "#dff3ff");
  S.log.slice(0, 7).forEach((e, i) => {
    const y = 124 + i * 46;
    c.fillStyle = i % 2 ? "#123a52" : "#16425e"; rr(c, x, y, w, 40, 9); c.fill();
    c.fillStyle = RARITY_COLOR[e.rarity]; c.beginPath(); c.arc(x + 18, y + 20, 7, 0, 7); c.fill();
    text(c, `${e.name}${e.perfect ? " ★" : ""}`, x + 34, y + 15, 16.5, "#ffffff", "left", 800);
    text(c, `${e.kg} kg · ${e.spot}${e.frenzy ? " · ⚡frenzy" : ""}`, x + 34, y + 31, 12.5, "#a9cbdd");
    text(c, `${e.value} 🪙`, x + w - 12, y + 20, 16, "#ffd166", "right", 800);
  });
  const sy = 124 + 7 * 46 + 12;
  c.fillStyle = "#123a52"; rr(c, x, sy, w, 118, 11); c.fill();
  text(c, "THE DAY SO FAR", x + 14, sy + 22, 15, "#ffd166", "left", 900);
  text(c, `Species ${Object.keys(S.journal).length}/128 · Coats ${Object.keys(S.forms).length}/512 · Frenzy ${S.stats.frenzy}`,
    x + 14, sy + 48, 14.5, "#eaf7ff");
  text(c, `Heaviest ${S.stats.heavy} kg · Waters ${Object.keys(S.stats.spots).length}/16 · Legends ${Object.keys(S.stats.legendsSeen).length}/16`,
    x + 14, sy + 72, 14.5, "#eaf7ff");
  const nq = QUESTS.find((q, i) => !S.questsDone[i]);
  text(c, nq ? `Next quest: ${nq.name} (+${nq.reward}🪙)` : "All 48 quests done. Cove Master!",
    x + 14, sy + 96, 14.5, "#a7f3d0");
  const y = 632;
  c.fillStyle = "#177e70"; rr(c, x, y, w, 48, 11); c.fill();
  text(c, `SELL ALL — day worth ${logWorth()} coins  [S]`, x + w / 2, y + 24, 17, "#ffffff", "center", 900);
}
function panelShop(c, x, w) {
  panelTitle(c, x, "Dockside Shop",
    `${S.coins} coins · 18 rods + 24 baits + 18 charms = 60 gear`);
  const pages = [["rods", "RODS"], ["baits", "BAITS"], ["charms", "CHARMS"]];
  pages.forEach(([id, label], i) => {
    const bx = x + i * (w / 3);
    c.fillStyle = S.shopPage === id ? "#ffd166" : "#1d4e68";
    rr(c, bx, 118, w / 3 - 6, 30, 8); c.fill();
    text(c, label, bx + (w / 3 - 6) / 2, 133, 15, S.shopPage === id ? "#17324a" : "#dff3ff", "center", 800);
  });
  if (S.shopPage === "rods") RODS.forEach((r, i) => {
    const y = 154 + i * 28;
    c.fillStyle = S.rod === i ? "#2a6a4f" : "#16425e"; rr(c, x, y, w, 24, 7); c.fill();
    text(c, `${S.rod === i ? "▶ " : ""}${r.name}  ×${r.power}`, x + 11, y + 9, 13.5, "#fff", "left", 800);
    text(c, r.desc, x + 11, y + 19, 9.5, "#a9cbdd");
    text(c, S.ownedRods[i] ? (S.rod === i ? "equipped" : "equip") : `${r.cost} 🪙`,
      x + w - 11, y + 15, 13.5, "#ffd166", "right", 800);
  });
  if (S.shopPage === "baits") BAITS.forEach((b, i) => {
    const y = 154 + i * 21;
    c.fillStyle = S.bait === i ? "#2a6a4f" : "#16425e"; rr(c, x, y, w, 18, 6); c.fill();
    text(c, `${S.bait === i ? "▶ " : ""}${b.name} ×${S.baitStock[i]}`, x + 11, y + 11, 13.5, "#fff", "left", 700);
    text(c, `${b.cost} 🪙 / 5`, x + w - 11, y + 11, 13, "#ffd166", "right", 800);
  });
  if (S.shopPage === "charms") CHARMS.forEach((ch, i) => {
    const y = 154 + i * 28;
    c.fillStyle = S.charm === i ? "#2a6a4f" : "#16425e"; rr(c, x, y, w, 24, 7); c.fill();
    text(c, `${S.charm === i ? "▶ " : ""}${ch.name}`, x + 11, y + 9, 13.5, "#fff", "left", 800);
    text(c, ch.desc, x + 11, y + 19, 9.5, "#a9cbdd");
    text(c, S.ownedCharms[i] ? (S.charm === i ? "equipped" : "equip") : `${ch.cost} 🪙`,
      x + w - 11, y + 11, 13.5, "#ffd166", "right", 800);
  });
}
function panelJournal(c, x, w) {
  panelTitle(c, x, "Species Journal",
    `${Object.keys(S.journal).length}/128 species · ${Object.keys(S.forms).length}/512 seasonal coats`);
  const sorted = [...FISH].sort((a, b) => a.spot - b.spot || a.rarity - b.rarity);
  sorted.forEach((f, i) => {
    const col = i % 8, row = Math.floor(i / 8);
    const cx = x + col * (w / 8), cy = 116 + row * 33;
    const found = S.journal[f.id];
    c.fillStyle = found ? "#16425e" : "#102f44"; rr(c, cx, cy, w / 8 - 4, 29, 6); c.fill();
    if (found) drawFish(c, f, cx + w / 16 - 2, cy + 11, 0.27, 1, 1,
      seasonAt(S.season).coat);
    else text(c, "?", cx + w / 16 - 2, cy + 11, 13, "#5d7f93", "center", 800);
    // four coat dots: which seasons this species has been journaled in
    for (let sIdx = 0; sIdx < 4; sIdx++) {
      c.fillStyle = S.forms[`${f.id}:${sIdx}`]
        ? seasonAt(sIdx).coat : "rgba(255,255,255,0.18)";
      c.beginPath(); c.arc(cx + 9 + sIdx * 9, cy + 23, 2.6, 0, 7); c.fill();
    }
  });
  text(c, "Legends: SLACK TIDE or FULL MOON.",
    x + w / 2, 646, 13.5, "#ffd166", "center", 800);
  text(c, "Cast the shoal's EDGE — never its middle.",
    x + w / 2, 668, 13.5, "#a7f3d0", "center", 800);
}
function panelQuests(c, x, w) {
  panelTitle(c, x, "Quest Board",
    `${Object.keys(S.questsDone).length}/48 done — rewards pay in coins`);
  QUESTS.forEach((q, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const qx = x + col * (w / 2 + 4), y = 116 + row * 22, qw = w / 2 - 4;
    const done = S.questsDone[i], prog = Math.min(q.need, questProgress(q));
    c.fillStyle = done ? "#1e5631" : "#16425e"; rr(c, qx, y, qw, 19, 6); c.fill();
    text(c, `${done ? "✓" : "○"} ${q.name}`, qx + 7, y + 10, 10.5, "#ffffff", "left", 800);
    text(c, `${prog}/${q.need}`, qx + qw - 6, y + 10, 10, "#ffd166", "right", 800);
  });
}
function panelSpots(c, x, w) {
  panelTitle(c, x, "Sixteen Waters",
    `4 seasons × 8 moons · click to travel · ${seasonAt(S.season).name}`);
  SPOTS.forEach((s, i) => {
    const y = 116 + i * 34;
    c.fillStyle = S.spot === i ? "#2a6a4f" : "#16425e"; rr(c, x, y, w, 30, 8); c.fill();
    const grad = c.createLinearGradient(x, y, x + 62, y);
    grad.addColorStop(0, s.sky[0]); grad.addColorStop(1, s.water[0]);
    c.fillStyle = grad; rr(c, x + 6, y + 5, 50, 20, 6); c.fill();
    text(c, `${S.spot === i ? "▶ " : ""}${s.name}${S.mode === 5 && S.targetSpot === i ? " 🎯" : ""}`,
      x + 64, y + 11, 14, "#ffffff", "left", 800);
    text(c, `${MIGRATIONS[i]} · 8 species`, x + 64, y + 23, 10, "#a9cbdd");
    const found = FISH.filter(f => f.spot === i && S.journal[f.id]).length;
    text(c, `${found}/8 🐟`, x + w - 10, y + 15, 13, "#ffd166", "right", 800);
  });
}
function drawMenu(c) {
  c.fillStyle = "rgba(4,24,38,0.66)"; c.fillRect(0, 0, PANEL_X, H);
  text(c, "KANCIL COVE", PANEL_X / 2, 150, 66, "#ffd166", "center", 900);
  text(c, "the moon pulls the legends", PANEL_X / 2, 192, 24, "#a7f3d0", "center", 800);
  text(c, "128 fish · 512 coats · 16 waters · 48 quests · 7 modes · 60 gear · 16 legends",
    PANEL_X / 2, 226, 17.5, "#ffffff", "center", 800);
  MODES.forEach((m, i) => {
    const x = 16 + i * 123, y = 262;
    c.fillStyle = S.mode === i ? "#ffd166" : "rgba(13,43,62,0.94)";
    rr(c, x, y, 114, 160, 16); c.fill();
    c.strokeStyle = "#ffd166"; c.lineWidth = S.mode === i ? 4 : 2;
    rr(c, x, y, 114, 160, 16); c.stroke();
    text(c, `${i + 1}`, x + 57, y + 28, 25, S.mode === i ? "#17324a" : "#ffd166", "center", 900);
    wrap(c, m.name, x + 57, y + 58, 102, 14.5, S.mode === i ? "#17324a" : "#ffffff");
    wrap(c, m.desc, x + 57, y + 94, 100, 11, S.mode === i ? "#33566e" : "#a9cbdd");
  });
  c.fillStyle = "#177e70"; rr(c, PANEL_X / 2 - 170, 442, 340, 58, 15); c.fill();
  text(c, "▶  START FISHING  (Enter)", PANEL_X / 2, 471, 23, "#ffffff", "center", 900);
  text(c, "Every cast turns the tide, every four the moon, every eight the season.",
    PANEL_X / 2, 534, 16.5, "#eaf7ff", "center", 700);
  text(c, "Cast the shoal's EDGE for a frenzy — never its middle. Hook on the !",
    PANEL_X / 2, 560, 16.5, "#eaf7ff", "center", 700);
  text(c, "At FULL MOON the 16 legends bite at any tide. Journal all 512 coats.",
    PANEL_X / 2, 594, 15.5, "#ffd166", "center", 700);
}
function wrap(c, s, x, y, maxW, size, color) {
  c.font = `600 ${size}px system-ui`;
  const words = s.split(" "); let line = "", yy = y;
  words.forEach(wd => {
    if (c.measureText(line + " " + wd).width > maxW) {
      text(c, line, x, yy, size, color, "center", 600); line = wd; yy += 17;
    } else line = line ? line + " " + wd : wd;
  });
  text(c, line, x, yy, size, color, "center", 600);
}
