// 규칙과 물리. 화면과 관계없이 계산한다. 가로 W칸, 세로 h칸이고 y는 바닥에서 잰 높이다(단위: 칸, 초)
const W=10, KID={half:.68,top:1.72,max:8.75,acc:40,turn:90,stop:45}, STEP=1/120;
const LEVEL_UP=25;                             // 이만큼 피할 때마다 단계가 오른다
const SIZE={small:{s:.72,v:1.3,from:2},normal:{s:1,v:1,from:1},big:{s:1.65,v:.8,from:3}};
// 닿았는지는 그림 윤곽 안쪽의 원으로 판단한다: [가로, 세로, 반지름]
const POOP_AT=[[-.23,-.17,.18],[.23,-.17,.18],[0,.02,.27]], KID_AT=[[0,1.14,.47],[0,.5,.34]], UMB_AT=[[-.62,1.98,.24],[0,2.12,.34],[.62,1.98,.24]];
const levelOf=n=>1+Math.floor(n/LEVEL_UP);
const fallTime=t=>(1.35+1.75*Math.exp(-t/60))*Math.max(.78,1-Math.max(0,t-120)/800);   // 보통 크기가 화면 위에서 바닥까지 걸리는 시간
const perSecond=t=>1.15+3.2*(1-Math.exp(-t/85))+Math.min(1.2,Math.max(0,t-120)/200);
const newGame=(h,rand=Math.random)=>({h,rand,t:0,x:W/2,v:0,face:0,run:0,poops:[],item:null,umb:false,safe:0,score:0,level:1,next:.5,nextItem:14,over:false,log:[]});
const touch=(ax,ay,A,k,bx,by,B)=>A.some(([x,y,r])=>B.some(([X,Y,R])=>Math.hypot(ax+x*k-bx-X,ay+y*k-by-Y)<r*k+R));
const hits=(g,p)=>touch(p.x,p.y,POOP_AT,p.s,g.x,0,KID_AT), blocks=(g,p)=>touch(p.x,p.y,POOP_AT,p.s,g.x,0,UMB_AT);

// 지금 자리에서 끝까지 피할 길이 있는지 확인한다. 실제보다 느리게(초당 5칸) 움직인다고 보고 계산한다
function canSurvive(g,list){
  const N=35,at=i=>.75+i*.25,dt=.1;let ok=new Uint8Array(N),end=0;ok[Math.max(0,Math.min(N-1,Math.round((g.x-.75)*4)))]=1;
  const D=list.map(p=>{const v=p.v,a=(p.y-KID.top-.4*p.s)/v,b=(p.y-.3*p.s)/v;end=Math.max(end,b);return [a-.05,b+.05,p.x,.41*p.s+.5]});
  for(let t=dt;t<=end+dt;t+=dt){const no=new Uint8Array(N);let any=0;
    for(let i=0;i<N;i++){if(!(ok[i]||ok[i-1]||ok[i-2]||ok[i+1]||ok[i+2]))continue;if(D.some(([a,b,x,r])=>t>=a&&t<=b&&Math.abs(at(i)-x)<r))continue;no[i]=1;any=1}
    if(!any)return false;ok=no}
  return true;
}
function drop(g){                              // 똥 하나를 떨어뜨린다. 피할 길이 없어지는 자리에는 떨어뜨리지 않는다
  const r=g.rand(),kind=g.level>=SIZE.big.from&&r<.16?'big':g.level>=SIZE.small.from&&r>.7?'small':'normal',{s,v}=SIZE[kind],m=.5*s;
  const speed=(g.h+.6*s)/fallTime(g.t)*v*(1+(g.rand()*2-1)*.18),lost=!canSurvive(g,g.poops);
  for(let k=0;k<6;k++){
    const x=g.rand()<Math.min(.25,g.t/80)?Math.max(m,Math.min(W-m,g.x+(g.rand()*2-1)*1.2)):m+g.rand()*(W-2*m),p={x,y:g.h+.6*s,s,v:speed,kind,spin:g.rand()*6.28};
    if(g.poops.some(q=>q.y>g.h-1.2&&Math.abs(q.x-x)<.8*(q.s+s)*.6))continue;
    if(lost||canSurvive(g,[...g.poops,p])){g.poops.push(p);return p}
  }
  return null;
}
// dir: -1 왼쪽, 1 오른쪽, 0 멈춤. 사이 값이면 그만큼 천천히 움직인다. 일어난 일은 g.log에 쌓인다
function step(g,dir,dt=STEP){
  if(g.over)return;g.t+=dt;g.safe=Math.max(0,g.safe-dt);
  const a=!dir?KID.stop:g.v*dir<0?KID.turn:KID.acc,want=dir*KID.max;
  g.v=g.v<want?Math.min(want,g.v+a*dt):Math.max(want,g.v-a*dt);g.x+=g.v*dt;
  if(g.x<KID.half){g.x=KID.half;g.v=0}if(g.x>W-KID.half){g.x=W-KID.half;g.v=0}
  if(dir)g.face=Math.sign(dir);g.run=Math.abs(g.v)>.6?g.run+Math.abs(g.v)*dt:0;
  g.next-=dt;if(g.next<=0){drop(g);g.next+=(.65+.7*g.rand())/perSecond(g.t)}
  if(g.level>1&&!g.item&&!g.umb&&(g.nextItem-=dt)<=0){g.item={x:1+g.rand()*(W-2),y:g.h+1,rest:0};g.nextItem=13+g.rand()*7}
  if(g.item){const i=g.item;if(i.y>.95)i.y=Math.max(.95,i.y-g.h/4.2*dt);else i.rest+=dt;
    if(Math.abs(i.x-g.x)<.95&&i.y<KID.top+.75){g.umb=true;g.item=null;g.log.push({type:'catch'})}else if(i.rest>3)g.item=null}
  g.poops=g.poops.filter(p=>{
    p.y-=p.v*dt;
    if(!g.over&&g.umb&&blocks(g,p)){g.umb=false;g.safe=1.1;g.log.push({type:'block',x:p.x,y:p.y,s:p.s});return false}
    if(!g.over&&!g.safe&&hits(g,p)){g.over=true;g.hit=p;g.log.push({type:'hit',x:p.x,y:p.y,s:p.s});return true}
    if(p.y>.36*p.s)return true;
    if(g.over)return false;
    g.score++;g.log.push({type:'land',x:p.x,s:p.s});const l=levelOf(g.score);if(l>g.level){g.level=l;g.log.push({type:'level',level:l})}
    return false});
}
if(typeof module!=='undefined')module.exports={W,KID,STEP,LEVEL_UP,SIZE,POOP_AT,KID_AT,UMB_AT,newGame,step,canSurvive,fallTime,perSecond,levelOf};
