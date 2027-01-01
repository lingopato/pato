"""Macht aus der BLS-Tabelle (Max Rubner-Institut, CC BY 4.0) die Datei www/bls.js.
Aufruf: python -I tools/bls.py BLS_4_0_Daten_2025_DE.xlsx www/bls.js"""
import openpyxl,sys,json
ws=openpyxl.load_workbook(sys.argv[1],read_only=True,data_only=True).worksheets[0]
rows=ws.iter_rows(values_only=True);h=[str(c or '') for c in next(rows)]
ix=[next(i for i,c in enumerate(h) if c.startswith(k)) for k in('ENERCC ','PROT625 ','CHO ','FAT ')]
def f(v):
    try:return round(float(str(v).replace(',','.').lstrip('<')),1)
    except ValueError:return None
out=[];skip=0
for r in rows:
    n=' '.join(str(r[1] or '').split());v=[f(r[i]) for i in ix]
    if not n or v[0] is None:skip+=1;continue
    out.append('|'.join([n.replace('|','/')]+['%g'%(x or 0) for x in v]))
open(sys.argv[2],'w',encoding='utf-8',newline='\n').write('// Quelle: Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0, CC BY 4.0, DOI 10.25826/Data20251217-134202-0. Auswahl und Rundung durch PATO.\n// Name|kcal|Eiweiß|Kohlenhydrate|Fett je 100 g\nconst BLS='+json.dumps('\n'.join(out),ensure_ascii=False)+';\n')
print(len(out),'uebernommen',skip,'uebersprungen')
