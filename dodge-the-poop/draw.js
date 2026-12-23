// 캔버스 그리기. 그림은 art.webp(256px 프레임, 9열)에서 가져온다
const VER=(document.currentScript&&document.currentScript.src.split('?')[1])||'', art={ready:null,img:null};
{const m=new Image();m.onload=()=>{art.img=m;art.ready&&art.ready()};m.src='art.webp'+(VER?'?'+VER:'')}
const FR={idle:0,blink:1,hit:2,run:3,up:11,poop:22,umb:23,cloud:24,bush:26};
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k), rgb=c=>`rgb(${c.map(Math.round)})`, hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
// 단계마다 하늘이 바뀐다: 아침, 낮, 노을, 저녁, 밤
const SKY=[['#8fd3f4','#e8f7ff','#8ccb5e','#5fa443',0],['#4fb4ec','#c9ecff','#83c653','#579c3c',0],['#f2805a','#ffe0a3','#a3b44f','#74893a',0],['#6a5297','#f7a98a','#7b9a55','#557340',.35],['#14244e','#4668ab','#4a7a55','#335c42',1]].map(([a,b,c,d,s])=>[hex(a),hex(b),hex(c),hex(d),s]);
const skyAt=l=>SKY[(l-1)%SKY.length];
const STARS=Array.from({length:34},(_,i)=>[(i*.618)%1,((i*i*.137)%1)*.62,.6+(i%3)*.5]);
const CLOUDS=[[.12,.13,2.7,0,.05],[.62,.07,2.2,1,.08],[.9,.3,1.9,0,.11],[.33,.38,1.7,1,.14]];

function put(g,f,x,y,s,{flip,rot,sx=1,sy=1,a=1}={}){  // f 프레임을 중심 (x,y), 한 변 s로 그린다
  if(!art.img)return;g.save();g.translate(x,y);if(rot)g.rotate(rot);g.scale(flip?-sx:sx,sy);g.globalAlpha*=a;g.drawImage(art.img,(f%9)*256,Math.floor(f/9)*256,256,256,-s/2,-s/2,s,s);g.restore()}
function shade(g,x,y,rx,ry,a){g.fillStyle=`rgba(20,40,20,${a})`;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()}

// view: w,h 화면 크기, u 한 칸, ox 왼쪽 여백, fy 바닥
function makeView(w,h){const u=Math.min(w/W,h/8.2),fy=h-.82*u;return {w,h,u,ox:(w-W*u)/2,fy,H:fy/u}}
function backdrop(g,v,sky,now){
  const {w,h,u,fy}=v,q=g.createLinearGradient(0,0,0,fy);q.addColorStop(0,rgb(sky[0]));q.addColorStop(1,rgb(sky[1]));g.fillStyle=q;g.fillRect(0,0,w,h);
  if(sky[4]>.02){g.fillStyle='#fff';for(const [x,y,r] of STARS){g.globalAlpha=sky[4]*(.5+.4*Math.sin(now/900+x*40));g.beginPath();g.arc(x*w,y*fy,r*u*.02,0,7);g.fill()}
    g.globalAlpha=sky[4];g.fillStyle='#fff3c4';g.beginPath();g.arc(w*.83,fy*.17,u*.62,0,7);g.fill();g.fillStyle='#efdc9c';for(const [x,y,r] of [[-.2,-.1,.14],[.18,.16,.1],[.12,-.26,.07]]){g.beginPath();g.arc(w*.83+x*u,fy*.17+y*u,r*u,0,7);g.fill()}g.globalAlpha=1}
  for(const [x,y,s,k,sp] of CLOUDS){const span=w+s*u*1.4,X=((x*w+now/1000*sp*u)%span)-s*u*.7;put(g,FR.cloud+k,X,y*fy,s*u,{a:.95-.5*sky[4]})}
  const far=mix(sky[2],sky[1],.45),mid=mix(sky[2],sky[1],.18),hill=(c,y,a,f,o)=>{g.fillStyle=rgb(c);g.beginPath();g.moveTo(0,h);for(let i=0;i<=24;i++){const x=i/24*w;g.lineTo(x,fy-u*(y+a*Math.sin(x/u*f+o)))}g.lineTo(w,h);g.fill()};
  hill(far,1.25,.42,.55,1.1);hill(mid,.62,.26,.8,3.6);
  for(const [x,s] of [[-.3,2.1],[1.5,1.3],[8.3,1.5],[10.2,2.3]])put(g,FR.bush,v.ox+x*u,fy-.2*s*u+.06*u,s*u,{a:1-.5*sky[4]});
  g.fillStyle=rgb(sky[2]);g.beginPath();g.moveTo(0,h);g.lineTo(0,fy-.1*u);for(let x=0;x<=w+u*.2;x+=u*.2)g.lineTo(x,fy-.1*u-(Math.round(x/(u*.2))%2?.07*u:0));g.lineTo(w,h);g.fill();
  g.fillStyle=rgb(sky[3]);g.fillRect(0,fy+.42*u,w,h);
  g.fillStyle=rgb(mix(sky[2],[255,255,255],.22));g.fillRect(0,fy+.38*u,w,Math.max(2,.05*u));
}
const X=(v,x)=>v.ox+x*v.u, Y=(v,y)=>v.fy-y*v.u;
function drawPoop(g,v,p,now){const s=1.17*p.s*v.u,r=Math.sin(now/260+p.spin)*.09;put(g,FR.poop,X(v,p.x),Y(v,p.y),s,{rot:r})}
// st: x, face, run, umb, mood('', blink, hit), t
function drawKid(g,v,st){
  const {u}=v,moving=st.run>0&&st.mood!=='hit',base=st.umb?FR.up:0,f=base+(st.mood==='hit'?FR.hit:moving?FR.run+Math.floor(st.run*2.6)%8:st.mood==='blink'?FR.blink:FR.idle);
  const s=2.14*u,x=X(v,st.x),y=v.fy-s*.44,flip=moving&&st.face<0;
  shade(g,x,v.fy+.03*u,.5*u,.11*u,.28);
  if(st.umb)put(g,FR.umb,x+(flip?-.1:.1)*u*1.4,y-.78*u,2.25*u,{flip,rot:flip?-.13:.13});
  put(g,f,x,y,s,{flip,a:st.dim?.55:1});
}
