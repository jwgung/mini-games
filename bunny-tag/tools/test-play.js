// 모의 플레이 검사: node tools/test-play.js [화면을 저장할 폴더]. npm jsdom, @napi-rs/canvas 필요
// 문제 30개를 푸는 검사는 네 프로세스로 나눠 동시에 실행한다
const {JSDOM}=require(process.env.JSDOM||'jsdom'),NC=require(process.env.CANVAS||'@napi-rs/canvas'),fs=require('fs'),path=require('path'),D=path.join(__dirname,'..'),OUT=process.argv[2];
const E=require('../engine.js'),{PUZZLES,SIZES}=require('../puzzles.js'),G=require('../draw.js');let pass=0,fail=0,SHEET;const ok=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n))};
const tick=()=>new Promise(r=>setTimeout(r,0)),MAPS=PUZZLES.map(p=>E.parse(p.rows));
function open(store={},o={}){
  const html=fs.readFileSync(D+'/index.html','utf8').replace(/<script src.*<\/script>/,''),dom=new JSDOM(html,{url:'https://x.test/mini-games/bunny-tag/',runScripts:'outside-only',pretendToBeVisual:false}),w=dom.window,d=w.document;
  let now=1000,q=[];const errors=[];w.performance.now=()=>now;w.requestAnimationFrame=f=>(q.push(f),q.length);w.ResizeObserver=class{constructor(f){this.f=f}observe(){}};w.devicePixelRatio=2;
  w.Image=class{set src(v){Promise.resolve().then(()=>{this._c=SHEET;this.onload&&this.onload()})}};w.matchMedia=s=>({matches:/reduced/.test(s)?!!o.calm:false,addEventListener(){}});Object.defineProperty(w.navigator,'language',{value:o.nav||'ko-KR'});
  const [cw,ch]=o.size||[378,480];for(const c of [w.HTMLCanvasElement]){Object.defineProperty(c.prototype,'clientWidth',{get(){return this.id==='cv'?cw:112}});Object.defineProperty(c.prototype,'clientHeight',{get(){return this.id==='cv'?ch:92}});
    const real=e=>e._c||(e._c=NC.createCanvas(e.width||300,e.height||150));for(const k of ['width','height'])Object.defineProperty(c.prototype,k,{get(){return this['_'+k]||0},set(v){this['_'+k]=v;real(this)[k]=v},configurable:true});c.prototype.getContext=function(){const q=real(this).getContext('2d');if(!q.wrapped){const d=q.drawImage.bind(q);q.drawImage=(m,...a)=>d(m._c||m,...a);q.wrapped=1}return q};c.prototype.getBoundingClientRect=()=>({left:0,top:0,width:cw,height:ch});c.prototype.setPointerCapture=()=>{}}
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};
  
  for(const [k,v] of Object.entries(store))w.localStorage.setItem(k,v);w.addEventListener('error',e=>errors.push(e.message));
  const code=['engine.js','puzzles.js','draw.js','game.js'].map(f=>fs.readFileSync(D+'/'+f,'utf8')).join('\n');w.eval(code);
  const $=i=>d.getElementById(i),run=ms=>{const end=now+ms;while(now<end){now+=16;const l=q;q=[];l.forEach(f=>f(now))}};run(50);
  const st=()=>JSON.parse(w.localStorage.getItem('bunny-tag-1')),idx=()=>PUZZLES.findIndex(p=>p.id===st().i),view=()=>G.makeView(MAPS[idx()],cw,ch);
  const ev=(t,x,y)=>{const e=new w.MouseEvent(t,{clientX:x,clientY:y,bubbles:true,cancelable:true});Object.defineProperty(e,'pointerId',{value:1});$('cv').dispatchEvent(e)};
  const swipe=q=>{const [x,y]=E.STEP['URDL'[q]];ev('pointerdown',200,200);ev('pointermove',200+x*30,200+y*30);ev('pointerup',200+x*30,200+y*30)},key=q=>d.dispatchEvent(new w.KeyboardEvent('keydown',{key:['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][q],bubbles:true}));
  const tap=(m,q)=>{const v=view(),[x,y]=v.at(m+MAPS[idx()].d[q]);ev('pointerdown',x,y);ev('pointerup',x,y)};
  const shot=n=>OUT&&fs.writeFileSync(`${OUT}/${n}.png`,(()=>{const c=NC.createCanvas(cw*2,ch*2),g=c.getContext('2d');g.fillStyle='#f7c1b8';g.fillRect(0,0,cw*2,ch*2);g.drawImage($('cv')._c,0,0);return c.toBuffer('image/png')})());
  return {w,d,$,run,ev,swipe,key,tap,shot,errors,idx,st,text:i=>$(i).textContent,store:()=>Object.fromEntries(Object.keys(w.localStorage).map(k=>[k,w.localStorage.getItem(k)]))}}
const at=(i,m,s)=>({'bunny-tag-1':JSON.stringify({i:PUZZLES[i].id,m:m?{[PUZZLES[i].id]:m}:{},s:s||{}})});
(async()=>{SHEET=await NC.loadImage(D+'/bunnies.webp');
const CUT=[0,8,16,23,30],part=process.env.PART;
if(part){const [A,B]=[CUT[+part],CUT[+part+1]];let a=open(at(A,'',Object.fromEntries(PUZZLES.slice(0,A).map(p=>[p.id,1]))));await tick();
 for(let i=A;i<B;i++){ok('at '+i,a.idx()===i);const P=MAPS[i],sol=E.solve(P,P.start);let s=P.start,k=0;
  for(const q of sol){if(k%3===0)a.swipe(q);else if(k%3===1)a.key(q);else a.tap(s.m,q);s=E.step(P,s,q);k++;if(i===13&&k===4){a.run(60);a.shot('p14-shock');a.run(120);a.shot('p14-run')}a.run(k%5===4?200:1500);if(k%5===4)a.run(1500);if(!E.won(s))ok(`log ${i}/${k}`,(a.st().m[PUZZLES[i].id]||'').length===k)}
  ok('win '+i,!a.$('win').hidden&&a.$('bar').hidden);ok('saved '+i,a.st().s[PUZZLES[i].id]===1&&!a.st().m[PUZZLES[i].id]);if(i===21)a.shot('p22-win');if(i<B-1)a.$('go').onclick()}
 ok('no error',!a.errors.length);if(B===30){ok('last has no next',a.$('go').hidden);ok('all solved',a.text('tip')==='푼 문제 30 / 30')}
 console.log('part',part,'pass',pass,'fail',fail);process.exit(fail?1:0)}
const parts=Promise.all([0,1,2,3].map(p=>new Promise(r=>{const c=require('child_process').spawn(process.execPath,[__filename,...process.argv.slice(2)],{env:{...process.env,PART:p},stdio:'inherit'});c.on('exit',x=>r(x))})));
// 규칙
const M=r=>E.parse(r),one=(rows,q)=>{const P=M(rows),u=E.step(P,P.start,q);return u&&u.b.map(c=>c<0?-1:[c%P.w,Math.floor(c/P.w)].join())};
ok('runs to the end',one(['########','#M.a...#','########'],1).join()==='6,1');ok('notices around a corner',one(['#####','#M..#','##.##','##a##','##.##','##..#','#####'],1).join()==='3,5');
ok('not from three spaces',one(['########','#M...a.#','########'],1).join()==='5,1');ok('prefers the loop to a dead end',one(['#########','#M.a....#','####.##.#','####.##.#','####....#','####.####','####.####','####.####','####.####','####.####','#########'],1).join()==='7,4');
ok('never past the mother',one(['######','#.#..#','#M.a##','######'],1).join()==='4,1');
ok('cornered stays and is caught',(()=>{const P=M(['######','#.M.a#','######']);let s=E.step(P,P.start,1);const r=s.b[0]===P.start.b[0];s=E.step(P,s,1);return r&&E.won(s)})());
// 도망가면 항상 처음보다 멀어지고, 엄마 옆 칸을 지나지 않는다. 제자리에 있는 토끼에게는 더 먼 칸으로 갈 길이 없다
{let far=true,safe=true,stay=true,r=11;MAPS.forEach(P=>{for(let z=0;z<60;z++){let s=P.start;for(let k=0;k<25;k++){r=r*48271%2147483647;const u=E.step(P,s,r%4);if(!u)continue;const f=E.dist(P,u.m);u.runs.forEach((R,i)=>{if(!R)return;const b=s.b[i];if(R.length){if(f[u.b[i]]<=f[b])far=false;if(R.some(c=>f[c]<2))safe=false}else if(P.d.some(x=>P.open[b+x]&&f[b+x]>f[b]&&!u.b.includes(b+x)&&!s.b.includes(b+x)))stay=false});if(E.won(u))break;s=u}}});ok('always farther',far);ok('keeps clear of the mother',safe);ok('stays only when trapped',stay)}
ok('front bunny runs first',one(['########','#M.ab..#','########'],1).join(' ')==='5,1 6,1');ok('wall stops',E.step(M(['####','#Ma#','####']),M(['####','#Ma#','####']).start,0)===null);
ok('unsolvable',E.solve(M(['#######','#M#.a.#','#######']),M(['#######','#M#.a.#','#######']).start)===null);
// 문제
ok('30 puzzles',PUZZLES.length===30&&SIZES.reduce((a,b)=>a+b)===30&&new Set(PUZZLES.map(p=>p.id)).size===30);
for(const P of MAPS){const q=[P.start.m],seen=new Set(q);while(q.length){const c=q.pop();for(const d of P.d)if(P.open[c+d]&&!seen.has(c+d)){seen.add(c+d);q.push(c+d)}}ok('connected',seen.size===P.open.filter(x=>x).length&&P.start.b.every(b=>seen.has(b)));const x=(c)=>c%P.w===0||c%P.w===P.w-1||c<P.w||c>=P.w*(P.h-1);ok('border',P.open.every((o,c)=>!o||!x(c)))}
for(const [w,h] of [[378,330],[378,480],[340,360],[430,620],[760,800]])for(const P of MAPS){const v=G.makeView(P,w,h);ok('layout',v.bx>=5&&v.by-v.row*v.k>=-1&&v.bx+v.bw<=w-5&&v.by+v.bh<=h-4&&v.k>=30)}
// 화면
let a=open();await tick();a.run(60);ok('no error',!a.errors.length);ok('title',a.text('title')==='토끼 술래잡기'&&a.text('name')==='1단계 1번');ok('undo off',a.$('undo').disabled);a.shot('p1');if(OUT)for(let i=0;i<3;i++)fs.writeFileSync(`${OUT}/how${i}.png`,a.$('h'+i)._c.toBuffer('image/png'));
a.key(0);ok('wall tip',a.text('tip')==='벽이라 갈 수 없습니다.'&&a.$('undo').disabled);
a=open(at(12));await tick();a.run(60);a.shot('p13');const sol=E.solve(MAPS[12],MAPS[12].start);for(const q of sol.slice(0,4)){a.key(q);a.run(1200)}const log=a.st().m[PUZZLES[12].id];ok('log',log===sol.slice(0,4).map(q=>'URDL'[q]).join(''));
let b=open(a.store());ok('resume',b.st().m[PUZZLES[12].id]===log&&!b.$('undo').disabled);for(let i=0;i<4;i++)b.$('undo').onclick();ok('undo all',b.$('undo').disabled&&!b.st().m[PUZZLES[12].id]);
a.$('next').onclick();a.$('prev').onclick();ok('keep per puzzle',a.st().m[PUZZLES[12].id]===log);a.$('reset').onclick();ok('reset',a.$('undo').disabled);
a.ev('pointerdown',200,200);{const v=G.makeView(MAPS[12],378,480),q=sol[0],[x,y]=E.STEP['URDL'[q]];a.ev('pointermove',200+x*25,200+y*25);a.ev('pointermove',200+x*25-x*v.k,200+y*25-y*v.k)}a.run(2500);ok('long drag moves twice',(a.st().m[PUZZLES[12].id]||'').length===2);a.ev('pointerup',0,0);
// 화면에 그린 토끼의 위치가 한 프레임에 반 칸 넘게 바뀌지 않는다. 이동 중에 다음 방향키나 힌트를 눌러도 같다
for(let i=12;i<30;i++){const P=MAPS[i],v=G.makeView(P,378,480);a=open(at(i));let prev={},cur={},skip=0;a.w.bunny=(g,x,y,k,who,pose,s,hop,al)=>{if(s>.75&&al===undefined&&pose!=='happy')cur[who]=[x,y]};
 const play=n=>{while(n--){cur={};a.run(16);for(const k in cur)if(prev[k]&&Math.hypot(cur[k][0]-prev[k][0],cur[k][1]-prev[k][1])>v.k*.5)skip++;if(Object.keys(cur).length)prev=cur}};
 E.solve(P,P.start).forEach((q,n)=>{a.key(q);play(n%3?80:9);if(n%5===4)a.$('hint').onclick()});play(200);ok('no skipped movement '+(i+1),!skip)}
for(const i of [7,20,29]){const T=Date.now();a=open(at(i));a.$('hint').onclick();ok(`hint ${i} ${Date.now()-T}ms`,a.text('tip')==='노란 화살표 방향으로 가세요.'&&Date.now()-T<2500);await tick();a.run(60);a.shot('hint'+i)}
// 풀 수 없는 상태가 있는 문제에서 안내를 확인한다
// 힌트는 한 판에 세 번. 되돌리기, 처음부터, 다시 열기, 다른 문제로는 늘어나지 않고 풀면 다시 세 번이다
{const I=20,Q=PUZZLES[I],P=MAPS[I],n=()=>a.text('hint').trim(),tip='노란 화살표 방향으로 가세요.';a=open(at(I));ok('hint 3',n()==='힌트 3'&&!a.$('hint').disabled);
 let s=P.start;const go=()=>{const q=E.solve(P,s)[0];a.key(q);s=E.step(P,s,q);a.run(1500)};for(let k=0;k<3;k++){a.$('hint').onclick();ok('hint used '+k,n()==='힌트 '+(2-k));a.$('hint').onclick();ok('same hint is free '+k,n()==='힌트 '+(2-k)&&a.text('tip')===tip);if(k<2)go()}
 ok('hint off',a.$('hint').disabled&&/0회 남음/.test(a.$('hint').getAttribute('aria-label')));const last=JSON.stringify(a.st().h[Q.id]);go();a.$('hint').onclick();ok('no fourth hint',JSON.stringify(a.st().h[Q.id])===last&&a.text('tip')!==tip);
 a.$('undo').onclick();ok('undo keeps count',n()==='힌트 0');a.$('reset').onclick();ok('reset keeps count',n()==='힌트 0'&&a.$('hint').disabled);a.$('next').onclick();ok('next puzzle has 3',n()==='힌트 3');a.$('prev').onclick();ok('back keeps count',n()==='힌트 0');
 a=open(a.store());ok('reload keeps count',n()==='힌트 0');a.$('lang').onclick();ok('english',n()==='Hint 0');a.$('lang').onclick();
 for(const q of E.solve(P,P.start)){a.key(q);a.run(1500)}ok('won with no hints left',!a.$('win').hidden&&!a.st().h[Q.id]);a.$('again').onclick();ok('new round has 3',n()==='힌트 3'&&!a.$('hint').disabled);
 a=open();a.$('hint').onclick();ok('guide is free',n()==='힌트 3')}
{let done=false;for(let i=1;i<30&&!done;i++){const P=MAPS[i];let r=i*977+1;for(let z=0;z<30&&!done;z++){let s=P.start,m='';for(let k=0;k<14;k++){r=r*48271%2147483647;const q=r%4,u=E.step(P,s,q);if(!u||E.won(u))continue;s=u;m+='URDL'[q]}if(E.solve(P,s)===null){a=open(at(i,m));a.$('hint').onclick();ok('dead tip',/풀 수 없습니다/.test(a.text('tip'))&&a.$('undo').classList.contains('now'));done=true}}}if(!done)console.log('풀 수 없는 상태 없음(무작위 확인)')}
a=open({},{nav:'en-US'});ok('en',a.text('title')==='Bunny Tag');a.$('lang').onclick();ok('ko',a.text('title')==='토끼 술래잡기');a=open({'mini-games-1':'{"lang":"en"}'});ok('lang from menu',a.text('title')==='Bunny Tag');
a=open({},{calm:true});for(const q of E.solve(MAPS[0],MAPS[0].start)){a.key(q);a.run(30)}a.run(60);ok('calm win',!a.$('win').hidden);a.$('open').onclick();ok('list',a.$('lv').querySelectorAll('button').length===30&&a.$('lv').querySelectorAll('.ok').length===1);
for(const bad of ['x','null','{"i":5}',JSON.stringify({i:'zz',m:{[PUZZLES[0].id]:'??'}})]){a=open({'bunny-tag-1':bad});ok('bad save',!a.errors.length&&a.idx()===0)}
parts.then(r=>{ok('all puzzles played',r.every(x=>x===0));console.log('pass',pass,'fail',fail);process.exit(fail?1:0)})})();
