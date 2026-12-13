// Kancil Cove — boot, input (keyboard + mouse), clock, modes, screenshot setups.
import { S, resetState, setSeed, load, save, BAITS, RODS, SPOTS, WEATHERS } from "./state.js";
import { draw, W, H, PANEL_X } from "./render.js";
import { startCharge, releaseCast, hook, setReel, setLean, sellAll, buyBait, buyRod, callout, updateFishing, WATER_Y } from "./mechanics.js";
import { sfx } from "./audio.js";

const canvas=document.createElement("canvas");
canvas.width=W; canvas.height=H;
document.getElementById("app").appendChild(canvas);
const c=canvas.getContext("2d");
load();

const keys={};
function startMode(m){
  S.mode=m; S.screen="play"; S.phase="aim"; S.fight=null; S.caught=null;
  if(m===2){ S.spot=6; S.message="Night Lantern: glow-fish bite twice as often. Hold SPACE to cast!"; }
  if(m===1){ S.tourney=90; S.score=0; S.message="Tournament! 90 seconds — cast fast, reel in the green!"; }
  if(m===0){ S.clock=6*60; S.message="Day Trip: fish until 20:00, then sell the day. Hold SPACE to cast!"; }
  if(m===3){ S.tab="quests"; S.message="Quest Board: pick a quest, then cast. Hold SPACE!"; }
  sfx.click();
}
addEventListener("keydown",e=>{
  if(e.repeat) { keys[e.key.toLowerCase()]=true; return; }
  keys[e.key.toLowerCase()]=true;
  const k=e.key.toLowerCase();
  if(S.screen==="menu"){
    if(["1","2","3","4"].includes(k)) S.mode=+k-1;
    if(k==="enter"||k===" ") startMode(S.mode);
    return;
  }
  if(k===" "){
    e.preventDefault();
    if(S.phase==="aim"||S.phase==="caught"){ S.caught=null; startCharge(); }
    else if(S.phase==="bite"||S.phase==="waiting") hook();
    else if(S.phase==="fight") setReel(true);
  }
  if(k==="arrowleft") S.aim=Math.max(0,S.aim-0.07);
  if(k==="arrowright") S.aim=Math.min(1,S.aim+0.07);
  if(k==="a") setLean(-1);
  if(k==="d") setLean(1);
  const tabs=["log","shop","journal","quests","spots"];
  if(["1","2","3","4","5"].includes(k)) S.tab=tabs[+k-1];
  if(k==="s") sellAll();
  if(k==="q"||k==="e"){
    S.bait=(S.bait+(k==="e"?1:BAITS.length-1))%BAITS.length;
    S.message=`Bait: ${BAITS[S.bait].name} ×${S.baitStock[S.bait]} — ${BAITS[S.bait].desc}`;
    sfx.click();
  }
  if(k==="m"){ S.screen="menu"; }
});
addEventListener("keyup",e=>{
  const k=e.key.toLowerCase(); keys[k]=false;
  if(k===" "){
    if(S.phase==="charging") releaseCast();
    setReel(false);
  }
  if(k==="a"||k==="d") setLean(keys["a"]?-1:keys["d"]?1:0);
});
canvas.addEventListener("mousedown",e=>{
  const r=canvas.getBoundingClientRect();
  const x=(e.clientX-r.left)*W/r.width, y=(e.clientY-r.top)*H/r.height;
  if(S.screen==="menu"){
    if(x<PANEL_X){
      for(let i=0;i<4;i++) if(x>92+i*196&&x<92+i*196+182&&y>248&&y<398){ S.mode=i; sfx.click(); return; }
      if(y>448&&y<506&&x>PANEL_X/2-170&&x<PANEL_X/2+170) startMode(S.mode);
    }
    return;
  }
  if(x>=PANEL_X){
    const tabs=["log","shop","journal","quests","spots"];
    tabs.forEach((t,i)=>{ if(x>PANEL_X+12+i*76&&x<PANEL_X+82+i*76&&y>12&&y<46) S.tab=t; });
    const px=PANEL_X+20, pw=W-PANEL_X-40;
    if(S.tab==="log"&&y>132+9*46+8&&y<132+9*46+56) sellAll();
    if(S.tab==="shop"){
      RODS.forEach((rod,i)=>{ const ry=144+i*38; if(y>ry&&y<ry+33) buyRod(i); });
      const by=144+8*38+16;
      BAITS.forEach((b,i)=>{ const ry=by+14+i*24; if(y>ry-10&&y<ry+11) buyBait(i); });
    }
    if(S.tab==="spots") SPOTS.forEach((s,i)=>{ const ry=124+i*62;
      if(y>ry&&y<ry+54&&S.phase!=="fight"){ S.spot=i; S.phase="aim";
        S.message=`${s.name} — ${s.sub}. Hold SPACE to cast!`; sfx.click(); } });
    return;
  }
  // click water: aim there; click scene: cast / hook / reel
  if(y>WATER_Y-40) S.aim=Math.max(0,Math.min(1,(x-450)/430));
  if(S.phase==="aim"||S.phase==="caught"){ S.caught=null; startCharge(); }
  else if(S.phase==="bite"||S.phase==="waiting") hook();
  else if(S.phase==="fight") setReel(true);
});
addEventListener("mouseup",()=>{
  if(S.phase==="charging") releaseCast();
  setReel(false);
});

