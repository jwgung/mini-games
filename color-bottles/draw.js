// 그리기: 물병, 선반, 화살표. 병의 좌표는 폭 1, 바닥 가운데가 (0,0)이고 위쪽이 음수
const PAL=['#ef5350','#ff9a2b','#ffd43b','#58bb5c','#3ba7ee','#8a63d8','#f58ac0','#25bfae','#a56a43'];
const DEEP=['#c43a3a','#d9780f','#e0ae10','#3c9a45','#2184c8','#6a45b5','#d65c9c','#138f81','#7d4a2b'];
const H=2.75,N=.62,R=.3;                       // 병 높이, 목 너비, 바닥 모서리
function shape(g,i=0){const w=.5-i,n=N/2-i*.8,r=R-i*.6,t=-H+i*.2;g.beginPath();g.moveTo(-n,t);g.lineTo(-n,-H+.28);g.bezierCurveTo(-n,-H+.5,-w,-H+.46,-w,-H+.8);g.lineTo(-w,-r-i);g.quadraticCurveTo(-w,-i,-w+r,-i);g.lineTo(w-r,-i);g.quadraticCurveTo(w,-i,w,-r-i);g.lineTo(w,-H+.8);g.bezierCurveTo(w,-H+.46,n,-H+.5,n,-H+.28);g.lineTo(n,t);g.closePath()}
// 물의 높이: 병 안쪽을 점으로 채워 두고, 기울였을 때 낮은 점부터 부피만큼 센다
const inner=y=>{const u=-y;if(u<.06||u>H)return 0;if(u<.3)return .44-.24*Math.pow(1-(u-.06)/.24,2);if(u<H-.8)return .44;if(u<H-.4)return .44-.19*Math.pow((u-H+.8)/.4,1.5);return .25};
const PTS=[];for(let y=-H;y<0;y+=.03){const w=inner(y);for(let x=-w;x<=w;x+=.04)PTS.push([x,y])}
const UNIT=PTS.filter(p=>-p[1]<2).length/4, sorted=new Map();
function level(a,v){const q=Math.round(a/.03);if(!sorted.has(q)){const s=Math.sin(q*.03),c=Math.cos(q*.03);sorted.set(q,Float32Array.from(PTS,p=>-(p[0]*s+p[1]*c)).sort())}
  const h=sorted.get(q),n=v*UNIT,i=Math.max(0,Math.min(h.length-1,Math.floor(n)));return n<=0?h[0]-.02:h[i]}
const lipH=a=>H*Math.cos(a)-N/2*Math.sin(a), memo={};
function tiltFor(v){const k=Math.round(v*20);if(!(k in memo)){let a=0;while(a<1.86&&level(a,v)<lipH(a)-.02)a+=.03;memo[k]=a}return memo[k]}   // 물이 병 입구에 닿는 각도
const lip=a=>[N/2*Math.cos(a)+H*Math.sin(a),N/2*Math.sin(a)-H*Math.cos(a)];   // 기울였을 때 물이 나오는 입구의 위치
function symbol(g,k,x,y,s){                     // 색마다 다른 도형. 색을 구분하기 어려워도 풀 수 있다
  g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='#ffffffc4';g.beginPath();
  if(k===0){g.moveTo(0,.9);g.bezierCurveTo(-1.6,-.2,-.8,-1.2,0,-.4);g.bezierCurveTo(.8,-1.2,1.6,-.2,0,.9)}
  else if(k===1)g.arc(0,0,.75,0,7);
  else if(k===2)for(let i=0;i<10;i++){const r=i%2?.45:1.05,a=i*Math.PI/5-Math.PI/2;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}
  else if(k===3){g.moveTo(0,-.85);g.lineTo(.95,.7);g.lineTo(-.95,.7)}
  else if(k===4){g.moveTo(0,-1.05);g.bezierCurveTo(.3,-.4,.75,0,.75,.35);g.arc(0,.3,.75,0,Math.PI);g.bezierCurveTo(-.75,0,-.3,-.4,0,-1.05)}
  else if(k===5){g.moveTo(0,-1);g.lineTo(.8,0);g.lineTo(0,1);g.lineTo(-.8,0)}
  else if(k===6)for(let i=0;i<5;i++){const a=i*1.2566-Math.PI/2;g.moveTo(Math.cos(a)*.55+.42,Math.sin(a)*.55);g.arc(Math.cos(a)*.55,Math.sin(a)*.55,.42,0,7)}
  else if(k===7)g.rect(-.68,-.68,1.36,1.36);
  else{g.rect(-.3,-.9,.6,1.8);g.rect(-.9,-.3,.6,.6);g.rect(.3,-.3,.6,.6)}
  g.closePath();g.fill();g.restore()}
