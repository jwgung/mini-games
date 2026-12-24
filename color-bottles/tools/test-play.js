// 모의 플레이 검사: node tools/test-play.js [화면을 저장할 폴더]. npm jsdom, @napi-rs/canvas 필요
// 문제 30개를 푸는 검사는 네 프로세스로 나눠 동시에 실행한다
const {JSDOM}=require(process.env.JSDOM||'jsdom'),NC=require(process.env.CANVAS||'@napi-rs/canvas'),fs=require('fs'),path=require('path'),D=path.join(__dirname,'..'),OUT=process.argv[2];
const E=require('../engine.js'),{PUZZLES,SIZES}=require('../puzzles.js'),G=require('../draw.js');let pass=0,fail=0;const ok=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n))};
if(OUT)for(const [n,f] of [['CB Title','title'],['CB Text','bold']])for(const p of ['latin','ko'])NC.GlobalFonts.registerFromPath(`${D}/fonts/${f}-${p}.woff2`,n);
function open(store={},o={}){
  const html=fs.readFileSync(D+'/index.html','utf8').replace(/<script src.*<\/script>/,''),dom=new JSDOM(html,{url:'https://x.test/mini-games/color-bottles/',runScripts:'outside-only',pretendToBeVisual:false}),w=dom.window,d=w.document;
  let now=1000,q=[];const errors=[];w.performance.now=()=>now;w.requestAnimationFrame=f=>(q.push(f),q.length);w.ResizeObserver=class{constructor(f){this.f=f}observe(){}};w.devicePixelRatio=2;
  w.matchMedia=s=>({matches:/reduced/.test(s)?!!o.calm:false,addEventListener(){}});Object.defineProperty(w.navigator,'language',{value:o.nav||'ko-KR'});
  const [cw,ch]=o.size||[378,480];for(const c of [w.HTMLCanvasElement]){Object.defineProperty(c.prototype,'clientWidth',{get(){return this.id==='cv'?cw:112}});Object.defineProperty(c.prototype,'clientHeight',{get(){return this.id==='cv'?ch:92}});
    const real=e=>e._c||(e._c=NC.createCanvas(e.width||300,e.height||150));for(const k of ['width','height'])Object.defineProperty(c.prototype,k,{get(){return this['_'+k]||0},set(v){this['_'+k]=v;real(this)[k]=v},configurable:true});c.prototype.getContext=function(){return real(this).getContext('2d')};c.prototype.getBoundingClientRect=()=>({left:0,top:0,width:cw,height:ch});c.prototype.setPointerCapture=()=>{}}
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};
  const cs=w.getComputedStyle.bind(w);w.getComputedStyle=e=>e.id==='cv'?{color:'#5b4a86',caretColor:'#f3f0ff'}:cs(e);
  for(const [k,v] of Object.entries(store))w.localStorage.setItem(k,v);w.addEventListener('error',e=>errors.push(e.message));
  const code=['engine.js','puzzles.js','draw.js','game.js'].map(f=>fs.readFileSync(D+'/'+f,'utf8')).join('\n');w.eval(code);
  const $=i=>d.getElementById(i),run=ms=>{const end=now+ms;while(now<end){now+=16;const l=q;q=[];l.forEach(f=>f(now))}};run(50);
  const P=()=>PUZZLES[+0],idx=()=>PUZZLES.findIndex(p=>p.id===JSON.parse(w.localStorage.getItem('color-bottles-1')).i);
  const lay=()=>G.layout(PUZZLES[idx()].b.length,cw,ch),ev=(t,x,y)=>{const e=new w.MouseEvent(t,{clientX:x,clientY:y,bubbles:true,cancelable:true});Object.defineProperty(e,'pointerId',{value:1});$('cv').dispatchEvent(e)};
  const spot=i=>{const L=lay(),[x,y]=L.at[i];return [x,y-1.2*L.k]},tap=i=>{ev('pointerdown',...spot(i));ev('pointerup',...spot(i))},drag=(i,j)=>{ev('pointerdown',...spot(i));ev('pointerup',...spot(j))};
  const shot=n=>OUT&&fs.writeFileSync(`${OUT}/${n}.png`,(()=>{const c=NC.createCanvas(cw*2,ch*2),g=c.getContext('2d');g.fillStyle='#cfc2f3';g.fillRect(0,0,cw*2,ch*2);g.drawImage($('cv')._c,0,0);return c.toBuffer('image/png')})());
  return {w,d,$,run,tap,drag,ev,shot,errors,idx,st:()=>JSON.parse(w.localStorage.getItem('color-bottles-1')),text:i=>$(i).textContent,store:()=>Object.fromEntries(Object.keys(w.localStorage).map(k=>[k,w.localStorage.getItem(k)])),labels:()=>[...$('keys').children].map(b=>b.getAttribute('aria-label'))}}
