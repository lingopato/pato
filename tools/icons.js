// Erzeugt App-Icon und Startbild: node tools/icons.js && npx capacitor-assets generate --android
const sharp=require('sharp'),fs=require('fs');fs.mkdirSync('assets',{recursive:true});
const ring=(r,c,p)=>{const L=2*Math.PI*r;return`<circle cx="512" cy="512" r="${r}" fill="none" stroke="${c}" stroke-width="74" opacity=".25"/><circle cx="512" cy="512" r="${r}" fill="none" stroke="${c}" stroke-width="74" stroke-linecap="round" stroke-dasharray="${L*p} ${L}" transform="rotate(-90 512 512)"/>`};
const art=ring(330,'#ff2d55',.82)+ring(244,'#a8f000',.7)+ring(158,'#1eeaef',.58);
const svg=(s,bg,k)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 1024 1024">${bg?'<rect width="1024" height="1024" fill="#000"/>':''}<g transform="translate(512 512) scale(${k}) translate(-512 -512)">${art}</g></svg>`);
(async()=>{for(const[n,s,b,k]of[['icon-only',1024,1,1],['icon-foreground',1024,0,.86],['splash',2732,1,.3],['splash-dark',2732,1,.3]])await sharp(svg(s,b,k)).png().toFile('assets/'+n+'.png');await sharp({create:{width:1024,height:1024,channels:3,background:'#000'}}).png().toFile('assets/icon-background.png')})();
