'use strict';
{
const W=9,HID=3,H=17,ROWS=H-HID,$=i=>document.getElementById(i),KS=$('ksheet'),popup=()=>!!document.querySelector('dialog[open]');
addEventListener('keydown',e=>{if(popup())e.stopImmediatePropagation()}); // typing in a form never moves a piece
// flavors: base, highlight, seed color
const F=[['#e8274b','#ff8197','#ffd9a0'],['#ffc21a','#fff09a','#b86a00'],['#3f6bff','#a3bcff','#14248a'],['#4fc23c','#b9f29a','#14591a'],['#b04be0','#e6b0ff','#4d0f73'],['#2a1830','#ffc93c','#ffc93c'],['#0b3f66','#6ff3ff','#6ff3ff'],['#fff4dd','#ffffff','#e8274b']];
// 5 and up are specials: bomb, zigzag, paint. SLOW is how long slow-mo lasts, in ms
const BOMB=5,ZIG=6,PAINT=7,SLOW=15*1000,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const SH=[[[0,0],[1,0]],[[0,0],[-1,0],[1,0]],[[0,0],[1,0],[0,-1]],[[0,0],[1,0],[0,-1]]];
const jar=$('jar'),g=jar.getContext('2d'),nx=$('next'),ng=nx.getContext('2d');
let S,mode='ready',U=30,ox=0,oy=0,dpr=1,fast=false,last=0,fallT=0,wait=0,pops=[],bits=[],sound=false,busy=false,lit=null,ring=null,zig=null,shown='',best=0,ac;
const load=k=>{try{return localStorage.getItem(k)}catch{return null}},save=(k,v)=>Saves.write(k,v);
// Between games and while paused nothing moves, so it draws only twice a second. A tap, a key or a new size wakes it right away
let dozing=0,looping=false;const wake=()=>{if(dozing){clearTimeout(dozing);dozing=0;requestAnimationFrame(loop)}};
for(const n of ['click','pointerup','keydown'])addEventListener(n,()=>setTimeout(wake));
sound=load('jamjar-sound')==='on';
// two speeds: Normal and Relaxed. Each keeps its own best score. A game knows its own speed (S.easy)
const SPEEDS={relaxed:'Relaxed',normal:'Normal'};let speed=load('jamjar-speed')==='relaxed'?'relaxed':'normal';
// how a special is set off: a tap, or a hold so it can't happen by accident. HOLD is how long, in ms
const USES={tap:'Tap',hold:'Hold'},HOLD=450;let use=load('jamjar-specials')==='hold'?'hold':'tap';
const bestKey=e=>e?'jamjar-best-relaxed':'jamjar-best',readBest=()=>{best=+load(bestKey(S?.easy))||0};
const R=n=>Math.floor(Math.random()*n),empty=()=>Array.from({length:H},()=>Array(W).fill(null));
// pace is the falling speed, 1 to 11: up one with each level, down two when the jar is emptied
const pace=()=>S.pace??=Math.min(11,S.level);
const flavors=()=>S.level>=4?5:4;
function make(){S.since=(S.since||0)+1;
  // each special comes back after its own random number of pieces: bomb 20 to 40, zigzag and paint 30 to 60
  S.gap??=20+R(21);S.zg??=30+R(31);S.pg??=30+R(31);S.zs=(S.zs||0)+1;S.ps=(S.ps||0)+1;
  if(S.since>=S.gap){S.since=0;S.gap=20+R(21);return[{x:0,y:0,c:BOMB}]}
  if(S.zs>=S.zg){S.zs=0;S.zg=30+R(31);return[{x:0,y:0,c:ZIG}]}
  if(S.ps>=S.pg){S.ps=0;S.pg=30+R(31);return[{x:0,y:0,c:PAINT}]}
  const s=SH[R(SH.length)],a=R(flavors()),b=R(flavors());return s.map((p,i)=>({x:p[0],y:p[1],c:i===0?a:i===1?b:(Math.random()<.5?a:b)}))}
function fresh(){S={easy:speed==='relaxed',grid:empty(),score:0,level:1,melted:0,chain:0,piece:null,next:null};S.next=make();spawn();readBest()}
function spawn(){S.piece={x:4,y:2,cells:S.next};S.next=make();S.chain=0;S.turn=[];fast=false;fallT=0}
const ok=(cells,x,y)=>cells.every(c=>{const a=x+c.x,b=y+c.y;return a>=0&&a<W&&b>=0&&b<H&&!S.grid[b][a]});
// light a button for a moment, however the action was made
const glow={};function flash(id){const b=$(id);b.classList.add('lit');clearTimeout(glow[id]);glow[id]=setTimeout(()=>b.classList.remove('lit'),190)}
function move(d){const p=S.piece;if(mode!=='play'||!p)return;flash(d<0?'left':'right');if(ok(p.cells,p.x+d,p.y)){p.x+=d;beep(330,.04)}}
function plunge(){if(mode==='play'&&S.piece)fast=true}
function turn(){const p=S.piece;if(mode!=='play'||!p)return;flash('turn');
  const r=p.cells.map(c=>({x:-c.y,y:c.x,c:c.c}));
  for(const [dx,dy] of [[0,0],[-1,0],[1,0],[0,-1],[-1,-1],[1,-1]])if(ok(r,p.x+dx,p.y+dy)){p.cells=r;p.x+=dx;p.y+=dy;beep(440,.05);return}}
function lock(){const p=S.piece;const sp=p.cells[0].c;S.hints??={};if(sp>=BOMB&&!S.hints[sp]){S.hints[sp]=1;cheer(USES[use]+[' the bomb to set it off!',' the zigzag to let it loose!',' the paint to splash 15 drops!'][sp-BOMB])}p.cells.forEach(c=>S.grid[p.y+c.y][p.x+c.x]={c:c.c,o:0});S.piece=null;fast=false;beep(150,.07);settle()}
function settle(){let moved=0;
  for(let x=0;x<W;x++){let to=H-1;for(let y=H-1;y>=0;y--){const d=S.grid[y][x];if(!d)continue;if(to!==y){S.grid[to][x]=d;S.grid[y][x]=null;d.o=(d.o||0)-(to-y);moved=1}to--}}
  wait=moved?230:90}
function groups(){const seen=new Set(),out=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=S.grid[y][x];if(!d||d.c>=BOMB||seen.has(y*W+x))continue;
    const q=[[x,y]],a=[];seen.add(y*W+x);
    while(q.length){const [i,j]=q.pop();a.push([i,j]);for(const [u,v] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]])if(S.grid[v]?.[u]?.c===d.c&&!seen.has(v*W+u)){seen.add(v*W+u);q.push([u,v])}}
    if(a.length>=4)out.push(...a)}
  return out}
