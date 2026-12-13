// Kancil Cove — synthesized WebAudio: plips, splashes, reel clicks, fanfares.
let ctx=null;
function ac(){ if(!ctx){ try{ ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} }
  if(ctx&&ctx.state==="suspended") ctx.resume(); return ctx; }
function tone(f,dur,type="sine",vol=0.12,slide=0){
  const c=ac(); if(!c) return;
  const o=c.createOscillator(), g=c.createGain();
  o.type=type; o.frequency.value=f;
  if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),c.currentTime+dur);
  g.gain.setValueAtTime(vol,c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+dur);
  o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime+dur);
}
function noise(dur,vol=0.15,freq=900){
  const c=ac(); if(!c) return;
  const len=c.sampleRate*dur, buf=c.createBuffer(1,len,c.sampleRate), d=buf.getChannelData(0);
  for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*(1-i/len);
  const src=c.createBufferSource(); src.buffer=buf;
  const f=c.createBiquadFilter(); f.type="lowpass"; f.frequency.value=freq;
  const g=c.createGain(); g.gain.value=vol;
  src.connect(f).connect(g).connect(c.destination); src.start();
}
export const sfx = {
  cast(){ noise(0.25,0.08,1800); tone(520,0.18,"sine",0.05,320); },
  splash(){ noise(0.35,0.2,700); tone(220,0.2,"sine",0.08,-120); },
  nibble(){ tone(880,0.07,"triangle",0.08); },
  bite(){ tone(1320,0.12,"square",0.07); setTimeout(()=>tone(1760,0.16,"square",0.07),90); },
  reel(){ tone(1500+Math.random()*500,0.03,"square",0.025); },
  snap(){ noise(0.12,0.25,3000); tone(180,0.3,"sawtooth",0.1,-100); },
  catch(rare=0){ [523,659,784,1046].slice(0,3+rare).forEach((f,i)=>setTimeout(()=>tone(f,0.22,"triangle",0.12),i*95)); noise(0.4,0.12,900); },
  coin(){ tone(1568,0.09,"square",0.06); setTimeout(()=>tone(2093,0.14,"square",0.06),70); },
  quest(){ [784,988,1175,1568].forEach((f,i)=>setTimeout(()=>tone(f,0.2,"triangle",0.1),i*80)); },
  click(){ tone(700,0.05,"triangle",0.06); },
};
