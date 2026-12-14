// Kancil Cove v3 — all art drawn in code: ten fish body shapes so a ray, an
// eel, a koi and a puffer never read as the same fish, four seasonal coats
// over every species, the migrating shoal with its circling predator, the
// angler, the rival anglers, the dock, and a landmark per water.
export function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
export function text(c, s, x, y, size = 16, color = "#fff", align = "left", weight = 700) {
  c.fillStyle = color; c.font = `${weight} ${size}px system-ui, sans-serif`;
  c.textAlign = align; c.textBaseline = "middle"; c.fillText(s, x, y);
}
const SHAPES = { // length, height, tail size per body plan
  slim: [76, 24, 20], round: [66, 38, 18], long: [104, 26, 24], koi: [78, 34, 30],
  cat: [80, 30, 20], eel: [104, 16, 10], ray: [92, 20, 34], squid: [62, 34, 26],
  jelly: [52, 44, 30], puffer: [56, 48, 14],
};
export function drawFish(c, f, x, y, scale = 1, flip = 1, alpha = 1, coat = "") {
  c.save(); c.translate(x, y); c.scale(flip * scale, scale); c.globalAlpha = alpha;
  const [L, H, T] = SHAPES[f.shape] || SHAPES.slim;
  if (f.pattern === "glow") {
    const g = c.createRadialGradient(0, 0, 2, 0, 0, L * 0.85);
    g.addColorStop(0, "rgba(255,230,150,0.55)"); g.addColorStop(1, "rgba(255,230,150,0)");
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, L * 0.85, 0, 7); c.fill();
  }
  c.fillStyle = f.color;
  if (f.shape === "jelly") {
    c.beginPath(); c.ellipse(0, -6, L / 2, H / 2, 0, Math.PI, 0); c.fill();
    c.strokeStyle = f.color; c.lineWidth = 4; c.lineCap = "round";
    for (let i = -2; i <= 2; i++) {
      c.beginPath(); c.moveTo(i * 9, 2);
      c.quadraticCurveTo(i * 9 + 6, 18, i * 9, 34); c.stroke();
    }
  } else if (f.shape === "squid") {
    c.beginPath(); c.moveTo(-L / 2, 0);
    c.quadraticCurveTo(-L / 4, -H / 2, L / 3, -H / 3);
    c.quadraticCurveTo(L / 2, 0, L / 3, H / 3);
    c.quadraticCurveTo(-L / 4, H / 2, -L / 2, 0); c.fill();
    c.strokeStyle = f.color; c.lineWidth = 4.5; c.lineCap = "round";
    for (let i = -2; i <= 2; i++) {
      c.beginPath(); c.moveTo(-L / 2 + 4, i * 4);
      c.quadraticCurveTo(-L / 2 - 14, i * 8, -L / 2 - 26, i * 11); c.stroke();
    }
  } else if (f.shape === "ray") {
    c.beginPath(); c.moveTo(-L / 2, 0);
    c.quadraticCurveTo(0, -H, L / 2, 0);
    c.quadraticCurveTo(0, H * 0.8, -L / 2, 0); c.fill();
    c.strokeStyle = f.color; c.lineWidth = 3.5; c.lineCap = "round";
    c.beginPath(); c.moveTo(-L / 2, 0);
    c.quadraticCurveTo(-L / 2 - T, 8, -L / 2 - T - 16, 2); c.stroke();
  } else {
    // body
    c.beginPath(); c.moveTo(-L / 2, 0);
    c.quadraticCurveTo(-L / 6, -H / 2, L / 3, -H / 3);
    c.quadraticCurveTo(L / 2, 0, L / 3, H / 3);
    c.quadraticCurveTo(-L / 6, H / 2, -L / 2, 0); c.fill();
    // tail (koi get a flowing veil tail)
    c.globalAlpha = alpha * (f.shape === "koi" ? 0.75 : 1);
    c.beginPath(); c.moveTo(-L / 2 + 4, 0);
    c.lineTo(-L / 2 - T, -H * 0.62); c.lineTo(-L / 2 - T * 0.72, 0);
    c.lineTo(-L / 2 - T, H * 0.62); c.closePath(); c.fill();
    c.globalAlpha = alpha;
    // dorsal + pectoral fins
    c.beginPath(); c.moveTo(-6, -H / 3);
    c.quadraticCurveTo(8, -H / 2 - 11, 22, -H / 3); c.closePath(); c.fill();
    c.globalAlpha = alpha * 0.8;
    c.beginPath(); c.ellipse(4, H / 4, 13, 6, 0.6, 0, 7); c.fill();
    c.globalAlpha = alpha;
    if (f.shape === "cat") { // whiskers
      c.strokeStyle = "rgba(255,255,255,0.75)"; c.lineWidth = 2; c.lineCap = "round";
      [[1, -1], [1, 1], [0.7, -1], [0.7, 1]].forEach(([a, s]) => {
        c.beginPath(); c.moveTo(L / 2 - 8, s * 3);
        c.quadraticCurveTo(L / 2 + 12 * a, s * 12, L / 2 + 24 * a, s * 17); c.stroke();
      });
    }
    if (f.shape === "puffer") { // spines
      c.strokeStyle = f.color; c.lineWidth = 2.6; c.lineCap = "round";
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2;
        c.beginPath();
        c.moveTo(Math.cos(a) * L * 0.34, Math.sin(a) * H * 0.4);
        c.lineTo(Math.cos(a) * L * 0.46, Math.sin(a) * H * 0.56); c.stroke();
      }
    }
    if (f.shape === "long" && f.rarity >= 3) { // marlin bill: species reads
      c.strokeStyle = f.color; c.lineWidth = 4; c.lineCap = "round";
      c.beginPath(); c.moveTo(L / 2 - 4, -2); c.lineTo(L / 2 + 34, -6); c.stroke();
    }
    if (f.shape === "long" && f.rarity === 4) { // legend crest
      c.fillStyle = "#ffd166";
      c.beginPath(); c.moveTo(L / 4, -H / 3);
      c.lineTo(L / 4 + 8, -H / 3 - 14); c.lineTo(L / 4 + 16, -H / 3); c.closePath(); c.fill();
    }
  }
  // seasonal coat: a coloured saddle + fin tint the season paints on
  if (coat) {
    c.globalAlpha = alpha * 0.55; c.fillStyle = coat;
    c.beginPath(); c.ellipse(-2, -H * 0.22, L * 0.34, H * 0.3, -0.08, Math.PI, 0);
    c.fill(); c.globalAlpha = alpha;
  }
  // belly light + pattern
  c.fillStyle = "rgba(255,255,255,0.32)";
  c.beginPath(); c.ellipse(6, H / 5, L * 0.3, H * 0.26, 0, 0, 7); c.fill();
  if (f.pattern === "stripe") {
    c.fillStyle = "rgba(0,0,0,0.28)";
    [-0.24, 0, 0.24].forEach(p => {
      c.beginPath(); c.ellipse(p * L, 0, 4.5, H * 0.42, 0.25, 0, 7); c.fill();
    });
  }
  if (f.pattern === "spots") {
    c.fillStyle = "rgba(255,255,255,0.55)";
    [[-18, -5], [0, 5], [16, -4], [7, -9], [-7, 8], [-26, 4]].forEach(([dx, dy]) => {
      c.beginPath(); c.arc(dx, dy, 3.6, 0, 7); c.fill();
    });
  }
  if (f.pattern === "glow") {
    c.fillStyle = "#fff3b0";
    c.beginPath(); c.arc(L * 0.24, -3, 4.4, 0, 7); c.fill();
  }
  // eye + mouth (jellyfish drift eyeless)
  if (f.shape !== "jelly") {
    const ex = f.shape === "ray" ? L * 0.3 : L * 0.34;
    c.fillStyle = "#10222e"; c.beginPath(); c.arc(ex, -3, 3.8, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(ex + 1.2, -4.2, 1.3, 0, 7); c.fill();
    c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = 2;
    c.beginPath(); c.arc(L / 2 - 5, 3, 5.5, 0.4, 2.2); c.stroke();
  }
  c.restore();
}
export function drawAngler(c, x, y, t, lean = 0, reeling = false, hat = "#e9c46a", vest = "#177e70") {
  c.save(); c.translate(x, y); c.rotate(lean * 0.08);
  c.strokeStyle = "#8a5a3b"; c.lineWidth = 7; c.lineCap = "round";
  c.beginPath(); c.moveTo(-8, -38);
  c.quadraticCurveTo(-34, -30, -38, -52 + Math.sin(t * 3) * 4); c.stroke();
  c.lineWidth = 9; c.strokeStyle = "#5b4636";
  c.beginPath(); c.moveTo(-4, -34); c.lineTo(-10, 0);
  c.moveTo(8, -34); c.lineTo(16, 0); c.stroke();
  c.fillStyle = vest; rr(c, -17, -82, 36, 52, 13); c.fill();
  c.fillStyle = "#ffd166"; rr(c, -17, -52, 36, 9, 4); c.fill();
  c.fillStyle = "#f4a261"; rr(c, -3, -82, 9, 30, 4); c.fill();
  c.fillStyle = "#b07d4f"; c.beginPath(); c.ellipse(4, -98, 17, 15, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(22, -93, 13, 7, 0.15, 0, 7); c.fill();
  c.beginPath(); c.ellipse(-6, -116, 6, 12, -0.4, 0, 7); c.fill();
  c.beginPath(); c.ellipse(8, -118, 6, 12, 0.3, 0, 7); c.fill();
  c.fillStyle = "#e8b48a";
  c.beginPath(); c.ellipse(-6, -116, 3, 7, -0.4, 0, 7); c.fill();
  c.beginPath(); c.ellipse(8, -118, 3, 7, 0.3, 0, 7); c.fill();
  c.fillStyle = hat; c.beginPath(); c.ellipse(4, -110, 27, 7, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(4, -114, 15, 8, 0, Math.PI, 0); c.fill();
  c.fillStyle = "#e76f51"; rr(c, -11, -116, 30, 5, 2); c.fill();
  c.fillStyle = "#1d1d1d"; c.beginPath(); c.arc(12, -99, 2.6, 0, 7); c.fill();
  c.beginPath(); c.arc(34, -95, 3, 0, 7); c.fill();
  c.strokeStyle = "#8a5a3b"; c.lineWidth = 8;
  c.beginPath(); c.moveTo(10, -72); c.lineTo(38, -62); c.stroke();
  c.beginPath(); c.moveTo(6, -60);
  c.lineTo(reeling ? 30 + Math.sin(t * 18) * 4 : 28, -48); c.stroke();
  c.restore();
  return { handX: x + 38, handY: y - 62 };
}
export function drawDock(c, x, y, w) {
  c.fillStyle = "#7a4a2b";
  for (let i = 0; i < 7; i++) { rr(c, x + i * (w / 7), y, w / 7 - 4, 14, 3); c.fill(); }
  c.fillStyle = "#5d3720";
  [0.08, 0.5, 0.92].forEach(p => c.fillRect(x + w * p, y + 8, 13, 86));
  c.fillStyle = "rgba(255,255,255,0.18)";
  for (let i = 0; i < 7; i++) c.fillRect(x + i * (w / 7), y, w / 7 - 4, 3);
  c.fillStyle = "#4361ee"; rr(c, x + 18, y - 30, 34, 30, 5); c.fill();
  c.fillStyle = "#90caf9"; rr(c, x + 18, y - 30, 34, 8, 4); c.fill();
  c.fillStyle = "#3a2a1c"; c.fillRect(x + w - 26, y - 96, 7, 96);
  const g = c.createRadialGradient(x + w - 22, y - 104, 2, x + w - 22, y - 104, 52);
  g.addColorStop(0, "rgba(255,209,102,0.8)"); g.addColorStop(1, "rgba(255,209,102,0)");
  c.fillStyle = g; c.beginPath(); c.arc(x + w - 22, y - 104, 52, 0, 7); c.fill();
  c.fillStyle = "#ffd166"; rr(c, x + w - 34, y - 118, 24, 28, 6); c.fill();
  c.strokeStyle = "#3a2a1c"; c.lineWidth = 3; rr(c, x + w - 34, y - 118, 24, 28, 6); c.stroke();
}
// One landmark per water, drawn behind the action so the 12 waters never
// read as the same pond with a new palette.
export function drawLandmark(c, scene, W, WATER_Y, t) {
  c.save();
  if (scene === "falls") {
    c.fillStyle = "rgba(220,245,255,0.85)"; c.fillRect(742, WATER_Y - 210, 58, 210);
    c.fillStyle = "rgba(255,255,255,0.55)"; c.fillRect(758, WATER_Y - 210, 11, 210);
    c.fillStyle = "rgba(255,255,255,0.7)";
    c.beginPath(); c.ellipse(771, WATER_Y + 6, 52, 12, 0, 0, 7); c.fill();
  } else if (scene === "wreck") {
    c.strokeStyle = "#4a3220"; c.lineWidth = 9; c.lineCap = "round";
    c.beginPath(); c.moveTo(700, WATER_Y + 30); c.lineTo(742, WATER_Y - 190); c.stroke();
    c.lineWidth = 6;
    c.beginPath(); c.moveTo(700, WATER_Y - 130); c.lineTo(792, WATER_Y - 112); c.stroke();
    c.fillStyle = "rgba(244,241,222,0.92)";
    c.beginPath(); c.moveTo(706, WATER_Y - 128); c.lineTo(786, WATER_Y - 112);
    c.lineTo(742, WATER_Y - 52); c.closePath(); c.fill();
    c.fillStyle = "#5d3720";
    c.beginPath(); c.moveTo(612, WATER_Y + 26); c.lineTo(806, WATER_Y + 26);
    c.lineTo(766, WATER_Y + 62); c.lineTo(646, WATER_Y + 62); c.closePath(); c.fill();
  } else if (scene === "temple") {
    c.fillStyle = "rgba(96,108,56,0.95)";
    [560, 640, 720].forEach((x, i) => {
      const h = 120 + (i % 2) * 44;
      c.fillRect(x, WATER_Y - h, 34, h);
      c.fillRect(x - 8, WATER_Y - h - 16, 50, 16);
    });
    c.fillRect(548, WATER_Y - 196, 240, 20);
    c.fillStyle = "#ffd166"; c.beginPath(); c.arc(668, WATER_Y - 226, 20, 0, 7); c.fill();
  } else if (scene === "mangrove") {
    c.strokeStyle = "#2d6a4f"; c.lineWidth = 8; c.lineCap = "round";
    [520, 640, 760].forEach(x => {
      c.beginPath(); c.moveTo(x, WATER_Y - 120);
      c.quadraticCurveTo(x - 30, WATER_Y - 40, x - 52, WATER_Y + 44); c.stroke();
      c.beginPath(); c.moveTo(x, WATER_Y - 120);
      c.quadraticCurveTo(x + 34, WATER_Y - 40, x + 56, WATER_Y + 44); c.stroke();
      c.fillStyle = "#40916c";
      c.beginPath(); c.arc(x, WATER_Y - 140, 44, 0, 7);
      c.arc(x - 38, WATER_Y - 118, 30, 0, 7); c.arc(x + 38, WATER_Y - 118, 30, 0, 7); c.fill();
    });
  } else if (scene === "crater") {
    c.fillStyle = "rgba(224,170,255,0.9)";
    [[600, 150], [700, 96], [790, 180], [660, 220]].forEach(([x, y], i) => {
      const s = 3 + Math.sin(t * 2 + i * 2) * 1.4;
      c.beginPath(); c.moveTo(x, y - s * 3); c.lineTo(x + s, y);
      c.lineTo(x, y + s * 3); c.lineTo(x - s, y); c.closePath(); c.fill();
    });
    c.strokeStyle = "rgba(157,78,221,0.8)"; c.lineWidth = 5;
    c.beginPath(); c.ellipse(700, WATER_Y + 30, 150, 26, 0, 0.15, Math.PI - 0.15); c.stroke();
  } else if (scene === "coral") {
    c.strokeStyle = "#ef6f6c"; c.lineWidth = 7; c.lineCap = "round";
    [560, 660, 770].forEach((x, i) => {
      c.beginPath(); c.moveTo(x, WATER_Y + 150);
      c.quadraticCurveTo(x - 12, WATER_Y + 96, x - 26, WATER_Y + 66); c.stroke();
      c.beginPath(); c.moveTo(x, WATER_Y + 150);
      c.quadraticCurveTo(x + 14, WATER_Y + 100, x + 30, WATER_Y + 74); c.stroke();
      c.fillStyle = i % 2 ? "#ffd166" : "#f497b6";
      c.beginPath(); c.arc(x, WATER_Y + 150, 17, Math.PI, 0); c.fill();
    });
  } else if (scene === "lotus") {
    [[520, 40], [640, 84], [760, 34], [580, 140], [720, 150]].forEach(([x, dy]) => {
      c.fillStyle = "#40916c";
      c.beginPath(); c.ellipse(x, WATER_Y + dy, 42, 11, 0, 0, 7); c.fill();
      c.fillStyle = "#ff8fa3";
      c.beginPath(); c.ellipse(x, WATER_Y + dy - 12, 11, 15, 0, 0, 7); c.fill();
      c.fillStyle = "#ffd166";
      c.beginPath(); c.arc(x, WATER_Y + dy - 12, 4.5, 0, 7); c.fill();
    });
  } else if (scene === "frost") {
    c.fillStyle = "rgba(255,255,255,0.85)";
    [[540, 36, 90], [700, 90, 120], [600, 160, 80]].forEach(([x, dy, w]) => {
      c.beginPath(); c.ellipse(x, WATER_Y + dy, w, 13, 0, 0, 7); c.fill();
    });
  } else if (scene === "ember") {
    c.fillStyle = "rgba(255,255,255,0.4)";
    [560, 680, 790].forEach((x, i) => {
      const rise = (t * 26 + i * 40) % 110;
      c.beginPath(); c.ellipse(x + Math.sin(t + i) * 9, WATER_Y - 26 - rise, 17, 26, 0, 0, 7); c.fill();
    });
  } else if (scene === "river" || scene === "dock") {
    c.strokeStyle = "rgba(45,106,79,0.9)"; c.lineWidth = 4; c.lineCap = "round";
    for (let i = 0; i < 16; i++) {
      const x = 430 + i * 28, sway = Math.sin(t * 1.6 + i) * 5;
      c.beginPath(); c.moveTo(x, WATER_Y + 34);
      c.quadraticCurveTo(x + sway, WATER_Y - 18, x + sway * 1.6, WATER_Y - 52 - (i % 3) * 14);
      c.stroke();
    }
  }
  c.restore();
}
// The migrating shoal: a swirling bait ball with its feeding edge ringed,
// and the predator that circles it. Cast the ring, never the middle.
export function drawShoal(c, x, y, t, coat, frenzy = false) {
  c.save();
  c.strokeStyle = frenzy ? "rgba(255,209,102,0.95)" : "rgba(255,255,255,0.55)";
  c.lineWidth = frenzy ? 4 : 2.6; c.setLineDash([10, 8]);
  c.beginPath(); c.ellipse(x, y, 118, 40, 0, 0, 7); c.stroke(); c.setLineDash([]);
  c.strokeStyle = "rgba(239,71,111,0.75)"; c.lineWidth = 2.4;
  c.beginPath(); c.ellipse(x, y, 42, 16, 0, 0, 7); c.stroke();
  for (let i = 0; i < 30; i++) {
    const a = t * (0.9 + (i % 5) * 0.14) + i * 2.4;
    const rx = 26 + (i % 6) * 15, ry = rx * 0.34;
    const fx = x + Math.cos(a) * rx, fy = y + Math.sin(a) * ry;
    const dir = Math.cos(a + 1.2) >= 0 ? 1 : -1;
    c.save(); c.translate(fx, fy); c.scale(dir, 1);
    c.fillStyle = i % 4 === 0 ? coat : "rgba(220,240,255,0.92)";
    c.beginPath(); c.ellipse(0, 0, 11, 4.2, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(-10, 0); c.lineTo(-17, -5); c.lineTo(-17, 5);
    c.closePath(); c.fill(); c.restore();
  }
  // the predator: a dark hunter circling just outside the edge
  const pa = t * 0.55, px = x + Math.cos(pa) * 148, py = y + Math.sin(pa) * 30;
  c.save(); c.translate(px, py); c.scale(Math.cos(pa + 1.4) >= 0 ? 1 : -1, 1);
  c.globalAlpha = 0.88; c.fillStyle = "#10222e";
  c.beginPath(); c.ellipse(0, 0, 52, 15, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(-48, 0); c.lineTo(-72, -18); c.lineTo(-66, 0);
  c.lineTo(-72, 18); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-4, -12); c.lineTo(10, -30); c.lineTo(20, -11);
  c.closePath(); c.fill();
  c.fillStyle = "#ffd166"; c.beginPath(); c.arc(36, -3, 3.4, 0, 7); c.fill();
  c.restore();
  c.restore();
}
export function splash(parts, x, y, n = 16, color = "#dff6ff") {
  for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - 0.5) * 260,
    vy: -60 - Math.random() * 220, life: 0.5 + Math.random() * 0.5, max: 1,
    color, r: 2 + Math.random() * 3.5 });
}