// score and start melting whatever is in pops
function gain(n){S.score+=n*10*S.chain*S.level;S.melted+=n;const lv=1+Math.floor(S.melted/30);S.pace=Math.min(11,pace()+lv-S.level);S.level=lv}
function burst(){S.chain++;gain(pops.length);
  pops.forEach(([x,y])=>{const c=S.grid[y][x].c;for(let i=0;i<5;i++)bits.push({x:x+.5,y:y+.5,vx:(Math.random()-.5)*7,vy:-Math.random()*6,t:.6,c})});
  if(bits.length>150)bits.splice(0,bits.length-150);
  [0,4,7].forEach((n,i)=>beep(392*2**((n+S.chain*2)/12),.12,i*.06));
  wait=280;stats()}
// a tapped bomb takes out the 8 spots around it, and sets off any bomb it reaches
function blast(d){let at;S.grid.forEach((r,y)=>r.forEach((c,x)=>{if(c===d)at=[x,y]}));if(!at)return;
  const q=[at],hit=new Set([at[1]*W+at[0]]);
  while(q.length){const [i,j]=q.pop();for(let y=j-1;y<=j+1;y++)for(let x=i-1;x<=i+1;x++){const c=S.grid[y]?.[x],k=y*W+x;if(!c||c.c>BOMB||hit.has(k))continue;hit.add(k);if(c.c===BOMB)q.push([x,y])}}
  pops=[...hit].map(k=>[k%W,Math.floor(k/W)]);S.chain=0;S.turn=[];busy=true;ring={x:at[0]+.5,y:at[1]+.5,t:.35};burst();beep(90,.35);beep(60,.45,.05)}
const find=d=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(S.grid[y][x]===d)return[x,y]};
// the zigzag flies diagonally for 46 steps, bouncing off all four sides and melting every drop it hits
function loose(d){const at=find(d);if(!at)return;S.grid[at[1]][at[0]]=null;S.chain=1;S.turn=[];busy=true;
  zig={x:at[0],y:at[1],dx:Math.random()<.5?1:-1,dy:-1,n:46,t:0,trail:[at]}}
function zag(dt){zig.t+=dt;while(zig&&zig.t>=30){zig.t-=30;const z=zig;
    if(z.x+z.dx<0||z.x+z.dx>=W){z.dx*=-1;beep(620,.05)}
    if(z.y+z.dy<HID||z.y+z.dy>=H){z.dy*=-1;beep(520,.05)}
    z.x+=z.dx;z.y+=z.dy;z.trail.push([z.x,z.y]);if(z.trail.length>16)z.trail.shift();
    const c=S.grid[z.y][z.x];
    if(c&&c.c<BOMB){S.grid[z.y][z.x]=null;gain(1);stats();beep(700+R(500),.05);for(let i=0;i<4;i++)bits.push({x:z.x+.5,y:z.y+.5,vx:(Math.random()-.5)*7,vy:-Math.random()*6,t:.6,c:c.c})}
    if(--z.n<=0){zig=null;settle()}}}
// paint turns the 15 nearest drops, and itself, into the flavor most of them already are
function paint(d){const at=find(d);if(!at)return;const near=[];
  S.grid.forEach((r,y)=>r.forEach((c,x)=>{if(c&&c.c<BOMB)near.push([Math.hypot(x-at[0],y-at[1]),c])}));
  near.sort((a,b)=>a[0]-b[0]);near.length=Math.min(15,near.length);
  const n=[0,0,0,0,0];near.forEach(q=>n[q[1].c]++);const f=near.length?n.indexOf(Math.max(...n)):R(flavors());
  near.forEach(q=>q[1].c=f);d.c=f;S.chain=0;S.turn=[];busy=true;wait=420;ring={x:at[0]+.5,y:at[1]+.5,t:.35,c:F[f][1]};
  [330,440,550,660].forEach((q,i)=>beep(q,.1,i*.05))}
// the special under a finger, unless the falling piece is closer
function special(e){const b=jar.getBoundingClientRect(),x=(e.clientX-b.left-ox)/U,y=(e.clientY-b.top-oy)/U+HID,p=S.piece;
  let best=Math.min(1.2,...(p?p.cells.map(c=>Math.hypot(p.x+c.x+.5-x,p.y+c.y+.5-y)):[])),hit=null;
  S.grid.forEach((r,j)=>r.forEach((d,i)=>{const m=Math.hypot(i+.5-x,j+.5-y);if(d?.c>=BOMB&&m<best){best=m;hit=d}}));return hit}
function resolve(){
  if(pops.length){pops.forEach(([x,y])=>S.grid[y][x]=null);pops=[];settle();return}
  pops=groups();
  if(pops.length){burst();S.turn??=[];
    pops.forEach(([x,y])=>{const c=S.grid[y][x].c;S.turn[c]=(S.turn[c]||0)+1});
    if(S.turn.some(n=>n>=7)){S.slow=SLOW;S.turn=[];cheer('7 of a flavor! Slow-mo time');beep(700,.5,.2);beep(350,.7,.45)}
    return}
  if(S.grid.slice(0,HID).some(r=>r.some(Boolean)))return end();
  // emptied: 4 or fewer drops left after a melt, once the jar has held 15 or more
  const n=S.grid.flat().filter(Boolean).length;
  if(n>=15)S.full=true;
  else if(n<=4&&S.chain&&S.full){S.full=false;S.pace=Math.max(1,pace()-2);cheer('Jar cleared! Slowing down');[523,659,784,1047].forEach((f,i)=>beep(f,.2,.25+i*.09))}
  if(S.piece){busy=false;S.chain=0;keep();return} // a bomb went off mid-fall
  spawn();keep()}
