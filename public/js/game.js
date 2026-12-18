/* Game roket: dijalankan di halaman /rockets/:id/fly. Konfigurasi dari server ada di window.GAME. */
(function(){
var CFG=window.GAME,name=CFG.astronaut,col=CFG.colors,rocket={twr:CFG.twr,dv:CFG.dv,hp:CFG.hp},REQ=12000;
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s).replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
/* planets */
var P=[
 {n:'Bumi',r:300,hi:'#a9d8ff',c:'#2d6fd1',lo:'#081a42',land:1},
 {n:'Bulan',r:110,hi:'#f2f2f4',c:'#aeb0b8',lo:'#40424c',cr:1},
 {n:'Mars',r:125,hi:'#f4a982',c:'#c1502e',lo:'#3d150d',cap:1},
 {n:'Jupiter',r:195,hi:'#f6e1be',c:'#c99a63',lo:'#40291a',band:'rgba(130,70,30,.28)'},
 {n:'Saturnus',r:150,hi:'#f8e9b8',c:'#d2b36f',lo:'#43381d',band:'rgba(150,110,50,.18)',ring:1},
 {n:'Uranus',r:135,hi:'#d4f7fa',c:'#7fd6e0',lo:'#1a4a54'},
 {n:'Neptunus',r:135,hi:'#9bb8ff',c:'#3f5fe0',lo:'#0c1856',band:'rgba(255,255,255,.1)'},
 {n:'Pluto',r:95,hi:'#f2e4d6',c:'#b89c88',lo:'#3a2c24',cr:1}];
var CR=[[-.3,-.25,.15],[.28,.12,.1],[-.1,.42,.12],[.42,-.4,.07],[-.52,.2,.06],[.05,-.5,.08]];
function planet(c,x,y,r,p){
  if(p.ring){c.strokeStyle='rgba(210,185,120,.75)';c.lineWidth=r*.22;c.beginPath();c.ellipse(x,y,r*1.65,r*.38,-.25,0,7);c.stroke()}
  c.save();c.shadowColor=p.c;c.shadowBlur=r*.25;
  var g=c.createRadialGradient(x-r*.4,y-r*.4,r*.1,x,y,r*1.05);g.addColorStop(0,p.hi);g.addColorStop(.5,p.c);g.addColorStop(1,p.lo);
  c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.restore();
  c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();
  if(p.band)for(var k=-5;k<=5;k++){c.fillStyle=p.band;c.fillRect(x-r,y+k*r*.2,r*2,r*.08)}
  if(p.cr)CR.forEach(function(q){c.fillStyle='rgba(0,0,0,.16)';c.beginPath();c.arc(x+q[0]*r,y+q[1]*r,q[2]*r,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=2;c.stroke()});
  if(p.land){c.fillStyle='rgba(70,150,80,.7)';[[-.3,-.2,.3,.16],[.35,.2,.25,.2],[-.1,.5,.2,.1]].forEach(function(q){c.beginPath();c.ellipse(x+q[0]*r,y+q[1]*r,q[2]*r,q[3]*r,.5,0,7);c.fill()});c.fillStyle='rgba(255,255,255,.35)';c.fillRect(x-r,y-r*.1,r*2,r*.05)}
  if(p.cap){c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.ellipse(x,y-r*.95,r*.35,r*.15,0,0,7);c.fill()}
  var t=c.createRadialGradient(x-r*.5,y-r*.5,r*.6,x,y,r*1.15);t.addColorStop(0,'rgba(0,0,0,0)');t.addColorStop(1,'rgba(0,0,10,.55)');c.fillStyle=t;c.fillRect(x-r,y-r,r*2,r*2);
  c.restore();
  if(p.ring){c.strokeStyle='rgba(225,200,135,.9)';c.lineWidth=r*.22;c.beginPath();c.ellipse(x,y,r*1.65,r*.38,-.25,0,Math.PI);c.stroke()}
}

/* sound */
var AC=null;
function ding(){if(!AC)return;var t=AC.currentTime;[[1318,.32],[1976,.16],[2637,.07]].forEach(function(q){var o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=q[0];g.gain.setValueAtTime(q[1],t);g.gain.exponentialRampToValueAtTime(.0001,t+1.8);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+1.9)})}

function alarm(){if(!AC)return;var t=AC.currentTime;[0,.25,.5].forEach(function(o){var s=AC.createOscillator(),g=AC.createGain();s.type='square';s.frequency.value=700;g.gain.setValueAtTime(.08,t+o);g.gain.exponentialRampToValueAtTime(.0001,t+o+.2);s.connect(g);g.connect(AC.destination);s.start(t+o);s.stop(t+o+.22)})}
/* game */
var cv=$('cv'),ctx=cv.getContext('2d'),W=420,H=700,keys={},st=null,raf=0,last=0,acc=0,stars=[];
var TR=11,FL=6,LEN=TR+FL,N=7,TOTAL=LEN*N;
for(var i=0;i<80;i++)stars.push({x:Math.random()*W,y:Math.random()*H,s:Math.random()*1.6+.4});
function startGame(){
  try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}
  st={x:W/2,hp:rocket.hp,hpMax:rocket.hp,t:0,rocks:[],over:false,hit:0,belled:{},evDone:{},ev:null,dvLeft:rocket.dv};acc=0;
  $('end').style.display='none';$('toast').style.display='none';$('start').style.display='none';
  last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
}
$('go').onclick=startGame;
$('e-b1').onclick=function(){location.reload()};
$('e-b2').onclick=function(){
  cancelAnimationFrame(raf);
  if(!(st&&st.won)){location.href=CFG.hangarUrl;return}
  $('end').style.display='none';$('toast').style.display='none';warp();
};
function sparkle(c,x,y,r){if(r<1)return;c.save();c.shadowColor='#fff';c.shadowBlur=r*.6;c.fillStyle='#fff';c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+r*.12,y-r*.12,x+r,y);c.quadraticCurveTo(x+r*.12,y+r*.12,x,y+r);c.quadraticCurveTo(x-r*.12,y+r*.12,x-r,y);c.quadraticCurveTo(x-r*.12,y-r*.12,x,y-r);c.fill();c.restore()}
function warp(){
  var t=0,lt=performance.now(),X=W/2,dinged=false;
  try{if(AC){var o=AC.createOscillator(),g0=AC.createGain(),n=AC.currentTime;o.type='sawtooth';o.frequency.setValueAtTime(90,n);o.frequency.exponentialRampToValueAtTime(1800,n+2.4);g0.gain.setValueAtTime(.0001,n);g0.gain.exponentialRampToValueAtTime(.05,n+2.2);g0.gain.exponentialRampToValueAtTime(.0001,n+2.6);o.connect(g0);g0.connect(AC.destination);o.start(n);o.stop(n+2.7)}}catch(e){}
  function f(now){
    var dt=Math.min(.05,(now-lt)/1000);lt=now;t+=dt;
    var c=ctx,g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#04061a');g.addColorStop(1,'#0f1a3f');c.fillStyle=g;c.fillRect(0,0,W,H);
    var sp=1+Math.pow(t,3)*4;c.strokeStyle='#fff';c.lineCap='round';
    stars.forEach(function(s){var v=s.s*90*sp,len=Math.min(320,v*.05+s.s*2);s.y+=v*dt;if(s.y-len>H)s.y=-len*Math.random();c.globalAlpha=.35+s.s/3;c.lineWidth=s.s;c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.x,s.y-len);c.stroke()});
    c.globalAlpha=1;
    var ry=(H-90)-t*t*95;
    if(ry>25)drawRocket(c,X+(t>1?(Math.random()-.5)*t*1.5:0),ry,1,true,false,col);
    if(t>2.3&&t<3.1){if(!dinged&&t>2.45){dinged=true;ding()}sparkle(c,X,40,75*Math.sin((t-2.3)/.8*Math.PI))}
    if(t<3.4)requestAnimationFrame(f);else{location.href=CFG.hangarUrl}
  }
  requestAnimationFrame(f);
}
addEventListener('keydown',function(e){keys[e.key]=true;if(e.key.indexOf('Arrow')===0)e.preventDefault()});
addEventListener('keyup',function(e){keys[e.key]=false});
function ptr(e){var r=cv.getBoundingClientRect();if(st)st.x=Math.max(20,Math.min(W-20,(e.clientX-r.left)/r.width*W))}
cv.addEventListener('pointerdown',function(e){cv.setPointerCapture(e.pointerId);ptr(e)});
cv.addEventListener('pointermove',function(e){if(e.buttons||e.pointerType==='touch')ptr(e)});
function toast(h){var t=$('toast');t.innerHTML=h;t.style.display='block';clearTimeout(t._h);t._h=setTimeout(function(){t.style.display='none'},2800)}