let last=performance.now(), weatherT=50;
function frame(now){
  const dt=Math.min(0.05,(now-last)/1000); last=now;
  if(!window.__shotFrozen){
    S.t+=dt;
    if(S.calloutT>0) S.calloutT-=dt;
    if(S.screen==="play"){
      weatherT-=dt;
      if(weatherT<=0){ weatherT=45+Math.random()*40;
        S.weather=Math.floor(Math.random()*WEATHERS.length);
        S.message=`Weather turns ${WEATHERS[S.weather].name} — bite rate changes!`; }
      if(S.mode===0){ S.clock+=dt*2.2;
        if(S.clock>=20*60){ S.day++; S.clock=6*60;
          S.banner=`Day ${S.day-1} done — sell your catch! Day ${S.day} begins.`;
          setTimeout(()=>S.banner="",6000); save(); } }
      if(S.mode===1&&S.tourney>0){ S.tourney-=dt;
        if(S.tourney<=0){ S.tourney=0;
          if(S.score>S.stats.tourneyBest) S.stats.tourneyBest=S.score;
          callout(`TIME! SCORE ${S.score}`);
          S.message=`Tournament over — score ${S.score}. Press M for modes, or keep fishing.`;
          save(); } }
      updateFishing(dt);
    }
    S.particles=S.particles.filter(p=>{ p.life-=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=520*dt; return p.life>0; });
    S.ripples=S.ripples.filter(r=>{ r.r+=dt*46; r.a-=dt*0.7; return r.a>0; });
  }
  draw(c);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- deterministic screenshot setups: real states, seeded ----
function shotSetup(kind){
  resetState(); setSeed(11); window.__shotFrozen=true;
  if(kind==="cover"){
    Object.assign(S,{screen:"play",mode:0,spot:2,weather:4,tab:"log",coins:486,rod:3,
      ownedRods:[true,true,true,true,false,false,false,false],bait:6,
      baitStock:[9,12,4,7,3,3,6,2,1,0],clock:17*60+24,phase:"fight",t:4.2});
    S.stats.catch=17; S.stats.rare=5; S.stats.perfect=4; S.stats.heavy=3.35; S.stats.spots={0:1,1:1,2:1,3:1}; S.questsDone={0:true,1:true,2:true};
    S.journal={0:3,1:2,4:1,5:2,10:2,12:1,13:1,15:1,17:2,20:1,24:1,28:1};
    S.log=[
      {name:"Pearl Oysterfish",kg:1.42,value:93,rarity:2,spot:"Coral Shallows",perfect:true},
      {name:"Kelp Runner",kg:2.61,value:50,rarity:1,spot:"Coral Shallows"},
      {name:"Coral Snapper",kg:1.98,value:42,rarity:1,spot:"Coral Shallows"},
      {name:"Storm Mackerel",kg:3.35,value:79,rarity:2,spot:"Coral Shallows"},
      {name:"Tidepool Blenny",kg:0.51,value:13,rarity:0,spot:"Coral Shallows"}];
    S.fight={fish:{name:"Storm Mackerel",color:"#4361ee",pattern:"stripe",fight:5,kg:2.8,price:66,rarity:2},
      kg:3.35,dist:430,stamina:41,maxStamina:95,tension:0.62,dir:1,dirT:1,perfect:true,
      surge:0.4,x:570,y:WATER_Y-24,leap:0.62};
    S.callout="PERFECT HOOK!"; S.calloutT=1.5;
    S.message="Hold SPACE to reel — keep tension in the GREEN. A/D to lean with the fish!";
  }
  if(kind==="caught"){
    Object.assign(S,{screen:"play",mode:0,spot:3,weather:4,tab:"log",coins:612,rod:4,
      ownedRods:[true,true,true,true,true,false,false,false],bait:7,
      baitStock:[9,12,4,7,3,3,6,5,1,0],clock:18*60+5,phase:"caught",t:2.6});
    S.stats.catch=23; S.stats.rare=8; S.stats.perfect=6; S.stats.heavy=3.84; S.stats.spots={0:1,1:1,2:1,3:1,6:1}; S.questsDone={0:true,1:true,2:true,3:true,4:true}; S.journal={0:2,5:1,10:2,13:1,15:1,16:1,17:3,18:2,20:1,24:1,28:2,32:1};
    S.log=[
      {name:"Golden Koi",kg:3.84,value:270,rarity:3,spot:"Lotus Pond",perfect:true},
      {name:"Lotus Carp",kg:2.75,value:55,rarity:1,spot:"Lotus Pond"},
      {name:"Jade Loach",kg:0.94,value:75,rarity:2,spot:"Lotus Pond"},
      {name:"Ink Koi",kg:2.41,value:88,rarity:2,spot:"Lotus Pond"}];
    S.caught={name:"Golden Koi",kg:3.84,value:270,rarity:3,perfect:true,
      fish:{name:"Golden Koi",color:"#ffb703",pattern:"spots",flavor:"The pond keeper's pride."}};
    S.callout="CAUGHT! +270 coins of fish"; S.calloutT=1.5;
    S.banner="QUEST DONE: Rare Air (+140 coins)";
    S.message="Golden Koi — 3.84 kg. Counted in your log (#23). SPACE to cast again.";
  }
  if(kind==="shop"){
    Object.assign(S,{screen:"play",mode:3,spot:0,weather:0,tab:"shop",coins:486,rod:3,
      ownedRods:[true,true,true,true,false,false,false,false],bait:6,
      baitStock:[9,12,4,7,3,3,6,2,1,0],clock:10*60+30,phase:"bite",t:1.8});
    S.stats.catch=17; S.bobber={x:640,y:WATER_Y+8}; S.biteT=0.7;
    S.callout=""; S.message="!! BITE !! SPACE to hook!";
  }
  if(kind==="night"){
    Object.assign(S,{screen:"play",mode:2,spot:6,weather:3,tab:"journal",coins:940,rod:5,
      ownedRods:[true,true,true,true,true,true,false,false],bait:4,
      baitStock:[9,12,4,7,8,3,6,2,1,0],clock:21*60+40,phase:"fight",t:5.1});
    S.stats.catch=31; S.stats.night=6;
    S.journal={0:2,1:1,4:3,5:1,10:2,12:1,13:1,15:1,17:2,18:1,20:1,24:1,28:2,29:1,30:1,32:1,33:2,34:1};
    S.log=[{name:"Starlight Squid",kg:2.44,value:227,rarity:3,spot:"Moonlit Bay",perfect:true},
      {name:"Moon Jellyfish",kg:1.51,value:91,rarity:2,spot:"Moonlit Bay"}];
    S.fight={fish:{name:"Lantern Angler",color:"#f72585",pattern:"glow",fight:8,kg:3.9,price:540,rarity:4},
      kg:4.62,dist:390,stamina:58,maxStamina:130,tension:0.74,dir:-1,dirT:1,perfect:false,
      surge:0.6,x:510,y:WATER_Y-38,leap:0.5};
    S.callout="LANTERN ANGLER SURGES!"; S.calloutT=1.5;
    S.message="A LEGENDARY on the line! Ease off in the red — reel in the green!";
  }
  if(kind==="menu"){
    Object.assign(S,{screen:"menu",mode:0,spot:2,weather:4,tab:"quests",coins:486,t:3.3});
    S.stats.catch=17; S.stats.heavy=3.35; S.stats.rare=5; S.stats.perfect=2; S.stats.spots={0:1,2:1,3:1}; S.journal={0:3,4:1,5:2,10:2,13:1,15:1,17:2,28:1};
    S.questsDone={0:true,2:true,3:true};
  }
}
const shot=new URLSearchParams(location.search).get("shot");
if(shot) shotSetup(shot);
window.__kancil={S,startMode};