let cheerT;
function cheer(m){const c=$('cheer');c.textContent=m;c.classList.add('on');clearTimeout(cheerT);cheerT=setTimeout(()=>{c.classList.remove('on');c.textContent=''},2200)}
function end(){mode='over';const rec=S.score>best;if(rec){best=S.score;save(bestKey(S.easy),best)}save('jamjar-game','');stats();
  [330,262,196].forEach((f,i)=>beep(f,.18,i*.15));card(rec?'New best!':'Jar’s full!','You scored '+S.score.toLocaleString()+' on level '+S.level+(S.easy?', at Relaxed speed':'')+'.','Play again')}
function card(t,p,b){$('brag').hidden=mode!=='over';$('ot').textContent=t;$('op').textContent=p;$('go').textContent=b;$('over').hidden=false;speeds()}
// slowing down helps right away, and that jar then counts as Relaxed. Going back to Normal waits for the next jar, so scores stay fair
function speeds(){for(const b of document.querySelectorAll('#speeds button'))b.setAttribute('aria-pressed',b.dataset.speed===speed);
  $('spn').textContent=mode==='pause'&&S?.easy&&speed==='normal'?'Normal starts with your next jar.':speed==='relaxed'?'Slower pieces, and more time to think.':'Speeds up as you go.'}
function setSpeed(v){speed=v==='relaxed'?'relaxed':'normal';save('jamjar-speed',speed);
  if(S&&(mode!=='pause'||speed==='relaxed')&&mode!=='over'){S.easy=speed==='relaxed';readBest();keep();stats()}speeds()}
function stats(){$('score').textContent=S.score;$('best').textContent=Math.max(best,S.score);$('level').textContent=S.level;$('pause').disabled=mode==='over';fit()}
// shrink a number only when it would outgrow its box
function fit(){for(const id of ['score','best','level']){const b=$(id);b.style.fontSize=Math.min(20,b.clientWidth/(b.textContent.length*.64))+'px'}}
function beep(f,d,at=0){if(!sound||!ac)return;const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+at;o.type='triangle';o.frequency.value=f;v.gain.setValueAtTime(.12,t);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+d)}
const state=()=>S&&S.piece&&(mode==='play'||mode==='pause')?JSON.parse(JSON.stringify(S)):null;
function keep(){const s=state();if(s)save('jamjar-game',JSON.stringify(s))}
// the picture for Feedback shows the jar as it was, before the Paused card covers it
let shot='';const LEAVE='#over,#how,#cheer,#update,#ktoast,.sr';
function pause(){if(mode!=='play')return;sw=null;shot=!document.hidden&&Snapshot.take(LEAVE)?Snapshot.data():'';mode='pause';fast=false;keep();card('Paused','Your jar is safe.','Keep playing')}

// drawing
function drop(c,x,y,u,k=1,s=g){const [b,h,sd]=F[c],r=u*.46*k,X=x+u/2,Y=y+u/2;
  s.fillStyle=b;s.beginPath();s.arc(X,Y,r,0,7);s.fill();
  if(c===BOMB){s.strokeStyle='#e9d3a8';s.lineWidth=r*.2;s.lineCap='round';s.beginPath();s.moveTo(X+r*.35,Y-r*.7);s.quadraticCurveTo(X+r*.55,Y-r*1.1,X+r*.85,Y-r*.85);s.stroke();
    s.fillStyle='#ff7a2f';s.beginPath();s.arc(X+r*.85,Y-r*.85,r*.24,0,7);s.fill();
    s.fillStyle=sd;s.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,q=r*(i%2?.26:.58);s.lineTo(X+Math.sin(a)*q,Y+r*.06-Math.cos(a)*q)}s.fill();return}
  if(c===ZIG){s.strokeStyle=sd;s.lineWidth=r*.26;s.lineJoin=s.lineCap='round';s.beginPath();[[-.62,.3],[-.3,-.38],[.02,.34],[.32,-.38],[.62,.3]].forEach(([i,j])=>s.lineTo(X+i*r,Y+j*r));s.stroke();s.lineJoin='miter';s.lineCap='butt';return}
  if(c===PAINT){[[-.38,-.3],[.36,-.36],[.42,.34],[-.3,.42]].forEach(([i,j],q)=>{s.fillStyle=F[q][0];s.beginPath();s.arc(X+i*r,Y+j*r,r*.31,0,7);s.fill()});return}
  s.fillStyle=sd;s.beginPath(); // each flavor has its own mark
  const m=r*.36;
  if(c===0)for(const [i,j] of [[-1,0],[1,0],[0,1]]){s.moveTo(X+i*m+m*.4,Y+j*m);s.arc(X+i*m,Y+j*m,m*.4,0,7)}
  else if(c===1)s.rect(X-m,Y-m*.3,m*2,m*.6);
  else if(c===2)s.arc(X,Y,m*.85,0,7);
  else if(c===3){s.moveTo(X,Y-m);s.lineTo(X+m,Y+m*.8);s.lineTo(X-m,Y+m*.8)}
  else{s.rect(X-m*.3,Y-m,m*.6,m*2);s.rect(X-m,Y-m*.3,m*2,m*.6)}
  s.fill();
  s.fillStyle=h;s.beginPath();s.ellipse(X-r*.4,Y-r*.52,r*.3,r*.17,-.6,0,7);s.fill()}
