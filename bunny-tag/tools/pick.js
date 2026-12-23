// 후보에서 문제 30개를 고른다: node tools/pick.js <후보 파일 5개(단계 순서)> > puzzles.js
// 첫 문제는 규칙을 보여 주려고 직접 만들었다. 단계 안에서 [토끼 수, 몰기 횟수]가 고르게 늘어나게 하고, 풀이와 지도가 비슷한 문제는 뺀다
const fs=require('fs'),F=process.argv.slice(2).map(f=>fs.readFileSync(f,'utf8').trim().split('\n').map(l=>JSON.parse(l)));
const WANT=[[[1,1],[1,2],[1,2],[1,3],[1,3],[1,4]],[[1,3],[1,4],[1,4],[1,5],[1,5],[1,6]],[[2,4],[2,5],[1,6],[2,6],[2,7],[1,7]],[[2,8],[3,8],[2,8],[3,9],[2,9],[3,10]],[[2,9],[3,10],[2,10],[3,11],[3,12],[3,13]]];
const crop=k=>{let r=k.split('/');const open=l=>/[^#]/.test(l);while(!open(r[1]))r.splice(1,1);while(!open(r[r.length-2]))r.splice(-2,1);const col=x=>r.map(l=>l[x]).join('');while(!open(col(1)))r=r.map(l=>l[0]+l.slice(2));while(!open(col(r[0].length-2)))r=r.map(l=>l.slice(0,-2)+l.slice(-1));return r};
const used=[],pair=s=>{const o=new Set();for(let i=0;i+3<s.length;i++)o.add(s.slice(i,i+4));return o},near=(a,b)=>{const p=pair(a.sol),q=pair(b.sol);let n=0;for(const x of p)if(q.has(x))n++;return p.size&&q.size&&n/Math.min(p.size,q.size)>.5};
const rows=[];WANT.forEach((W,l)=>W.forEach(([n,runs],k)=>{let c=null;for(let d=0;d<8&&!c;d++)for(const e of [d,-d]){const L=F[l].filter(p=>p.n===n&&p.runs===runs+e&&!used.some(u=>u.k===p.k||(l>0||k>2)&&near(u,p)||l>0&&u.k.replace(/[Mabc]/g,'.')===p.k.replace(/[Mabc]/g,'.')));
    // 같은 조건이면 헛걸음이 적고 길이 많은 지도
    L.sort((a,b)=>(a.len/a.runs-(a.k.match(/[^#/]/g).length)*.12)-(b.len/b.runs-(b.k.match(/[^#/]/g).length)*.12));if(L.length){c=L[0];break}}
  if(!c)throw Error([l,k]);used.push(c);if(!l&&!k)rows.push('######/#M..a#/####.#/#....#/######');else rows.push(crop(c.k).join('/'));console.error(l+1,k+1,'토끼',c.n,'몰기',c.runs,'걸음',c.len,c.sol)}));
console.log(`// 문제 ${rows.length}개. '#' 벽, '.' 길, M 엄마 토끼, a·b·c 아기 토끼. tools/gen.js로 만들고 tools/pick.js로 골랐다\nconst PUZZLES=[\n${rows.map(r=>` '${r}'`).join(',\n')}\n].map(id=>({id,rows:id.split('/')})), SIZES=[${WANT.map(w=>w.length)}];\nif(typeof module!=='undefined')module.exports={PUZZLES,SIZES};`);