const runsOf=b=>{const o=[];for(const c of b)o.length&&o[o.length-1][0]===+c?o[o.length-1][1]++:o.push([+c,1]);return o};
// st: runs[[색, 부피]] 아래부터, rot 기울기, flip 왼쪽으로 기울임, cork 0~1 마개, halo 부을 수 있는 병 표시, line·rim 병의 색
function bottle(g,x,y,k,st){
  const a=st.rot||0,cork=st.cork||0;g.save();g.translate(x,y);g.scale(st.flip?-k:k,k);g.rotate(a);
  if(st.halo){shape(g,-.02);g.lineWidth=.26;g.lineJoin='round';g.strokeStyle='#fff3a6';g.stroke()}
  shape(g);g.fillStyle=st.glass||'#ffffff5c';g.fill();
  g.save();shape(g,.06);g.clip();g.rotate(-a);
  let v=0;const B=st.runs.filter(r=>r[1]>.01).map(([c,n])=>{const o={c,n,lo:v,b:level(a,v),t:level(a,v+n)};v+=n;return o});
  for(let i=B.length-1;i>=0;i--){const {c,b,t}=B[i];g.fillStyle=PAL[c];g.fillRect(-4,-t,8,t-b+.08);
    g.fillStyle='#ffffff66';g.beginPath();g.ellipse(0,-t+.02,a>.05?3:.44,.055,0,0,7);g.fill();
    if(i){g.fillStyle=DEEP[c]+'88';g.fillRect(-4,-b-.05,8,.06)}
    if(a<.05&&cork<1){g.globalAlpha=1-cork;for(let u=0;u<Math.round(B[i].n);u++)symbol(g,c,0,-(level(0,B[i].lo+u)+level(0,B[i].lo+u+1))/2+.02,.14);g.globalAlpha=1}}
  g.restore();
  g.save();shape(g,.06);g.clip();const q=g.createLinearGradient(-.5,0,.5,0);q.addColorStop(0,'#1a103022');q.addColorStop(.18,'#1a103000');q.addColorStop(.75,'#1a103000');q.addColorStop(1,'#1a103040');g.fillStyle=q;g.fillRect(-.5,-H,1,H);g.restore();
  g.lineCap='round';g.strokeStyle='#ffffffcc';g.lineWidth=.08;g.beginPath();g.moveTo(-.32,-H+1.02);g.lineTo(-.32,-.5);g.moveTo(-.32,-.33);g.lineTo(-.32,-.32);g.stroke();
  const line=st.line||'#5b4a86';shape(g,.025);g.lineWidth=.06;g.strokeStyle=line;g.stroke();
  g.fillStyle=st.rim||'#f3f0ff';g.lineWidth=.055;g.beginPath();g.roundRect(-N/2-.09,-H-.06,N+.18,.2,.09);g.fill();g.stroke();
  if(cork){const d=-(1-cork)*.9;g.globalAlpha=Math.min(1,cork*2);g.fillStyle='#c98a4b';g.beginPath();g.roundRect(-.23,-H-.36+d,.46,.32,.09);g.fill();g.stroke();g.fillStyle='#e0aa6d';g.beginPath();g.roundRect(-.17,-H-.32+d,.12,.22,.05);g.fill();
    g.globalAlpha=cork;g.fillStyle='#2b1c33';for(const s of [-1,1]){g.beginPath();g.ellipse(s*.17,-1.12,.052,.075,0,0,7);g.fill()}g.fillStyle='#fff';for(const s of [-1,1]){g.beginPath();g.arc(s*.17+.018,-1.145,.02,0,7);g.fill()}
    g.fillStyle='#ff6f7d99';for(const s of [-1,1]){g.beginPath();g.ellipse(s*.3,-.99,.07,.048,0,0,7);g.fill()}
    g.strokeStyle='#2b1c33';g.lineWidth=.035;g.beginPath();g.arc(0,-1.06,.075,.25,Math.PI-.25);g.stroke();g.globalAlpha=1}
  g.restore()}
function shelf(g,x,y,w){g.fillStyle='#3a246038';g.beginPath();g.roundRect(x+3,y+7,w-6,18,9);g.fill();g.fillStyle='#b9794a';g.beginPath();g.roundRect(x,y,w,18,8);g.fill();g.fillStyle='#d79a66';g.beginPath();g.roundRect(x,y,w,8,6);g.fill()}
function arrow(g,x,y,s){g.save();g.translate(x,y);g.beginPath();g.moveTo(0,0);g.lineTo(-s*.62,-s*.66);g.lineTo(-s*.25,-s*.66);g.lineTo(-s*.25,-s*1.25);g.lineTo(s*.25,-s*1.25);g.lineTo(s*.25,-s*.66);g.lineTo(s*.62,-s*.66);g.closePath();g.lineJoin='round';g.lineWidth=s*.26;g.strokeStyle='#3b2566';g.stroke();g.fillStyle='#ffd43b';g.fill();g.restore()}
// 병 n개를 w×h 화면에 가장 크게 놓는 자리. 위쪽에는 기울인 병이 들어갈 공간을 남긴다
const ROW=3.62,HEAD=.75;
function layout(n,w,h){let best=null;for(let r=1;r<=3;r++){const c=Math.ceil(n/r),k=Math.min((w-10)/(c*1.34),(h-22)/(r*ROW+HEAD),92);if(!best||k>best.k*1.02)best={k,r,c}}
  const {k,r,c}=best,used=(r*ROW+HEAD)*k+18,y0=Math.max(0,(h-used)/2)+HEAD*k,gap=Math.min((w-10)/c,k*1.75),at=[],shelves=[];
  for(let i=0,q=0;q<r;q++){const m=Math.min(c,n-i),y=y0+(q+1)*ROW*k-.12*k,sw=Math.min(w-4,gap*c+k*.2);shelves.push([(w-sw)/2,y,sw]);for(let j=0;j<m;j++,i++)at.push([w/2+(j-(m-1)/2)*gap,y])}
  return {k,at,shelves,gap}}
if(typeof module!=='undefined')module.exports={PAL,H,N,bottle,runsOf,shelf,arrow,layout,level,tiltFor,lip,symbol};