function draw(){
  $('turn').classList.toggle('dropping',fast&&mode==='play'&&!!S.piece);
  const sec=Math.ceil((S.slow||0)/1e3),lab=sec?Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'):'';
  if(lab!==shown){shown=lab;$('st').textContent=lab;$('slow').hidden=!lab}
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,jar.width,jar.height);
  const w=W*U,h=ROWS*U;
  g.beginPath();g.roundRect(ox-7,oy-4,w+14,h+11,[6,6,26,26]);g.fillStyle=S.slow>0?'#17306be6':'#082b2fd9';g.fill();
  g.save();g.beginPath();g.roundRect(ox-2,oy-U,w+4,h+U+2,[0,0,20,20]);g.clip();
  g.fillStyle='#ffffff0b';for(let x=0;x<W;x+=2)g.fillRect(ox+x*U,oy,U,h);
  const P=(x,y)=>[ox+x*U,oy+(y-HID)*U],popping=new Set(pops.map(([x,y])=>y*W+x)),k=pops.length?Math.max(0,wait/280):1;
  // gooey bridges between resting neighbors of one flavor
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=S.grid[y][x];if(!d||d.c>=BOMB||d.o||popping.has(y*W+x))continue;const [X,Y]=P(x,y);g.fillStyle=F[d.c][0];
    const r=S.grid[y][x+1],b=S.grid[y+1]?.[x];
    if(r&&r.c===d.c&&!r.o)g.fillRect(X+U/2,Y+U*.2,U,U*.6);
    if(b&&b.c===d.c&&!b.o)g.fillRect(X+U*.2,Y+U/2,U*.6,U)}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=S.grid[y][x];if(d){const [X,Y]=P(x,y+(d.o||0));drop(d.c,X,Y,U,popping.has(y*W+x)?k:1);
    if(d.c>=BOMB&&!d.o&&!popping.has(y*W+x)){g.strokeStyle='#ffc93c';g.lineWidth=2.5;g.beginPath();g.arc(X+U/2,Y+U/2,U*(calm||mode!=='play'?.52:.5+.07*Math.sin(performance.now()/160)),0,7);g.stroke()}}}
  if(ring){g.strokeStyle=ring.c||'#fff3c4';g.lineWidth=ring.t*26;g.beginPath();g.arc(ox+ring.x*U,oy+(ring.y-HID)*U,U*(.4+(.35-ring.t)*4.6),0,7);g.stroke()}
  const p=S.piece;
  if(p&&mode!=='ready'){let y=p.y;while(ok(p.cells,p.x,y+1))y++;
    g.lineWidth=2.5;for(const c of p.cells){const [X,Y]=P(p.x+c.x,y+c.y);g.strokeStyle=F[c.c][1];g.beginPath();g.arc(X+U/2,Y+U/2,U*.36,0,7);g.stroke()}
    for(const c of p.cells){const [X,Y]=P(p.x+c.x,p.y+c.y);drop(c.c,X,Y,U)}}
  if(zig){const q=zig.trail.map(([x,y])=>{const [X,Y]=P(x,y);return[X+U/2,Y+U/2]});g.lineJoin=g.lineCap='round';
    for(const [c,w] of [['#1fb8e8',.34],['#e9fdff',.14]]){g.strokeStyle=c;g.lineWidth=U*w;g.beginPath();q.forEach(a=>g.lineTo(...a));g.stroke()}
    drop(ZIG,...P(zig.x,zig.y),U);g.lineJoin='miter';g.lineCap='butt'}
  // the ring that fills while a special is held, wide enough to see around a finger
  const aim=sw?.aim&&find(sw.aim);if(aim){const [X,Y]=P(...aim);g.lineCap='round';for(const [c,w] of [['#082b2f',10],['#fff',6]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(X+U/2,Y+U/2,Math.max(U*1.15,34),-Math.PI/2,Math.PI*(2*Math.min(1,sw.t/HOLD)-.5));g.stroke()}g.lineCap='butt'}
  for(const b of bits){g.fillStyle=F[b.c][1];g.beginPath();g.arc(ox+b.x*U,oy+(b.y-HID)*U,U*.12*b.t/.6,0,7);g.fill()}
  g.restore();
  // glass
  g.lineWidth=5;g.strokeStyle='#cdf3ee';g.beginPath();g.moveTo(ox-7,oy);g.lineTo(ox-7,oy+h-18);g.quadraticCurveTo(ox-7,oy+h+6,ox+18,oy+h+6);g.lineTo(ox+w-18,oy+h+6);g.quadraticCurveTo(ox+w+7,oy+h+6,ox+w+7,oy+h-18);g.lineTo(ox+w+7,oy);g.stroke();
  g.lineCap='round';g.lineWidth=9;g.beginPath();g.moveTo(ox-8,oy);g.lineTo(ox-8,oy+9);g.moveTo(ox+w+8,oy);g.lineTo(ox+w+8,oy+9);g.stroke();
  g.strokeStyle='#ffffff40';g.lineWidth=6;g.beginPath();g.moveTo(ox+7,oy+h*.12);g.lineTo(ox+7,oy+h*.5);g.moveTo(ox+7,oy+h*.56);g.lineTo(ox+7,oy+h*.6);g.stroke();
  // next
  ng.setTransform(dpr,0,0,dpr,0,0);ng.clearRect(0,0,44,44);const c=S.next,u=14.5,xs=c.map(q=>q.x),ys=c.map(q=>q.y),mx=(Math.min(...xs)+Math.max(...xs)+1)/2,my=(Math.min(...ys)+Math.max(...ys)+1)/2;
  c.forEach(q=>drop(q.c,22+(q.x-mx)*u,22+(q.y-my)*u,u,1,ng))}
function size(){const m=document.querySelector('main'),mw=m.clientWidth,mh=m.clientHeight;dpr=Math.min(3,devicePixelRatio||1);
  U=Math.max(8,Math.floor(Math.min((mw-116)/W,(mh-26)/(ROWS+.9),56)));ox=15;const cw=W*U+30,ch=Math.ceil((ROWS+.9)*U+20);oy=Math.round(U*.9)+4;
  jar.style.width=cw+'px';jar.style.height=ch+'px';jar.width=cw*dpr;jar.height=ch*dpr;nx.width=nx.height=44*dpr;fit();wake()}
function step(dt){
  if(mode==='play'){
    if(S.slow>0)S.slow=Math.max(0,Math.min(SLOW,S.slow)-dt);
    if(sw?.aim){if(!find(sw.aim))sw.aim=null;else if((sw.t+=dt)>=HOLD){lit=sw.aim;sw.aim=null;sw.used=true}}
    if(lit&&S.piece&&!busy){const d=lit;lit=null;d.c===BOMB?blast(d):d.c===ZIG?loose(d):paint(d)}
    if(ring&&(ring.t-=dt/1e3)<=0)ring=null;
    if(zig)zag(dt);
    else if(S.piece&&!busy){fallT+=dt;const t=fast?40:(S.easy?1000-(pace()-1)*50:780-(pace()-1)*65)*(S.slow>0?2:1),p=S.piece;
      if(ok(p.cells,p.x,p.y+1)){if(fallT>=t){p.y++;fallT=0}}
      else if(fallT>=(fast?120:S.easy?800:480))lock()}
    else{wait-=dt;if(wait<=0)resolve()}
    for(const r of S.grid)for(const d of r)if(d&&d.o)d.o=Math.min(0,d.o+dt*.022);
    for(const b of bits){b.x+=b.vx*dt/1e3;b.y+=b.vy*dt/1e3;b.vy+=dt*.02;b.t-=dt/1e3}bits=bits.filter(b=>b.t>0)}}
