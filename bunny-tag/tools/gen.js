// 문제 후보 생성: node tools/gen.js <단계 0~4> <씨앗> <초>. 무작위 지도를 조금씩 바꾸며 아기 토끼를 여러 번 몰아야 풀리는 문제를 찾는다. 한 줄에 하나씩 JSON으로 출력한다
const {parse,step,won,solve}=require('../engine.js'),[L,seed,sec]=process.argv.slice(2).map(Number);
let s=seed*7919+L*104729+1;const R=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},I=n=>Math.floor(R()*n);
// 안쪽 너비, 높이, 토끼 수, 몰기 횟수의 범위
const LV=[[[4,4,1,1,3],[5,4,1,1,3],[5,5,1,2,4]],[[5,5,1,3,8],[5,6,1,3,9],[6,5,1,3,9]],[[5,5,2,4,10],[5,6,2,4,11],[6,6,1,5,14]],[[6,6,2,7,15],[6,7,2,7,16],[6,6,3,8,15]],[[7,7,2,8,24],[7,7,3,9,22],[6,7,3,9,20]]][L];
function check(rows,n){                          // 이어진 지도인지, 넓은 빈터가 없는지
  const P=parse(rows);if(P.start.m<0||P.start.b.length!==n)return null;const seen=new Set([P.start.m]),q=[P.start.m];while(q.length){const c=q.pop();for(const d of P.d)if(P.open[c+d]&&!seen.has(c+d)){seen.add(c+d);q.push(c+d)}}
  if(seen.size!==P.open.filter(x=>x).length)return null;let big=0;for(let c=0;c<P.open.length-P.w;c++)if(P.open[c]&&P.open[c+1]&&P.open[c+P.w]&&P.open[c+P.w+1])big++;return big>1?null:P}
function rate(rows,n){const P=check(rows,n);if(!P)return null;for(const q of [0,1,2,3]){const c=P.start.m+P.d[q];if(P.start.b.includes(c))return null}
  const r=solve(P,P.start,n===3?60000:120000);if(!r)return null;let t=P.start,runs=0,far=0;for(const q of r){t=step(P,t,q);const k=t.runs.filter(x=>x&&x.length);if(k.length)runs++;far+=k.reduce((a,x)=>a+x.length,0)}
  // 가장 가까운 토끼만 따라가는 방법으로 풀리는지
  let g=P.start,easy=false;for(let i=0;i<60;i++){const D=new Map([[g.m,-1]]),q=[g.m];let hit=-1;while(q.length&&hit<0){const c=q.shift();for(let k=0;k<4;k++){const e=c+P.d[k];if(!P.open[e]||D.has(e))continue;D.set(e,D.get(c)<0?k:D.get(c));if(g.b.includes(e)){hit=D.get(e);break}q.push(e)}}if(hit<0)break;g=step(P,g,hit);if(won(g)){easy=true;break}}
  return {runs,len:r.length,far,easy,sol:r,score:runs*3-Math.max(0,r.length-runs*4)*.8+(easy?-6:0)}}
const T=Date.now(),found=new Map();
while(Date.now()-T<sec*1000){const [w,h,n,lo,hi]=LV[I(LV.length)],W=w+2;let g=Array.from({length:h+2},(_,y)=>Array.from({length:W},(_,x)=>x&&y&&x<=w&&y<=h&&R()<.62?'.':'#'));const cell=()=>[1+I(h),1+I(w)];
  for(const c of ['M','a','b','c'].slice(0,n+1)){const [y,x]=cell();g[y][x]=c}
  let rows=g.map(r=>r.join('')),cur=rate(rows,n),idle=0;for(let k=0;k<500&&!cur;k++){const a=g.map(r=>[...r]);for(let z=0;z<3;z++){const [y,x]=cell();if('.#'.includes(a[y][x]))a[y][x]=a[y][x]==='#'?'.':'#'}g=a;cur=rate(rows=a.map(r=>r.join('')),n)}
  if(!cur)continue;
  while(idle<(n===1?260:110)&&Date.now()-T<sec*1000){const a=g.map(r=>[...r]);for(let z=0;z<1+I(2);z++){const [y,x]=cell();if('.#'.includes(a[y][x]))a[y][x]=a[y][x]==='#'?'.':'#';else{const [v,u]=cell(),o=a[v][u];if(o==='.'){a[v][u]=a[y][x];a[y][x]='.'}}}
    const b=a.map(r=>r.join('')),v=rate(b,n);if(v&&v.runs<=hi&&v.score>=cur.score){if(v.score>cur.score)idle=0;g=a;rows=b;cur=v}else idle++}
  if(cur.runs>=lo&&(L===0||!cur.easy)){const k=rows.join('/');if(!found.has(k)){found.set(k,1);console.log(JSON.stringify({k,n,w,h,runs:cur.runs,len:cur.len,easy:cur.easy,sol:cur.sol.map(q=>'URDL'[q]).join('')}))}}}
