// 그리기: 위에서 본 토끼굴과 토끼. 칸 좌표는 칸의 왼쪽 위가 정수이고, 토끼는 칸 가운데(+.5)에 선다
const TALL=.96, FACE=.3, EDGE=.62;             // 칸의 세로 비율, 벽 앞면의 높이, 바깥 벽에서 잘라 내는 폭
const random=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const TOPROW=1.02;                             // 보드 위에 잡은 토끼를 표시하는 줄의 높이(칸)
function makeView(P,w,h,row=TOPROW){            // 보드를 w×h 화면 가운데에 가장 크게 놓는다
  const cw=P.w-2*EDGE,ch=(P.h-2*EDGE)*TALL+.05,k=Math.min((w-16)/cw,(h-16)/(ch+row),118),x=(w-cw*k)/2,y=(h-(ch+row)*k)/2+row*k;
  return {w,h,k,row,bx:x,by:y,bw:cw*k,bh:ch*k,ox:x-EDGE*k,oy:y-(EDGE*TALL-.15)*k,at(c,dx=0,dy=0){return [this.ox+(c%P.w+.5+dx)*k,this.oy+(Math.floor(c/P.w)+.5+dy)*TALL*k]},
    cell(px,py){const a=Math.floor((px-this.ox)/k),b=Math.floor((py-this.oy)/(TALL*k));return a<0||b<0||a>=P.w||b>=P.h?-1:b*P.w+a}}}
function burrow(g,P,v){                         // 바뀌지 않는 굴 그림
  const {k,ox,oy,bx,by,bw,bh}=v,Y=k*TALL,X=x=>ox+x*k,T=y=>oy+y*Y,wall=(x,y)=>x<0||y<0||x>=P.w||y>=P.h||!P.open[y*P.w+x],R=random(P.w*31+P.h*7+P.open.filter(o=>o).length),D=k*FACE,rim=Math.max(5,k*.12);
  g.save();g.shadowColor='#5a203050';g.shadowBlur=k*.25;g.shadowOffsetY=k*.12;g.fillStyle='#5aa03c';g.beginPath();g.roundRect(bx-rim,by-rim,bw+rim*2,bh+rim*2,k*.42);g.fill();g.restore();
  for(let i=0;i<(bw+bh)/k*5;i++){const side=R()<.5,t=R(),n=R()<.5,x=side?bx+t*bw:(n?bx-rim*.5:bx+bw+rim*.5),y=side?(n?by-rim*.5:by+bh+rim*.5):by+t*bh;g.fillStyle=i%2?'#74bb4f':'#4a8c30';g.beginPath();g.ellipse(x,y,rim*.42,rim*.2,R()*3,0,7);g.fill()}
  g.save();g.beginPath();g.roundRect(bx,by,bw,bh,k*.32);g.clip();g.fillStyle='#e6be8c';g.fillRect(bx,by,bw,bh);
  for(let y=0;y<P.h;y++)for(let x=0;x<P.w;x++)if(!wall(x,y)){if((x+y)%2){g.fillStyle='#dfb27d';g.fillRect(X(x),T(y),k+.5,Y+.5)}for(let i=0;i<3;i++){g.fillStyle='#c7935c5c';g.beginPath();g.ellipse(X(x+.15+R()*.7),T(y+.2+R()*.6),k*.05,k*.028,0,0,7);g.fill()}}
  const walls=dy=>{g.beginPath();for(let y=0;y<P.h;y++)for(let x=0;x<P.w;x++)if(wall(x,y)){const n=!wall(x,y-1),s=!wall(x,y+1),l=!wall(x-1,y),r=!wall(x+1,y),q=k*.27,c=(a,b)=>a&&b?q:0;g.roundRect(X(x)-(l?0:1),T(y)+dy-(n?0:1),k+(l?0:1)+(r?0:1),Y+(n?0:1)+(s?0:1),[c(n,l),c(n,r),c(s,r),c(s,l)])}};
  walls(D*.72);g.fillStyle='#8a572f50';g.fill();walls(0);g.fillStyle='#7a4829';g.fill();
  walls(-D);g.fillStyle='#ab7046';g.fill();g.clip();
  for(let i=0;i<P.w*P.h*4;i++){const q=R();g.fillStyle=q<.5?'#bb8253':q<.85?'#99623a':'#d0a074';g.beginPath();g.ellipse(ox+R()*P.w*k,oy-D+R()*(P.h*Y+D),k*(.035+R()*.04),k*(.02+R()*.025),R()*3,0,7);g.fill()}
  g.restore()}