// walkthrough: title, words, buttons to point at, and a small looping picture (t in seconds, D draws a drop by cell)
const TOUR=[
['Match 4 to melt','Pieces fall into the jar. Get 4 or more drops of one flavor touching and they melt away.',[],(D,t)=>{t%=3;
  const k=t<1.5?1:Math.max(0,1-(t-1.5)/.35);D(1,2,3);D(2,7,3);if(k)for(const x of [3,4,5])D(0,x,3,k);if(k)D(0,6,Math.min(3,t*2.6),k)}],
['Steer the piece','Swipe left or right on the jar, or use the Left and Right buttons. Hold a button to keep going.',['left','right'],(D,t)=>{const x=[4,5,6,7,6,5,4,3,2,3][Math.floor(t*2.2)%10];D(3,x,1);D(1,x+1,1);O(3,x,3);O(1,x+1,3)}],
['Turn and drop','Tap the jar or the Turn button to spin the piece. Swipe down or hold Turn to drop it fast.',['turn'],(D,t)=>{t%=3.6;
  const n=Math.min(4,Math.floor(t/.55)),[a,b]=[[1,0],[0,1],[-1,0],[0,-1],[1,0]][n],y=t<2.6?1:Math.min(3,1+(t-2.6)*6);D(2,4,y);D(0,4+a,y+b)}],
['Plan ahead','The outlines show where your piece will land. Next, beside the jar, shows what’s coming.',[],(D,t)=>{const y=(t*.8)%3;D(4,3,y);D(1,4,y);O(4,3,3);O(1,4,3);D(3,7,2);D(3,8,2)}],
['Slow things down','Melt 7 of one flavor in a turn for 15 seconds of slow-mo. Nearly empty the jar and it slows too. Relaxed speed is always gentler.',[],(D,t,c)=>{t%=3.4;
  const k=t<1?1:Math.max(0,1-(t-1)/.35);if(k)for(let x=1;x<8;x++)D(3,x,2,k);else{c.fillStyle='#17306b';c.fillRect(0,0,999,999);c.fillStyle='#fff';c.font='900 34px Nunito,system-ui,sans-serif';c.textAlign='center';c.fillText('0:'+(15-Math.floor((t-1.35)*1.5)),pw/2,68)}}],
['Tap the specials','Let them land, then tap, or choose Hold in Settings. Bombs blast, zigzags bounce, and paint turns 15 drops one color.',[],(D,t,c)=>{
  c.font='900 14px Nunito,system-ui,sans-serif';c.textAlign='center';[[BOMB,'Bomb'],[ZIG,'Zigzag'],[PAINT,'Paint']].forEach(([f,n],i)=>{const x=pw*(i+.5)/3;drop(f,x-24,20,48,1,c);c.strokeStyle='#ffc93c';c.lineWidth=3;c.beginPath();c.arc(x,44,27+(calm?0:2*Math.sin(t*6)),0,7);c.stroke();c.fillStyle='#fff8ea';c.fillText(n,x,98)})}]];
let at=-1,t0=0,pw=270;const pic=$('pic'),pg=pic.getContext('2d'),PU=26,PX=x=>pw/2+(x-5)*PU+PU/2-3;
const O=(c,x,y)=>{pg.strokeStyle=F[c][1];pg.lineWidth=2.5;pg.beginPath();pg.arc(PX(x)+PU/2,4+y*PU+PU/2,PU*.36,0,7);pg.stroke()};
function tour(n){for(const e of document.querySelectorAll('.hi'))e.classList.remove('hi');
  if(n<0||n>=TOUR.length){at=-1;$('how').hidden=true;$('over').hidden=false;save('jamjar-tour','seen');return}
  at=n;Back.need(depth());t0=performance.now();$('over').hidden=true;$('how').hidden=false;const [t,p,hi]=TOUR[n];$('ht').textContent=t;$('hp').textContent=p;hi.forEach(i=>$(i).classList.add('hi'));
  $('wnum').textContent=(n+1)+' of '+TOUR.length;$('wstep').scrollTop=0;$('wback').disabled=!n;$('wnext').textContent=n===TOUR.length-1?'Finish':'Next';
  pw=pic.clientWidth;pic.width=pw*dpr;pic.height=112*dpr}
function scene(){if(at<0)return;pg.setTransform(dpr,0,0,dpr,0,0);pg.clearRect(0,0,pw,112);const t=calm?.9:(performance.now()-t0)/1e3;
  TOUR[at][3]((c,x,y,k=1)=>drop(c,PX(x),4+y*PU,PU,k,pg),t,pg)}
$('help').addEventListener('click',()=>tour(0));$('wskip').addEventListener('click',()=>tour(-1));$('wback').addEventListener('click',()=>tour(Math.max(0,at-1)));
$('wnext').addEventListener('click',()=>tour(at+1)); // after the last step, tour() closes it and the start card is back
function loop(t){step(Math.min(50,t-last));last=t;draw();scene();if(mode==='play'||at>=0)requestAnimationFrame(loop);else dozing=setTimeout(()=>{dozing=0;requestAnimationFrame(loop)},500)}

// controls
const press=(id,dn,up)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}b.classList.add('dn');dn()});
  const u=e=>{if(b.classList.contains('dn')){b.classList.remove('dn');up(e.type==='pointercancel')}};
  for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,u);b.addEventListener('contextmenu',e=>e.preventDefault())};
