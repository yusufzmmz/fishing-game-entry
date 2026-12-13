// Kancil Cove — rendering: waters, dock, fight, HUD and the side panels.
import { S, FISH, SPOTS, BAITS, RODS, QUESTS, MODES, WEATHERS, questProgress, logWorth } from "./state.js";
import { RARITY, RARITY_COLOR } from "./data-fish.js";
import { rr, text, drawFish, drawAngler, drawDock } from "./art.js";
import { WATER_Y, DOCK_X, DOCK_Y, rodTip } from "./mechanics.js";

export const W=1280,H=720,PANEL_X=884;
function clockStr(){ const h=Math.floor(S.clock/60),m=Math.floor(S.clock%60);
  return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`; }

export function draw(c){
  const spot=SPOTS[S.spot];
  const sky=c.createLinearGradient(0,0,0,WATER_Y);
  sky.addColorStop(0,spot.sky[0]); sky.addColorStop(1,spot.sky[1]);
  c.fillStyle=sky; c.fillRect(0,0,PANEL_X,WATER_Y);
  // sun / moon + clouds + birds
  const sx=120+spot.sun*640, sy=spot.night||S.mode===2?86:104;
  const g=c.createRadialGradient(sx,sy,4,sx,sy,90);
  g.addColorStop(0,spot.night||S.mode===2?"rgba(240,244,255,0.9)":"rgba(255,224,130,0.95)");
  g.addColorStop(1,"rgba(255,224,130,0)"); c.fillStyle=g;
  c.beginPath(); c.arc(sx,sy,90,0,7); c.fill();
  c.fillStyle=spot.night||S.mode===2?"#f4f6ff":"#ffd93b";
  c.beginPath(); c.arc(sx,sy,spot.night||S.mode===2?26:34,0,7); c.fill();
  if(spot.night||S.mode===2){ c.fillStyle="rgba(255,255,255,0.85)";
    for(let i=0;i<70;i++){ const x=(i*137)%PANEL_X,y=(i*89)%300;
      c.fillRect(x,y,2,2); } }
  c.fillStyle="rgba(255,255,255,0.75)";
  [[180,84],[430,60],[660,110]].forEach(([x,y],i)=>{
    const dx=Math.sin(S.t*0.12+i*2)*16;
    c.beginPath(); c.ellipse(x+dx,y,58,17,0,0,7); c.ellipse(x+36+dx,y-9,40,14,0,0,7); c.fill(); });
  c.strokeStyle="rgba(20,40,60,0.65)"; c.lineWidth=2.4;
  for(let i=0;i<4;i++){ const x=240+i*130+Math.sin(S.t+i)*8,y=140+(i%2)*26+Math.sin(S.t*2+i)*4;
    c.beginPath(); c.arc(x-9,y,9,3.4,5.9); c.arc(x+9,y,9,3.4,5.9); c.stroke(); }
  // hills + trees + waterfall at Canopy Falls
  c.fillStyle=spot.hill;
  c.beginPath(); c.moveTo(0,WATER_Y);
  c.quadraticCurveTo(180,WATER_Y-150,400,WATER_Y-64);
  c.quadraticCurveTo(620,WATER_Y-170,PANEL_X,WATER_Y-40);
  c.lineTo(PANEL_X,WATER_Y); c.closePath(); c.fill();
  c.fillStyle="rgba(0,0,0,0.18)";
  c.beginPath(); c.moveTo(0,WATER_Y);
  c.quadraticCurveTo(300,WATER_Y-96,560,WATER_Y-34);
  c.quadraticCurveTo(760,WATER_Y-84,PANEL_X,WATER_Y-16);
  c.lineTo(PANEL_X,WATER_Y); c.closePath(); c.fill();
  for(let i=0;i<9;i++){ const x=36+i*98,y=WATER_Y-46-((i*53)%66);
    c.fillStyle="#4a3220"; c.fillRect(x,y,6,26);
    c.fillStyle=spot.night?"#1d3557":"#2d6a4f";
    c.beginPath(); c.arc(x+3,y-12,19,0,7); c.arc(x-13,y-2,13,0,7); c.arc(x+19,y-2,13,0,7); c.fill(); }
  if(S.spot===7){ c.fillStyle="rgba(220,245,255,0.85)";
    c.fillRect(742,WATER_Y-196,54,196);
    c.fillStyle="rgba(255,255,255,0.5)"; c.fillRect(756,WATER_Y-196,10,196); }
  if(S.spot===4){ c.fillStyle="rgba(255,255,255,0.8)";
    for(let i=0;i<26;i++) c.fillRect((i*173+S.t*30)%PANEL_X,(i*97+S.t*46)%WATER_Y,3,3); }
  if(S.weather===2){ c.strokeStyle="rgba(200,230,255,0.55)"; c.lineWidth=2;
    for(let i=0;i<46;i++){ const x=(i*197+S.t*420)%PANEL_X,y=(i*131+S.t*640)%WATER_Y;
      c.beginPath(); c.moveTo(x,y); c.lineTo(x-7,y+17); c.stroke(); } }
  if(S.weather===3){ c.fillStyle="rgba(240,248,255,0.35)"; c.fillRect(0,WATER_Y-170,PANEL_X,170); }
  // water
  const wat=c.createLinearGradient(0,WATER_Y,0,H);
  wat.addColorStop(0,spot.water[0]); wat.addColorStop(1,spot.water[1]);
  c.fillStyle=wat; c.fillRect(0,WATER_Y,PANEL_X,H-WATER_Y);
  c.strokeStyle="rgba(255,255,255,0.4)"; c.lineWidth=2.4;
  for(let r=0;r<4;r++) for(let i=0;i<9;i++){
    const x=40+i*96+Math.sin(S.t*1.6+r+i)*12, y=WATER_Y+20+r*46;
    c.beginPath(); c.arc(x,y,17,3.3,5.9); c.stroke(); }
  // swimming shadows + glow fish under surface
  const pool=FISH.filter(f=>f.spot===S.spot);
  pool.forEach((f,i)=>{
    const x=((i*211+S.t*(14+i*3))%(PANEL_X+140))-70;
    const y=WATER_Y+64+(i%3)*58+Math.sin(S.t*1.4+i*2)*8;
    drawFish(c,f,x,y,0.72,1,f.pattern==="glow"?0.95:0.34);
  });
  // ripples + particles
  S.ripples.forEach(r=>{ c.strokeStyle=`rgba(255,255,255,${r.a})`; c.lineWidth=2.4;
    c.beginPath(); c.ellipse(r.x,r.y,r.r,r.r*0.32,0,0,7); c.stroke(); });
  S.particles.forEach(p=>{ c.globalAlpha=Math.max(0,p.life/p.max);
    c.fillStyle=p.color; c.beginPath(); c.arc(p.x,p.y,p.r,0,7); c.fill(); });
  c.globalAlpha=1;
  drawDock(c,44,DOCK_Y,250);
  const lean=S.fight?S.fight.dir*0.7:0;
  const hand=drawAngler(c,DOCK_X+96,DOCK_Y,S.t,lean,S.phase==="fight");
  // rod + line
  const tip=rodTip();
  const bend=S.phase==="charging"?S.power*36:S.phase==="fight"?S.fight.tension*44:6;
  c.strokeStyle="#5d3720"; c.lineWidth=5; c.lineCap="round";
  c.beginPath(); c.moveTo(hand.handX,hand.handY);
  c.quadraticCurveTo(hand.handX+92,hand.handY-86,tip.x,tip.y+bend*0.4); c.stroke();
  c.strokeStyle="rgba(255,255,255,0.9)"; c.lineWidth=1.8;
  const target=lineTarget();
  if(target){ c.beginPath(); c.moveTo(tip.x,tip.y+bend*0.4);
    const sag=S.phase==="fight"?4:44;
    c.quadraticCurveTo((tip.x+target.x)/2,Math.max(tip.y,target.y)+sag,target.x,target.y); c.stroke(); }
  if(S.phase==="aim"||S.phase==="charging"){
    const tx=DOCK_X+330+S.aim*430;
    c.strokeStyle="rgba(255,255,255,0.75)"; c.setLineDash([6,7]); c.lineWidth=2.4;
    c.beginPath(); c.ellipse(tx,WATER_Y+12,44,11,0,0,7); c.stroke(); c.setLineDash([]);
    text(c,"cast zone",tx,WATER_Y+36,14,"#eaf7ff","center");
    if(S.phase==="charging"){
      c.fillStyle="rgba(6,30,44,0.82)"; rr(c,DOCK_X+40,150,300,34,10); c.fill();
      const grad=c.createLinearGradient(DOCK_X+48,0,DOCK_X+332,0);
      grad.addColorStop(0,"#57cc99"); grad.addColorStop(0.72,"#ffd166"); grad.addColorStop(1,"#ef476f");
      c.fillStyle=grad; rr(c,DOCK_X+48,158,284*S.power,18,8); c.fill();
      text(c,"CAST POWER — release!",DOCK_X+190,140,17,"#ffffff","center",800);
    }
  }
  if(["flying","waiting","bite"].includes(S.phase)){
    const b=S.bobber, bob=S.phase==="bite"?Math.sin(S.t*26)*5:Math.sin(S.t*3)*2.4;
    c.fillStyle="#ef476f"; c.beginPath(); c.arc(b.x,b.y+bob,9,0,7); c.fill();
    c.fillStyle="#fff"; c.beginPath(); c.arc(b.x,b.y+bob-3,9,Math.PI,0); c.fill();
    if(S.phase==="bite"){
      const s=1+Math.sin(S.t*18)*0.14;
      c.save(); c.translate(b.x,b.y-64); c.scale(s,s);
      c.fillStyle="#ffd166"; c.beginPath(); c.arc(0,0,27,0,7); c.fill();
      c.strokeStyle="#7a4a00"; c.lineWidth=4; c.stroke();
      text(c,"!",0,2,40,"#7a2d00","center",900); c.restore();
      text(c,"SPACE — HOOK IT!",b.x,b.y-112,21,"#ffffff","center",900);
    }
  }
  if(S.phase==="fight") drawFight(c);
  if(S.phase==="caught"&&S.caught) drawCaught(c);
  drawHud(c);
  drawPanel(c);
  if(S.screen==="menu") drawMenu(c);
  if(S.calloutT>0&&S.screen!=="menu"){
    c.save(); c.translate(PANEL_X/2,120);
    const s=1+Math.max(0,S.calloutT-1.35)*0.8; c.scale(s,s);
    c.font="900 40px system-ui"; const w=c.measureText(S.callout).width+44;
    c.fillStyle="rgba(6,30,44,0.86)"; rr(c,-w/2,-30,w,60,16); c.fill();
    c.strokeStyle="#ffd166"; c.lineWidth=3; rr(c,-w/2,-30,w,60,16); c.stroke();
    text(c,S.callout,0,2,38,"#ffd166","center",900); c.restore();
  }
  if(S.banner){ c.fillStyle="rgba(20,83,45,0.94)"; rr(c,90,640,PANEL_X-180,42,12); c.fill();
    text(c,"★ "+S.banner,PANEL_X/2,661,18,"#d8f3dc","center",800); }
}
function lineTarget(){
  if(S.phase==="flying"||S.phase==="waiting"||S.phase==="bite") return S.bobber;
  if(S.phase==="fight") return {x:S.fight.x-24,y:S.fight.y};
  if(S.phase==="caught") return {x:DOCK_X+210,y:DOCK_Y-120};
  return null;
}
function drawFight(c){
  const F=S.fight;
  drawFish(c,F.fish,F.x,F.y,0.9+F.kg*0.09,-1);
  text(c,`${F.fish.name} · ${F.kg} kg`,F.x,F.y-58,19,"#ffffff","center",900);
  // tension bar
  const x=240,y=196,w=404;
  c.fillStyle="rgba(6,30,44,0.88)"; rr(c,x-14,y-42,w+28,96,14); c.fill();
  text(c,"LINE TENSION — hold SPACE, stay in the GREEN",x+w/2,y-22,16,"#ffffff","center",800);
  c.fillStyle="#3a506b"; rr(c,x,y,w,22,10); c.fill();
  c.fillStyle="#57cc99"; rr(c,x+w*0.35,y,w*0.45,22,6); c.fill();
  c.fillStyle="#ffd166"; rr(c,x+w*0.8,y,w*0.12,22,4); c.fill();
  c.fillStyle="#ef476f"; rr(c,x+w*0.92,y,w*0.08,22,4); c.fill();
  const nx=x+Math.min(1,F.tension)*w;
  c.fillStyle="#fff"; c.beginPath(); c.moveTo(nx,y-8); c.lineTo(nx-9,y-20); c.lineTo(nx+9,y-20); c.fill();
  c.fillRect(nx-2.4,y-4,4.8,30);
  text(c,F.tension>0.92?"EASE OFF!":F.tension>=0.35&&F.tension<=0.8?"PERFECT ZONE — REEL!":"REEL!",
    x+w/2,y+40,17,F.tension>0.92?"#ff8fa3":"#a7f3d0","center",900);
  // stamina + distance
  c.fillStyle="rgba(6,30,44,0.85)"; rr(c,x-14,y+58,w+28,52,12); c.fill();
  text(c,"Fish stamina",x,y+76,14,"#cfe8ff"); text(c,`Distance ${Math.max(0,Math.round(F.dist/9))} m`,x+w,y+76,14,"#cfe8ff","right");
  c.fillStyle="#22384a"; rr(c,x,y+88,w,12,6); c.fill();
  c.fillStyle="#5ec8e6"; rr(c,x,y+88,w*Math.max(0,F.stamina/F.maxStamina),12,6); c.fill();
  c.fillStyle="rgba(6,30,44,0.85)"; rr(c,x+52,y+112,w-104,28,9); c.fill();
  text(c,F.dir<0?"◀ it runs LEFT — lean A":"it runs RIGHT — lean D ▶",x+w/2,y+126,17,"#ffd166","center",800);
}
function drawCaught(c){
  const e=S.caught;
  
  const x=352,y=250,w=500,h=196;
  c.fillStyle="rgba(255,251,235,0.97)"; rr(c,x,y,w,h,18); c.fill();
  c.strokeStyle=RARITY_COLOR[e.rarity]; c.lineWidth=5; rr(c,x,y,w,h,18); c.stroke();
  text(c,e.perfect?"PERFECT CATCH!":"CAUGHT!",x+w/2,y+34,30,"#7a2d00","center",900);
  drawFish(c,e.fish,x+96,y+102,1.15,1);
  text(c,e.name,x+176,y+76,27,"#17324a","left",900);
  text(c,`${RARITY[e.rarity]} · ${e.kg} kg · worth ${e.value} coins`,x+176,y+108,17,"#49657c");
  text(c,`Catch #${S.stats.catch} counted in the log →`,x+176,y+136,16,"#177e70","left",800);
  text(c,e.fish.flavor,x+w/2,y+170,15,"#6b7f8f","center",600);
}
function drawHud(c){
  c.fillStyle="rgba(6,30,44,0.88)"; rr(c,14,12,PANEL_X-28,58,14); c.fill();
  text(c,"KANCIL COVE",30,41,24,"#ffd166","left",900);
  const spot=SPOTS[S.spot], wth=WEATHERS[S.weather];
  const time=S.mode===1?`⏱ ${Math.ceil(S.tourney)}s`:`Day ${S.day} · ${clockStr()}`;
  text(c,`${MODES[S.mode].name} · ${spot.name} · ${wth.icon} ${wth.name} · ${time}`,238,32,16,"#eaf7ff","left",700);
  text(c,`🎣 ${RODS[S.rod].name}   🪱 ${BAITS[S.bait].name} ×${S.baitStock[S.bait]}`,238,55,15,"#bfe3f5","left",600);
  text(c,`🪙 ${S.coins}`,PANEL_X-30,32,21,"#ffd166","right",900);
  text(c,`🐟 caught ${S.stats.catch} · log worth ${logWorth()}${S.mode===1?` · score ${S.score}`:""}`,
    PANEL_X-30,56,15,"#eaf7ff","right",700);
  if(S.message&&S.screen!=="menu"){
    c.fillStyle="rgba(6,30,44,0.82)"; rr(c,54,690,PANEL_X-108,26,9); c.fill();
    text(c,S.message,PANEL_X/2,703,15.5,"#ffffff","center",700);
  }
}
const TABS=[["log","1 Log"],["shop","2 Shop"],["journal","3 Journal"],["quests","4 Quests"],["spots","5 Waters"]];
function drawPanel(c){
  c.fillStyle="#0d2b3e"; c.fillRect(PANEL_X,0,W-PANEL_X,H);
  c.fillStyle="#123a52"; c.fillRect(PANEL_X,0,4,H);
  TABS.forEach(([id,label],i)=>{
    const x=PANEL_X+12+i*76;
    c.fillStyle=S.tab===id?"#ffd166":"#1d4e68"; rr(c,x,12,70,34,9); c.fill();
    text(c,label,x+35,29,14.5,S.tab===id?"#17324a":"#dff3ff","center",800);
  });
  const x=PANEL_X+20,w=W-PANEL_X-40;
  if(S.tab==="log") panelLog(c,x,w);
  if(S.tab==="shop") panelShop(c,x,w);
  if(S.tab==="journal") panelJournal(c,x,w);
  if(S.tab==="quests") panelQuests(c,x,w);
  if(S.tab==="spots") panelSpots(c,x,w);
  text(c,"SPACE cast/hook/reel · ←→ aim · A/D lean",PANEL_X+(W-PANEL_X)/2,700,13.5,"#8fb8cc","center",600);
}
function panelTitle(c,x,title,sub){
  text(c,title,x,76,25,"#ffd166","left",900);
  text(c,sub,x,102,14.5,"#a9cbdd","left",600);
}
function panelLog(c,x,w){
  panelTitle(c,x,"Catch Log",`${S.stats.catch} caught all-time · ${Object.keys(S.journal).length}/36 species found`);
  if(!S.log.length) text(c,"No fish in the bucket yet.\nCast into the water!",x,150,17,"#dff3ff");
  S.log.slice(0,9).forEach((e,i)=>{
    const y=132+i*46;
    c.fillStyle=i%2?"#123a52":"#16425e"; rr(c,x,y,w,40,9); c.fill();
    c.fillStyle=RARITY_COLOR[e.rarity]; c.beginPath(); c.arc(x+18,y+20,7,0,7); c.fill();
    text(c,`${e.name}${e.perfect?" ★":""}`,x+34,y+15,16.5,"#ffffff","left",800);
    text(c,`${e.kg} kg · ${e.spot}`,x+34,y+31,12.5,"#a9cbdd");
    text(c,`${e.value} 🪙`,x+w-12,y+20,16,"#ffd166","right",800);
  });
  const sy=132+Math.max(5,S.log.slice(0,9).length)*46+14;
  c.fillStyle="#123a52"; rr(c,x,sy,w,118,11); c.fill();
  text(c,"THE DAY SO FAR",x+14,sy+22,15,"#ffd166","left",900);
  text(c,`Species ${Object.keys(S.journal).length}/36 · Rare+ ${S.stats.rare} · Perfect hooks ${S.stats.perfect}`,x+14,sy+48,14.5,"#eaf7ff");
  text(c,`Heaviest ${S.stats.heavy} kg · Waters fished ${Object.keys(S.stats.spots).length}/8`,x+14,sy+72,14.5,"#eaf7ff");
  const nq=QUESTS.find((q,i)=>!S.questsDone[i]);
  text(c,nq?`Next quest: ${nq.name} — ${nq.goal} (+${nq.reward}🪙)`:"All 12 quests done. Cove Master!",x+14,sy+96,14.5,"#a7f3d0");
  const y=132+9*46+8;
  c.fillStyle="#177e70"; rr(c,x,y,w,48,11); c.fill();
  text(c,`SELL ALL — day worth ${logWorth()} coins  [S]`,x+w/2,y+24,17,"#ffffff","center",900);
}
function panelShop(c,x,w){
  panelTitle(c,x,"Dockside Shop",`You have ${S.coins} coins · click a row, or sell fish with S`);
  text(c,"RODS — stronger rod, calmer tension",x,130,15,"#ffd166","left",800);
  RODS.forEach((r,i)=>{
    const y=144+i*38;
    c.fillStyle=S.rod===i?"#2a6a4f":"#16425e"; rr(c,x,y,w,33,8); c.fill();
    text(c,`${S.rod===i?"▶ ":""}${r.name}  ×${r.power}`,x+12,y+17,15.5,"#fff","left",700);
    text(c,S.ownedRods[i]?(S.rod===i?"equipped":"equip"):`${r.cost} 🪙`,x+w-12,y+17,15,"#ffd166","right",800);
  });
  const by=144+8*38+16;
  text(c,"BAIT — 5 per pack, rarer fish bite",x,by,15,"#ffd166","left",800);
  BAITS.forEach((b,i)=>{
    const y=by+14+i*24;
    if(S.bait===i){ c.fillStyle="#2a6a4f"; rr(c,x,y-10,w,21,6); c.fill(); }
    text(c,`${S.bait===i?"▶ ":""}${b.name} ×${S.baitStock[i]}`,x+10,y+1,14,"#eaf7ff","left",600);
    text(c,`${b.cost} 🪙`,x+w-10,y+1,14,"#ffd166","right",700);
  });
}
function panelJournal(c,x,w){
  panelTitle(c,x,"Species Journal",`${Object.keys(S.journal).length}/36 discovered — every water hides its own`);
  FISH.forEach((f,i)=>{
    const col=i%4,row=Math.floor(i/4),cx=x+col*(w/4),cy=128+row*58;
    const found=S.journal[f.id];
    c.fillStyle=found?"#16425e":"#102f44"; rr(c,cx,cy,w/4-7,52,9); c.fill();
    if(found){ drawFish(c,f,cx+w/8-3,cy+19,0.52,1);
      text(c,f.name.length>15?f.name.slice(0,14)+"…":f.name,cx+w/8-3,cy+41,10,"#eaf7ff","center",700); }
    else text(c,"? ? ?",cx+w/8-3,cy+26,15,"#5d7f93","center",800);
  });
}
function panelQuests(c,x,w){
  panelTitle(c,x,"Quest Board",`${Object.keys(S.questsDone).length}/12 done — rewards pay in coins`);
  QUESTS.forEach((q,i)=>{
    const y=124+i*46,done=S.questsDone[i],prog=Math.min(q.need,questProgress(q));
    c.fillStyle=done?"#1e5631":"#16425e"; rr(c,x,y,w,40,9); c.fill();
    text(c,`${done?"✓":"○"} ${q.name}`,x+12,y+14,16,"#ffffff","left",800);
    text(c,q.goal,x+12,y+30,12.5,"#a9cbdd");
    text(c,`${prog}/${q.need} · +${q.reward}🪙`,x+w-12,y+20,14,"#ffd166","right",800);
  });
}
function panelSpots(c,x,w){
  panelTitle(c,x,"Eight Waters","Click a water to travel — each hides 4–5 species");
  SPOTS.forEach((s,i)=>{
    const y=124+i*62;
    c.fillStyle=S.spot===i?"#2a6a4f":"#16425e"; rr(c,x,y,w,54,10); c.fill();
    const grad=c.createLinearGradient(x,y,x+70,y);
    grad.addColorStop(0,s.sky[0]); grad.addColorStop(1,s.water[0]);
    c.fillStyle=grad; rr(c,x+8,y+8,62,38,8); c.fill();
    text(c,`${S.spot===i?"▶ ":""}${s.name}`,x+84,y+19,17,"#ffffff","left",800);
    text(c,s.sub,x+84,y+39,13,"#a9cbdd");
    const found=FISH.filter(f=>f.spot===i&&S.journal[f.id]).length;
    const total=FISH.filter(f=>f.spot===i).length;
    text(c,`${found}/${total} 🐟`,x+w-12,y+27,14,"#ffd166","right",800);
  });
}
function drawMenu(c){
  c.fillStyle="rgba(4,24,38,0.62)"; c.fillRect(0,0,PANEL_X,H);
  text(c,"KANCIL COVE",PANEL_X/2,118,64,"#ffd166","center",900);
  text(c,"36 fish · 8 waters · 12 quests · 4 modes",PANEL_X/2,162,24,"#ffffff","center",800);
  text(c,"Cast, hook on the !, and win the tension fight.",PANEL_X/2,196,18,"#cfe8ff","center",600);
  MODES.forEach((m,i)=>{
    const x=92+i*196,y=248;
    c.fillStyle=S.mode===i?"#ffd166":"rgba(13,43,62,0.94)"; rr(c,x,y,182,150,16); c.fill();
    c.strokeStyle="#ffd166"; c.lineWidth=S.mode===i?4:2; rr(c,x,y,182,150,16); c.stroke();
    text(c,`${i+1}`,x+91,y+30,26,S.mode===i?"#17324a":"#ffd166","center",900);
    text(c,m.name,x+91,y+66,19,S.mode===i?"#17324a":"#ffffff","center",900);
    wrap(c,m.desc,x+91,y+102,162,13.5,S.mode===i?"#33566e":"#a9cbdd");
  });
  c.fillStyle="#177e70"; rr(c,PANEL_X/2-170,448,340,58,15); c.fill();
  text(c,"▶  START FISHING  (Enter)",PANEL_X/2,477,23,"#ffffff","center",900);
  text(c,"Hold SPACE to charge a cast · release to throw · SPACE on the ! to hook",PANEL_X/2,544,16,"#eaf7ff","center",700);
  text(c,"Hold SPACE to reel in the green · A/D lean · 1–5 panels · S sell · Q/E bait",PANEL_X/2,572,16,"#eaf7ff","center",700);
  text(c,"Sell the day's catch at the dockside shop. Legends are out there.",PANEL_X/2,606,15,"#ffd166","center",700);
}
function wrap(c,s,x,y,maxW,size,color){
  c.font=`600 ${size}px system-ui`; const words=s.split(" "); let line="",yy=y;
  words.forEach(wd=>{ if(c.measureText(line+" "+wd).width>maxW){
      text(c,line,x,yy,size,color,"center",600); line=wd; yy+=18; }
    else line=line?line+" "+wd:wd; });
  text(c,line,x,yy,size,color,"center",600);
}
