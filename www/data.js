// Grunddaten. Werte pro 100 g bzw. 100 ml: Name, kcal, Eiweiß, Kohlenhydrate, Fett, Portion in g, Portionsname
const FOODS=`Haferflocken|370|13|59|7|60|Portion
Magerquark|67|12|4|0.2|250|Becher
Skyr natur|63|11|4|0.2|150|Becher
Griechischer Joghurt 10 %|133|6|4|10|150|Becher
Naturjoghurt 3,5 %|64|3.5|4.7|3.5|150|Becher
Hüttenkäse|98|12|3|4|200|Becher
Milch 3,5 %|64|3.3|4.8|3.5|250|Glas
Milch 1,5 %|47|3.4|4.9|1.5|250|Glas
Haferdrink|45|1|6.7|1.5|250|Glas
Ei|137|12|1|9.5|60|Stück
Whey-Protein|380|75|8|6|30|Portion
Gouda|356|25|0|28|30|Scheibe
Mozzarella|250|18|1|19|125|Kugel
Feta|265|16|1|22|50|Portion
Butter|741|0.7|0.6|83|10|Portion
Olivenöl|884|0|0|100|10|Esslöffel
Vollkornbrot|210|7|39|1.5|50|Scheibe
Weißbrot|265|8.5|50|2.5|40|Scheibe
Brötchen|275|9|55|1.5|50|Stück
Toastbrot|265|8|48|4|25|Scheibe
Wrap Weizen|310|8|51|7.5|60|Stück
Reis gekocht|130|2.7|28|0.3|200|Portion
Reis roh|350|7|78|0.6|80|Portion
Nudeln gekocht|155|5.5|30|1|250|Portion
Nudeln roh|355|12.5|71|1.5|100|Portion
Kartoffeln gekocht|75|2|16|0.1|250|Portion
Süßkartoffel|86|1.6|20|0.1|200|Portion
Pommes|290|3.5|38|14|150|Portion
Couscous gekocht|112|3.8|23|0.2|200|Portion
Hähnchenbrust gegart|165|31|0|3.6|150|Portion
Hähnchenbrust roh|106|23|0|1.5|180|Portion
Putenbrust Aufschnitt|105|22|1|1.5|20|Scheibe
Rinderhack 15 %|215|19|0|15|150|Portion
Rindersteak|155|22|0|7|200|Portion
Salami|390|20|1|34|15|Scheibe
Lachs|208|20|0|13|150|Filet
Thunfisch im eigenen Saft|110|25|0|1|130|Dose
Garnelen|90|19|0.5|1|150|Portion
Tofu natur|130|14|2|8|150|Portion
Linsen gekocht|116|9|20|0.4|200|Portion
Kichererbsen|130|7.5|18|2.5|150|Portion
Kidneybohnen|105|7.5|16|0.6|150|Portion
Banane|93|1.1|20|0.2|120|Stück
Apfel|54|0.3|12|0.2|150|Stück
Orange|47|0.9|9|0.2|150|Stück
Beeren gemischt|45|1|8|0.4|150|Portion
Weintrauben|70|0.7|16|0.3|150|Portion
Datteln getrocknet|285|2|65|0.4|24|3 Stück
Avocado|160|2|3.5|15|100|halbe
Tomate|18|0.9|2.6|0.2|100|Stück
Gurke|13|0.6|2|0.2|150|Portion
Paprika|30|1|5|0.3|150|Stück
Brokkoli|34|3|3|0.4|200|Portion
Karotten|39|0.9|7|0.2|100|Stück
Zucchini|20|1.5|2.2|0.3|200|Stück
Spinat|23|2.9|1|0.4|150|Portion
Mais Dose|85|3|16|1.3|100|Portion
Mandeln|600|21|6|53|30|Handvoll
Walnüsse|680|15|7|65|30|Handvoll
Erdnussbutter|610|25|14|50|20|Esslöffel
Honig|304|0.3|82|0|15|Esslöffel
Marmelade|250|0.4|60|0.1|20|Portion
Hummus|250|7|12|19|50|Portion
Proteinriegel|360|33|33|10|50|Riegel
Reiswaffeln|385|8|81|3|8|Stück
Zartbitterschokolade|560|8|42|40|20|2 Stücke
Milchschokolade|535|7|57|30|20|2 Stücke
Chips|535|6|50|34|50|Portion
Pizza Margherita|240|10|30|8.5|350|Pizza
Döner im Brot|215|12|20|9.5|380|Döner
Burger mit Käse|255|13|24|12|200|Burger
Currywurst ohne Pommes|230|9|9|18|200|Portion
Cola|42|0|10.6|0|330|Dose
Orangensaft|44|0.7|9.5|0.2|250|Glas
Bier|42|0.5|3|0|500|Flasche
Kaffee schwarz|2|0.1|0.3|0|200|Tasse
Cappuccino|45|2.4|3.6|2.3|200|Tasse`.split('\n').map(l=>{const a=l.split('|');return{n:a[0],k:+a[1],p:+a[2],c:+a[3],f:+a[4],g:+a[5],u:a[6]}});