let rep;
const go=d=>()=>{move(d);clearTimeout(rep);const again=()=>{move(d);rep=setTimeout(again,90)};rep=setTimeout(again,240)},stop=()=>clearTimeout(rep),no=()=>{},ease=()=>{fast=false};
press('left',go(-1),stop);press('right',go(1),stop);
// Turn: a quick tap spins on release, a hold drops fast until let go
let holdT,held=false;
press('turn',()=>{held=false;clearTimeout(holdT);holdT=setTimeout(()=>{held=true;plunge()},200)},c=>{clearTimeout(holdT);if(!held&&!c)turn();ease()});

const keys={ArrowLeft:[go(-1),stop],ArrowRight:[go(1),stop],ArrowUp:[turn,no],ArrowDown:[plunge,ease]};
addEventListener('keydown',e=>{if(keys[e.key]){e.preventDefault();if(!e.repeat)keys[e.key][0]()}if(e.key==='p')pause()});
addEventListener('keyup',e=>keys[e.key]?.[1]());
for(const [id,f] of [['left',()=>move(-1)],['right',()=>move(1)],['turn',turn]])$(id).addEventListener('click',e=>{if(e.detail===0)f()});
// touch on the jar: a sideways swipe carries the piece along, a swipe down drops it, a tap sets off a special or turns the piece.
// With Hold, a tap only turns the piece, and a special needs a finger kept on it. Sliding away or letting go early cancels it
const area=document.querySelector('main');let sw=null;
area.addEventListener('pointerdown',e=>{if(sw||mode!=='play'||e.target.closest('button'))return;sw={id:e.pointerId,x:e.clientX,y:e.clientY,ax:e.clientX,moved:false,aim:use==='hold'?special(e):null,t:0};try{area.setPointerCapture(e.pointerId)}catch{}});
area.addEventListener('pointermove',e=>{if(!sw||e.pointerId!==sw.id)return;
  const X=e.clientX-sw.x,Y=e.clientY-sw.y;
  if(!sw.moved&&Math.hypot(X,Y)>U*.5){sw.moved=true;sw.aim=null;sw.down=Y>Math.abs(X)} // the first bit of travel decides sideways or down
  if(sw.down){if(!sw.done&&Y>U*1.1){sw.done=true;plunge()}return}
  for(let k=0;k<W;k++){const d=e.clientX-sw.ax;if(Math.abs(d)<U*.8)break;move(Math.sign(d));sw.ax+=Math.sign(d)*U*.8}});
area.addEventListener('pointerup',e=>{if(!sw||e.pointerId!==sw.id)return;const {moved,used,t}=sw;sw=null;if(!moved&&!used&&t<200)tapJar(e)});
area.addEventListener('pointercancel',e=>{if(sw?.id===e.pointerId)sw=null});
area.addEventListener('contextmenu',e=>{if(mode==='play')e.preventDefault()});
function tapJar(e){const d=use==='tap'&&mode==='play'?special(e):null;if(d)lit=d;else turn()}
addEventListener('keydown',e=>{if(e.key==='b'&&mode==='play')lit=S.grid.flat().find(d=>d?.c>=BOMB)||null});
$('go').addEventListener('click',()=>{try{ac??=new (window.AudioContext||webkitAudioContext)();ac.resume()}catch{}
  if(mode!=='pause'){fresh();pops=[];bits=[];wait=0;busy=false;lit=ring=zig=null}mode='play';$('over').hidden=true;stats();Back.need(depth())});
for(const b of document.querySelectorAll('#speeds button'))b.addEventListener('click',()=>setSpeed(b.dataset.speed));
$('pause').addEventListener('click',()=>mode==='pause'?$('go').click():pause());
const sl=()=>{$('sound').classList.toggle('off',!sound);$('sound').setAttribute('aria-pressed',sound)};
$('sound').addEventListener('click',()=>{sound=!sound;save('jamjar-sound',sound?'on':'off');sl()});sl();
document.addEventListener('visibilitychange',()=>document.hidden&&pause());

let lastVer=null;
function start(d){
  let s=d&&d.grid?d:null;if(!s)s=Saves.read('jamjar-game',x=>x?.grid);
  // jars saved when the game had 7 columns get an empty one on each side
  if(s?.grid?.[0]?.length===7&&s.piece){s.grid=s.grid.map(r=>[null,...r,null]);s.piece.x++}
  // and jars from when it had 12 rows get two empty rows on top
  if(s?.grid?.length===15&&s.piece){s.grid=[...Array.from({length:2},()=>Array(W).fill(null)),...s.grid];s.piece.y+=2}
  if(s&&s.grid?.length===H&&s.grid[0].length===W&&s.piece&&s.next){S=s;readBest();mode='pause';card('Welcome back','Your last jar is waiting.','Keep playing')}
  else{fresh();[[0,1,1,3,2,0,0,3,1],[0,0,1,3,3,2,0,1,1],[2,2,3,1,1,2,2,3,3]].forEach((r,i)=>r.forEach((c,x)=>S.grid[H-3+i][x]={c,o:0}))}
  stats();speeds();size();const was=load('jamjar-ver');if(!load('jamjar-tour'))tour(0);lastVer=was;save('jamjar-ver',APP.version);if(looping)return;looping=true;const ro=new ResizeObserver(size);ro.observe(document.querySelector('main'));requestAnimationFrame(t=>{last=t;loop(t)})}
