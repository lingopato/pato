// Zeichnet einen EAN-13-Strichcode als PNG: node tools/barcode.js 3017620422003 ziel.png
const sharp=require('sharp'),[,,c,out]=process.argv,L='0001101 0011001 0010011 0111101 0100011 0110001 0101111 0111011 0110111 0001011'.split(' '),P='LLLLLL LLGLGG LLGGLG LLGGGL LGLLGG LGGLLG LGGGLL LGLGLG LGLGGL LGGLGL'.split(' '),inv=s=>[...s].map(x=>x^1).join('');
let b='101';for(let i=1;i<7;i++){const s=L[c[i]];b+=P[c[0]][i-1]==='L'?s:[...inv(s)].reverse().join('')}b+='01010';for(let i=7;i<13;i++)b+=inv(L[c[i]]);b+='101';
const w=8,svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="#fff"/>${[...b].map((x,i)=>x==='1'?`<rect x="${132+i*w}" y="280" width="${w}" height="460"/>`:'').join('')}</svg>`;
sharp(Buffer.from(svg)).png().toFile(out);
