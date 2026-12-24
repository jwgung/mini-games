// 진행, 입력, 저장, 소리
{
const $=id=>document.getElementById(id);
const START=SIZES.map((_,l)=>SIZES.slice(0,l).reduce((a,b)=>a+b,0)), levelOf=i=>START.filter(a=>a<=i).length-1;
const TX={
 ko:{title:'색깔 물병 정리',lang:'English',undo:'되돌리기',reset:'처음부터',hint:'힌트',list:'문제 목록',prev:'이전 문제',next:'다음 문제',again:'다시 풀기',left:n=>`힌트, ${n}회 남음`,close:'닫기',hub:'게임 목록',inst:'앱 설치',ios:'Safari의 공유 버튼을 누르고 "홈 화면에 추가"를 선택하세요.',on:'소리 켜짐',off:'소리 꺼짐',
  name:(l,n)=>`${l}단계 ${n}번`,level:l=>`${l}단계`,solved:'푼 문제',
  play:'병을 누르고, 물을 부을 병을 누르세요.',to:'물을 부을 병을 누르세요.',color:'맨 위의 색이 다르면 부을 수 없습니다.',max:'가득 찬 병에는 부을 수 없습니다.',stuck:'부을 수 있는 병이 없습니다. 되돌리기를 누르세요.',dead:'지금 상태에서는 풀 수 없습니다. 되돌리기를 누르세요.',lost:'힌트를 찾지 못했습니다. 되돌리기를 누르고 다시 시도하세요.',hinted:'노란 화살표를 따라 누르세요.',
  win:'정리 완료',done:n=>`푼 문제 ${n} / ${PUZZLES.length}`,colors:['빨강','주황','노랑','초록','파랑','보라','분홍','청록','갈색'],
  bottle:(n,b,s)=>`${n}번 병, ${b||'빈 병'}${s?', '+s:''}`,sealed:'완성',picked:'선택됨',units:(c,n)=>`${c} ${n}칸`,board:'물병',
  how:[['목표','같은 색을 한 병에 모두 모읍니다.'],['붓기','병을 누르고, 물을 부을 병을 누릅니다.'],['규칙','맨 위의 색이 같거나 빈 병이면 부을 수 있습니다.']]},
 en:{title:'Color Bottles',lang:'한국어',undo:'Undo',reset:'Restart',hint:'Hint',list:'Puzzles',prev:'Previous puzzle',next:'Next puzzle',again:'Play again',left:n=>`Hint, ${n} left`,close:'Close',hub:'All games',inst:'Install app',ios:'In Safari, tap the Share button, then choose "Add to Home Screen".',on:'Sound on',off:'Sound off',
  name:(l,n)=>`Level ${l}, puzzle ${n}`,level:l=>`Level ${l}`,solved:'Solved',
  play:'Tap a bottle, then tap where to pour it.',to:'Tap the bottle to pour into.',color:'The top colors must match.',max:'That bottle is full.',stuck:'There is nowhere left to pour. Tap Undo.',dead:'This can’t be solved from here. Tap Undo.',lost:'No hint found. Tap Undo and try again.',hinted:'Follow the yellow arrow.',
  win:'All sorted',done:n=>`Solved ${n} / ${PUZZLES.length}`,colors:['red','orange','yellow','green','blue','purple','pink','teal','brown'],
  bottle:(n,b,s)=>`Bottle ${n}, ${b||'empty'}${s?', '+s:''}`,sealed:'finished',picked:'selected',units:(c,n)=>`${c} ${n}`,board:'Bottles',
  how:[['Goal','Collect each color in one bottle.'],['Pour','Tap a bottle, then tap where to pour it.'],['Rule','Pour onto the same color or into an empty bottle.']]}
};
const icon=n=>`<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
// 저장: i 현재 문제, m 풀던 기록(두 글자가 한 수), s 푼 문제, h 받은 힌트. 문제 내용(id)으로 저장해 번호가 바뀌어도 유지된다
const KEY='color-bottles-1';let S={i:0,m:{},s:{},h:{},snd:1,lang:''};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&typeof o==='object')S={i:Math.max(0,PUZZLES.findIndex(p=>p.id===o.i)),m:o.m||{},s:o.s||{},h:o.h||{},snd:o.snd??1,lang:o.lang}}catch(e){}
if(!TX[S.lang])try{S.lang=JSON.parse(localStorage.getItem('mini-games-1')).lang}catch(e){}   // 게임 목록에서 고른 언어
if(!TX[S.lang])S.lang=/^ko/i.test(navigator.language||'ko')?'ko':'en';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({...S,i:PUZZLES[S.i].id}))}catch(e){}};
const t=()=>TX[S.lang], calm=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches), solved=()=>PUZZLES.filter(p=>S.s[p.id]).length;

let P,past=[],s,sel=-1,anims=[],corks={},hint=null,tipKey='play',bump=null,winAt=0;   // s 지금 상태, past 이전 상태들, corks 마개를 닫기 시작한 시각
const id=()=>PUZZLES[S.i].id;

// 소리
let ac;const tone=(f,to,len,vol,type='sine',at=0)=>{if(!S.snd)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
  const o=ac.createOscillator(),g=ac.createGain(),T=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,T);o.frequency.exponentialRampToValueAtTime(to,T+len);g.gain.setValueAtTime(vol,T);g.gain.exponentialRampToValueAtTime(.001,T+len);o.connect(g).connect(ac.destination);o.start(T);o.stop(T+len)}catch(e){}};
const sound={pick(){tone(520,700,.08,.14,'triangle')},put(){tone(480,330,.08,.12,'triangle')},no(){tone(170,120,.14,.2,'square')},
  pour(have,n,at){for(let i=0;i<n*3;i++){const f=300+(have*3+i)*42;tone(f,f*1.5,.085,.2,'sine',at+i*.062)}},cork(at){tone(260,620,.07,.3,'triangle',at);tone(1050,1055,.25,.12,'sine',at+.06)},win(at){[523,659,784,1047].forEach((f,i)=>tone(f,f*1.003,.32,.22,'triangle',at+i*.11))}};

// 화면
const cv=$('cv'),g=cv.getContext('2d');let W=0,HH=0,L=null,due=0,ink={};
const paint=()=>{if(!due)due=requestAnimationFrame(frame)}, ease=k=>k<.5?2*k*k:1-2*(1-k)*(1-k), mix=(a,b,k)=>a+(b-a)*k;
function theme(){const c=getComputedStyle(cv);ink={line:c.color||undefined,rim:c.caretColor||undefined}}   // 밝은 화면과 어두운 화면의 병 색은 CSS에서 정한다
function resize(){W=cv.clientWidth;HH=cv.clientHeight;if(!W||!HH)return;const r=Math.min(3,window.devicePixelRatio||1);cv.width=Math.round(W*r);cv.height=Math.round(HH*r);g.setTransform(r,0,0,r,0,0);L=layout(s.length,W,HH);theme();keys();paint()}
const T1=230,T3=210,flow=n=>150+n*170;          // 옮기기, 되돌아오기, 붓는 시간(ms)
function posed(a,now){                          // 붓는 병의 위치와 기울기
  const [hx,hy]=L.at[a.i],[tx,ty]=L.at[a.j],k=L.k,flip=tx<W/2,V=a.from.length,m=now-a.t0,F=flow(a.n);
  const spot=r=>{const [lx,ly]=lip(r);return [tx+(flip?lx:-lx)*k,ty-(H+.34)*k-ly*k]};
  const p=Math.max(0,Math.min(1,(m-T1)/F)),r1=m<T1?tiltFor(V):tiltFor(V-a.n*p),[px,py]=spot(r1),q=m<T1?ease(Math.max(0,m)/T1):m<T1+F?1:1-ease(Math.min(1,(m-T1-F)/T3));
  return {x:mix(hx,px,q),y:mix(hy-(m<T1?.28*k:0),py,q),rot:r1*q,flip,left:a.n*(1-p),p,pouring:m>=T1&&m<T1+F}}
function frame(now){
  due=0;if(!L)return;g.clearRect(0,0,W,HH);const {k,at,shelves}=L,busy={};let more=false;
  anims=anims.filter(a=>now<a.t0+T1+flow(a.n)+T3);for(const a of anims){busy[a.i]=a;busy[a.j]=busy[a.j]||a}
  for(const q of shelves)shelf(g,...q);
  const look=i=>({line:ink.line,rim:ink.rim}),tops=[];
  s.forEach((b,i)=>{const [x,y]=at[i],a=busy[i];if(a&&a.i===i){tops.push(a);return}
    let runs=runsOf(b),dx=0;if(a){const o=posed(a,now),add=a.n*Math.max(0,(o.p-.12)/.88);runs=runsOf(a.to);const c=+last(a.from);runs.length?runs[runs.length-1][1]+=add:runs.push([c,add]);
      if(o.pouring){const y1=y-(level(0,a.to.length+add))*k,y0=y-(H+.36)*k;stream.push([x,y0,mix(y0,y1,Math.min(1,o.p*7)),c])}}
    let cork=0,up=0;if(corks[i]!==undefined){cork=corks[i]===0?1:Math.max(0,Math.min(1,(now-corks[i])/320));if(cork<1)more=true;up=Math.sin(cork*Math.PI)*.1*k}
    if(bump&&bump.i===i){const m=now-bump.t;if(m<260){dx=Math.sin(m/24)*.07*k*(1-m/260);more=true}else bump=null}
    if(sel===i)up+=.28*k;
    bottle(g,x+dx,y-up,k,{...look(i),runs,cork,halo:sel>=0&&sel!==i&&!a&&amount(s,sel,i)>0});});
  for(const a of tops){const o=posed(a,now),runs=runsOf(a.from);let cut=a.n-o.left;while(cut>1e-6&&runs.length){const r=runs[runs.length-1],d=Math.min(cut,r[1]);r[1]-=d;cut-=d;if(r[1]<=1e-6)runs.pop()}
    bottle(g,o.x,o.y,k,{...look(a.i),runs,rot:o.rot,flip:o.flip})}
  for(const [x,y0,y1,c] of stream.splice(0)){const w=.13*k;g.fillStyle=PAL[c];g.beginPath();g.roundRect(x-w/2,y0,w,Math.max(w,y1-y0),w/2);g.fill()}
  if(hint&&!anims.length){const i=sel===hint[0]?hint[1]:hint[0],[x,y]=at[i],b=calm()?0:Math.sin(now/150)*.09*k;arrow(g,x,y-(H+.14)*k+b,.42*k);if(!calm())more=true}
  if(anims.length||more)paint();
  if(winAt&&now>=winAt&&$('win').hidden)showWin();else if(winAt&&$('win').hidden)paint();
}
const stream=[];
function settle(...who){anims=anims.filter(a=>!who.some(i=>a.i===i||a.j===i));}

function say(k){tipKey=k;$('tip').textContent=t()[k]}
function info(){$('count').hidden=!S.s[id()];$('undo').disabled=!past.length||!!winAt;$('reset').disabled=!past.length||!!winAt;$('hint').disabled=!!winAt||!left();$('hint').lastChild.textContent=t().hint+' '+left();$('hint').setAttribute('aria-label',t().left(left()));$('undo').classList.toggle('now',tipKey==='stuck'||tipKey==='dead')}
const label=i=>t().bottle(i+1,runsOf(s[i]).reverse().map(([c,n])=>t().units(t().colors[c],n)).join(', '),full(s[i])?t().sealed:sel===i?t().picked:'');
function keys(){                                // 키보드와 화면 읽기 프로그램에서 쓰는 병 버튼
  const box=$('keys');if(box.children.length!==s.length)box.innerHTML=s.map((_,i)=>`<button type="button" data-i="${i}"></button>`).join('');
  s.forEach((b,i)=>{const e=box.children[i],k=L?L.k:40,[x,y]=L?L.at[i]:[0,0];e.setAttribute('aria-label',label(i));e.setAttribute('aria-pressed',sel===i);e.style.cssText=`left:${x-.62*k}px;top:${y-(H+.2)*k}px;width:${1.24*k}px;height:${(H+.3)*k}px`})}
// 힌트 횟수: 한 판에 HINTS번. 힌트를 받은 상태와 답을 문제별로 저장해, 되돌리기나 처음부터로 늘어나지 않고 같은 상태에서는 다시 보여 준다. 풀면 지운다
const HINTS=3,here=()=>s.join('|'),told=()=>S.h[id()]||{},left=()=>Math.max(0,HINTS-Object.keys(told()).length);
function auto(){hint=told()[here()]||null;if(!hint&&S.i===0&&!S.s[id()]&&!won(s)){const r=solve(s);if(r&&r.length)hint=r[0]}}
function load(i,replay){
  S.i=i;P=PUZZLES[i];s=[...P.b];past=[];sel=-1;anims=[];hint=null;bump=null;winAt=0;$('win').hidden=true;$('bar').hidden=false;
  if(replay)for(const m of String(S.m[P.id]||'').match(/../g)||[]){const a=parseInt(m[0],36),b=parseInt(m[1],36);if(!(a<s.length&&b<s.length)||!amount(s,a,b))break;past.push([s,m]);s=pour(s,a,b)}
  if(won(s)){load(i);return}
  corks={};s.forEach((b,j)=>{if(full(b))corks[j]=0});log();
  $('name').textContent=t().name(levelOf(i)+1,i-START[levelOf(i)]+1);$('prev').disabled=!i;$('next').disabled=i===PUZZLES.length-1;
  auto();say('play');stuck();info();save();if(W)L=layout(s.length,W,HH);keys();paint();
}
const log=()=>{const m=past.map(p=>p[1]).join('');if(m)S.m[P.id]=m;else delete S.m[P.id]};
function stuck(){if(!won(s)&&!moves(s).length)say('stuck')}
function pick(i){settle(i);if(!s[i]||full(s[i]))return false;sel=i;sound.pick();if(hint&&hint[0]!==i)hint=null;say('to');return true}
function tap(i){                                // 병 누르기
  if(winAt)return;if(i<0){if(sel>=0){sel=-1;say('play');auto()}}
  else if(sel<0)pick(i);
  else if(i===sel){sel=-1;sound.put();say('play');auto()}
  else{const n=amount(s,sel,i);if(n)go(sel,i,n);else{const why=s[i].length>=CAP?'max':'color';bump={i,t:performance.now()};sound.no();const f=full(s[i]);if(f||!pick(i))sel=-1;auto();say(why)}}
  info();keys();paint()}
function go(i,j,n){
  settle(i,j);const a={i,j,n,from:s[i],to:s[j],t0:performance.now()};past.push([s,i.toString(36)+j.toString(36)]);s=pour(s,i,j);sel=-1;log();
  const still=calm(),end=still?0:T1+flow(n);if(!still)anims.push(a);sound.pour(a.to.length,n,still?0:T1/1000);
  if(full(s[j])){corks[j]=still?0:a.t0+end;sound.cork(end/1000)}
  auto();say('play');stuck();
  if(won(s)){winAt=a.t0+end+(still?0:420);hint=null;S.s[P.id]=1;delete S.m[P.id];delete S.h[P.id];sound.win(end/1000+.3)}
  save()}
function undo(){if(!past.length||winAt)return;s=past.pop()[0];anims=[];sel=-1;for(const j in corks)if(!full(s[j]))delete corks[j];log();sound.put();auto();say('play');stuck();info();save();keys();paint()}
function showWin(){const x=t();$('wt').textContent=x.win;$('go').hidden=S.i===PUZZLES.length-1;$('bar').hidden=true;$('win').hidden=false;say('win');$('tip').textContent=x.done(solved());($('go').hidden?$('again'):$('go')).focus({preventScroll:true})}
function help(){if(winAt)return;auto();if(!hint&&!left())return;anims=[];sel=-1;const r=hint?[hint]:solve(s);if(r&&r.length){if(!hint){hint=r[0];S.h[id()]={...told(),[here()]:hint};save()}say('hinted')}else say(r===null?'dead':'lost');info();keys();paint()}

// 입력: 병을 차례로 누르거나, 병에서 병으로 끈다
const at=e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,k=L.k;return L.at.findIndex(([a,b])=>Math.abs(x-a)<Math.min(.72*k,L.gap/2)&&y<b+.3*k&&y>b-(H+.7)*k)};
let drag=null;
cv.addEventListener('pointerdown',e=>{if(e.button||drag||!L)return;const i=at(e);drag={id:e.pointerId,i,had:sel};try{cv.setPointerCapture(e.pointerId)}catch(_){}if(sel<0||i!==sel)tap(i);else drag.off=true});
cv.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;const j=at(e);if(j>=0&&j!==d.i&&sel===d.i&&sel>=0)tap(j);else if(d.off&&j===d.i)tap(j)});
cv.addEventListener('pointercancel',()=>drag=null);
$('keys').onclick=e=>{const b=e.target.closest('button');if(b)tap(+b.dataset.i)};
document.addEventListener('keydown',e=>{if(!$('list').open&&(e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'){e.preventDefault();undo()}});
$('undo').onclick=undo;$('reset').onclick=$('again').onclick=()=>load(S.i);$('hint').onclick=help;
$('go').onclick=$('next').onclick=()=>{if(S.i<PUZZLES.length-1)load(S.i+1,true)};$('prev').onclick=()=>{if(S.i)load(S.i-1,true)};
$('open').onclick=()=>{list();$('list').showModal()};$('shut').onclick=()=>$('list').close();$('list').onclick=e=>{if(e.target===$('list'))$('list').close()};
$('lv').onclick=e=>{const b=e.target.closest('button');if(b){$('list').close();load(+b.dataset.i,true)}};
$('snd').onclick=()=>{S.snd=S.snd?0:1;save();words();if(S.snd)sound.pick()};$('lang').onclick=()=>{S.lang=S.lang==='ko'?'en':'ko';save();words()};
function list(){$('sum').textContent=t().done(solved());
  $('lv').innerHTML=SIZES.map((n,l)=>`<h3>${t().level(l+1)}</h3><div>${Array.from({length:n},(_,k)=>{const i=START[l]+k,ok=S.s[PUZZLES[i].id];return `<button type="button" data-i="${i}"${i===S.i?' aria-current="true"':''}${ok?' class="ok"':''} aria-label="${t().name(l+1,k+1)}${ok?', '+t().solved:''}"><b>${k+1}</b>${ok?icon('ok'):''}</button>`}).join('')}</div>`).join('')}

// 그림 설명: 게임과 같은 그리기 코드를 쓴다
const HOW=[(q,k,o)=>{[[2,.72],[4,1.95],[0,3.18]].forEach(([c,x])=>bottle(q,x*k,3.3*k,k,{...o,runs:[[c,4]],cork:1}))},
 (q,k,o)=>{const z=.78*k,a=tiltFor(3),[lx,ly]=lip(a),x=3.1*k,y=3.4*k,m=y-(H+.42)*z;bottle(q,x,y,z,{...o,runs:[[4,2]]});q.fillStyle=PAL[4];q.beginPath();q.roundRect(x-.07*z,m,.14*z,y-level(0,2)*z-m,.07*z);q.fill();bottle(q,x-lx*z,m-ly*z,z,{...o,runs:[[2,2],[4,1]],rot:a})},
 (q,k,o)=>{bottle(q,.8*k,3.05*k,k,{...o,runs:[[3,1],[5,2]]});bottle(q,2.05*k,3.3*k,k,{...o,runs:[[1,1],[5,1]],halo:true});bottle(q,3.3*k,3.3*k,k,{...o,runs:[],halo:true})}];
function how(){$('how').innerHTML=t().how.map(([h,p],i)=>`<li><canvas id="h${i}" aria-hidden="true"></canvas><p><b>${h}</b>${p}</p></li>`).join('');
  HOW.forEach((f,i)=>{const c=$('h'+i),w=c.clientWidth||112,h=c.clientHeight||92,r=Math.min(3,window.devicePixelRatio||1),q=c.getContext('2d');c.width=w*r;c.height=h*r;q.scale(r,r);const k=Math.min(w/3.9,h/3.5);q.translate((w-3.9*k)/2,(h-3.5*k)/2);f(q,k,{line:ink.line,rim:ink.rim})})}
function words(){const x=t();$('count').innerHTML=icon('ok')+`<span>${x.solved}</span>`;document.documentElement.lang=S.lang;$('title').textContent=x.title;$('keys').setAttribute('aria-label',x.board);
  for(const [id,ic] of [['undo','undo'],['reset','reset'],['hint','hint'],['open','list']])$(id).innerHTML=icon(ic)+`<span>${x[id==='open'?'list':id]}</span>`;
  $('snd').innerHTML=icon(S.snd?'on':'off');$('snd').setAttribute('aria-label',$('snd').title=S.snd?x.on:x.off);$('snd').setAttribute('aria-pressed',!!S.snd);
  $('lang').innerHTML=icon('globe')+`<span>${x.lang}</span>`;$('lang').setAttribute('aria-label',x.lang);for(const id of ['prev','next'])$(id).setAttribute('aria-label',x[id]);
  $('go').textContent=x.next;$('again').textContent=x.again;$('lt').textContent=x.list;$('inst').innerHTML=icon('inst')+`<span>${x.inst}</span>`;$('ios').textContent=x.ios;$('shut').setAttribute('aria-label',x.close);$('hub').setAttribute('aria-label',$('hub').title=x.hub);
  $('name').textContent=x.name(levelOf(S.i)+1,S.i-START[levelOf(S.i)]+1);say(tipKey);info();theme();how();if(s)keys();if($('list').open)list();if(!$('win').hidden)showWin()}
load(S.i,true);words();resize();new ResizeObserver(resize).observe(cv);
if(window.matchMedia){const m=matchMedia('(prefers-color-scheme:dark)');m.addEventListener&&m.addEventListener('change',()=>{theme();how();paint()})}
// 앱 설치와 오프라인 실행. 다른 페이지 안에 들어간 화면에서는 켜지 않는다
const alone=window===window.parent,app=navigator.standalone===true||!!(window.matchMedia&&matchMedia('(display-mode:standalone)').matches);let ask=null;
if(!/\/mini-games\//.test(location.pathname))$('hub').hidden=true;            // 게임 목록이 없는 곳에서는 버튼을 숨긴다
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;$('inst').hidden=false});addEventListener('appinstalled',()=>{ask=null;$('inst').hidden=true});
if(ios&&!app&&alone)$('inst').hidden=false;
$('inst').onclick=async()=>{if(ask){const a=ask;ask=null;$('inst').hidden=true;a.prompt();await a.userChoice.catch(()=>0)}else if(ios)$('ios').hidden=!$('ios').hidden};
if('serviceWorker' in navigator&&alone&&!$('hub').hidden)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