navigator.storage?.persist?.().catch(()=>{});
document.fonts?.ready.then(()=>fit());
// people coming from the old Claude page bring their best score, sound choice and unfinished game in the link, after the #
function arrive(){const m=location.hash.match(/^#from=([\w-]+)$/);if(!m)return null;history.replaceState(history.state,'',location.pathname+location.search);
  try{return take(JSON.parse(atob(m[1].replace(/-/g,'+').replace(/_/g,'/'))))}catch{return null}}
// only known fields and sensible numbers get in, from the old link or from a backup
function take(o){
  try{const n=(v,a,b,z)=>Number.isInteger(v)&&v>=a&&v<=b?v:z,got=[];
    const b=n(o.best,1,1e9,0),e=n(o.bestRelaxed,1,1e9,0);if(b>(+load(bestKey(0))||0)){save(bestKey(0),b);got.push('best score of '+b.toLocaleString())}
    if(e>(+load(bestKey(1))||0))save(bestKey(1),e);if(o.speed)setSpeed(o.speed);
    if(!load('jamjar-sound')&&o.sound==='on'){sound=true;save('jamjar-sound','on');sl()}
    if(o.specials==='hold'){use='hold';save('jamjar-specials',use)}
    if(o.tour)save('jamjar-tour','seen');
    const q=o.game,cells=a=>Array.isArray(a)&&a.length>0&&a.length<4&&a.every(c=>n(c?.x,-2,2,9)<9&&n(c?.y,-2,2,9)<9&&n(c?.c,0,7,9)<9)?a.map(c=>({x:c.x,y:c.y,c:c.c})):null;
    if(q&&!load('jamjar-game')&&typeof q.grid==='string'&&q.grid.length===H*W&&/^[.0-7]+$/.test(q.grid)){
      const a=cells(q.piece?.cells),c=cells(q.next);
      if(a&&c){const G={easy:q.easy===true,grid:Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>{const v=q.grid[y*W+x];return v==='.'?null:{c:+v,o:0}})),
          score:n(q.score,0,1e9,0),level:n(q.level,1,1e6,1),melted:n(q.melted,0,1e8,0),pace:n(q.pace,1,11,1),chain:0,full:q.full===true,slow:0,piece:{x:n(q.piece.x,0,W-1,4),y:n(q.piece.y,0,H-1,2),cells:a},next:c};
        const fits=a.every(d=>G.grid[G.piece.y+d.y]?.[G.piece.x+d.x]===null);
        if(fits){for(const k of ['since','zs','ps'])G[k]=n(q[k],0,60,0);G.hints={5:1,6:1,7:1};save('jamjar-game',JSON.stringify(G));got.push('unfinished game')}}}
    return got}catch{return null}}
// ---- menus, looks, sharing and backups
const LOOKS={picnic:'Picnic',berry:'Berry',citrus:'Citrus',midnight:'Midnight',mint:'Mint',fantastic:'Fantastic'};
let L={look:'picnic',text:'normal',mode:'auto',contrast:false};try{L=cleanLook(JSON.parse(load('jamjar-look')))}catch{}
function cleanLook(o){return{look:LOOKS[o?.look]?o.look:'picnic',text:TEXTS[o?.text]?o.text:'normal',mode:Object.hasOwn(MODES,o?.mode??'')?o.mode:'auto',contrast:o?.contrast===true}}
function dress(){const d=document.documentElement.dataset;d.look=L.look;d.text=L.text;d.mode=L.mode;d.contrast=L.contrast?'high':'';save('jamjar-look',JSON.stringify(L));document.querySelector('meta[name=theme-color]').content=getComputedStyle(document.documentElement).getPropertyValue('--wall').trim();if(S)size()}
document.addEventListener('click',e=>{if(e.target.closest('[data-do]'))pause()},true); // opening any menu pauses the game first
ACTIONS.more=()=>kitOpen('More',`<div class="menu">${row('gear','Settings','settings',LOOKS[L.look])}${row('help','Help','help')}${row('share','Share this app','share')}${row('talk','Feedback and rating','feedback')}${Vote.mark(row('talk','Vote on ideas','vote'))}${row('phone','Put it on your phone','install')}${row('news','What’s new','news',APP.version)}${row('apps','More of our apps','apps')}${row('info','About this app','credits')}</div>`);
ACTIONS.settings=()=>{kitOpen('Settings',`<form id="set" data-saved><details name="s" open><summary>Colors</summary>${looks(LOOKS,L.look,'Theme')}${seg('mode',MODES,L.mode,'Menus and messages')}</details><details name="s"><summary>Speed</summary>${seg('speed',SPEEDS,speed,'Falling speed')}<p class="soft">Relaxed drops pieces more slowly and never gets very fast. You can switch to it in the middle of a jar. Normal starts with your next jar. Each speed keeps its own best score.</p></details><details name="s"><summary>Specials</summary>${seg('use',USES,use,'Use specials with')}<p class="soft">Tap sets off a bomb, zigzag or paint right away. Hold needs your finger kept on it until the ring fills, so it can’t happen by accident.</p></details><details name="s"><summary>Text</summary>${seg('text',TEXTS,L.text,'Text size')}${tick('contrast',L.contrast,'High contrast')}</details><details name="s"><summary>Sound</summary>${tick('sound',sound,'Play sounds')}</details><details name="s"><summary>Backup</summary>${backupHtml('your best scores, unfinished jar and settings')}</details></form>`,'Done');
  const f=$('set');f.onsubmit=e=>e.preventDefault();f.onchange=async e=>{const t=e.target;
    if(t.type==='file'){const d=await readFile(t);if(!d||!Number.isInteger(d.best)){close();return kitToast('That isn’t a Jam Jar Tumble backup.')}
      for(const k of ['game','sound','best','best-relaxed','speed','specials'])save('jamjar-'+k,'');S=null;mode='ready';speed='normal';use='tap';sound=d.sound==='on';save('jamjar-sound',sound?'on':'off');take({...d,speed:d.speed==='relaxed'?'relaxed':'normal'});L=cleanLook(d.look);dress();sl();close();start();return kitToast('Your backup is back.')}
    if(t.name==='speed')return setSpeed(t.value);
    if(t.name==='use'){use=t.value==='hold'?'hold':'tap';save('jamjar-specials',use);return}
    if(t.name==='sound'){sound=t.checked;save('jamjar-sound',sound?'on':'off');sl();return}
    L[t.name]=t.type==='checkbox'?t.checked:t.value;dress()}};
