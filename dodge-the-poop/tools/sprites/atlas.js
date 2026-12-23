// 프레임을 art.webp 한 장으로 묶고 앱 아이콘을 만든다. 사용: node atlas.js <프레임 폴더> <게임 폴더>
const {createCanvas,ImageData}=require(process.env.CANVAS||'@napi-rs/canvas'),fs=require('fs'),[W,T]=process.argv.slice(2);
const img=f=>{const b=fs.readFileSync(W+'/'+f),S=Math.sqrt(b.length/4),c=createCanvas(S,S);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(b),S,S),0,0);return c};
const N=27,C=9,S=256,a=createCanvas(S*C,S*Math.ceil(N/C)),g=a.getContext('2d');for(let i=0;i<N;i++)g.drawImage(img('f'+i),(i%C)*S,Math.floor(i/C)*S);
fs.writeFileSync(T+'/art.webp',a.toBuffer('image/webp',88));console.log('art.webp',fs.statSync(T+'/art.webp').size);
fs.mkdirSync(T+'/icons',{recursive:true});const kid=img('hit512'),poop=img('poop512');
for(const [n,w,r,k] of [['icon-512',512,.2,1],['icon-192',192,.2,1],['apple-touch-icon',180,0,.96],['maskable-512',512,0,.8]]){const c=createCanvas(w,w),q=c.getContext('2d');q.imageSmoothingQuality='high';q.beginPath();q.roundRect(0,0,w,w,w*r);q.clip();
 q.fillStyle='#6cc3ee';q.fillRect(0,0,w,w);q.translate(w/2,w/2);q.scale(w*k,w*k);q.drawImage(kid,-.52,-.2,1.04,1.04);q.save();q.translate(.0,-.27);q.rotate(.0);q.drawImage(poop,-.24,-.24,.48,.48);q.restore();fs.writeFileSync(`${T}/icons/${n}.png`,c.toBuffer('image/png'))}
