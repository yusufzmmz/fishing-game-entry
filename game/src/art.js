// Kancil Cove — all art drawn in code: fish, angler, dock, water life.
export function rr(c,x,y,w,h,r){ c.beginPath(); c.roundRect(x,y,w,h,r); }
export function text(c,s,x,y,size=16,color="#fff",align="left",weight=700){
  c.fillStyle=color; c.font=`${weight} ${size}px system-ui, sans-serif`;
  c.textAlign=align; c.textBaseline="middle"; c.fillText(s,x,y);
}
export function drawFish(c,f,x,y,scale=1,flip=1,alpha=1){
  c.save(); c.translate(x,y); c.scale(flip*scale,scale); c.globalAlpha=alpha;
  const L=64, H=26;
  if(f.pattern==="glow"){ const g=c.createRadialGradient(0,0,2,0,0,52);
    g.addColorStop(0,"rgba(255,230,150,0.55)"); g.addColorStop(1,"rgba(255,230,150,0)");
    c.fillStyle=g; c.beginPath(); c.arc(0,0,52,0,7); c.fill(); }
  c.fillStyle=f.color;
  c.beginPath(); c.moveTo(-L/2,0);
  c.quadraticCurveTo(-L/6,-H/2,L/3,-H/3);
  c.quadraticCurveTo(L/2,0,L/3,H/3);
  c.quadraticCurveTo(-L/6,H/2,-L/2,0); c.fill();
  c.beginPath(); c.moveTo(-L/2+4,0); c.lineTo(-L/2-18,-15); c.lineTo(-L/2-14,0);
  c.lineTo(-L/2-18,15); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-4,-H/3); c.quadraticCurveTo(8,-H/2-9,20,-H/3); c.closePath(); c.fill();
  c.fillStyle="rgba(255,255,255,0.35)";
  c.beginPath(); c.ellipse(6,5,20,7,0,0,7); c.fill();
  if(f.pattern==="stripe"){ c.fillStyle="rgba(0,0,0,0.28)";
    [-14,0,14].forEach(dx=>{ c.beginPath(); c.ellipse(dx,0,4,11,0.25,0,7); c.fill(); }); }
  if(f.pattern==="spots"){ c.fillStyle="rgba(255,255,255,0.55)";
    [[-16,-5],[0,4],[14,-4],[6,-8],[-6,7]].forEach(([dx,dy])=>{
      c.beginPath(); c.arc(dx,dy,3.2,0,7); c.fill(); }); }
  if(f.pattern==="glow"){ c.fillStyle="#fff3b0";
    c.beginPath(); c.arc(16,-3,4,0,7); c.fill(); }
  c.fillStyle="#10222e"; c.beginPath(); c.arc(22,-3,3.4,0,7); c.fill();
  c.fillStyle="#fff"; c.beginPath(); c.arc(23,-4,1.2,0,7); c.fill();
  c.strokeStyle="rgba(0,0,0,0.35)"; c.lineWidth=2;
  c.beginPath(); c.arc(28,3,5,0.4,2.2); c.stroke();
  c.restore();
}
export function drawAngler(c,x,y,t,lean=0,reeling=false){
  c.save(); c.translate(x,y); c.rotate(lean*0.08);
  // tail + legs
  c.strokeStyle="#8a5a3b"; c.lineWidth=7; c.lineCap="round";
  c.beginPath(); c.moveTo(-8,-38); c.quadraticCurveTo(-34,-30,-38,-52+Math.sin(t*3)*4); c.stroke();
  c.lineWidth=9; c.strokeStyle="#5b4636";
  c.beginPath(); c.moveTo(-4,-34); c.lineTo(-10,0); c.moveTo(8,-34); c.lineTo(16,0); c.stroke();
  // body: teal vest
  c.fillStyle="#177e70"; rr(c,-17,-82,36,52,13); c.fill();
  c.fillStyle="#ffd166"; rr(c,-17,-52,36,9,4); c.fill();
  c.fillStyle="#f4a261"; rr(c,-3,-82,9,30,4); c.fill();
  // head: little mousedeer with long snout + ears
  c.fillStyle="#b07d4f"; c.beginPath(); c.ellipse(4,-98,17,15,0,0,7); c.fill();
  c.beginPath(); c.ellipse(22,-93,13,7,0.15,0,7); c.fill();
  c.beginPath(); c.ellipse(-6,-116,6,12,-0.4,0,7); c.fill();
  c.beginPath(); c.ellipse(8,-118,6,12,0.3,0,7); c.fill();
  c.fillStyle="#e8b48a";
  c.beginPath(); c.ellipse(-6,-116,3,7,-0.4,0,7); c.fill();
  c.beginPath(); c.ellipse(8,-118,3,7,0.3,0,7); c.fill();
  // straw hat
  c.fillStyle="#e9c46a"; c.beginPath(); c.ellipse(4,-110,27,7,0,0,7); c.fill();
  c.beginPath(); c.ellipse(4,-114,15,8,0,Math.PI,0); c.fill();
  c.fillStyle="#e76f51"; rr(c,-11,-116,30,5,2); c.fill();
  // eye + nose
  c.fillStyle="#1d1d1d"; c.beginPath(); c.arc(12,-99,2.6,0,7); c.fill();
  c.beginPath(); c.arc(34,-95,3,0,7); c.fill();
  // arms to rod grip
  c.strokeStyle="#8a5a3b"; c.lineWidth=8;
  c.beginPath(); c.moveTo(10,-72); c.lineTo(38,-62); c.stroke();
  c.beginPath(); c.moveTo(6,-60); c.lineTo(reeling?30+Math.sin(t*18)*4:28,-48); c.stroke();
  c.restore();
  return {handX:x+38, handY:y-62};
}
export function drawDock(c,x,y,w){
  c.fillStyle="#7a4a2b";
  for(let i=0;i<7;i++){ rr(c,x+i*(w/7),y,w/7-4,14,3); c.fill(); }
  c.fillStyle="#5d3720";
  [0.08,0.5,0.92].forEach(p=>c.fillRect(x+w*p,y+8,13,86));
  c.fillStyle="rgba(255,255,255,0.18)";
  for(let i=0;i<7;i++) c.fillRect(x+i*(w/7),y,w/7-4,3);
  // bucket + lantern post
  c.fillStyle="#4361ee"; rr(c,x+18,y-30,34,30,5); c.fill();
  c.fillStyle="#90caf9"; rr(c,x+18,y-30,34,8,4); c.fill();
  c.fillStyle="#3a2a1c"; c.fillRect(x+w-26,y-96,7,96);
  const g=c.createRadialGradient(x+w-22,y-104,2,x+w-22,y-104,52);
  g.addColorStop(0,"rgba(255,209,102,0.8)"); g.addColorStop(1,"rgba(255,209,102,0)");
  c.fillStyle=g; c.beginPath(); c.arc(x+w-22,y-104,52,0,7); c.fill();
  c.fillStyle="#ffd166"; rr(c,x+w-34,y-118,24,28,6); c.fill();
  c.strokeStyle="#3a2a1c"; c.lineWidth=3; rr(c,x+w-34,y-118,24,28,6); c.stroke();
}
export function splash(parts,x,y,n=16,color="#dff6ff"){
  for(let i=0;i<n;i++) parts.push({x,y,vx:(Math.random()-0.5)*260,vy:-60-Math.random()*220,
    life:0.5+Math.random()*0.5,max:1,color,r:2+Math.random()*3.5});
}