ACTIONS.bksave=()=>{const s=state();saveFile({best:+load(bestKey(0))||0,bestRelaxed:+load(bestKey(1))||0,speed,sound:sound?'on':'off',tour:1,look:L,...(use==='hold'?{specials:use}:{}),game:s&&{easy:!!s.easy,grid:s.grid.flat().map(d=>d?d.c:'.').join(''),score:s.score,level:s.level,melted:s.melted,pace:s.pace??1,full:!!s.full,piece:s.piece,next:s.next,since:s.since,zs:s.zs,ps:s.ps}},'jam-jar-tumble-backup.json');close();kitToast('Backup saved to your downloads.')};
$('brag').onclick=()=>shareText(`I scored ${S.score.toLocaleString()} in Jam Jar Tumble and reached level ${S.level}${S.easy?' at Relaxed speed':''}.${S.score>=best&&S.score?' My best yet!':''}`);
if(speech)for(const c of document.querySelectorAll('#over .card,#wbar h2'))c.insertAdjacentHTML(c.matches('h2')?'afterend':'afterbegin',`<button class="rd" type="button" data-do="read" aria-label="Read this aloud">${icon('aloud')}</button>`);
const TOPICS=[
['The goal',['Pieces made of jelly drops fall into the jar. When 4 or more drops of one flavor touch, side by side or up and down, they melt away and everything above falls.','The game ends when the jar fills to the top.']],
['Moving, turning and dropping',['Swipe left or right on the jar, or use the Left and Right buttons. Tap the jar or the Turn button to spin the piece.','Swipe down to drop it all the way, or hold Turn to drop it fast and let go to slow it down.','With a keyboard: left and right arrows move, up turns, and down drops while you hold it. P pauses, and B sets off a landed special.']],
['Planning your next move',['The outlines show where the piece will land. Next, at the right of the jar, shows what’s coming.','Drops fall on their own after they land, so a piece can come apart to fill gaps.']],
['Bombs, zigzags and paint',['These arrive now and then in place of a regular piece. Let one land, then tap it when you’re ready. You can save them for later.','Setting them off by accident? Open Settings, under More, then Specials, and choose Hold. Then keep your finger on one until the ring fills. Slide away or let go early to cancel. A quick tap turns the piece instead.','A bomb clears what’s around it. A zigzag bounces through the jar and melts what it hits. Paint turns the 15 nearest drops into one flavor.']],
['Score, levels and slowing down',['Each drop is worth 10 points times your level, and chain reactions multiply that. Every 30 drops you melt raises the level and the speed. A fifth flavor joins at level 4.','Melt 7 or more of one flavor in the same turn for 15 seconds of slow-mo. Get the jar down to 4 drops or fewer, after it has held at least 15, and the speed eases back by two levels.']],
['Relaxed or Normal speed',['Choose on the start screen or when you pause, or in Settings under More. Relaxed drops pieces more slowly, gives you longer to slide a piece after it lands, and never gets very fast.','You can switch to Relaxed in the middle of a jar, and that jar then counts as Relaxed. Normal starts with your next jar. Each speed keeps its own best score.','At either speed, swipe down when you want a piece to land right away.']],
['Themes, sound and reading aloud',['Settings, under More, has six themes, four text sizes and high contrast. Jelly colors never change, and each flavor has its own mark.','Menus and messages can be System, Light or Dark. System matches your phone. The jar keeps its own colors.','The music note turns sound on or off. The letter A with sound waves on a screen reads it aloud in your phone’s own voice. To change the voice or speed, use your phone’s text-to-speech settings.']],
['The Back button',['Your phone’s Back button pauses the game, closes what’s open, or goes back a step in the walkthrough. When the game is paused, press it twice to leave.']],
['Feedback',['Tap the speech bubble at the top, on any menu or in the walkthrough. It pauses the game first, and you come back to the same place.','It can say what you were playing, and include a picture of the jar. Tap the picture to see all of it first. It goes only if you tick its box.']],
Vote.topic('Open <b>More</b>, then <b>Vote on ideas</b>.'),
['Saving, backups and privacy',['Your game, best scores and settings save by themselves on this device. The game pauses when you switch away. There are no accounts, ads or tracking.','Clearing your browser’s data erases them. Settings, under More, can save a backup and bring it back on any phone.','If you send feedback, it includes your stars, your comment, the game’s version and a random number that stays the same for this game on this phone. It also says which screen you were on, your score, level, speed and settings, unless you untick that. A picture of the game goes only if you tick its box. Feedback doesn’t include your name or email.',Vote.privacy]],
['Installing and updates',['<button class="btn" type="button" data-do="install">Put it on your phone</button>','When there’s an update, a message says which version you have, which one is ready and the main change. During a game, a gold dot on Pause waits instead.','It installs only when you tap Update now.']]];
ACTIONS.help=()=>help(TOPICS,'<button class="btn main" type="button" data-do="tour">Show me around</button>');
ACTIONS.tour=()=>{close();tour(0)};
APP.invite='Try Jam Jar Tumble. Match falling jelly drops before the jar fills up.';
APP.thanks='With thanks to the makers of the Chango and Nunito fonts. Read aloud icon by Microsoft, from Fluent System Icons.';
APP.busy=()=>mode==='play'||at>=0||popup();
APP.waiting=()=>{$('newb').hidden=false;$('pause').classList.add('dot');$('pause').setAttribute('aria-label','Pause. An update is ready')};
// ---- the phone's Back button. The card in front of the jar is the first screen, and leaving from it takes two presses
function depth(){return at>=0?2+at:mode==='play'?2:1}
function goBack(){if(at>=0){tour(at-1);return true}if(mode==='play'){pause();return true}return false}
// ---- what Feedback can say about the game, never about the person, and the picture that can go with it
const screenName=()=>at>=0?`Walkthrough, step ${at+1} of ${TOUR.length}`:KS.open?$('sheet-title').textContent:mode==='pause'?'Paused':mode==='over'?'Jar full':'Start';
APP.context=()=>`Screen: ${screenName()}. ${mode==='ready'?'':`Score: ${S.score}, level ${S.level}. `}Speed: ${SPEEDS[S.easy?'relaxed':'normal']}. Theme: ${LOOKS[L.look]}, menus ${MODES[L.mode]}. Text: ${TEXTS[L.text]}${L.contrast?', high contrast':''}. Sound ${sound?'on':'off'}.${use==='hold'?' Specials: Hold.':''}`;
APP.picture=()=>mode==='pause'&&at<0&&!KS.open&&shot?shot:Snapshot.take('#update,#ktoast,#kfeed,#leave,#backnote,.working,.sr')?Snapshot.data():'';
addEventListener('hashchange',()=>{if(location.hash.startsWith('#from='))location.reload()});
const came=arrive();start();dress();Back.start({back:goBack,depth});Back.need(depth());startUpdates(lastVer);
if(came?.length)card('Welcome!','Your '+came.join(' and ')+' came with you.',$('go').textContent);
}
