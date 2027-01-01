'use strict';
/* ---------- Vermögen und Verdienst ----------
   C.geld.pos: Anlagen {id,n,sym,q,buy,px,chg,old,t}. Preise in Euro je Stück, ohne sym von Hand (px = Wert, q = 1).
   C.geld.ein / aus: {id,n,amt,per,src}. src = Business-Feld, dann zählt die Summe der letzten 30 Tage.
   Abgefragt wird nur das Kürzel, Mengen und Beträge bleiben auf dem Handy. */
const G=()=>C.geld,GCOL=['#ffd60a','#1eeaef','#bf5af2','#30d158','#ff9f0a','#5e9bff','#ff6fae','#64d2ff'];
const YEAR=365*86400,PER={d:['Tag',365],w:['Woche',365/7],m:['Monat',12],q:['Quartal',4],y:['Jahr',1]};
// Mengen: „0.015“ ist immer 0,015 und nie 15
const qty=s=>{s=String(s??'').trim();return/^0?\.\d+$/.test(s)?+s:num(s)};
const qTx=v=>v?String(+(+v).toFixed(8)).replace('.',','):'';
const sgn=v=>v<0?'−':'';
const eur=v=>{const a=Math.abs(v);return sgn(v)+(a>=100?nf(a,0)+' €':a>=.01||!a?a.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' €':nf(a*100,a<.0001?4:3)+' ct')};
const eurS=v=>{const a=Math.abs(v);return a>=1e6?sgn(v)+nf(a/1e6,2)+' Mio':a>=10000?sgn(v)+nf(a/1000,a<1e5?1:0)+'k €':eur(v)};
const wert=p=>(p.q||0)*(p.px||0),total=()=>sum(G().pos,wert);
/* Business-Felder zählen automatisch: Euro-Felder als Betrag, Stream-Felder mal Preis pro Stream.
   C.geld.auto[Feld-ID] = {k:'ein'|'aus'|'x', r:'d'|'s'|'k'} überschreibt die Voreinstellung.
   r: d = Tagesschnitt, s = Summe der letzten 30 Tage, k = Kalendermonat (sonst der Monat davor) */
