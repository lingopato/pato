"""Liest die Open-Food-Facts-Liste (ODbL) von stdin und schreibt Produkte aus DE/AT/CH mit Nährwerten nach out/.
b/NNN.json: nach den letzten 3 Ziffern des Barcodes. n/abc.json: nach Wortanfang, häufig gescannte zuerst."""
import sys,json,csv,os,unicodedata,re,collections,time
csv.field_size_limit(10**9)
def f(v):
    try:
        x=float(v);return x if x==x and x>=0 else None
    except ValueError:return None
def norm(s):
    s=unicodedata.normalize('NFD',s.lower().replace('ß','ss'));return re.findall('[a-z0-9]+',''.join(c for c in s if not unicodedata.combining(c)))
r=csv.reader(sys.stdin,delimiter='\t',quoting=csv.QUOTE_NONE);h=next(r);I={c:i for i,c in enumerate(h)}
C=[I[c] for c in('code','product_name','generic_name','brands','countries_tags','energy-kcal_100g','energy_100g','proteins_100g','carbohydrates_100g','fat_100g','serving_quantity','unique_scans_n')]
B=collections.defaultdict(dict);A=[];seen=0
for row in r:
    if len(row)<=max(C):continue
    c,n,g,b,co,k,kj,p,ch,fa,sv,sc=(row[i] for i in C);seen+=1
    if not re.search('en:(germany|austria|switzerland)',co) or not c.isdigit() or len(c)>14:continue
    n=' '.join((n or g).split())[:80]
    k=f(k) if f(k) is not None else (f(kj)/4.184 if f(kj) is not None else None)
    p,ch,fa=f(p),f(ch),f(fa)
    if not n or k is None or k>950 or None in(p,ch,fa) or p+ch+fa>105:continue
    s=f(sv);s=round(s) if s and 1<=s<=1500 else 0
    c=c.lstrip('0').zfill(13);rec=[n,b.split(',')[0].strip()[:40],round(k),round(p,1),round(ch,1),round(fa,1),s]
    B[c[-3:]][c]=rec;A.append((f(sc) or 0,rec))
if len(A)<50000:sys.exit('Zu wenige Produkte: %d'%len(A))
os.makedirs('out/b');os.makedirs('out/n')
dump=lambda p,o:open(p,'w',encoding='utf-8').write(json.dumps(o,ensure_ascii=False,separators=(',',':')))
for k,v in B.items():dump('out/b/%s.json'%k,v)
A.sort(key=lambda x:-x[0]);W=collections.defaultdict(list);dup=set()
for _,rec in A[:200000]:
    key=(rec[0].lower(),rec[1].lower(),rec[2])
    if key in dup:continue
    dup.add(key)
    for w in {t[:3] for t in norm(rec[0]+' '+rec[1]) if len(t)>2}:
        if len(W[w])<1500:W[w].append(rec)
for k,v in W.items():dump('out/n/%s.json'%('_'+k),v)
dump('out/stand.json',{'produkte':len(A),'stand':time.strftime('%Y-%m-%d')})
open('out/LIZENZ.md','w',encoding='utf-8').write('Daten: © Open Food Facts contributors, https://world.openfoodfacts.org, Open Database License (ODbL) 1.0, https://opendatacommons.org/licenses/odbl/1-0/. Auswahl (DE, AT, CH) und Rundung durch PATO. Diese abgeleitete Datenbank steht ebenfalls unter der ODbL 1.0.\n')
print('gelesen',seen,'uebernommen',len(A),'Barcode-Dateien',len(B),'Such-Dateien',len(W))
