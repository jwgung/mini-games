// 모의 플레이 검사. 사용: node tools/test-play.js [그림을 저장할 폴더] (npm jsdom, @napi-rs/canvas 필요. NODE_PATH로 위치 지정)
const fs=require('fs'),path=require('path'),{JSDOM}=require('jsdom'),{createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas'),D=path.join(__dirname,'..')+'/',OUT=process.argv[2];
let art;const E=require(D+'engine.js');
function boot({hub,w=390,h=420,store,lang='ko-KR',dpr=2,ua,sensor,angle=0}={}){
  const html=fs.readFileSync(D+'index.html','utf8').replace(/<script src[^]*?<\/script>/g,'').replace(/<link[^>]*>/g,''),dom=new JSDOM(html,{url:'https://example.test/mini-games/dodge-the-poop/',runScripts:'outside-only'}),W=dom.window,errs=[];
  let now=1000,raf=[],timers=[];W.requestAnimationFrame=f=>raf.push(f);W.performance.now=()=>now;W.setTimeout=(f,ms)=>timers.push([now+ms,f]);Object.defineProperty(W.navigator,'language',{value:lang});
  if(store!==undefined)W.localStorage.setItem('dodge-the-poop-1',store);
  if(hub)W.localStorage.setItem('mini-games-1',JSON.stringify({lang:hub}));
  W.HTMLCanvasElement.prototype.getContext=function(){if(!this._c||this._c.width!==this.width||this._c.height!==this.height){this._c=createCanvas(this.width,this.height);this._p=null}const me=this;return this._g??=new Proxy({},{get:(_,k)=>{me.getContext();const c=me._c.getContext('2d'),v=c[k];return typeof v==='function'?v.bind(c):v},set:(_,k,v)=>{me.getContext();me._c.getContext('2d')[k]=v;return true}})};
  Object.defineProperty(W.HTMLCanvasElement.prototype,'clientWidth',{get(){return this.id==='cv'?w:112}});Object.defineProperty(W.HTMLCanvasElement.prototype,'clientHeight',{get(){return this.id==='cv'?h:78}});
  W.HTMLCanvasElement.prototype.getBoundingClientRect=()=>({left:0,top:0,width:w,height:h});W.devicePixelRatio=dpr;W.ResizeObserver=class{constructor(f){W._ro=f}observe(){}};
  W.Image=function(){return {}};W.addEventListener('error',e=>errs.push(e.message));
  // 센서: 'free' 권한 없이 값이 온다(Android), 'granted'·'denied' 물어봐야 한다(iOS)
  const log=[],turn={angle,type:'portrait-primary',lock:async t=>void log.push('lock '+t),unlock:()=>log.push('unlock'),addEventListener:(t,f)=>turn.f=f};
  if(sensor){W.DeviceOrientationEvent=class{};if(sensor!=='free')W.DeviceOrientationEvent.requestPermission=async()=>(log.push('ask'),sensor);Object.defineProperty(W.navigator,'maxTouchPoints',{value:5,configurable:true});Object.defineProperty(W.screen,'orientation',{value:turn,configurable:true});W.navigator.wakeLock={request:async()=>(log.push('awake'),{release:async()=>void log.push('sleep')})}}
  let src=['engine','draw','game'].map(f=>fs.readFileSync(D+f+'.js','utf8')).join('\n;\n').replace("const cv=$('cv')","window.T={art,get G(){return G},get mode(){return mode},set G(v){G=v}};const cv=$('cv')");
  W.eval(src);W.T.art.img=art;W.T.art.ready();
  const $=i=>W.document.getElementById(i),run=(ms,dt=1000/60)=>{const end=now+ms;while(now<end-1e-6){now+=dt;for(const x of timers.filter(x=>x[0]<=now)){timers.splice(timers.indexOf(x),1);x[1]()}const q=raf;raf=[];q.forEach(f=>f(now))}};
  const key=(t,k,o={})=>(o.on||W.document.body).dispatchEvent(new W.KeyboardEvent(t,{key:k,bubbles:true,cancelable:true,...o})),ptr=(t,id,x,on=$('cv'),b=0)=>{const e=new W.MouseEvent(t,{clientX:x,clientY:9,button:b,bubbles:true,cancelable:true});Object.defineProperty(e,'pointerId',{value:id});on.dispatchEvent(e)};
  const pose=(beta,gamma)=>W.dispatchEvent(Object.assign(new W.Event('deviceorientation'),{alpha:0,beta,gamma})),rotate=a=>{turn.angle=a;turn.f()};
  return {log,pose,rotate,size:v=>h=v,W,$,run,key,ptr,errs,T:W.T,calm:()=>{W.T.G.next=1e9;W.T.G.nextItem=1e9},S:()=>JSON.parse(W.localStorage.getItem('dodge-the-poop-1')),shot:n=>OUT&&fs.writeFileSync(`${OUT}/${n}.png`,$('cv')._c.toBuffer('image/png')),pic:(id,n)=>OUT&&fs.writeFileSync(`${OUT}/${n}.png`,$(id)._c.toBuffer('image/png'))};
}
const poop=(x,y,o={})=>({x,y,s:1,v:4,kind:'normal',spin:0,...o});
(async()=>{const m=await loadImage(D+'art.webp');art=createCanvas(m.width,m.height);art.getContext('2d').drawImage(m,0,0);let pass=0,fail=0;const ok=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n))};
 let r=boot();r.run(100);ok('ready',r.T.mode==='ready'&&!r.$('win').hidden&&r.$('wt').textContent==='준비'&&r.$('pause').disabled);r.shot('ready');for(const i of [0,1,2])r.pic('h'+i,'h'+i);
 // 시작과 이동
 r.$('go').click();ok('start',r.T.mode==='play'&&r.$('win').hidden);r.calm();r.key('keydown','ArrowRight');r.run(400);ok('right',r.T.G.x>6);ok('button lit',r.$('right').classList.contains('on'));r.key('keydown','ArrowLeft');r.run(700);ok('last key wins',r.T.G.x<6&&r.T.G.v<0);r.key('keyup','ArrowLeft');r.run(300);ok('back to held key',r.T.G.v>0);r.key('keyup','ArrowRight');r.run(400);ok('stop',r.T.G.v===0);
 r.run(3000);r.key('keydown','ArrowRight');r.run(3000);ok('right wall',Math.abs(r.T.G.x-9.32)<1e-6);r.key('keyup','ArrowRight');
 r.ptr('pointerdown',1,20);r.run(200);ok('touch left half',r.T.G.v<0);r.ptr('pointermove',1,380);r.run(300);ok('slide to right half',r.T.G.v>0||r.T.G.x>9.3);r.ptr('pointerup',1,380);r.run(300);ok('touch up',r.T.G.v===0);
 r.ptr('pointerdown',2,0,r.$('left'));r.run(300);ok('left button',r.T.G.v<0);r.ptr('pointercancel',2,0,r.$('left'));r.run(300);ok('cancel',r.T.G.v===0);
 // 화면 주사율과 관계없이 같은 거리를 움직인다
 const far=dt=>{const q=boot();q.$('go').click();q.calm();q.key('keydown','ArrowRight');q.run(400,dt);return q.T.G.x};ok('30/60/120/144Hz',Math.max(...[1000/30,1000/60,1000/120,1000/144].map(far))-Math.min(...[1000/30,1000/60,1000/120,1000/144].map(far))<.35);
 // 점수, 단계, 일시정지
 r=boot();r.$('go').click();r.calm();r.T.G.poops=[poop(1,2)];r.run(700);ok('score',r.$('score').textContent==='1'&&!r.T.G.poops.length);r.T.G.score=24;r.T.G.poops=[poop(1,2)];r.run(700);ok('level 2',r.$('level').textContent==='2단계'&&/우산/.test(r.$('tip').textContent));
 r.T.G.poops=[poop(1,8,{v:.5})];r.$('pause').click();const y=r.T.G.poops[0].y,t0=r.T.G.t;r.run(3000);ok('pause',r.T.mode==='pause'&&r.T.G.poops[0].y===y&&r.T.G.t===t0&&r.$('wt').textContent==='일시정지');r.key('keydown',' ');r.run(200);ok('resume',r.T.mode==='play'&&r.T.G.t-t0<.3);
 r.W.dispatchEvent(new r.W.Event('blur'));ok('pause on blur',r.T.mode==='pause');r.$('go').click();r.key('keydown','ArrowLeft');Object.defineProperty(r.W.document,'hidden',{value:true,configurable:true});r.W.document.dispatchEvent(new r.W.Event('visibilitychange'));ok('pause when hidden, keys cleared',r.T.mode==='pause'&&!r.$('left').classList.contains('on'));
 // 우산
 r=boot();r.$('go').click();r.calm();r.T.G.item={x:5,y:3,rest:0};r.run(700);ok('catch',r.T.G.umb&&!r.T.G.item);r.shot('umbrella');r.T.G.poops=[poop(5,4)];r.run(500);ok('block',!r.T.G.umb&&r.T.mode==='play'&&r.T.G.safe>0&&r.T.G.score===0);r.shot('block');r.T.G.poops=[poop(5,2.2)];r.run(120);ok('safe right after',r.T.mode==='play');r.T.G.poops=[];r.T.G.safe=0;r.T.G.item={x:1,y:3,rest:0};r.run(5500);ok('left umbrella goes away',!r.T.G.item&&!r.T.G.umb);
 // 종료와 기록
 r.T.G.score=7;r.T.G.poops=[poop(5,3),poop(2,6)];r.run(500);ok('over',r.T.mode==='over'&&r.S().best===7&&r.$('best').textContent==='최고 7');r.key('keydown',' ');ok('no instant restart',r.T.mode==='over');r.run(900);ok('panel',!r.$('win').hidden&&r.$('wt').textContent==='최고 기록 갱신');r.shot('over');r.key('keydown',' ');ok('again',r.T.mode==='play'&&r.T.G.score===0);r.calm();r.T.G.score=3;r.T.G.poops=[poop(5,3)];r.run(1500);ok('not a record',r.S().best===7&&r.$('wt').textContent==='게임 종료'&&/3개.*7개/.test(r.$('wr').textContent));
 r.$('lang').click();ok('english',r.$('title').textContent==='Dodge the Poop'&&r.$('wt').textContent==='Game over'&&r.S().lang==='en'&&r.W.document.documentElement.lang==='en');r.$('snd').click();ok('sound off',r.S().snd===0);r.$('reset').click();ok('restart',r.T.mode==='play'&&r.T.G.score===0);ok('no errors',!r.errs.length);
 for(const s of ['{','null','{"best":"x"}','{"best":-4,"lang":"xx"}','[]']){const q=boot({store:s});q.run(50);ok('bad save '+s,q.$('best').textContent==='최고 0'&&!q.errs.length)}ok('browser language',boot({lang:'en-US'}).$('title').textContent==='Dodge the Poop');ok('hub link',new URL(r.$('hub').getAttribute('href'),r.W.location).pathname==='/mini-games/');
 {const q=boot(),b=q.$('snd');b.focus();b.dispatchEvent(new q.W.MouseEvent('click',{bubbles:true,detail:1}));ok('no focus after click',q.W.document.activeElement!==b);const h=boot({hub:'en'});ok('language from hub',h.$('title').textContent==='Dodge the Poop')}
 // 키보드로 누르는 이동 버튼
 r=boot();r.key('keydown',' ',{on:r.$('left')});ok('focus+space starts',r.T.mode==='play');r.calm();r.run(200);ok('focus+space moves',r.T.G.v<0);r.key('keyup',' ',{on:r.$('left')});r.run(300);ok('stops',r.T.G.v===0);
 // 기울이기. gamma가 +면 오른쪽 가장자리가, beta가 +면 아래쪽 가장자리가 내려간 자세다
 const tick=()=>new Promise(f=>setImmediate(f)),ON='{"best":9,"tilt":1}',tilted=(o={})=>{const q=boot({sensor:'free',store:ON,...o});q.pose(45,0);q.$('go').click();q.calm();q.run(20);return q};
 r=boot();r.pose(null,null);ok('no sensor, no button',r.$('tilt').hidden&&!r.$('bar').classList.contains('tri'));
 r=boot({sensor:'free',store:'{"best":9,"snd":1,"lang":"ko"}'});ok('hidden until a reading',r.$('tilt').hidden);r.pose(45,20);ok('button',!r.$('tilt').hidden&&r.$('tilt').textContent==='기울이기 꺼짐'&&/기울이기/.test(r.$('how').textContent));r.$('go').click();r.calm();r.run(600);ok('off by default',r.T.G.x===5&&!r.log.length);
 r.pose(45,0);r.$('tilt').click();r.run(20);ok('turned on and saved',r.S().tilt===1&&r.S().best===9&&r.$('tilt').textContent==='기울이기 켜짐'&&r.$('tilt').getAttribute('aria-pressed')==='true');r.pose(45,25);r.run(500);ok('right',r.T.G.x>6&&r.T.G.face===1);r.pose(45,-25);r.run(900);ok('left',r.T.G.v<0);r.pose(45,0);r.run(500);ok('level stops',r.T.G.v===0);
 r.T.G.x=6;r.pose(45,25);r.key('keydown','ArrowLeft');r.run(400);ok('key first',r.T.G.v<0);r.key('keyup','ArrowLeft');r.run(400);ok('back to tilt',r.T.G.v>0);r.ptr('pointerdown',1,20);r.run(400);ok('touch first',r.T.G.v<0);r.ptr('pointerup',1,20);
 r.$('tilt').click();r.run(500);ok('turned off',r.S().tilt===0&&r.T.G.v===0);
 for(const [n,a,b,c,d] of [['upright',0,85,60,1],['flat',0,5,15,1],['above the face',0,120,-20,1],['landscape, top left',90,15,-45,1],['landscape, top left, other way',90,-15,-45,-1],['landscape, top right',270,-15,45,1],['upside down',180,-45,-20,1]]){const q=boot({sensor:'free',store:ON,angle:a});q.pose(a===90||a===270?0:b,a===90?-45:a===270?45:0);q.$('go').click();q.calm();q.run(20);q.pose(b,c);q.run(400);ok('pose '+n,Math.sign(q.T.G.v)===d)}
 {const at=c=>{const q=tilted();q.pose(0,c);q.run(500);return q.T.G.v},v=[2,6,10,16,40].map(at);ok('speed follows the angle '+v.map(x=>x.toFixed(1)),v[0]===0&&v[1]>0&&v[1]<v[2]&&v[2]<v[3]&&Math.abs(v[3]-8.75)<.1&&v[4]===8.75)}
 r=tilted();for(let i=0;i<120;i++){r.pose(45+Math.sin(i)*1.5,Math.sin(i*2.1)*2.5);r.run(1000/60)}ok('shaking hands do not move',r.T.G.x===5);
 r=boot({sensor:'free',store:ON});r.pose(0,35);r.$('go').click();r.calm();r.run(400);ok('starts tilted: that pose is neutral',r.T.G.x===5);r.pose(0,55);r.run(300);ok('and leans from there',r.T.G.v>0);r.$('pause').click();r.pose(0,0);r.$('pause').click();r.run(400);ok('neutral again after pause',r.T.G.v===0);
 ok('ready text',(q=>(q.pose(45,0),q.$('lang').click(),q.$('lang').click(),/기울인/.test(q.$('wr').textContent)))(boot({sensor:'free',store:ON})));
 r=tilted();await tick();ok('screen stays on',r.log.join()==='awake,lock portrait-primary');r.rotate(90);await tick();ok('rotation pauses',r.T.mode==='pause'&&r.log.slice(2).sort().join()==='sleep,unlock');r.$('go').click();await tick();r.T.G.poops=[poop(r.T.G.x,3)];r.run(900);await tick();ok('released when over',r.T.mode==='over'&&r.log.filter(x=>x==='awake').length===2&&r.log.filter(x=>x==='sleep').length===2);ok('tilt no errors',!r.errs.length);
 r=boot({sensor:'granted'});ok('ios button',!r.$('tilt').hidden&&!r.log.length);r.$('go').click();r.calm();ok('ios never asks unless wanted',!r.log.length);r.$('tilt').click();await tick();ok('ios asks once, paused',r.T.mode==='pause'&&r.log.join()==='ask'&&r.S().tilt===1);r.pose(45,0);r.$('go').click();r.run(50);r.pose(45,30);r.run(400);ok('ios tilt',r.T.G.v>0);
 r=boot({sensor:'granted',store:ON});r.$('go').click();await tick();ok('ios asks again on start',r.T.mode==='play'&&r.log[0]==='ask');
 r=boot({sensor:'denied',store:ON});r.$('go').click();await tick();ok('denied: plays with buttons',r.T.mode==='play'&&r.$('tilt').textContent==='기울이기 꺼짐'&&/켜지지/.test(r.$('tip').textContent)&&!r.log.includes('awake'));r.$('tilt').click();await tick();ok('denied again',r.$('tilt').getAttribute('aria-pressed')==='false'&&!r.errs.length);
 r=boot();r.$('go').click();r.calm();
 // 크기가 바뀌어도 비율 유지
 r.T.G.poops=[poop(3,5,{v:0})];const k=5/r.T.G.h;r.size(700);r.W._ro();ok('resize',Math.abs(r.T.G.poops[0].y/r.T.G.h-k)<1e-9&&r.T.G.h>10);
 // 충돌: 그림이 실제로 겹칠 때만 맞는다
 let seen=0,bad=0,deep=0;const A=createCanvas(400,400),B=createCanvas(400,400),spr=(c,f,x,y,s)=>{const g=c.getContext('2d');g.clearRect(0,0,400,400);g.drawImage(art,(f%9)*256,Math.floor(f/9)*256,256,256,x-s/2,y-s/2,s,s);return g.getImageData(0,0,400,400).data};
 for(const s of [.72,1,1.65])for(const f of [0,3,5,7])for(const face of [0])for(let dx=-1.8;dx<=1.8;dx+=.05){const g=E.newGame(9);g.next=1e9;g.nextItem=1e9;g.poops=[poop(5+dx,4,{s,v:3})];while(g.poops.length&&!g.over)E.step(g,0);const u=80,a=spr(A,f,200,340-2.14*u*.44,2.14*u);
   const over=y=>{const b=spr(B,22,200+dx*u,340-y*u,1.17*s*u);let n=0;for(let i=3;i<a.length;i+=4)if(a[i]>128&&b[i]>128)n++;return n};
   if(g.over){seen++;if(over(g.hit.y)<20)bad++}else{let n=0;for(let y=2.4;y>.36*s;y-=.1)n=Math.max(n,over(y));if(n>900*s)deep++}}
 ok('hit only when pictures overlap ('+bad+'/'+seen+')',bad===0&&seen>50);ok('clear overlap always hits ('+deep+')',deep===0);
 // 피할 길: 새 똥이 떨어질 때 피할 길이 있었으면 떨어진 뒤에도 있다
 let n=0,trap=0;for(let i=0;i<40;i++){const g=E.newGame(9+i%5);g.t=i*6;g.level=1+i%6;let was=true,len=0;for(let k=0;k<120*20;k++){const before=E.canSurvive(g,g.poops);len=g.poops.length;const p0=new Set(g.poops);g.over=false;g.safe=1;E.step(g,0);const add=g.poops.filter(p=>!p0.has(p));if(add.length){n++;if(before&&!E.canSurvive(g,g.poops.map(p=>({...p,y:p.y}))))trap++}}}ok(`no trap (${trap}/${n})`,trap/n<.01);
 r=boot({w:760,h:760});r.$('go').click();r.T.G.t=100;r.T.G.level=5;r.T.G.score=101;for(let i=0;i<60&&r.T.mode==='play';i++){r.T.G.safe=1;r.run(200)}r.shot('night');for(const l of [2,3,4]){r.T.G.level=l;for(let i=0;i<40;i++){r.T.G.safe=1;r.run(100)}r.T.G.safe=.001;r.key('keydown',l%2?'ArrowLeft':'ArrowRight');r.T.G.safe=1;r.run(260);r.key('keyup','ArrowLeft');r.key('keyup','ArrowRight');r.shot('level'+l)}
 console.log('pass',pass,'fail',fail);process.exit(fail?1:0)})();