const isStream=f=>/stream/i.test(f.n)&&!/€|eur/i.test(f.u||''),isEuro=(f,c)=>/€|eur/i.test(f.u||'')||!f.u&&!isStream(f)&&/miet|pacht|umsatz|einnahm|gehalt|lohn|verdien|gewinn|kosten|ausgab|gage|provision|honorar/i.test(f.n+' '+(/miet|pacht/i.test(c.n)?c.n:''));
const RW={d:'Schnitt pro Tag',s:'Summe der letzten 30 Tage',k:'Summe im Monat'};
function rate(id,r){const T=today(),v=k=>+D[k]?.biz?.[id]||0;if(r==='k'){const m=x=>sum(keys().filter(k=>k.startsWith(x)),v);return(m(T.slice(0,7))||m(shift(T.slice(0,8)+'01',-1).slice(0,7)))*12}
const ds=Array.from({length:30},(_,i)=>shift(T,-i));if(r==='s')return sum(ds,v)/30*365;const a=ds.findIndex(v),b=ds.findLastIndex(v);return a<0?0:sum(ds,v)/(b+1-(a>0?1:0))*365}
function autoE(all){const o=[];C.cats.forEach(c=>c.f.forEach(f=>{const st=isStream(f);if(!st&&!isEuro(f,c)||[...G().ein,...G().aus].some(e=>e.src===f.id))return;const a={k:/kosten|ausgab|steuer|kredit/i.test(f.n)||f.id==='spend'?'aus':'ein',r:st?'d':c.per==='m'?'k':'s',...G().auto?.[f.id]},raw=rate(f.id,a.r);if(raw&&(all||a.k!=='x'))o.push({...a,fid:f.id,st,raw,n:c.n+': '+f.n,y:st?raw*C.calc.p*(C.calc.fx||0):raw})}));return o}
const dbl=e=>e.id==='streams'&&autoE().some(a=>a.st&&a.k==='ein');
const perYear=e=>dbl(e)?0:e.src?sum(Array.from({length:30},(_,i)=>shift(today(),-i)),k=>D[k]?.biz?.[e.src])/30*365:(e.amt||0)*(PER[e.per]||PER.m)[1];
const kursYear=()=>sum(G().pos.filter(p=>p.old>0),p=>p.q*(p.px-p.old)),kursDay=()=>sum(G().pos.filter(p=>p.chg),p=>wert(p)-wert(p)/(1+p.chg/100));
const netto=()=>{const au=autoE(),e=sum(G().ein,perYear)+sum(au.filter(x=>x.k==='ein'),x=>x.y),a=sum(G().aus,perYear)+sum(au.filter(x=>x.k==='aus'),x=>x.y),k=G().kurs?kursYear():0;return{e,a,k,y:e-a+k}};
const sinceDay=()=>{const d=new Date();return(d-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/1000};
const snap=()=>{const t=Math.round(total()*100)/100;if(t&&day(today()).geld!==t)edit(today(),d=>{d.geld=t})};
const hasG=()=>G().pos.length||G().ein.length||G().aus.length||autoE().length;
// Kreise füllen sich mit der laufenden Minute, Stunde, dem Tag und dem Jahr
function timeRings(){const n=netto().y,s=sinceDay(),d=new Date(),y0=new Date(d.getFullYear(),0,1),c=n<0?'#ff453a':null,r=(l,p,v,f)=>({n:l,p,c:c||f,t:eurS(v)});
return[r('pro Sekunde',1,n/YEAR,'#64d2ff'),r('pro Minute',s%60/60,n/YEAR*60,'#1eeaef'),r('pro Stunde',s%3600/3600,n/365/24,'#30d158'),r('pro Tag',s/86400,n/365,'#a8f000'),r('pro Monat',(d.getDate()-1+s/86400)/new Date(d.getFullYear(),d.getMonth()+1,0).getDate(),n/12,'#ffd60a'),r('pro Jahr',(d-y0)/(new Date(d.getFullYear()+1,0,1)-y0),n,'#ff9f0a')]}
function gRings(){if(!hasG())return[];const t=total(),k=kursDay(),g=G().goal,o=[];if(G().pos.length){o.push({n:g?'Vermögen, Ziel '+eurS(g):'Vermögen',p:g?t/g:1,c:'#ffd60a',t:eurS(t)});if(G().pos.some(p=>p.chg!=null))o.push({n:'Kurse heute',p:1,c:k<0?'#ff453a':'#30d158',t:(k>0?'+':'')+eurS(k)})}
return G().ein.length||G().aus.length||autoE().length||G().kurs&&kursYear()?[...o,...timeRings()]:o}
const gHead=(t,a,l)=>`<div class="row" style="margin-top:18px"><h3>${t}</h3><button class="link" style="--c:#ffd60a" data-a="${a}" data-x="">${l}</button></div>`;
const gRow=(k,e)=>`<button class="li" data-a="${k}" data-x="${e.id}"><span class="g">${esc(e.n)}<small class="num">${dbl(e)?'pausiert, deine täglichen Streams zählen schon':e.src?'aus Business, letzte 30 Tage':eur(e.amt)+' pro '+(PER[e.per]||PER.m)[0]}</small></span><b class="num">${eur(perYear(e)/12)}<small class="dim"> / Monat</small></b></button>`;
const aRow=a=>`<button class="li" data-a="gAuto" data-x="${esc(a.fid)}"><span class="g">${esc(a.n)}<small class="num">${a.k==='x'?'zählt nicht mit':a.st?`automatisch, Ø ${nf(a.raw/365,0)} Streams pro Tag`:'automatisch, '+RW[a.r]}</small></span><b class="num">${a.k==='x'?'aus':a.st&&!C.calc.fx?'Kurs fehlt':eur(a.y/12)+'<small class="dim"> / Monat</small>'}</b></button>`;
function geldSec(){const au=autoE(true);const g=G(),t=total(),n=netto(),kd=kursDay(),st=Math.max(0,...g.pos.map(p=>p.t||0)),live=g.pos.filter(p=>p.sym);
return sec('geld','Vermögen und Verdienst',gRings(),`<p class="big num" style="color:#ffd60a">${eur(t)}</p><p class="dim">${live.length?st?`Kurse heute ${kd>0?'+':''}${eur(kd)}. Stand ${fd(key(new Date(st)))}, ${pad(new Date(st).getHours())}:${pad(new Date(st).getMinutes())} Uhr`:'Kurse noch nicht geladen':'Dein Vermögen'}</p>
${gHead('Anlagen','gPosAdd','Hinzufügen')}${g.pos.length?ringSet(g.pos.slice().sort((a,b)=>wert(b)-wert(a)).map((p,i)=>({n:p.n,p:t?wert(p)/t:0,c:GCOL[i%GCOL.length],v:eur(wert(p))+(p.chg!=null?', '+ptx({p:p.chg,v:1}):''),a:'gPos',x:p.id}))):'<p class="dim">Füg zum Beispiel Bitcoin, einen ETF oder dein Konto hinzu.</p>'}
${live.length?`<div class="chips" style="margin-top:12px">${btn('Kurse aktualisieren','gLoad')}</div>`:''}
<h3 style="margin-top:22px">Heute schon verdient</h3><p class="big num" id="gTick" style="color:${n.y<0?'#ff8078':'#30d158'}">${tickTx()}</p><p class="dim" style="margin-bottom:12px">seit Mitternacht, läuft live mit</p><div id="gTime">${minis(timeRings())}</div>
<div class="chips" style="margin-top:14px">${btn('Mit Kursgewinn','gKurs','1',g.kurs?'on':'')}${btn('Nur Einnahmen und Ausgaben','gKurs','',g.kurs?'':'on')}</div>
<p class="dim num" style="margin-top:10px">Pro Jahr: ${eur(n.e)} Einnahmen − ${eur(n.a)} Ausgaben${g.kurs?` ${n.k<0?'−':'+'} ${eur(Math.abs(n.k))} Kursgewinn`:''} = ${eur(n.y)}.${g.kurs?' Kursgewinn heißt: so viel haben deine heutigen Anlagen in den letzten 12 Monaten gewonnen oder verloren. Das kann nächstes Jahr ganz anders sein.':''}</p>
${gHead('Einnahmen','gEin','Hinzufügen')}${au.filter(a=>a.k==='ein').map(aRow).join('')+g.ein.map(e=>gRow('gEin',e)).join('')||'<p class="dim">Gehalt, Miete, Musik, was bei dir reinkommt.</p>'}
${gHead('Ausgaben','gAus','Hinzufügen')}${au.filter(a=>a.k==='aus').map(aRow).join('')+g.aus.map(e=>gRow('gAus',e)).join('')||'<p class="dim">Wohnung, Essen, Abos. Ohne Ausgaben zählt alles als verdient.</p>'}
${au.some(a=>a.k==='x')?'<h3 style="margin-top:18px">Zählt nicht mit</h3>'+au.filter(a=>a.k==='x').map(aRow).join(''):''}${gHead('Ziel','gGoal',g.goal?'Ändern':'Festlegen')}<p class="dim">${g.goal?`${eur(t)} von ${eur(g.goal)}, das sind ${nf(t/g.goal*100)} %.`:'Mit einem Ziel füllt sich der Vermögens-Kreis.'}</p>
<p class="dim" style="margin-top:14px">Kurse: Yahoo Finance, oft einige Minuten verzögert. Beträge bleiben auf deinem Handy.</p>`,{whole:true,none:'Tipp hier und trag deine Anlagen und Einnahmen ein.'})}
const tickTx=()=>{const v=netto().y/YEAR*sinceDay(),a=Math.abs(v);return sgn(v)+a.toLocaleString('de-DE',{minimumFractionDigits:4,maximumFractionDigits:4})+' €'};

/* Kurse laden */
const YH='https://query1.finance.yahoo.com/';
const chartOf=async s=>{const r=(await N.json(YH+'v8/finance/chart/'+encodeURIComponent(s)+'?range=1y&interval=1wk'))?.chart?.result?.[0],m=r?.meta;if(!(m?.regularMarketPrice>0))throw Error('kein Kurs');const c=r.indicators?.quote?.[0]?.close||[],i=c.findIndex(x=>x>0),t0=r.timestamp?.[i];return{px:m.regularMarketPrice,chg:isFinite(m.regularMarketChangePercent)?m.regularMarketChangePercent:null,old:t0&&Date.now()/1000-t0>340*86400?c[i]:0,cur:m.currency||'EUR',n:m.longName||m.shortName||s}};
async function kursOf(s,fx={}){const c=await chartOf(s);let cur=c.cur,f=1,fo=1;if(['GBp','GBX','ZAc','ILA'].includes(cur)){f=fo=.01;cur={GBp:'GBP',GBX:'GBP',ZAc:'ZAR',ILA:'ILS'}[cur]}if(cur!=='EUR'){const x=await(fx[cur]||(fx[cur]=chartOf(cur+'EUR=X')));f*=x.px;fo*=x.old||x.px}return{px:c.px*f,old:c.old*fo,chg:c.chg,t:Date.now(),n:c.n}}
let gBusy=false,gLast=0;
async function kurse(force){const ps=G().pos.filter(p=>p.sym);if(!ps.length||gBusy||!force&&Date.now()-gLast<300000)return;gBusy=true;gLast=Date.now();const fx={},rs=await Promise.allSettled(ps.map(p=>kursOf(p.sym,fx)));gBusy=false;let bad=0;rs.forEach((r,i)=>{if(r.status==='fulfilled'){const{px,old,chg,t}=r.value;Object.assign(ps[i],{px,old,chg,t})}else bad++});
if(bad<ps.length){saveC();snap();if(!$('#sheet').open&&!typing())render()}if(force)toast(bad?bad===ps.length?'Kurse gerade nicht erreichbar. Ich zeige die letzten.':bad+' Kurse konnten nicht geladen werden.':'Kurse sind aktuell')}
setInterval(()=>{if(document.hidden||tab!=='home'||!hasG())return;const e=$('#gTick');if(e)e.textContent=tickTx()},100);
setInterval(()=>{if(document.hidden||tab!=='home'||!hasG())return;const a=$('#gTime'),b=document.querySelector('.fm[data-x=geld]');if(a)a.innerHTML=minis(timeRings());else if(b)b.innerHTML=minis(gRings())},1000);
setInterval(()=>{if(!document.hidden)kurse()},60000);

/* Eingaben */
// Feste Coins: Die Suche der Kursquelle findet unter „Ripple“ kein XRP
const COINS=[['BTC','Bitcoin'],['ETH','Ethereum'],['SOL','Solana'],['XRP','XRP (Ripple)'],['BNB','BNB'],['ADA','Cardano'],['DOGE','Dogecoin'],['LINK','Chainlink'],['AVAX','Avalanche'],['DOT','Polkadot'],['LTC','Litecoin']];
const coinsOf=q=>{q=q.toLowerCase().trim();return COINS.filter(c=>c[0].toLowerCase()===q||c[1].toLowerCase().split(/[ ()]+/).some(w=>w&&w.startsWith(q))).map(c=>({symbol:c[0]+'-EUR',longname:c[1],quoteType:'CRYPTOCURRENCY',exchDisp:'Kurs in Euro'}))};
const stk=v=>v<1?v.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:4})+' €':eur(v);
let gFound=[];
const gEntry=k=>x=>{const L=G()[k],e=L.find(i=>i.id===x),ein=k==='ein',fs=C.cats.flatMap(c=>c.f.filter(f=>!isStream(f)).map(f=>[f.id,c.n+': '+f.n]));
sheet(()=>`<h1>${e?esc(e.n):ein?'Neue Einnahme':'Neue Ausgabe'}</h1>${fld('gn','Name',e?.n,'text',ein?'z. B. Gehalt':'z. B. Wohnung')}${fld('ga',ein?'Betrag in Euro, am besten netto':'Betrag in Euro',e?.amt?dec(e.amt):'')}<label>Wie oft<select id="gp">${Object.entries(PER).map(([i,p])=>`<option value="${i}" ${(e?.per||'m')===i?'selected':''}>Pro ${p[0]}</option>`).join('')}</select></label>${fs.length?`<label>Betrag kommt aus<select id="gs"><option value="">dem Betrag oben</option>${fs.map(f=>`<option value="${esc(f[0])}" ${e?.src===f[0]?'selected':''}>${esc(f[1])} (letzte 30 Tage)</option>`).join('')}</select></label>`:''}<button class="btn" data-a="gSave">Speichern</button>${e?'<button class="btn r" data-a="gDel">Löschen</button>':''}`,'#ffd60a');
A.gSave=()=>{const src=V('gs'),o={n:V('gn').trim()||(src?fs.find(f=>f[0]===src)[1]:ein?'Einnahme':'Ausgabe'),amt:num(V('ga')),per:V('gp'),src};if(!o.amt&&!src)return toast('Der Betrag fehlt noch.');if(e)Object.assign(e,o);else L.push({id:uid(),t:Date.now(),...o});saveC();close()};
A.gDel=()=>{G()[k]=L.filter(i=>i!==e);saveC();close()}};
let gPx=0;
function posSheet(p,isNew){const hand=!p.sym;gPx=p.px||0;sheet(()=>`<h1>${esc(p.n||'Eigener Wert')}</h1>${hand?fld('pn','Name',p.n,'text','z. B. Konto, Auto, Gold')+fld('pv','Wert in Euro',p.px?dec(p.px):''):`<p class="dim">${esc(p.sym)}${p.px?', aktuell '+stk(p.px)+' pro Stück':''}</p>${fld('pq','Wie viel hast du davon? (Stück)',qTx(p.q),'decimal','0,015')}<p class="dim num" id="pw" style="margin-top:8px">${p.q?'Wert: '+eur(wert(p)):''}</p>`}${fld('pb','Dafür bezahlt in Euro, wenn du willst',p.buy?dec(p.buy):'')}
${p.buy&&p.px&&!isNew?`<p style="margin-top:10px"><b class="num" style="color:${wert(p)<p.buy?'#ff8078':'#30d158'}">${wert(p)>p.buy?'+':''}${eur(wert(p)-p.buy)}</b> <span class="dim num">${ptx({p:pct(wert(p),p.buy),v:1})} seit dem Kauf</span></p>`:''}<button class="btn" data-a="posSave">Speichern</button>${isNew?'':'<button class="btn r" data-a="posDel">Löschen</button>'}`,'#ffd60a');
A.posSave=()=>{const o={buy:num(V('pb'))};if(hand){o.n=V('pn').trim();o.px=num(V('pv'));o.q=1;o.t=Date.now();if(!o.n||!o.px)return toast('Name und Wert fehlen noch.')}else{o.q=qty(V('pq'));if(!o.q)return toast('Trag ein, wie viel du davon hast.')}Object.assign(p,o);if(isNew){const d=p.sym&&G().pos.find(i=>i.sym===p.sym);if(d){d.q+=p.q;d.buy=(d.buy||0)+p.buy;toast('Zu '+d.n+' dazugerechnet')}else G().pos.push({id:uid(),...p})}saveC();snap();close()};
A.posDel=()=>{G().pos=G().pos.filter(i=>i!==p);saveC();snap();close()}}
const gPick=async(sym,n)=>{toast('Kurs wird geladen …');try{const k=await kursOf(sym);$('#toast').classList.remove('on');posSheet({sym,n:n||k.n,q:0,buy:0,px:k.px,old:k.old,chg:k.chg,t:k.t},true)}catch(e){toast(N.on?'Dafür gibt es gerade keinen Kurs.':'Kurse gibt es nur in der installierten App.')}};
const GA={gLoad:()=>kurse(true),gKurs:x=>{G().kurs=!!x;saveC()},gEin:gEntry('ein'),gAus:gEntry('aus'),gPos:x=>{const p=G().pos.find(i=>i.id===x);if(p)posSheet(p)},
gPosAdd:()=>{gFound=[];sheet(()=>`<h1>Anlage hinzufügen</h1><div class="chips">${COINS.slice(0,4).map(c=>btn(c[1],'gQuick',c[0]+'-EUR|'+c[1])).join('')}${btn('Konto oder anderer Wert','gHand')}</div>${fld('gq','ETF, Aktie oder Coin','','text','Name, Kürzel oder ISIN')}<button class="btn" data-a="gFind">Suchen</button><div id="gr" style="margin-top:12px"></div>`,'#ffd60a')},
gQuick:x=>{const[s,n]=x.split('|'),p=G().pos.find(i=>i.sym===s);return p?posSheet(p):gPick(s,n)},gHand:()=>posSheet({sym:'',n:'',q:1,px:0,buy:0},true),gRes:x=>gPick(gFound[+x].symbol,gFound[+x].longname||gFound[+x].shortname),
gFind:async()=>{const q=V('gq').trim();if(q.length<2)return toast('Gib einen Namen oder eine ISIN ein.');toast('Suche läuft …');const co=coinsOf(q);try{let r={};try{r=await N.json(YH+'v1/finance/search?quotesCount=12&newsCount=0&q='+encodeURIComponent(q))}catch(e){if(!co.length)throw e}const T={ETF:'ETF',EQUITY:'Aktie',CRYPTOCURRENCY:'Coin',MUTUALFUND:'Fonds'};gFound=(r.quotes||[]).filter(x=>T[x.quoteType]&&x.symbol&&!co.some(c=>c.symbol===x.symbol)).sort((a,b)=>/\.(DE|F|SG|MU|DU)$/.test(b.symbol)-/\.(DE|F|SG|MU|DU)$/.test(a.symbol));gFound=[...co,...gFound];$('#toast').classList.remove('on');if($('#gr'))$('#gr').innerHTML=gFound.map((x,i)=>`<button class="li" data-a="gRes" data-x="${i}"><span class="g">${esc(x.longname||x.shortname||x.symbol)}<small>${T[x.quoteType]}, ${esc(x.symbol)}, ${esc(x.exchDisp||'')}</small></span>${ic('plus')}</button>`).join('')||'<p class="dim">Nichts gefunden. Versuch es mit der ISIN.</p>'}catch(e){toast(N.on?'Suche gerade nicht erreichbar. Versuch es gleich nochmal.':'Die Suche geht nur in der installierten App.')}},
gGoal:()=>{sheet(()=>`<h1>Vermögensziel</h1>${fld('gg','Ziel in Euro',G().goal?dec(G().goal):'','decimal','100.000')}<button class="btn" data-a="goalSave">Speichern</button>`,'#ffd60a');A.goalSave=()=>{G().goal=num(V('gg'));saveC();close()}}};
GA.gAuto=x=>{const a=autoE(true).find(i=>i.fid===x);if(!a)return;const op=(o,v)=>Object.entries(o).map(([i,t])=>`<option value="${i}" ${i===v?'selected':''}>${t}</option>`).join('');
sheet(()=>`<h1>${esc(a.n)}</h1><p class="dim">${a.st?`Kommt automatisch aus deinen Business-Einträgen: Streams × ${nf(C.calc.p,6)} $, umgerechnet in Euro. Den Preis änderst du im Stream-Rechner.`:'Kommt automatisch aus deinen Business-Einträgen.'}</p><label>Zählt als<select id="ak">${op({ein:'Einnahme',aus:'Ausgabe',x:'Nicht mitzählen'},a.k)}</select></label><label>So wird hochgerechnet<select id="ar">${op(RW,a.r)}</select></label><button class="btn" data-a="autoSave">Speichern</button>`,'#ffd60a');
A.autoSave=()=>{G().auto={...G().auto,[x]:{k:V('ak'),r:V('ar')}};saveC();close()}};
const GKEEP=['gAuto','gPosAdd','gQuick','gHand','gRes','gFind','gGoal','gEin','gAus','gPos','gLoad'];