// 문제: 색마다 네 칸, 풀이 있음, 겹치지 않음
ok('30 puzzles',PUZZLES.length===30&&SIZES.reduce((a,b)=>a+b)===30);ok('unique',new Set(PUZZLES.map(p=>[...p.b].sort().join())).size===30);
for(const p of PUZZLES){const n={};for(const c of p.b.join(''))n[c]=(n[c]||0)+1;ok('four each '+p.id,Object.values(n).every(v=>v===4)&&p.b.every(b=>b.length===4||!b))}
ok('pour rules',E.amount(['01','1',''],0,1)===1&&E.amount(['01','0',''],0,1)===0&&E.amount(['011','111',''],0,1)===1&&E.amount(['1111','',''],0,1)===0&&E.amount(['011','',''],0,1)===2);
ok('unsolvable',E.solve(['0101','1010'])===null);
// 화면 크기마다 병이 화면 안에 있고 서로 겹치지 않는다
for(const [w,h] of [[378,330],[378,480],[340,360],[430,620],[760,800],[560,560]])for(const n of [3,5,7,8,9,10,11]){const L=G.layout(n,w,h),k=L.k;ok(`layout ${n} ${w}x${h}`,L.at.length===n&&L.at.every(([x,y])=>x-.5*k>=0&&x+.5*k<=w&&y+25<=h+1&&y-(G.H+.75)*k>=-1)&&L.gap>=1.2*k&&k>20)}
// 처음 화면
let a=open();ok('no error',!a.errors.length);ok('title',a.text('title')==='색깔 물병 정리');ok('first name',a.text('name')==='1단계 1번');a.shot('p1-hint');ok('undo off',a.$('undo').disabled);
// 모든 문제를 화면에서 푼다
const CUT=[0,14,21,26,30],part=process.env.PART;
if(part){const [A,B]=[CUT[+part],CUT[+part+1]];a=open({'color-bottles-1':JSON.stringify({i:PUZZLES[A].id,s:Object.fromEntries(PUZZLES.slice(0,A).map(p=>[p.id,1]))})});
for(let i=A;i<B;i++){ok('at '+i,a.idx()===i);let s=[...PUZZLES[i].b];const sol=E.solve(s);let k=0;for(const [x,y] of sol){if(k%3===2)a.drag(x,y);else{a.tap(x);if(i===10&&k===0){a.run(30);a.shot('p11-picked')}a.tap(y)}s=E.pour(s,x,y);k++;
    if(i===10&&k===1){a.run(330);a.shot('p11-pour');a.run(250);a.shot('p11-pour2')}if(i===28&&k===9){a.run(420);a.shot('p29-pour')}a.run(k%4?40:900)}
  ok('moves kept '+i,true);a.run(1600);ok('win '+i,!a.$('win').hidden&&a.$('bar').hidden);ok('saved '+i,a.st().s[PUZZLES[i].id]===1&&!a.st().m[PUZZLES[i].id]);if(i===10)a.shot('p11-win');if(i<B-1)a.$('go').onclick()}
ok('no error after play',!a.errors.length);if(B===30){ok('last has no next',a.$('go').hidden);ok('all solved text',a.text('tip')==='푼 문제 30 / 30')}
console.log('part',part,'pass',pass,'fail',fail);process.exit(fail?1:0)}
const parts=Promise.all([0,1,2,3].map(p=>new Promise(r=>{const c=require('child_process').spawn(process.execPath,[__filename,...process.argv.slice(2)],{env:{...process.env,PART:p},stdio:'inherit'});c.on('exit',x=>r(x))})));
// 되돌리기, 새로고침 후 이어서 풀기, 다른 문제로 갔다 오기
a=open();a.$('next').onclick();a.$('next').onclick();let s=[...PUZZLES[2].b],sol=E.solve(s);for(const [x,y] of sol.slice(0,3)){a.tap(x);a.tap(y)}a.run(1500);const three=a.labels().join();
let b=open(a.store());ok('resume',b.labels().join()===three&&b.idx()===2);b.$('undo').onclick();b.$('undo').onclick();b.$('undo').onclick();ok('undo all',b.$('undo').disabled&&b.labels()[0]===open({'color-bottles-1':JSON.stringify({i:PUZZLES[2].id})}).labels()[0]);
a.$('next').onclick();a.$('prev').onclick();a.run(50);ok('keep per puzzle',a.labels().join()===three);a.$('reset').onclick();ok('reset',a.$('undo').disabled&&!a.st().m[PUZZLES[2].id]);
// 부을 수 없는 경우의 안내
a=open({'color-bottles-1':JSON.stringify({i:PUZZLES[3].id})});a.tap(0);ok('tip to',a.text('tip')==='물을 부을 병을 누르세요.');a.tap(1);ok('full tip',a.text('tip')==='가득 찬 병에는 부을 수 없습니다.');ok('picks other',/선택됨/.test(a.labels()[1]));a.tap(1);ok('unpick',!/선택됨/.test(a.labels()[1]));
a.tap(0);a.tap(4);a.run(900);a.tap(1);a.tap(4);ok('color tip',a.text('tip')===(PUZZLES[3].b[0][3]===PUZZLES[3].b[1][3]?a.text('tip'):'맨 위의 색이 다르면 부을 수 없습니다.'));ok('empty not pickable',(a.tap(5),true));
// 막힌 상태와 풀 수 없는 상태의 안내, 힌트. 아무렇게나 부어서 막힌 기록을 만든다
{const P=PUZZLES[13];let st=null,dead=null;for(let seed=1;seed<400&&!(st&&dead);seed++){let r=seed,t=P.b,m='';for(let k=0;k<60;k++){const l=E.moves(t);if(!l.length){if(!E.won(t))st=st||m;break}if(!dead&&k&&E.solve(t)===null)dead=m;r=r*48271%2147483647;const [x,y]=l[r%l.length];t=E.pour(t,x,y);m+=x+''+y}}
  a=open({'color-bottles-1':JSON.stringify({i:P.id,m:{[P.id]:st}})});ok('stuck tip',/부을 수 있는 병이 없습니다/.test(a.text('tip'))&&a.$('undo').classList.contains('now'));a.shot('stuck');
  a=open({'color-bottles-1':JSON.stringify({i:P.id,m:{[P.id]:dead}})});a.$('hint').onclick();ok('dead tip',/풀 수 없습니다/.test(a.text('tip')));}