function spawn(d){
  var r=9+Math.random()*(12+d*26),n=11,pts=[];
  for(var k=0;k<n;k++)pts.push(.75+Math.random()*.35);
  st.rocks.push({x:r+Math.random()*(W-2*r),y:-r*1.3,r:r,pts:pts,v:95+d*270+Math.random()*70,vx:(Math.random()-.5)*(20+d*170),rot:Math.random()*6,w:(Math.random()-.5)*2.5,cr:[[Math.random()-.5,Math.random()-.5,.2+Math.random()*.15],[Math.random()-.5,Math.random()-.5,.15]]});
}
function loop(now){var dt=Math.min(.05,(now-last)/1000);last=now;update(dt);draw();if(!st.over)raf=requestAnimationFrame(loop)}
function pinfo(){var idx=Math.min(N-1,Math.floor(st.t/LEN)),loc=st.t-idx*LEN,fly=loc>=TR,p=P[idx+1],fp=fly?(loc-TR)/FL:0;
  return{idx:idx,fly:fly,p:p,fp:fp,x:idx%2?W-30:30,y:-p.r+fp*(H+2*p.r)}}
function eventStep(pi,d,dt){
  var loc=st.t-pi.idx*LEN;
  if(!st.ev&&!pi.fly&&pi.idx>=1&&!st.evDone[pi.idx]&&loc>=3.5){st.evDone[pi.idx]=1;st.ev={m:pi.idx%2===1,t0:st.t,acc:0,n:0};alarm()}
  var e=st.ev;if(!e)return;var el=st.t-e.t0;
  if(el>6.6){st.ev=null;return}
  if(el<1.6)return;
  e.acc+=dt;
  if(e.m){if(e.acc>.2){e.acc=0;st.rocks.push({m:1,x:Math.random()*(W+150),y:-20,r:6,v:430+d*150+Math.random()*80,vx:-90,rot:0,w:0,dmg:16,pts:[],cr:[]})}}
  else if(e.acc>1.2&&e.n<4){e.acc=0;e.n++;var r=42+Math.random()*10,pts=[];for(var k=0;k<11;k++)pts.push(.8+Math.random()*.3);
    st.rocks.push({x:r+Math.random()*(W-2*r),y:-r*1.3,r:r,pts:pts,v:320+d*150,vx:(Math.random()-.5)*40,rot:Math.random()*6,w:(Math.random()-.5),dmg:30,cr:[[.2,.1,.25],[-.3,-.2,.2]]})}
}
function update(dt){
  var agi=(150+Math.min(rocket.twr,3)*95)*CFG.agility;
  if(keys.ArrowLeft||keys.a||keys.A)st.x-=agi*dt;
  if(keys.ArrowRight||keys.d||keys.D)st.x+=agi*dt;
  st.x=Math.max(20,Math.min(W-20,st.x));
  st.t+=dt;if(st.t>=TOTAL)return finish(true);
  var d=st.t/TOTAL,pi=pinfo();
  st.dvLeft=rocket.dv-REQ*d;
  if(pi.fly&&!st.belled[pi.idx]&&pi.y>H*.3){st.belled[pi.idx]=1;ding();
    toast('<b>Pencapaian terbuka</b><br>Astronaut '+esc(name)+' melewati '+pi.p.n+'!')}
  eventStep(pi,d,dt);if(!pi.fly&&!st.ev){acc+=dt;var gap=Math.max(.2,1.1-.9*d);
    if(acc>gap){acc=0;spawn(d);if(d>.45&&Math.random()<d-.3)spawn(d)}}
  for(var i=st.rocks.length-1;i>=0;i--){var a=st.rocks[i];a.y+=a.v*dt;a.x+=a.vx*dt;a.rot+=a.w*dt;
    var dx=a.x-st.x,dy=a.y-(H-90);
    if(dx*dx+dy*dy<(a.r*.85+13)*(a.r*.85+13)){st.hp-=a.dmg||Math.round(4+a.r*.3);st.hit=.25;st.rocks.splice(i,1);if(st.hp<=0){st.hp=0;return finish(false)}continue}
    if(a.y>H+60||a.x<-160)st.rocks.splice(i,1)}
  st.hit=Math.max(0,st.hit-dt);
  var dg=Math.max(1,Math.ceil(d*10));
  $('h-st').textContent=(pi.fly?'Melewati ':'Menuju ')+pi.p.n;$('h-dg').textContent='Bahaya '+dg+'/10';
  $('h-hp').textContent=Math.round(st.hp)+'/'+st.hpMax;$('b-hp').style.width=(st.hp/st.hpMax*100)+'%';
  $('b-hp').style.background=st.hp/st.hpMax>.5?'var(--mint)':st.hp/st.hpMax>.25?'var(--amber)':'var(--red)';
  var fp=Math.max(0,st.dvLeft/rocket.dv);$('h-fu').textContent=Math.round(fp*100)+'%';$('b-fu').style.width=(fp*100)+'%';
}
function finish(win){
  st.over=true;st.won=win;draw();var s=esc(name);
  $('e-t').textContent=win?'Selamat, kamu sampai di Pluto!':'Misi gagal';
  $('e-d').innerHTML=win?'Astronaut '+s+' berhasil melewati semua planet. HP tersisa '+Math.round(st.hp)+'.':'Roket Astronaut '+s+' hancur dihantam asteroid saat menuju '+pinfo().p.n+'.';
  $('end').style.display='flex';report(win);
}
function draw(){
  var c=ctx,g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#04061a');g.addColorStop(1,'#0f1a3f');c.fillStyle=g;c.fillRect(0,0,W,H);
  var moving=st&&!st.over;c.fillStyle='#fff';
  stars.forEach(function(s){if(moving)s.y+=s.s*1.5;else s.y+=.1;if(s.y>H)s.y=0;c.globalAlpha=.3+s.s/3;c.fillRect(s.x,s.y,s.s,s.s)});
  c.globalAlpha=1;if(!st)return;
  if(st.t<5)planet(c,W/2,H+150+st.t*55,P[0].r,P[0]);
  var pi=pinfo();if(pi.fly)planet(c,pi.x,pi.y,pi.p.r,pi.p);
  st.rocks.forEach(function(a){
    if(a.m){var ang=Math.atan2(a.v,a.vx),tx=a.x-Math.cos(ang)*75,ty=a.y-Math.sin(ang)*75,mg=c.createLinearGradient(a.x,a.y,tx,ty);mg.addColorStop(0,'#fff3c4');mg.addColorStop(.3,'rgba(255,150,60,.85)');mg.addColorStop(1,'rgba(255,80,40,0)');c.save();c.strokeStyle=mg;c.lineWidth=a.r*1.6;c.lineCap='round';c.beginPath();c.moveTo(a.x,a.y);c.lineTo(tx,ty);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(a.x,a.y,a.r*.8,0,7);c.fill();c.restore();return}
    c.save();c.translate(a.x,a.y);c.rotate(a.rot);
    var n=a.pts.length,gr=c.createRadialGradient(-a.r*.3,-a.r*.3,a.r*.1,0,0,a.r*1.1);gr.addColorStop(0,'#a8a3ad');gr.addColorStop(1,'#3a3741');
    c.fillStyle=gr;c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=1.5;c.beginPath();
    for(var k=0;k<n;k++){var an=k/n*6.283;c.lineTo(Math.cos(an)*a.r*a.pts[k],Math.sin(an)*a.r*a.pts[k])}c.closePath();c.fill();c.stroke();
    a.cr.forEach(function(q){c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.arc(q[0]*a.r,q[1]*a.r,q[2]*a.r,0,7);c.fill()});c.restore()});
  drawRocket(c,st.x,H-90,1,!st.over,st.hit>0,col);
  if(st.ev&&!st.over&&st.t-st.ev.t0<1.6){c.fillStyle='rgba(255,60,60,'+(.14+.1*Math.sin(st.t*16))+')';c.fillRect(0,0,W,H);c.textAlign='center';c.fillStyle='#fff';c.font='700 26px "Space Grotesk",sans-serif';c.fillText(st.ev.m?'PERINGATAN: HUJAN METEOR!':'PERINGATAN: ASTEROID RAKSASA!',W/2,H*.38);c.font='400 16px "Space Grotesk",sans-serif';c.fillText('Bersiap menghindar',W/2,H*.38+28)}
}
draw();

/* kirim hasil misi ke server (async/await) */
async function report(win){
  try{
    var res=await fetch('/api/missions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
      rocketId:CFG.rocketId,reachedIndex:Object.keys(st.belled).length,success:win,hpLeft:st.hp,
      fuelLeft:Math.max(0,st.dvLeft/rocket.dv*100),duration:st.t})});
    var r=await res.json();
    $('e-d').innerHTML+='<br><b>Skor misi: '+r.score+'</b> · Moving average: '+r.latestMA+(r.growth===null?'':' · Growth: '+(r.growth>=0?'+':'')+r.growth+'%');
  }catch(e){console.error(e)}
}
})();
