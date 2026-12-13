// Kancil Cove — game state, seeded random, save/load.
import { FISH } from "./data-fish.js";
import { SPOTS, BAITS, RODS, QUESTS, MODES, WEATHERS } from "./data-world.js";
export { FISH, SPOTS, BAITS, RODS, QUESTS, MODES, WEATHERS };

let seed = 7;
export function setSeed(n){ seed = (n>>>0) || 7; }
export function rnd(){ seed = (seed*1664525 + 1013904223)>>>0; return seed/4294967296; }
export function pick(a){ return a[Math.floor(rnd()*a.length)]; }

export function newState(){
  return {
    screen:"menu", mode:0, spot:0, weather:0, tab:"log",
    coins:120, rod:0, ownedRods:[true,false,false,false,false,false,false,false],
    bait:1, baitStock:[9,9,4,2,0,3,0,0,0,0],
    clock:6*60, day:1, tourney:90, score:0,
    phase:"aim", aim:0.55, power:0, chargeDir:1,
    bobber:{x:0,y:0,vx:0,vy:0}, waitT:0, biteT:0, nibbles:0,
    fight:null, caught:null, callout:"", calloutT:0, banner:"",
    log:[], journal:{}, stats:{catch:0,rare:0,perfect:0,earn:0,night:0,legend:0,heavy:0,spots:{},tourneyBest:0},
    questsDone:{}, particles:[], ripples:[], floaters:[], t:0, message:"Hold SPACE to cast. Release to throw!",
  };
}
export let S = newState();
export function resetState(){ S = newState(); return S; }

export function questProgress(q){
  const st=S.stats;
  if(q.kind==="catch") return st.catch;
  if(q.kind==="heavy") return st.heavy>=q.need?q.need:st.heavy;
  if(q.kind==="rare") return st.rare;
  if(q.kind==="spots") return Object.keys(st.spots).length;
  if(q.kind==="species") return Object.keys(S.journal).length;
  if(q.kind==="perfect") return st.perfect;
  if(q.kind==="earn") return st.earn;
  if(q.kind==="night") return st.night;
  if(q.kind==="legend") return st.legend;
  if(q.kind==="tourney") return st.tourneyBest;
  return 0;
}
export function checkQuests(){
  const newly=[];
  QUESTS.forEach((q,i)=>{
    if(!S.questsDone[i] && questProgress(q)>=q.need){
      S.questsDone[i]=true; S.coins+=q.reward; newly.push(q);
    }
  });
  return newly;
}
export function logWorth(){ return S.log.reduce((a,c)=>a+c.value,0); }
export function save(){
  try{ localStorage.setItem("kancil-cove", JSON.stringify({
    coins:S.coins, rod:S.rod, ownedRods:S.ownedRods, baitStock:S.baitStock,
    journal:S.journal, stats:S.stats, questsDone:S.questsDone, day:S.day })); }catch(e){}
}
export function load(){
  try{ const d=JSON.parse(localStorage.getItem("kancil-cove")||"null");
    if(d) Object.assign(S,d); }catch(e){}
}