const TEAS=[
{n:'Fenchel-Anis-Kümmel',w:'Der Klassiker bei Blähungen und Völlegefühl, gut nach dem Essen.',z:'10 Minuten abgedeckt ziehen lassen'},
{n:'Pfefferminze',w:'Wirkt entspannend auf den Darm. Bei Sodbrennen lieber weglassen.',z:'7 bis 10 Minuten'},
{n:'Ingwer',w:'Wärmt und kann bei Völlegefühl helfen. Bei Blutverdünnern vorher ärztlich fragen.',z:'3 bis 4 dünne Scheiben, 10 Minuten'},
{n:'Kamille',w:'Mild und beruhigend, gut am Abend. Nicht bei Korbblütler-Allergie.',z:'5 bis 10 Minuten abgedeckt'},
{n:'Melisse',w:'Sanft für Bauch und Nerven, passt vor dem Schlafen.',z:'10 Minuten'}];

const MEALS=['Frühstück','Mittag','Abend','Snacks'];
const MEASURES=[
['kg','Gewicht','kg','Morgens nach der Toilette, vor dem Essen.'],
['kf','Körperfett','%','Waage oder Berechnung aus deinen Umfängen.'],
['hals','Hals','cm','Direkt unter dem Kehlkopf, Band leicht nach vorn geneigt.'],
['schulter','Schultern','cm','Breiteste Stelle um beide Schultern, Arme hängen.'],
['brust','Brust','cm','Auf Höhe der Brustwarzen, normal ausatmen.'],
['taille','Taille','cm','Schmalste Stelle zwischen Rippen und Hüfte.'],
['bauch','Bauch','cm','Auf Höhe des Nabels, nicht einziehen.'],
['huefte','Hüfte','cm','Breiteste Stelle am Po.'],
['oal','Oberarm links','cm','Angespannt, dickste Stelle am Bizeps.'],
['oar','Oberarm rechts','cm','Angespannt, dickste Stelle am Bizeps.'],
['ual','Unterarm links','cm','Dickste Stelle unter dem Ellbogen.'],
['uar','Unterarm rechts','cm','Dickste Stelle unter dem Ellbogen.'],
['osl','Oberschenkel links','cm','Dickste Stelle, Gewicht auf beiden Beinen.'],
['osr','Oberschenkel rechts','cm','Dickste Stelle, Gewicht auf beiden Beinen.'],
['wal','Wade links','cm','Dickste Stelle im Stehen.'],
['war','Wade rechts','cm','Dickste Stelle im Stehen.']].map(a=>({id:a[0],n:a[1],u:a[2],h:a[3]}));

const DEFAULTS={
v:1,setup:false,sex:'m',height:0,age:0,
goals:{kcal:2500,p:130,c:320,f:80,water:2500},
ch:[{id:'steps',n:'Schritte',goal:10000,add:[500,1000,2500]},{id:'push',n:'Liegestütze',goal:100,add:[5,10,20]},{id:'sit',n:'Sit-ups',goal:100,add:[5,10,20]}],
cats:[{id:"main",n:"Business",col:"#1eeaef",per:"d",dash:true,f:[{id:'posts',n:'Posts',goal:3},{id:'streams',n:'Streams',goal:1},{id:'clicks',n:'Klicks',goal:100},{id:'sales',n:'Verkäufe',goal:1},{id:'contacts',n:'Kundenkontakte',goal:5},{id:'ads',n:'Ads erstellt',goal:1},{id:'rev',n:'Umsatz',goal:0,u:'€'},{id:'spend',n:'Werbekosten',goal:0,u:'€'}]}],
remind:{on:false,from:9,to:21,every:2,eve:false,eveAt:20},
rest:90,auto:true,healthOn:false,
ex:[['squat','Kniebeuge mit Hantel',3,'8–12'],['pu','Liegestütze',3,'8–15'],['row','Rudern mit Hantel',3,'8–12'],['rdl','Rumänisches Kreuzheben',3,'8–12'],['ohp','Schulterdrücken',2,'8–12'],['plank','Plank (Sekunden)',3,'30–60'],['curl','Bizepscurls',3,'10–12'],['tri','Trizepsdrücken über Kopf',3,'10–12'],['lunge','Ausfallschritte',3,'8–12'],['floor','Bankdrücken am Boden',3,'8–12'],['lat','Seitheben',3,'12–15'],['calf','Wadenheben',3,'12–20']].map(a=>({id:a[0],n:a[1],s:a[2],r:a[3]})),
plans:[{id:'full',n:'Ganzkörper',ex:['squat','pu','row','rdl','ohp','plank']},{id:'arms',n:'Arme und Schultern',ex:['ohp','lat','curl','tri']}],
supps:[
{id:'crea',n:'Creatin',dose:'5 g Creatin-Monohydrat',every:1,vals:[['Creatin','5 g']]},
{id:'zink',n:'ESN Zink',dose:'1 Kapsel',every:1,vals:[['Zink (Bisglycinat)','25 mg']],src:'esn.com, Januar 2027'},
{id:'d3k2',n:'ESN Vitamin D3+K2 Daily',dose:'1 Tablette',every:1,vals:[['Vitamin D3','25 µg (1.000 I.E.)'],['Vitamin K2','45 µg']],src:'esn.com, Januar 2027'}],
foods:[],meas:[],auf:{},rb:{n:30},geld:{pos:[],ein:[],aus:[],auto:{},kurs:true,goal:0},calc:{s:0,p:.0038,z:0,fx:0,fxT:0}};
