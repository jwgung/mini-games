// 진행, 입력, 저장, 소리
{
const $=id=>document.getElementById(id);
const TX={
 ko:{title:'똥 피하기',lang:'English',left:'왼쪽',right:'오른쪽',pause:'일시정지',go:'계속하기',reset:'처음부터',list:'게임 목록',tilt:['기울이기 꺼짐','기울이기 켜짐'],tiltOn:'화면을 기울인 쪽으로 움직입니다. 버튼으로도 움직입니다.',tiltNo:'기울이기가 켜지지 않았습니다. 버튼으로 움직이세요.',tiltText:'화면을 기울인 쪽으로 움직입니다.',tiltHow:' 기울이기를 켜면 화면을 기울인 쪽으로 움직입니다.',start:'시작',again:'다시 하기',inst:'앱 설치',ios:'Safari의 공유 버튼을 누르고 "홈 화면에 추가"를 선택하세요.',on:'소리 켜짐',off:'소리 꺼짐',
  level:n=>`${n}단계`,best:n=>`최고 ${n}`,ready:'준비',readyText:'누르고 있는 동안 움직입니다.',paused:'일시정지',pausedText:n=>`${n}개 피했습니다.`,over:'게임 종료',overText:(n,b)=>`${n}개 피했습니다. 최고 기록은 ${b}개입니다.`,record:'최고 기록 갱신',recordText:n=>`${n}개 피했습니다.`,
  tip:'왼쪽과 오른쪽으로 움직여 똥을 피하세요.',l2:'2단계: 작고 빠른 똥이 떨어집니다. 우산도 나옵니다.',l3:'3단계: 큰 똥이 떨어집니다.',ln:n=>`${n}단계: 더 빨라집니다.`,catch:'우산이 똥을 한 번 막아 줍니다.',block:'우산으로 막았습니다.',hit:'똥에 맞았습니다.',
  board:'게임 화면. 왼쪽과 오른쪽 화살표 키로 움직입니다.',how:[['이동','버튼이나 화면의 왼쪽, 오른쪽을 누릅니다. 키보드는 화살표 키입니다.'],['점수','바닥에 떨어진 똥 하나가 1점입니다. 25점마다 단계가 오릅니다.'],['우산','주우면 똥을 한 번 막습니다.']]},
 en:{title:'Dodge the Poop',lang:'한국어',left:'Left',right:'Right',pause:'Pause',go:'Resume',reset:'Restart',list:'All games',tilt:['Tilt off','Tilt on'],tiltOn:'You move toward the side you tilt. The buttons still work too.',tiltNo:'Tilt was not turned on. Use the buttons to move.',tiltText:'You move toward the side you tilt.',tiltHow:' With tilt on, you move toward the side you tilt.',start:'Start',again:'Play again',inst:'Install app',ios:'In Safari, tap the Share button, then choose "Add to Home Screen".',on:'Sound on',off:'Sound off',
  level:n=>`Level ${n}`,best:n=>`Best ${n}`,ready:'Ready',readyText:'You move for as long as you hold.',paused:'Paused',pausedText:n=>`Dodged: ${n}`,over:'Game over',overText:(n,b)=>`Dodged: ${n}. Best: ${b}.`,record:'New best',recordText:n=>`Dodged: ${n}`,
  tip:'Move left and right to dodge the poop.',l2:'Level 2: small, fast ones. Umbrellas appear too.',l3:'Level 3: big ones.',ln:n=>`Level ${n}: faster.`,catch:'The umbrella blocks one hit.',block:'The umbrella blocked it.',hit:'You got hit.',
  board:'Game screen. Move with the left and right arrow keys.',how:[['Move','Hold a button, or the left or right side of the screen. On a keyboard, use the arrow keys.'],['Score','Each one that lands is 1 point. Every 25 points is a new level.'],['Umbrella','Pick it up to block one hit.']]}
};
const icon=n=>`<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const KEY='dodge-the-poop-1';let S={best:0,snd:1,lang:'',tilt:0};try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&typeof o==='object')S={best:Math.max(0,Math.floor(+o.best)||0),snd:o.snd??1,lang:o.lang,tilt:o.tilt===1?1:0}}catch(e){}
if(!TX[S.lang])try{S.lang=JSON.parse(localStorage.getItem('mini-games-1')).lang}catch(e){}   // 게임 목록에서 고른 언어
if(!TX[S.lang])S.lang=/^ko/i.test(navigator.language||'ko')?'ko':'en';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}},t=()=>TX[S.lang],calm=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);

let ac;const tone=(f,to,len,vol,type='sine',at=0)=>{if(!S.snd)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
  const o=ac.createOscillator(),g=ac.createGain(),T=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,T);o.frequency.exponentialRampToValueAtTime(to,T+len);g.gain.setValueAtTime(vol,T);g.gain.exponentialRampToValueAtTime(.001,T+len);o.connect(g).connect(ac.destination);o.start(T);o.stop(T+len)}catch(e){}};
const sound={land(s){tone(210/s,80/s,.09,.13)},catch(){tone(620,930,.12,.18,'triangle');tone(930,1240,.14,.16,'triangle',.09)},block(){tone(420,160,.2,.25,'triangle')},hit(){tone(260,70,.38,.32,'square');tone(120,45,.4,.3,'sine',.05)},level(){[523,659,784].forEach((f,i)=>tone(f,f*1.003,.2,.16,'triangle',i*.08))}};

// 상태: ready 준비, play 진행, pause 일시정지, over 종료
const cv=$('cv'),g=cv.getContext('2d');let view=null,mode='ready',G=newGame(10),lag=0,last=0,due=0,tip=['tip'],fx=[],sky=skyAt(1).slice(),shake=0,overAt=0,record=false,blinkAt=0;
function resize(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const r=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(w*r);cv.height=Math.round(h*r);
  const old=view;view=makeView(w,h);view.r=r;if(G.h!==view.H){if(old)for(const p of G.poops)p.y*=view.H/G.h;G.h=view.H}paint()}
function paint(){if(!due)due=requestAnimationFrame(frame)}
function frame(now){
  due=0;if(!view)return;const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;
  if(mode==='play'){lag+=dt;while(lag>=STEP&&mode==='play'){lag-=STEP;const s=sway();step(G,dir()||s);while(G.log.length)event(G.log.shift())}}
  else if(mode==='over'){for(const p of G.poops)if(p!==G.hit)p.y-=p.v*dt;G.poops=G.poops.filter(p=>p===G.hit||p.y>.3*p.s||void fx.push({k:'land',x:p.x,s:p.s,t:0}))}
  if(mode!=='pause'){const to=skyAt(G.level),k=calm()?1:Math.min(1,dt*1.2);sky=sky.map((c,i)=>i<4?mix(c,to[i],k):c+(to[4]-c)*k);for(const f of fx)f.t+=dt;fx=fx.filter(f=>f.t<(f.k==='gone'?.9:.45));shake=Math.max(0,shake-dt)}
  draw(now);if(mode!=='pause')paint();
}
function draw(now){
  const v=view,q=v.r;let dx=0;if(shake&&!calm())dx=Math.sin(now/18)*shake*16;g.setTransform(q,0,0,q,dx*q,0);backdrop(g,v,sky,calm()?0:now);
  for(const p of G.poops){const near=Math.max(0,1-p.y/v.H);shade(g,X(v,p.x),v.fy+.04*v.u,(.2+.32*near)*p.s*v.u,(.04+.06*near)*v.u,.08+.24*near)}
  for(const f of fx)if(f.k==='land'){const k=f.t/.45;put(g,FR.poop,X(v,f.x),v.fy-.42*f.s*v.u*(1-k)+.05*v.u,1.17*f.s*v.u,{sx:1+k*.9,sy:Math.max(.05,1-k*1.1),a:1-k*k});
    g.fillStyle=`rgba(118,66,28,${1-k})`;for(let i=0;i<6;i++){const a=(i-2.5)*.5;g.beginPath();g.arc(X(v,f.x+Math.sin(a)*(.35+k*.9)*f.s),Y(v,(.15+Math.cos(a)*k*(1-k)*2.4)*f.s),.075*f.s*v.u*(1-k*.5),0,7);g.fill()}}
  if(G.item){const i=G.item,late=i.rest>2&&Math.floor(i.rest*8)%2;if(!late){shade(g,X(v,i.x),v.fy+.04*v.u,.45*v.u,.09*v.u,.2);g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(X(v,i.x),Y(v,i.y),1.02*v.u,0,7);g.fill();put(g,FR.umb,X(v,i.x),Y(v,i.y),1.75*v.u,{rot:calm()?0:Math.sin(now/420)*.16})}}
  const hit=mode==='over',blink=!hit&&now-blinkAt<150;if(now-blinkAt>3200)blinkAt=now;
  drawKid(g,v,{x:G.x,face:G.face,run:mode==='play'||mode==='pause'?G.run:0,umb:G.umb,mood:hit?'hit':blink&&!calm()?'blink':'',dim:G.safe&&Math.floor(G.safe*10)%2&&!hit});
  for(const p of G.poops)drawPoop(g,v,p,calm()?0:now);
  for(const f of fx)if(f.k==='gone'){const k=f.t/.9;put(g,FR.umb,X(v,f.x+k*2.2*f.d),Y(v,2+k*2.6-k*k*2),2.1*v.u,{rot:f.d*k*5,a:1-k*k})}
  g.setTransform(q,0,0,q,0,0);
}
function event(e){
  if(e.type==='land'){fx.push({k:'land',x:e.x,s:e.s,t:0});sound.land(e.s);$('score').textContent=G.score}
  if(e.type==='catch'){sound.catch();say('catch')}
  if(e.type==='block'){fx.push({k:'gone',x:G.x,d:e.x<G.x?1:-1,t:0},{k:'land',x:e.x,s:e.s*.6,t:.2});sound.block();shake=.18;say('block')}
  if(e.type==='level'){sound.level();$('level').textContent=t().level(e.level);say(e.level===2?'l2':e.level===3?'l3':'ln',e.level)}
  if(e.type==='hit'){mode='over';overAt=performance.now();hold.clear();buttons();record=G.score>S.best;if(record){S.best=G.score;save()}sound.hit();shake=.4;say('hit');info();setTimeout(()=>{if(mode==='over')panel()},650)}
}
function say(k,n){tip=[k,n];const x=t()[k];$('tip').textContent=typeof x==='function'?x(n):x}
function info(){$('score').textContent=G.score;$('level').textContent=t().level(G.level);$('best').textContent=t().best(S.best);const p=mode==='pause';$('pause').innerHTML=icon(p?'play':'pause')+`<span>${p?t().go:t().pause}</span>`;$('pause').disabled=mode==='ready'||mode==='over';$('reset').disabled=mode==='ready';keep()}
function panel(){                              // 화면 가운데 안내
  const x=t(),on=mode!=='play';$('win').hidden=!on;if(!on)return;
  const [h,p,b]=mode==='ready'?[x.ready,tilting()?x.tiltText:x.readyText,x.start]:mode==='pause'?[x.paused,x.pausedText(G.score),x.go]:record?[x.record,x.recordText(G.score),x.again]:[x.over,x.overText(G.score,S.best),x.again];
  $('wt').textContent=h;$('wr').textContent=p;$('go').innerHTML=icon(mode==='over'?'reset':'play')+`<span>${b}</span>`;
}
function ready(){mode='ready';G=newGame(view?view.H:10);fx=[];record=false;shake=0;hold.clear();buttons();say('tip');info();panel();paint()}
function start(){base=null;G=newGame(view?view.H:10);fx=[];record=false;mode='play';lag=0;last=performance.now();say('tip');info();panel();paint()}
function pause(){if(mode!=='play')return;mode='pause';hold.clear();buttons();info();panel()}
function resume(){if(mode!=='pause')return;base=null;mode='play';lag=0;last=performance.now();info();panel();paint()}
const next=()=>{if(mode==='pause')resume();else if(mode==='ready'||mode==='over'&&performance.now()-overAt>650)start()};

// 입력: 누르고 있는 동안 움직인다. 여러 개를 누르면 마지막에 누른 쪽으로 간다
const hold=new Map(),dir=()=>{let d=0;for(const v of hold.values())d=v;return d},buttons=()=>{const d=dir();$('left').classList.toggle('on',d<0);$('right').classList.toggle('on',d>0)};
function press(id,d){if(mode==='ready')start();if(mode!=='play')return;hold.delete(id);hold.set(id,d);buttons()}
function release(id){if(hold.delete(id))buttons()}
const side=e=>{const r=cv.getBoundingClientRect();return e.clientX<r.left+r.width/2?-1:1};
$('stage').addEventListener('pointerdown',e=>{if(e.button||e.target.closest('#win'))return;e.preventDefault();press('p'+e.pointerId,side(e))});
$('stage').addEventListener('pointermove',e=>{const id='p'+e.pointerId;if(hold.has(id)&&hold.get(id)!==side(e))press(id,side(e))});
for(const [k,d] of [['left',-1],['right',1]]){$(k).addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();press('p'+e.pointerId,d)});$(k).addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();e.stopPropagation();press('b'+k,d)}});$(k).addEventListener('keyup',()=>release('b'+k));$(k).addEventListener('blur',()=>release('b'+k))}
for(const k of ['pointerup','pointercancel'])addEventListener(k,e=>release('p'+e.pointerId));
for(const k of ['stage','cam'])$(k).addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const d={ArrowLeft:-1,ArrowRight:1}[e.key];
  if(d){e.preventDefault();if(!e.repeat)press(e.key,d)}else if(e.key===' '&&!e.target.closest('button,a')){e.preventDefault();if(!e.repeat){if(mode==='play')pause();else next()}}});
document.addEventListener('keyup',e=>release(e.key));
addEventListener('blur',()=>pause());document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
$('go').onclick=()=>{if(S.tilt&&needAsk())allow().then(ok=>{if(!ok)S.tilt=0;words();next();if(!ok)say('tiltNo')});else next()};$('pause').onclick=()=>mode==='pause'?resume():pause();$('reset').onclick=()=>{ready();start()};
$('snd').onclick=()=>{S.snd=S.snd?0:1;save();words();if(S.snd)sound.catch()};$('lang').onclick=()=>{S.lang=S.lang==='ko'?'en':'ko';save();words()};

// 기울이기: 중력의 방향으로 화면 오른쪽이 얼마나 내려갔는지 잰다. 세워 들거나 눕혀 들어도 같다. 버튼이나 키를 누르면 그쪽이 먼저다
const TILT={dead:3,full:16,far:15};             // 도: 멈춤 구간, 최고 속도가 되는 각도, 이보다 기운 채로 시작하면 그 자세를 기준으로 삼는다
let up=null,base=null,soft=0,moving=false,granted=false;
const DOE=window.DeviceOrientationEvent,mustAsk=!!DOE&&typeof DOE.requestPermission==='function',canTilt=()=>!!up||mustAsk&&navigator.maxTouchPoints>0,tilting=()=>!!S.tilt&&canTilt(),needAsk=()=>mustAsk&&!granted&&!up;
const turned=()=>(window.screen&&screen.orientation?screen.orientation.angle:window.orientation)||0;
function sensor(e){if(e.beta==null||e.gamma==null)return;const r=Math.PI/180,b=e.beta*r,c=e.gamma*r,first=!canTilt();up=[-Math.cos(b)*Math.sin(c),Math.sin(b)];if(first)words()}
const listen=()=>{removeEventListener('deviceorientation',sensor);addEventListener('deviceorientation',sensor)};
const lean=()=>{const a=turned()*Math.PI/180;return -Math.asin(Math.max(-1,Math.min(1,up[0]*Math.cos(a)-up[1]*Math.sin(a))))*180/Math.PI};
function sway(){                               // STEP마다 부른다. -1에서 1 사이의 속도
  if(!S.tilt||!up)return 0;const now=lean();if(base===null){base=Math.abs(now)<TILT.far?0:now;soft=now;moving=false}
  soft+=(now-soft)*.15;const a=soft-base,m=Math.abs(a);moving=m>(moving?TILT.dead-.5:TILT.dead+.5);
  return moving?Math.sign(a)*Math.min(1,.2+.8*Math.max(0,m-TILT.dead)/(TILT.full-TILT.dead)):0;
}
async function allow(){if(!needAsk())return true;try{granted=await DOE.requestPermission()==='granted'}catch(e){}if(granted)listen();return granted}   // iOS는 버튼을 누른 순간에만 물어볼 수 있다
$('tilt').onclick=()=>{const set=v=>{S.tilt=v;base=null;save();words();say(v?'tiltOn':'tip')};if(S.tilt)set(0);else if(needAsk()){pause();allow().then(ok=>ok?set(1):say('tiltNo'))}else set(1)};
// 기울여서 하는 동안에는 화면을 만지지 않으므로 화면 꺼짐을 막는다. 화면 회전은 설치한 앱에서만 막을 수 있어서, 회전하면 일시정지한다
let wake=null;const spin=window.screen&&screen.orientation;
function keep(){const on=mode==='play'&&tilting();if(on===!!wake)return;
  if(on){wake=navigator.wakeLock?navigator.wakeLock.request('screen').catch(()=>null):Promise.resolve(null);try{spin.lock(spin.type).catch(()=>{})}catch(e){}}
  else{wake.then(w=>w&&w.release()).catch(()=>{});wake=null;try{spin.unlock()}catch(e){}}}
const rotated=()=>{base=null;if(tilting())pause()};if(spin&&spin.addEventListener)spin.addEventListener('change',rotated);else addEventListener('orientationchange',rotated);

// 마우스나 손가락으로 누른 버튼에는 포커스를 남기지 않는다. 스페이스바가 그 버튼을 다시 누르는 것을 막는다
addEventListener('click',e=>{if(e.detail&&document.activeElement&&document.activeElement.closest('button'))document.activeElement.blur()});

// 그림 설명: 게임과 같은 그리기 코드를 쓴다
const arrow=(q,x,y,s,d)=>{q.save();q.translate(x,y);q.scale(d*s,s);q.beginPath();q.moveTo(.5,0);q.lineTo(0,-.45);q.lineTo(0,-.18);q.lineTo(-.5,-.18);q.lineTo(-.5,.18);q.lineTo(0,.18);q.lineTo(0,.45);q.closePath();q.fillStyle='#ffd23f';q.fill();q.lineWidth=.1;q.lineJoin='round';q.strokeStyle='#7a4a00';q.stroke();q.restore()};
const HOW=[(q,v)=>{drawKid(q,v,{x:5,face:1,run:0,mood:''});arrow(q,X(v,3.3),Y(v,.85),v.u*1.1,-1);arrow(q,X(v,6.7),Y(v,.85),v.u*1.1,1)},
 (q,v)=>{drawKid(q,v,{x:3.7,face:-1,run:.8,mood:''});put(q,FR.poop,X(v,6),v.fy-.1*v.u,1.35*v.u,{sx:1.35,sy:.55});q.font=`${.95*v.u}px "DP Title",sans-serif`;q.textAlign='center';q.lineWidth=.22*v.u;q.lineJoin='round';q.strokeStyle='#fff';q.fillStyle='#c8321f';q.strokeText('+1',X(v,6),Y(v,1.05));q.fillText('+1',X(v,6),Y(v,1.05))},
 (q,v)=>{drawKid(q,v,{x:5,face:1,run:0,umb:true,mood:''});drawPoop(q,v,{x:5.05,y:3.1,s:.8,spin:0},0)}];
function how(){$('how').innerHTML=t().how.map(([h,p],i)=>`<li><canvas id="h${i}" aria-hidden="true"></canvas><p><b>${h}</b>${p}${!i&&canTilt()?t().tiltHow:''}</p></li>`).join('');
  HOW.forEach((f,i)=>{const c=$('h'+i),w=c.clientWidth||112,h=c.clientHeight||78,r=Math.min(3,window.devicePixelRatio||1),q=c.getContext('2d');c.width=w*r;c.height=h*r;q.scale(r,r);const k=i===2?3.95:3.1,u=h/k,v={w,h,u,ox:w/2-5*u,fy:h-.42*u,H:k-.42};backdrop(q,v,skyAt(1),0);f(q,v)})}
function words(){const x=t();document.documentElement.lang=S.lang;document.title=$('title').textContent=x.title;cv.setAttribute('aria-label',x.board);
  $('left').innerHTML=icon('left')+`<span>${x.left}</span>`;$('right').innerHTML=`<span>${x.right}</span>`+icon('right');$('reset').innerHTML=icon('reset')+`<span>${x.reset}</span>`;$('hub').setAttribute('aria-label',$('hub').title=x.list);
  $('snd').innerHTML=icon(S.snd?'on':'off');$('snd').setAttribute('aria-label',S.snd?x.on:x.off);$('snd').title=S.snd?x.on:x.off;$('snd').setAttribute('aria-pressed',!!S.snd);$('lang').innerHTML=icon('globe')+`<span>${x.lang}</span>`;$('lang').setAttribute('aria-label',x.lang);
  $('tilt').hidden=!canTilt();$('bar').classList.toggle('tri',canTilt());$('tilt').innerHTML=icon('tilt')+`<span>${x.tilt[S.tilt]}</span>`;$('tilt').setAttribute('aria-pressed',!!S.tilt);
  $('inst').innerHTML=icon('inst')+`<span>${x.inst}</span>`;$('ios').textContent=x.ios;say(...tip);info();if(mode!=='over'||!$('win').hidden)panel();how()}
words();resize();listen();const ro=new ResizeObserver(resize);ro.observe(cv);art.ready=()=>{paint();how()};if(art.img)art.ready();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(how);

// 앱 설치와 오프라인 실행. 다른 페이지 안에 들어간 화면에서는 켜지 않는다
const alone=window===top,app=navigator.standalone===true||!!(window.matchMedia&&matchMedia('(display-mode:standalone)').matches);let ask=null;
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;$('inst').hidden=false});addEventListener('appinstalled',()=>{ask=null;$('inst').hidden=true});
if(ios&&!app&&alone)$('inst').hidden=false;
$('inst').onclick=async()=>{if(ask){const a=ask;ask=null;$('inst').hidden=true;a.prompt();await a.userChoice.catch(()=>0)}else if(ios)$('ios').hidden=!$('ios').hidden};
if('serviceWorker' in navigator&&alone)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
