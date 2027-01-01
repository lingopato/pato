// Brücke zu Android. Im Browser (Vorschau) laufen die Ersatzwege.
const FEED='https://raw.githubusercontent.com/lingopato/pato/updates/';
const NATIVE_API=1; // Stand der Android-Hülle, gegen den diese Oberfläche gebaut ist
const Cap=window.Capacitor,isApp=!!Cap?.isNativePlatform?.();
const plug=n=>isApp?capacitorExports.registerPlugin(n):null;
const X={};['App','LocalNotifications','Haptics','Filesystem','Share','Camera','StatusBar','SplashScreen','CapacitorBarcodeScanner','CapacitorUpdater','Health'].forEach(n=>X[n]=plug(n));
const quiet=p=>Promise.resolve(p).catch(()=>{});
let photoDir='',busy=false,ready=null,remT,remQ=Promise.resolve(),lastCheck=0,fails=0,againT;
const newer=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if((x[i]||0)!==(y[i]||0))return(x[i]||0)>(y[i]||0);return false};
const getJson=async(u,h)=>{if(isApp){const r=await capacitorExports.CapacitorHttp.get({url:u,headers:{'User-Agent':'PATO-App/1.0','Cache-Control':'no-cache',...h},connectTimeout:12000,readTimeout:20000});if(r.status<200||r.status>=300)throw Error('HTTP '+r.status);return typeof r.data==='string'?JSON.parse(r.data):r.data}const r=await fetch(u,{cache:'no-store',headers:h||{}});if(!r.ok)throw Error('HTTP '+r.status);return r.json()};
const offFood=p=>{const n=p?.nutriments||{},g=k=>Math.max(0,+n[k+'_100g']||0),k=g('energy-kcal')||g('energy')/4.184;if(!p||!(p.product_name_de||p.product_name)||!k)return null;return{n:String(p.product_name_de||p.product_name).slice(0,80),br:String(Array.isArray(p.brands)?p.brands.join(', '):p.brands||'').slice(0,40),k,p:g('proteins'),c:g('carbohydrates'),f:g('fat'),g:+p.serving_quantity||100,u:'Portion'}};
const F='product_name,product_name_de,generic_name_de,brands,nutriments,serving_quantity';
const PRODUKTE=FEED.replace(/updates\/$/,'produkte/'),shards={};
const shard=async p=>{if(p in shards)return shards[p];try{return shards[p]=await getJson(PRODUKTE+p+'.json')}catch(e){if(/404/.test(e.message))return shards[p]=null;throw e}};
const fromDb=r=>({n:String(r[0]),br:String(r[1]||''),k:+r[2]||0,p:+r[3]||0,c:+r[4]||0,f:+r[5]||0,g:+r[6]||100,u:'Portion'});
// Gültige Produktnummer aus Strichcode oder GS1-QR-Code holen, sonst ''. Die Prüfziffer fängt Lesefehler und fremde Codes ab
const eanOf=t=>{t=String(t).trim();const m=t.match(/\/01\/(\d{14})(?!\d)/)||t.match(/^\(?01\)?(\d{14})(?!\d)/)||t.match(/^(\d{8}|\d{12,14})$/);if(!m)return'';let c=m[1],s=0;[...c].reverse().forEach((z,i)=>s+=z*(i%2?3:1));if(s%10)return'';return c.length===14&&c[0]==='0'?c.slice(1):c};
const N={
json:u=>getJson(u),
on:isApp,status:'Updates kommen automatisch.',
tap(big){if(isApp)quiet(big?X.Haptics.notification({type:'SUCCESS'}):X.Haptics.impact({style:'LIGHT'}))},
src:f=>/^(data:image\/|blob:)/.test(f)?f:photoDir?Cap.convertFileSrc(photoDir+'/'+f):'',
async photo(){
  if(isApp){const r=await X.Camera.takePhoto({quality:82,targetWidth:1440,targetHeight:1920,correctOrientation:true,saveToGallery:false});if(!r?.uri)return null;const f='photos/'+Date.now()+'.jpg';await quiet(X.Filesystem.mkdir({path:'photos',directory:'DATA',recursive:true}));await X.Filesystem.copy({from:r.uri,to:f,toDirectory:'DATA'});return f}
  return new Promise(res=>{const i=document.getElementById('photoFile');i.onchange=()=>{const f=i.files[0];i.value='';if(!f)return res(null);const m=new Image();m.onload=()=>{const s=Math.min(1,640/m.width),c=document.createElement('canvas');c.width=m.width*s;c.height=m.height*s;c.getContext('2d').drawImage(m,0,0,c.width,c.height);URL.revokeObjectURL(m.src);res(c.toDataURL('image/jpeg',.7))};m.onerror=()=>res(null);m.src=URL.createObjectURL(f)};i.oncancel=()=>res(null);i.click()})},
unphoto(f){if(isApp&&f.startsWith('photos/'))quiet(X.Filesystem.deleteFile({path:f,directory:'DATA'}))},
async scan(){if(!isApp)throw Error('nur App');const r=await X.CapacitorBarcodeScanner.scanBarcode({hint:17,scanInstructions:'Barcode in den Rahmen halten',scanButton:false,scanText:' ',cameraDirection:1,scanOrientation:1,android:{scanningLibrary:'zxing'}});return String(r?.ScanResult||'')},
// Barcode: erst die eigene Datenbank auf GitHub, dann Open Food Facts direkt. Liefert {f} oder {name,brand} (ohne Nährwerte) oder {}; ohne Antwort: Fehler
async product(code){
  const c=code.replace(/^0+/,'').padStart(13,'0');let down=0;
  try{const r=(await shard('b/'+c.slice(-3)))?.[c];if(r)return{f:fromDb(r)}}catch(e){down++}
  for(let i=0;i<2;i++)try{const r=await getJson('https://world.openfoodfacts.org/api/v2/product/'+code+'.json?fields='+F),f=offFood(r.product);if(f)return{f};const p=r.product;return p?{name:String(p.product_name_de||p.product_name||p.generic_name_de||'').slice(0,80)}:{}}catch(e){if(/404/.test(e.message))return{};if(!i)await new Promise(r=>setTimeout(r,2500));else down++}
  if(down)throw Error('offline');return{}},
// Namenssuche in der eigenen Datenbank
async find(words){const w=words.filter(x=>x.length>2).sort((x,y)=>y.length-x.length)[0];if(!w)return[];const l=await shard('n/_'+w.slice(0,3))||[];return l.filter(r=>{const m=norm(r[0]),t=m+" "+norm(r[1]);return m.length>1&&words.every(x=>t.includes(x))}).slice(0,60).map(fromDb)},
async search(q){const r=await getJson('https://world.openfoodfacts.org/cgi/search.pl?action=process&json=1&page_size=25&cc=de&lc=de&search_terms='+encodeURIComponent(q)+'&fields='+F);return(r.products||[]).map(offFood).filter(Boolean)},
async allow(){if(!isApp)return false;let p=await X.LocalNotifications.checkPermissions();if(p.display!=='granted')p=await X.LocalNotifications.requestPermissions();return p.display==='granted'},
remind(){if(!isApp)return;clearTimeout(remT);remT=setTimeout(()=>{remQ=remQ.then(()=>quiet(N._remind()))},400)},
async _remind(){const L=X.LocalNotifications,old=(await L.getPending()).notifications;if(old.length)await L.cancel({notifications:old.map(n=>({id:n.id}))});
  const r=C.remind;if(!r.on&&!r.eve)return;if((await L.checkPermissions()).display!=='granted')return;
  const out=[],t0=Date.now()+30000,txt=['Zeit für ein Glas stilles Wasser.','Kurz aufstehen und trinken.','Ein Glas Wasser oder ein Fenchel-Anis-Kümmel-Tee?'];
  for(let i=0;i<14;i++){const k=shift(today(),i);
    if(r.on&&r.to>r.from&&!(i===0&&water(k)>=C.goals.water))for(let h=r.from,j=0;h<=r.to;h+=r.every,j++){const d=dt(k);d.setHours(Math.floor(h),(h%1)*60,0,0);if(+d>t0)out.push({id:1000+i*40+j,title:'Trinken nicht vergessen',body:txt[j%3],channelId:'wasser',actionTypeId:'WASSER',smallIcon:'ic_stat_pato',iconColor:'#3fa9ff',extra:{tab:'home'},isExactNotification:false,schedule:{at:d,allowWhileIdle:true}})}
    if(r.eve){const d=dt(k);d.setHours(r.eveAt,0,0,0);if(+d>t0)out.push({id:3000+i,title:'Dein Tag in PATO',body:'Trag Challenges, Essen und Business für heute ein.',channelId:'tag',smallIcon:'ic_stat_pato',iconColor:'#ff2d55',extra:{tab:'home'},isExactNotification:false,schedule:{at:d,allowWhileIdle:true}})}}
  if(out.length)await L.schedule({notifications:out})},
async healthOk(){if(!isApp)return false;try{if(!(await X.Health.isAvailable()).available)return false;const r=await X.Health.requestAuthorization({read:['steps'],write:[]});return r.readAuthorized.includes('steps')}catch(e){return false}},
async steps(){if(!isApp||!C.healthOn||!C.ch.some(c=>c.id==='steps'))return;try{for(let i=0;i<3;i++){const k=shift(today(),-i),a=dt(k),b=dt(k);a.setHours(0,0,0,0);b.setDate(b.getDate()+1);b.setHours(0,0,0,0);const r=await X.Health.queryAggregated({dataType:'steps',startDate:a.toISOString(),endDate:new Date(Math.min(+b,Date.now())).toISOString(),bucket:'day',aggregation:'sum'}),n=Math.round((r.samples||[]).reduce((s,x)=>s+(+x.value||0),0)),was=day(k).ch.steps||0;
  if(n>was)edit(k,d=>{d.ch.steps=n;const l=d.log.find(x=>x.auto);if(l){l.v+=n-was;l.t=Date.now()}else d.log.push({t:Date.now(),k:'ch',id:'steps',v:n-was,n:'Schritte (automatisch)',auto:1})})}if(!$('#sheet').open&&!document.activeElement?.matches('input'))render()}catch(e){}},
// Updates: neue Oberfläche laden, prüfen (SHA-256) und aktivieren. Startet sie nicht sauber, geht die App von selbst zurück.
async check(manual){if(!isApp){N.status='Updates gibt es nur in der installierten App.';return}if(busy||(!manual&&Date.now()-lastCheck<60000))return;busy=true;lastCheck=Date.now();clearTimeout(againT);
  try{let m;
    // GitHub direkt kennt neue Versionen sofort, der Zwischenspeicher (FEED) bis zu 5 Minuten später
    try{m=await getJson('https://api.github.com/repos/lingopato/pato/contents/manifest.json?ref=updates',{Accept:'application/vnd.github.raw+json'});if(!m.version)throw 0}catch(e){m=await getJson(FEED+'manifest.json?t='+Date.now())}
    if(!/^\d+\.\d+\.\d+$/.test(m.version)||!/^[0-9a-f]{64}$/.test(m.checksum)||!/^[\w.-]+\.zip$/.test(m.file))throw Error('manifest');
    if(ready&&!newer(m.version,ready.v)){if(manual)N.offer()}
    else if(!newer(m.version,window.PATO_VERSION)){N.status='PATO ist aktuell.';if(manual)toast(N.status)}
    else if(m.nativeApi>NATIVE_LEVEL){N.status='Für Version '+m.version+' brauchst du einmal eine neue APK.';if(manual)toast(N.status)}
    else{N.status='Version '+m.version+' wird geladen …';const b=await X.CapacitorUpdater.download({url:FEED+m.file,version:m.version,checksum:m.checksum});await X.CapacitorUpdater.next({id:b.id});ready={id:b.id,v:m.version,notes:String(m.notes||'').slice(0,90)};N.status='Version '+m.version+' ist bereit.';N.offer();if(!$('#sheet').open&&!typing())render()}
    fails=0;
  // Kein Netz beim Start darf die Suche nicht sperren: nach 5, 10, 20 … höchstens 120 Sekunden nochmal
  }catch(e){N.status='Update-Suche hat nicht geklappt. Bist du online?';if(manual)toast(N.status);lastCheck=0;againT=setTimeout(()=>{if(!document.hidden)N.check()},Math.min(120,5*2**fails++)*1000)}finally{busy=false}},
offer(){toast('Update bereit'+(ready.notes?': '+ready.notes:''),'Jetzt laden',()=>N.apply(),12000)},
apply(){if(ready)quiet(X.CapacitorUpdater.set({id:ready.id}))},
// Bleibt oben auf jeder Seite stehen, bis das Update geladen ist
banner:()=>ready?`<button class="btn" style="--c:#30d158;margin:0 0 14px" data-a="updNow">Update ${esc(ready.v)} jetzt laden</button>`:'',
async share(name,text){if(isApp){const r=await X.Filesystem.writeFile({path:name,data:text,directory:'CACHE',encoding:'utf8'});await X.Share.share({title:name,files:[r.uri]});return}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;a.click()},
resume(){if(isApp){N.steps();N.check();N.remind()}},
async start(){if(!isApp)return;
  quiet(X.CapacitorUpdater.notifyAppReady());
  quiet(X.StatusBar.setStyle({style:'DARK'}));quiet(X.SplashScreen.hide());
  X.App.addListener('backButton',()=>{if($('#sheet').open)close();else if(tab!=='home'){tab='home';scrollTo(0,0);render()}else X.App.exitApp()});
  const L=X.LocalNotifications;
  L.addListener('localNotificationActionPerformed',e=>{cur=today();if(e.actionId==='w250')A.wAdd('250|Stilles Wasser');if(e.actionId==='w500')A.wAdd('500|Stilles Wasser');tab='home';render()});
  try{const u=await X.Filesystem.getUri({path:'',directory:'DATA'});photoDir=u.uri.replace(/\/$/,'');render()}catch(e){}
  await quiet(L.createChannel({id:'wasser',name:'Wasser',description:'Erinnerungen ans Trinken',importance:4,vibration:true}));
  await quiet(L.createChannel({id:'tag',name:'Tagesabschluss',importance:3}));
  await quiet(L.registerActionTypes({types:[{id:'WASSER',actions:[{id:'w250',title:'+250 ml',foreground:true},{id:'w500',title:'+500 ml',foreground:true}]}]}));
  addEventListener('online',()=>{fails=0;N.check()});
  setInterval(()=>{if(!document.hidden)N.check()},5*60000);
  N.resume()}
};
// Die Hülle meldet ihren Stand über den User-Agent (capacitor.config.json: appendUserAgent)
const NATIVE_LEVEL=+(navigator.userAgent.match(/PatoShell\/(\d+)/)?.[1]||1);
