// 진행, 입력, 저장, 소리
{
const $=id=>document.getElementById(id);
const START=SIZES.map((_,l)=>SIZES.slice(0,l).reduce((a,b)=>a+b,0)), levelOf=i=>START.filter(a=>a<=i).length-1;
const TX={
 ko:{title:'토끼 술래잡기',lang:'English',undo:'되돌리기',reset:'처음부터',hint:'힌트',list:'문제 목록',prev:'이전 문제',next:'다음 문제',again:'다시 풀기',left:n=>`힌트, ${n}회 남음`,close:'닫기',hub:'게임 목록',inst:'앱 설치',ios:'Safari의 공유 버튼을 누르고 "홈 화면에 추가"를 선택하세요.',on:'소리 켜짐',off:'소리 꺼짐',
  name:(l,n)=>`${l}단계 ${n}번`,level:l=>`${l}단계`,solved:'푼 문제',
  first:'엄마 토끼를 밀어서 움직이세요.',play:'아기 토끼를 막다른 길로 모세요.',path:'화살표로 가면 토끼가 같은 색 점선으로 도망갑니다.',corner:'도망갈 곳이 없는 토끼는 잡을 수 있습니다.',got:n=>`${n}마리 남았습니다.`,wall:'벽이라 갈 수 없습니다.',hinted:'노란 화살표 방향으로 가세요.',dead:'지금 상태에서는 풀 수 없습니다. 되돌리기를 누르세요.',lost:'힌트를 찾지 못했습니다. 되돌리기를 누르고 다시 시도하세요.',
  win:'모두 잡음',done:n=>`푼 문제 ${n} / ${PUZZLES.length}`,board:'토끼굴. 방향키로 엄마 토끼를 움직입니다.',
  how:[['목표','도망가는 아기 토끼를 모두 잡습니다.'],['도망','두 칸 안으로 다가가면, 갈 수 있는 가장 먼 곳으로 도망갑니다.'],['잡기','막다른 길로 몰면 잡을 수 있습니다. 토끼는 달리 갈 곳이 없을 때만 막다른 길로 갑니다.']]},
 en:{title:'Bunny Tag',lang:'한국어',undo:'Undo',reset:'Restart',hint:'Hint',list:'Puzzles',prev:'Previous puzzle',next:'Next puzzle',again:'Play again',left:n=>`Hint, ${n} left`,close:'Close',hub:'All games',inst:'Install app',ios:'In Safari, tap the Share button, then choose "Add to Home Screen".',on:'Sound on',off:'Sound off',
  name:(l,n)=>`Level ${l}, puzzle ${n}`,level:l=>`Level ${l}`,solved:'Solved',
  first:'Swipe to move the mother rabbit.',play:'Drive the bunnies into a dead end.',path:'Go along an arrow and the bunny runs along the dots of the same color.',corner:'A bunny with nowhere to run can be caught.',got:n=>`${n} left.`,wall:'There is a wall in the way.',hinted:'Go in the direction of the yellow arrow.',dead:'This can’t be solved from here. Tap Undo.',lost:'No hint found. Tap Undo and try again.',
  win:'All caught',done:n=>`Solved ${n} / ${PUZZLES.length}`,board:'The burrow. Move the mother rabbit with the arrow keys.',
  how:[['Goal','Catch every runaway bunny.'],['Running','A bunny runs when you come within two spaces. It goes as far away as it can.'],['Catching','Drive it into a dead end to catch it. It only enters one when it has nowhere better to go.']]}
};
const icon=n=>`<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
// 저장: i 현재 문제, m 움직인 기록(U·R·D·L), s 푼 문제, h 받은 힌트. 문제 내용(id)으로 저장해 번호가 바뀌어도 유지된다
const KEY='bunny-tag-1';let S={i:0,m:{},s:{},h:{},snd:1,lang:''};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&typeof o==='object')S={i:Math.max(0,PUZZLES.findIndex(p=>p.id===o.i)),m:o.m||{},s:o.s||{},h:o.h||{},snd:o.snd??1,lang:o.lang}}catch(e){}
if(!TX[S.lang])try{S.lang=JSON.parse(localStorage.getItem('mini-games-1')).lang}catch(e){}   // 게임 목록에서 고른 언어
if(!TX[S.lang])S.lang=/^ko/i.test(navigator.language||'ko')?'ko':'en';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({...S,i:PUZZLES[S.i].id}))}catch(e){}};
const t=()=>TX[S.lang], calm=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches), solved=()=>PUZZLES.filter(p=>S.s[p.id]).length;

let P,s,past=[],log='',anim=null,queue=[],hint=-1,next=[],face='idle',caught=[],bump=null,winAt=0,idle=null,tipKey='play';   // past 이전 상태들, next 네 방향으로 갔을 때의 결과, caught 토끼마다 잡힌 시각
const id=()=>PUZZLES[S.i].id;

// 소리
let ac;const tone=(f,to,len,vol,type='sine',at=0)=>{if(!S.snd)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
  const o=ac.createOscillator(),g=ac.createGain(),T=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,T);o.frequency.exponentialRampToValueAtTime(to,T+len);g.gain.setValueAtTime(vol,T);g.gain.exponentialRampToValueAtTime(.001,T+len);o.connect(g).connect(ac.destination);o.start(T);o.stop(T+len)}catch(e){}};
const sound={hop(){tone(300,430,.07,.13,'triangle')},run(n){for(let i=0;i<Math.min(n,6);i++)tone(620+i*30,820+i*30,.05,.09,'triangle',.05+i*.075)},no(){tone(170,120,.13,.18,'square')},got(at){tone(660,1050,.12,.24,'triangle',at);tone(1050,1320,.18,.16,'sine',at+.09)},win(at){[523,659,784,1047].forEach((f,i)=>tone(f,f*1.003,.32,.22,'triangle',at+i*.11))}};

// 화면
const cv=$('cv'),g=cv.getContext('2d');let V=null,back=null,due=0;
const paint=()=>{if(!due)due=requestAnimationFrame(frame)}, mix=(a,b,k)=>a+(b-a)*k;
function resize(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const r=Math.min(2.5,window.devicePixelRatio||1);cv.width=Math.round(w*r);cv.height=Math.round(h*r);V=makeView(P,w,h);V.r=r;
  back=document.createElement('canvas');back.width=cv.width;back.height=cv.height;const q=back.getContext('2d');q.scale(r,r);burrow(q,P,V);paint()}
const HOP=170,RUN=95,WHO=[1,2,3],SIZE=.84;      // 엄마가 한 칸 가는 시간, 아기 토끼가 한 칸 달리는 시간(ms)
const slot=i=>{const n=P.start.b.length,d=.86*V.k;return [V.w/2+(i-(n-1)/2)*d,V.by-V.k*.42]};   // 잡은 토끼를 모아 두는 자리
const lift=q=>Math.sin(Math.PI*q)*.24;
function frame(now){
  due=0;if(!V)return;const {k}=V;g.setTransform(V.r,0,0,V.r,0,0);g.clearRect(0,0,V.w,V.h);g.drawImage(back,0,0,V.w,V.h);
  let more=false,a=anim;if(a&&now>=a.t0+a.ms){anim=null;a=null;if(!winAt&&queue.length){go(queue.shift());a=anim}}
  if(a)more=true;const over=winAt&&now>=winAt,still=calm();
  // 갈 수 있는 방향과 토끼가 도망갈 길
  if(!a&&!winAt){for(let q=0;q<4;q++)if(next[q])for(let i=0;i<s.b.length;i++){const r=next[q].runs[i];if(r&&r.length){const from=V.at(s.b[i],0,-.04),off=(q%2?1:-1)*.07;trail(g,[from,...r.map(c=>V.at(c,off,off-.04))],k,HUE[q])}}}
  const who=[];                                 // [세로 위치, 그리기]
  {let x,y,hop=0,pose=face;if(a){const q=Math.min(1,(now-a.t0)/HOP),[ax,ay]=V.at(a.from),[bx,by]=V.at(a.to);x=mix(ax,bx,q);y=mix(ay,by,q);hop=lift(q);if(q<1)pose=a.dir}else [x,y]=V.at(s.m);
    if(bump&&now-bump.t<200){const q=Math.sin((now-bump.t)/200*Math.PI)*.13*k;x+=STEP[bump.d][0]*q;y+=STEP[bump.d][1]*q;more=true}else bump=null;
    if(over){pose='happy';if(!still){hop=Math.abs(Math.sin((now-winAt)/190))*.2*Math.max(0,1-(now-winAt)/1500);if(now-winAt<1500)more=true}}else if(idle&&!a){pose='blink';more=true;if(now-idle>170){idle=null;pose=face}}
    who.push([y,()=>bunny(g,x,y,k,0,pose,1.04,hop)])}
  s.b.forEach((c,i)=>{const run=a&&a.runs[i],W=WHO[i];
    if(c<0){const T=caught[i]??-1e9,q=still?1:Math.max(0,Math.min(1,(now-T)/520)),[bx,by]=slot(i);if(q<1)more=true;if(now<T){const [x,y]=V.at(a?a.to:s.m);who.push([y-1,()=>bunny(g,x,y,k,W,'shock',SIZE)]);return}
      const [ax,ay]=V.at(P.last[i]),e=1-(1-q)*(1-q);who.push([1e6,()=>{bunny(g,mix(ax,bx,e),mix(ay,by,e)-Math.sin(q*Math.PI)*k*.5,k,W,'happy',mix(SIZE,.72,e),over&&!still?Math.abs(Math.sin((now-winAt)/190+i))*.16*Math.max(0,1-(now-winAt)/1500):0);if(q>0&&q<1)heart(g,mix(ax,bx,e)+k*.42,mix(ay,by,e)-k*(.7+q*.4),k*.13,'#e8455f')}]);return}
    let x,y,hop=0,pose='idle';const m=a?now-a.t0-HOP*.55:0;
    if(run&&run.length&&m<run.length*RUN){const f=Math.max(0,m)/RUN,n=Math.min(run.length-1,Math.floor(f)),A=n?run[n-1]:a.was[i],B=run[n],q=f-n,[ax,ay]=V.at(A),[bx,by]=V.at(B);x=mix(ax,bx,q);y=mix(ay,by,q);hop=lift(q);pose=m<0?'shock':B-A===1?'R':B-A===-1?'L':B>A?'D':'U'}
    else{[x,y]=V.at(c);if(!a&&stuck(i))pose='shock';else if(idle&&!a)pose='blink'}
    who.push([y,()=>bunny(g,x,y,k,W,pose,SIZE,hop)])});
  s.b.forEach((c,i)=>{if(c>=0){const [x,y]=slot(i);g.globalAlpha=.3;bunny(g,x,y,k,WHO[i],'idle',.72,0,.3)}});
  who.sort((p,q)=>p[0]-q[0]).forEach(w=>w[1]());
  if(!a&&!winAt){const [x,y]=V.at(s.m),b=still?0:Math.sin(now/170)*.05*k;for(let q=0;q<4;q++)if(next[q]){const on=next[q].runs.some(r=>r&&r.length),hit=next[q].got>=0,[dx,dy]=STEP[ORDER[q]],h=hint===q,d=k*(q?.66:1.02)+(h?b:0),c=h?'#ffd23f':hit?'#e8455f':on?HUE[q]:'#8d5a36';
      chevron(g,x+dx*d,y+dy*d*TALL-k*(dy?.12:.1),k*(h?.24:on||hit?.17:.12),q*Math.PI/2,c,h?'#5a2030':'#fffaf0')}if(hint>=0&&!still)more=true}
  if(over&&$('win').hidden)showWin();if(winAt&&!over)more=true;if(more)paint();
}
const stuck=i=>{const r=flee(P,s.m,s.b[i],s.b.filter((c,j)=>j!==i&&c>=0));return !!r&&!r.length};   // 도망갈 곳이 없는 토끼
setInterval(()=>{if(calm()||document.hidden||anim||winAt||$('list').open)return;idle=performance.now();paint()},3400);   // 눈 깜박임

function say(k,...v){tipKey=k;const x=t()[k];$('tip').textContent=typeof x==='function'?x(...v):x}
function info(){$('count').hidden=!S.s[id()];$('undo').disabled=!past.length||!!winAt;$('reset').disabled=!past.length||!!winAt;$('hint').disabled=!!winAt||!left();$('hint').lastChild.textContent=t().hint+' '+left();$('hint').setAttribute('aria-label',t().left(left()));$('undo').classList.toggle('now',tipKey==='dead')}
// 힌트 횟수: 한 판에 HINTS번. 힌트를 받은 상태와 답을 문제별로 저장해, 되돌리기나 처음부터로 늘어나지 않고 같은 상태에서는 다시 보여 준다. 풀면 지운다
const HINTS=3,here=()=>s.m+':'+s.b,told=()=>S.h[id()]||{},left=()=>Math.max(0,HINTS-Object.keys(told()).length);
function aid(){                                 // 횟수를 쓰지 않는 힌트: 첫 문제의 안내와 이미 받은 힌트
  hint=won(s)?-1:told()[here()]??-1;if(hint<0&&S.i===0&&!S.s[id()]&&!won(s)){const r=solve(P,s);if(r&&r.length)hint=r[0]}}
function look(){                                // 네 방향의 결과를 미리 계산한다
  next=[0,1,2,3].map(q=>step(P,s,q));aid()}
function guide(){if(won(s))return;if(s.b.some((c,i)=>c>=0&&stuck(i)))say('corner');else if(S.i<3&&next.some(n=>n&&n.runs.some(r=>r&&r.length)))say('path');else say(S.i===0&&!past.length?'first':'play')}
function load(i,replay){
  S.i=i;const Z=PUZZLES[i];P=parse(Z.rows);P.last=[];s=P.start;past=[];log='';anim=null;queue=[];hint=-1;bump=null;winAt=0;caught=[];face='idle';$('win').hidden=true;$('bar').hidden=false;
  if(replay)for(const d of String(S.m[Z.id]||'')){const q=ORDER.indexOf(d),u=q<0?null:step(P,s,q);if(!u||won(u))break;past.push(s);if(u.got>=0)P.last[u.got]=u.m;s=u;log+=d}
  keep();$('name').textContent=t().name(levelOf(i)+1,i-START[levelOf(i)]+1);$('prev').disabled=!i;$('next').disabled=i===PUZZLES.length-1;
  look();guide();info();save();resize()}
const keep=()=>{if(log)S.m[id()]=log;else delete S.m[id()]};
function move(q){if(winAt)return;if(anim){if(queue.length<2)queue.push(q);return}go(q);paint()}
function go(q){                                 // 한 칸 움직이기
  const u=step(P,s,q);idle=null;if(!u){bump={d:ORDER[q],t:performance.now()};queue=[];sound.no();say('wall');info();return}
  const now=performance.now(),run=Math.max(0,...u.runs.map(r=>r?r.length:0)),ms=calm()?0:Math.max(HOP,run?HOP*.55+run*RUN:0,u.got>=0?HOP+120:0);
  past.push(s);anim={from:s.m,to:u.m,dir:ORDER[q],was:s.b,runs:u.runs,t0:now,ms};s=u;log+=ORDER[q];hint=-1;if(run)queue=[];keep();sound.hop();if(run)sound.run(run);
  if(u.got>=0){P.last[u.got]=u.m;caught[u.got]=now+(calm()?0:HOP*.8);sound.got(calm()?0:HOP/1000)}
  look();if(won(s)){winAt=now+ms+(calm()?0:360);queue=[];S.s[id()]=1;delete S.m[id()];delete S.h[id()];sound.win((ms+300)/1000)}else{guide();if(u.got>=0)say('got',s.b.filter(c=>c>=0).length)}
  info();save()}
function undo(){if(!past.length||winAt)return;s=past.pop();log=log.slice(0,-1);anim=null;queue=[];hint=-1;bump=null;s.b.forEach((c,i)=>{if(c>=0)delete caught[i]});keep();sound.hop();look();guide();info();save();paint()}
function showWin(){const x=t();$('wt').textContent=x.win;$('go').hidden=S.i===PUZZLES.length-1;$('bar').hidden=true;$('win').hidden=false;tipKey='win';$('tip').textContent=x.done(solved());($('go').hidden?$('again'):$('go')).focus({preventScroll:true})}
function help(){if(winAt)return;aid();if(hint<0&&!left())return;queue=[];const r=hint<0?solve(P,s):[hint];if(r&&r.length){if(hint<0){hint=r[0];S.h[id()]={...told(),[here()]:hint};save()}say('hinted')}else say(r===null?'dead':'lost');info();paint()}

// 입력: 밀기(누른 채 계속 끌면 이어서 움직인다), 엄마 옆 칸 누르기, 방향키
const local=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};let drag=null;
cv.addEventListener('pointerdown',e=>{if(e.button||drag||!V)return;drag={id:e.pointerId,p:local(e),moved:false};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
const swipe=(e,min)=>{const [x,y]=local(e),dx=x-drag.p[0],dy=y-drag.p[1];if(Math.max(Math.abs(dx),Math.abs(dy))<min)return;drag.moved=true;drag.p=[x,y];move(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0))};
cv.addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id)swipe(e,drag.moved?Math.max(34,V.k*.8):22)});
cv.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;if(!drag.moved)swipe(e,12);const d=drag;drag=null;if(d.moved)return;
  const [x,y]=local(e),[mx,my]=V.at(s.m),dx=(x-mx)/V.k,dy=(y-my)/V.k/TALL;if(Math.max(Math.abs(dx),Math.abs(dy))<.42)return;move(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0))});
cv.addEventListener('pointercancel',()=>drag=null);
document.addEventListener('keydown',e=>{if($('list').open)return;const q={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3}[e.key];
  if(q!==undefined&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();move(q)}else if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'){e.preventDefault();undo()}});
$('undo').onclick=undo;$('reset').onclick=$('again').onclick=()=>load(S.i);$('hint').onclick=help;
$('go').onclick=$('next').onclick=()=>{if(S.i<PUZZLES.length-1)load(S.i+1,true)};$('prev').onclick=()=>{if(S.i)load(S.i-1,true)};
$('open').onclick=()=>{list();$('list').showModal()};$('shut').onclick=()=>$('list').close();$('list').onclick=e=>{if(e.target===$('list'))$('list').close()};
$('lv').onclick=e=>{const b=e.target.closest('button');if(b){$('list').close();load(+b.dataset.i,true)}};
$('snd').onclick=()=>{S.snd=S.snd?0:1;save();words();if(S.snd)sound.hop()};$('lang').onclick=()=>{S.lang=S.lang==='ko'?'en':'ko';save();words()};
function list(){$('sum').textContent=t().done(solved());
  $('lv').innerHTML=SIZES.map((n,l)=>`<h3>${t().level(l+1)}</h3><div>${Array.from({length:n},(_,k)=>{const i=START[l]+k,ok=S.s[PUZZLES[i].id];return `<button type="button" data-i="${i}"${i===S.i?' aria-current="true"':''}${ok?' class="ok"':''} aria-label="${t().name(l+1,k+1)}${ok?', '+t().solved:''}"><b>${k+1}</b>${ok?icon('ok'):''}</button>`}).join('')}</div>`).join('')}

// 그림 설명: 게임과 같은 그리기 코드를 쓴다
const HOW=[['####','#ab#','####'],['#####','#M.a#','###.#','##..#','#####'],['#####','#Ma##','#.###','#..##','#####']].map(parse);
function how(){$('how').innerHTML=t().how.map(([h,p],i)=>`<li><canvas id="h${i}" aria-hidden="true"></canvas><p><b>${h}</b>${p}</p></li>`).join('');
  HOW.forEach((p,i)=>{const c=$('h'+i),w=c.clientWidth||112,h=c.clientHeight||92,r=Math.min(3,window.devicePixelRatio||1),q=c.getContext('2d');c.width=w*r;c.height=h*r;q.scale(r,r);
    if(!i){const k=60;bunny(q,w*.5,h*.7,k,0,'happy',1.02);bunny(q,w*.2,h*.8,k,1,'happy',.68);bunny(q,w*.8,h*.8,k,2,'happy',.68);return}
    const v=makeView(p,w+8,h+8,0);q.translate(-4,-4);burrow(q,p,v);const [x,y]=v.at(p.start.m),b=p.start.b[0],go=step(p,p.start,1),run=go&&go.runs[0]&&go.runs[0].length?go.runs[0]:null;if(run)trail(q,[b,...run].map(c=>v.at(c)),v.k,HUE[1]);
    bunny(q,...v.at(b),v.k,1,run?'idle':'shock',.84);bunny(q,x,y,v.k,0,'idle',1.04);chevron(q,x+v.k*(run?.66:.52),y-v.k*.1,v.k*.17,Math.PI/2,run?HUE[1]:'#e8455f')})}
function words(){const x=t();$('count').innerHTML=icon('ok')+`<span>${x.solved}</span>`;document.documentElement.lang=S.lang;$('title').textContent=x.title;cv.setAttribute('aria-label',x.board);
  for(const [id,ic] of [['undo','undo'],['reset','reset'],['hint','hint'],['open','list']])$(id).innerHTML=icon(ic)+`<span>${x[id==='open'?'list':id]}</span>`;
  $('snd').innerHTML=icon(S.snd?'on':'off');$('snd').setAttribute('aria-label',$('snd').title=S.snd?x.on:x.off);$('snd').setAttribute('aria-pressed',!!S.snd);
  $('lang').innerHTML=icon('globe')+`<span>${x.lang}</span>`;$('lang').setAttribute('aria-label',x.lang);for(const id of ['prev','next'])$(id).setAttribute('aria-label',x[id]);
  $('go').textContent=x.next;$('again').textContent=x.again;$('lt').textContent=x.list;$('inst').innerHTML=icon('inst')+`<span>${x.inst}</span>`;$('ios').textContent=x.ios;$('shut').setAttribute('aria-label',x.close);$('hub').setAttribute('aria-label',$('hub').title=x.hub);
  $('name').textContent=x.name(levelOf(S.i)+1,S.i-START[levelOf(S.i)]+1);if(winAt){if(!$('win').hidden)showWin()}else if(tipKey==='got')say('got',s.b.filter(c=>c>=0).length);else say(tipKey);info();how();if($('list').open)list()}
load(S.i,true);words();new ResizeObserver(resize).observe(cv);art.ready=()=>{how();paint()};if(art.img)art.ready();
// 앱 설치와 오프라인 실행. 다른 페이지 안에 들어간 화면에서는 켜지 않는다
const alone=window===window.parent,app=navigator.standalone===true||!!(window.matchMedia&&matchMedia('(display-mode:standalone)').matches);let ask=null;
if(!/\/mini-games\//.test(location.pathname))$('hub').hidden=true;            // 게임 목록이 없는 곳에서는 버튼을 숨긴다
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;$('inst').hidden=false});addEventListener('appinstalled',()=>{ask=null;$('inst').hidden=true});
if(ios&&!app&&alone)$('inst').hidden=false;
$('inst').onclick=async()=>{if(ask){const a=ask;ask=null;$('inst').hidden=true;a.prompt();await a.userChoice.catch(()=>0)}else if(ios)$('ios').hidden=!$('ios').hidden};
if('serviceWorker' in navigator&&alone&&!$('hub').hidden)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