/* ---------- Stream-Rechner ---------- */
const CS=()=>C.calc,usd=v=>v.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:v&&v<1?4:2})+' $';
const calcV=()=>{const c=CS(),d=c.s*c.p;return{d,e:c.fx?d*c.fx:null,need:c.fx&&c.p&&c.z?Math.ceil(c.z/(c.p*c.fx)-1e-9):null}};
const calcRings=()=>{const c=CS(),v=calcV();return c.s?[{n:'Streams',p:1,c:'#bf5af2',t:c.s>=1e6?nf(c.s/1e6,2)+' Mio':short(c.s)},{n:'in Dollar',p:1,c:'#30d158',t:v.d>=1e4?short(v.d)+' $':nf(v.d,v.d<100?2:0)+' $'},v.e!=null&&{n:'in Euro',p:1,c:'#ffd60a',t:eurS(v.e)},c.fx&&{n:'1.000 Streams',p:1,c:'#64d2ff',t:eurS(1000*c.p*c.fx)}]:[]};
const calcOut=()=>{const c=CS(),v=calcV();return`<p class="big num" style="color:#30d158">${usd(v.d)}</p><p class="big num" style="color:#ffd60a">${v.e==null?'Euro-Kurs fehlt noch':eur(v.e)}</p><p class="dim num">${nf(c.s,0)} Streams × ${nf(c.p,6)} $${c.fx?`, 1 $ = ${nf(c.fx,4)} € (${fd(key(new Date(c.fxT)))})`:''}</p>`};
const calcNeed=()=>{const v=calcV();return v.need?`Dafür brauchst du <b class="num" style="color:#fff">${nf(v.need,0)} Streams</b>.`:'So viele Streams brauchst du für deinen Wunschbetrag.'};
const mySt=()=>{const ids=C.cats.flatMap(c=>c.f.filter(isStream).map(f=>f.id));return sum(Array.from({length:30},(_,i)=>shift(today(),-i)),k=>sum(ids,i=>D[k]?.biz?.[i]))};
const calcSec=()=>{const c=CS(),my=mySt();return sec('b.calc','Stream-Rechner',calcRings(),`<div class="two">${fld('cs','Anzahl Streams',c.s?nf(c.s,0):'','numeric','10.000')}${fld('cpr','Dollar pro Stream',qTx(c.p),'decimal','0,0038')}</div>${my?`<div class="chips" style="margin-top:10px">${btn('Meine letzten 30 Tage: '+nf(my,0),'calcUse')}</div>`:''}<div id="cOut" style="margin-top:14px">${calcOut()}</div>
<button class="btn q" data-a="calcEin">Als Einnahme pro Monat übernehmen</button>${fld('cz','Oder rückwärts: Wunschbetrag in Euro',c.z?dec(c.z):'','decimal','1.000')}<p class="dim" id="cNeed" style="margin-top:8px">${calcNeed()}</p><p class="dim" style="margin-top:12px">Der Preis pro Stream ist ein Durchschnitt, vor Steuern und Anteilen für Vertrieb oder Label.</p>`,{none:'Tipp hier und gib deine Streams ein.'})};
document.addEventListener('input',e=>{const i=e.target.id,c=C.calc,v=e.target.value.replace(/\s/g,'');if(i==='cs')c.s=Math.round(num(v));else if(i==='cpr')c.p=qty(v);else if(i==='cz')c.z=num(v);else return;saveC();$('#cOut').innerHTML=calcOut();$('#cNeed').innerHTML=calcNeed()});
// Dollar-Kurs: Yahoo, sonst Europäische Zentralbank über Frankfurter
async function dollar(){const c=C.calc;if(c.fx&&Date.now()-c.fxT<3600000)return;let f;try{f=(await chartOf('USDEUR=X')).px}catch(e){try{f=(await N.json('https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR')).rates.EUR}catch(e){}}
if(f>0){c.fx=f;c.fxT=Date.now();saveC();if($('#cOut')){$('#cOut').innerHTML=calcOut();$('#cNeed').innerHTML=calcNeed()}else if((tab==='biz'||tab==='home')&&!$('#sheet').open&&!typing())render()}}
const typing=()=>/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName);
GA.calcUse=()=>{const c=CS();c.s=Math.round(mySt());saveC()};
GA.calcEin=()=>{const v=calcV();if(autoE().some(a=>a.st&&a.k==='ein'))return toast('Deine täglichen Streams zählen schon automatisch mit.');if(!v.d)return toast('Gib erst deine Streams ein.');if(v.e==null)return toast('Der Euro-Kurs fehlt noch. Dafür brauchst du kurz Internet.');const a=Math.round(v.e*100)/100,e=G().ein.find(i=>i.id==='streams');if(e)Object.assign(e,{amt:a,per:'m',src:''});else G().ein.push({id:'streams',n:'Streaming',amt:a,per:'m',src:'',t:Date.now()});saveC();toast(eur(a)+' pro Monat bei deinen Einnahmen eingetragen')};