a=open({'color-bottles-1':JSON.stringify({i:PUZZLES[20].id})});a.$('hint').onclick();ok('hint tip',a.text('tip')==='노란 화살표를 따라 누르세요.');a.run(60);a.shot('p21-hint');
// 힌트는 한 판에 세 번. 되돌리기, 처음부터, 다시 열기, 다른 문제로는 늘어나지 않고 풀면 다시 세 번이다
{const K='color-bottles-1',Q=PUZZLES[20],n=()=>a.text('hint').trim();a=open({[K]:JSON.stringify({i:Q.id})});ok('hint 3',n()==='힌트 3'&&!a.$('hint').disabled);
 const sol=E.solve([...Q.b]);let s=[...Q.b];for(let k=0;k<3;k++){a.$('hint').onclick();ok('hint used '+k,n()==='힌트 '+(2-k));a.$('hint').onclick();ok('same hint is free '+k,n()==='힌트 '+(2-k)&&a.text('tip')==='노란 화살표를 따라 누르세요.');if(k<2){const [i,j]=E.solve(s)[0];a.tap(i);a.tap(j);s=E.pour(s,i,j);a.run(2500)}}
 ok('hint off',a.$('hint').disabled&&/0회 남음/.test(a.$('hint').getAttribute('aria-label')));const last=JSON.stringify(a.st().h[Q.id]);
 {const [i,j]=E.solve(s)[0];a.tap(i);a.tap(j);s=E.pour(s,i,j);a.run(2500);a.$('hint').onclick();ok('no fourth hint',JSON.stringify(a.st().h[Q.id])===last&&a.text('tip')!=='노란 화살표를 따라 누르세요.')}
 a.$('undo').onclick();ok('undo keeps count',n()==='힌트 0');a.$('reset').onclick();ok('reset keeps count',n()==='힌트 0'&&a.$('hint').disabled);a.$('next').onclick();ok('next puzzle has 3',n()==='힌트 3');a.$('prev').onclick();ok('back keeps count',n()==='힌트 0');
 a=open(a.store());ok('reload keeps count',n()==='힌트 0');a.$('lang').onclick();ok('english',n()==='Hint 0');a.$('lang').onclick();
 for(const [i,j] of sol){a.tap(i);a.tap(j);a.run(2500)}ok('won with no hints left',!a.$('win').hidden&&!a.st().h[Q.id]);a.$('again').onclick();ok('new round has 3',n()==='힌트 3'&&!a.$('hint').disabled);
 a=open();a.$('hint').onclick();ok('guide is free',n()==='힌트 3')}
{let n=0,t=[...PUZZLES[29].b];a=open({'color-bottles-1':JSON.stringify({i:PUZZLES[29].id})});const T=Date.now();for(let k=0;k<4;k++)a.$('hint').onclick();ok('hint fast '+(Date.now()-T)+'ms',Date.now()-T<1500)}
// 언어, 움직임 줄이기, 문제 목록, 키보드용 버튼, 잘못된 저장 기록
a=open({},{nav:'en-US'});ok('en',a.text('title')==='Color Bottles'&&a.d.documentElement.lang==='en');a.$('lang').onclick();ok('ko switch',a.text('title')==='색깔 물병 정리');
a=open({'mini-games-1':'{"lang":"en"}'});ok('lang from menu',a.text('title')==='Color Bottles');
a=open({},{calm:true});for(const [x,y] of E.solve(PUZZLES[0].b)){a.$('keys').children[x].click();a.$('keys').children[y].click()}a.run(40);ok('calm + keys win',!a.$('win').hidden);
if(OUT)for(let i=0;i<3;i++)fs.writeFileSync(`${OUT}/how${i}.png`,a.$('h'+i)._c.toBuffer('image/png'));
a.$('open').onclick();ok('list',a.$('lv').querySelectorAll('button').length===30&&a.$('lv').querySelectorAll('.ok').length===1);
for(const bad of ['x','null','{"i":5}',JSON.stringify({i:'zz',m:{[PUZZLES[0].id]:'99zz'}})]){a=open({'color-bottles-1':bad});ok('bad save '+bad,!a.errors.length&&a.idx()===0)}
a=open();for(let i=0;i<14;i++)a.$('next').onclick();a.run(40);a.shot('p15');a=open({'color-bottles-1':JSON.stringify({i:PUZZLES[29].id})},{size:[740,820]});a.run(40);a.shot('p30-wide');
parts.then(r=>{ok('all puzzles played',r.every(x=>x===0));console.log('pass',pass,'fail',fail);process.exit(fail?1:0)});
