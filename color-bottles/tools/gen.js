// 문제 생성과 선별: node tools/gen.js > puzzles.js
// 단계마다 후보를 무작위로 만들고, 아무렇게나 부었을 때 막히는 비율(trap)과 풀이 길이를 기준으로 6문제씩 고른다
const {moves,pour,won,solve,full}=require('../engine.js');
let s=20261223;const R=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function make(n,e){const a=[];for(let c=0;c<n;c++)a.push(c,c,c,c);for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  const o=[];for(let i=0;i<n;i++)o.push(a.slice(i*4,i*4+4).join(''));return [...o,...Array(e).fill('')]}
const same=p=>p.reduce((n,b)=>n+[1,2,3].filter(i=>b[i]&&b[i]===b[i-1]).length,0);
function trap(p){let bad=0;for(let k=0;k<150;k++){let t=p,g=0;while(!won(t)&&g++<200){const m=moves(t);if(!m.length)break;t=pour(t,...m[Math.floor(R()*m.length)])}if(!won(t))bad++}return bad/150}
// [색 수, 빈 병 수, 어려운 정도 0~1(후보 30개를 trap과 풀이 길이로 줄 세운 위치)]
const LV=[[[2,1,0],[3,2,.2],[3,2,.9],[4,2,.3],[3,1,.5],[4,2,1]],
 [[5,2,.5],[5,2,.8],[4,1,.3],[5,2,1],[6,2,.6],[6,2,.9]],
 [[6,2,1],[5,1,.2],[7,2,.6],[5,1,.7],[7,2,.8],[7,2,1]],
 [[6,1,.3],[8,2,.6],[6,1,.7],[8,2,.9],[6,1,1],[8,2,1]],
 [[9,2,.6],[7,1,.5],[9,2,.8],[7,1,1],[9,2,.9],[9,2,1]]];
const out=[];LV.forEach((L,l)=>L.forEach(([n,e,at],k)=>{const c=[];
  for(let q=0;q<60000&&c.length<30;q++){const p=make(n,e);if(p.some(full)||same(p)>(n<4?1:n<7?1:2))continue;const r=solve(p,20000,1.3);if(!r)continue;c.push({p,v:r.length,t:trap(p)})}
  c.sort((a,b)=>(a.t+a.v/n*.25)-(b.t+b.v/n*.25));const g=c[Math.round((c.length-1)*at)];out.push(g);console.error(l+1,k+1,'색',n,'빈 병',e,'풀이',g.v,'막힘',g.t.toFixed(2),'후보',c.length)}));
console.log(`// 문제 ${out.length}개. 병을 아래부터 쓴 색 번호이고 '-'는 빈 병이다. tools/gen.js로 만들었다\nconst PUZZLES=[\n`+LV.map((L,l)=>' '+out.slice(LV.slice(0,l).flat().length).slice(0,L.length).map(o=>`'${o.p.map(b=>b||'-').join(' ')}'`).join(',\n ')).join(',\n')+`\n].map(id=>({id,b:id.split(' ').map(b=>b==='-'?'':b)})), SIZES=[${LV.map(L=>L.length)}];\nif(typeof module!=='undefined')module.exports={PUZZLES,SIZES};`);
