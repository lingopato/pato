#!/bin/bash
# Prüft auf Android: scan = Strichcode vor der virtuellen Kamera, tippen = Barcode von Hand. Erwartet jeweils Nutella.
source tools/emulator-ui.sh
adb install PATO.apk || exit 1
adb shell pm grant $P android.permission.CAMERA
netz
adb shell am start -W -n $P/.MainActivity; sleep 30
adb shell input keyevent HOME; sleep 8; adb shell am start -W -n $P/.MainActivity
for n in $(seq 15); do ui | grep -q "berspringen" && break; sleep 4; done
tap 'berspringen'
if [ "$1" = geld ]; then # Echte Kurse: ETF per ISIN suchen, dann Bitcoin eintragen
  tap '(text|content-desc)="Verm[^" ]*"'
  tap '(text|content-desc)="Anlage hinzuf'; tap 'class="android.widget.EditText"'; adb shell input text IE00B4L5Y983; tap 'text="Suchen"'; sleep 5; ui > shots/etf.xml; adb exec-out screencap -p > shots/1-etf.png
  tap 'iShares'; sleep 5; ui >> shots/etf.xml; adb exec-out screencap -p > shots/2-etfkurs.png; adb shell input keyevent BACK; sleep 3
  tap '(text|content-desc)="Anlage hinzuf'; tap 'text="Bitcoin"'; sleep 5; tap 'class="android.widget.EditText"'; adb shell input text 0.015; sleep 1; tap 'text="Speichern"'; sleep 2
  tap '(text|content-desc)="Anlage hinzuf'; tap 'text="XRP'; sleep 5; tap 'class="android.widget.EditText"'; adb shell input text 100; sleep 1; tap 'text="Speichern"'; sleep 2
  sleep 8; ui > shots/produkt.xml; adb exec-out screencap -p > shots/3-vermoegen.png; tap 'text="5 Jahre'; adb exec-out screencap -p > shots/4-5jahre.png; adb logcat -d > shots/log.txt
  grep -q 'aktuell' shots/etf.xml && grep -q '24 Stunden verdient' shots/produkt.xml && grep -q 'XRP' shots/produkt.xml && grep -q 'Tief' shots/produkt.xml && echo "geld OK" && exit 0; echo "geld FEHLER"; exit 1
fi
tap '(text|content-desc)="Essen'; tap 'stück hinzuf'; adb exec-out screencap -p > shots/1-suche.png
if [ "$1" = tippen ]; then tap 'Barcode eintippen' && tap 'class="android.widget.EditText"' && adb shell input text 3017620422003; adb exec-out screencap -p > shots/2-code.png; tap '(text|content-desc)="Suchen"'
else tap 'Barcode scannen'; sleep 4; adb exec-out screencap -p > shots/2-scanner.png; fi
for n in $(seq 8); do ui > shots/produkt.xml; grep -q Nutella shots/produkt.xml && break; sleep 2; done
adb exec-out screencap -p > shots/3-produkt.png; adb logcat -d > shots/log.txt
grep -q Nutella shots/produkt.xml && echo "$1 OK" || { echo "$1 FEHLER"; exit 1; }