// 토끼 그림: tools/sprites의 3D 모델을 렌더링한 이미지. 208px 칸 8×4, 줄은 엄마·갈색·회색·초콜릿색, 칸은 보통·눈 감기·기쁨·놀람·뛰기(앞·오른쪽·왼쪽·뒤)
const art={img:null,ready:null}, POSE={idle:0,blink:1,happy:2,shock:3,D:4,R:5,L:6,U:7};
if(typeof Image!=='undefined'){const q=((document.currentScript||{}).src||'').match(/\?.*$/)||'',m=new Image();m.onload=()=>{art.img=m;art.ready&&art.ready()};m.src='bunnies.webp'+q}
const COAT=['#f7ead8','#f0ae74','#b9b6c6','#a5705a'];
// x, y: 발이 놓이는 칸의 가운데. s: 크기(칸 너비의 배수), hop: 뛰어오른 높이(칸)
function bunny(g,x,y,k,who,pose,s,hop=0,alpha=1){
  const d=1.24*k*s,w=k*.33*s*(1-Math.min(.5,hop));g.globalAlpha=alpha;g.fillStyle='#5a30184a';g.beginPath();g.ellipse(x,y+k*.2,w,w*.38,0,0,7);g.fill();
  const X=x-d/2,Y=y+k*.27-d*.95-hop*k;if(art.img)g.drawImage(art.img,POSE[pose]*208,who*208,208,208,X,Y,d,d);else{g.fillStyle=COAT[who];g.beginPath();g.arc(x,Y+d*.55,d*.34,0,7);g.fill()}g.globalAlpha=1}
// 엄마가 움직일 방향마다 다른 색. 화살표와 토끼가 도망갈 길을 같은 색으로 그린다
const HUE=['#2f7fd6','#e0701a','#1f9a6b','#b04ad0'];
function trail(g,pts,k,c){                      // 도망갈 길: 점선과 화살촉
  if(pts.length<2)return;const n=pts.length,[ax,ay]=pts[n-2],[bx,by]=pts[n-1],a=Math.atan2(by-ay,bx-ax);
  for(const [w,col] of [[.15,'#fffaf0'],[.085,c]]){g.lineWidth=k*w;g.strokeStyle=col;g.lineCap='round';g.lineJoin='round';g.setLineDash([.01,k*.2]);g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();g.setLineDash([])}
  g.save();g.translate(bx,by);g.rotate(a);g.beginPath();g.moveTo(k*.2,0);g.lineTo(-k*.09,-k*.19);g.lineTo(-k*.09,k*.19);g.closePath();g.lineJoin='round';g.lineWidth=k*.1;g.strokeStyle='#fffaf0';g.stroke();g.fillStyle=c;g.fill();g.restore()}
function chevron(g,x,y,s,a,fill,line='#fffaf0'){g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-s);g.lineTo(s*.95,s*.35);g.lineTo(0,s*.02);g.lineTo(-s*.95,s*.35);g.closePath();g.lineJoin='round';g.lineWidth=s*.5;g.strokeStyle=line;g.stroke();g.fillStyle=fill;g.fill();g.restore()}
function heart(g,x,y,s,c){g.fillStyle=c;g.beginPath();g.moveTo(x,y+s*.9);g.bezierCurveTo(x-s*1.5,y-s*.1,x-s*.75,y-s*1.05,x,y-s*.3);g.bezierCurveTo(x+s*.75,y-s*1.05,x+s*1.5,y-s*.1,x,y+s*.9);g.fill()}
if(typeof module!=='undefined')module.exports={makeView,burrow,bunny,trail,chevron,heart,art,HUE,TALL};
