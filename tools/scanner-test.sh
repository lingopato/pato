#!/bin/bash
# Prüft auf Android: scan = Strichcode vor der virtuellen Kamera, tippen = Barcode von Hand. Erwartet jeweils Nutella.
source tools/emulator-ui.sh
adb install PATO.apk || exit 1
adb shell pm grant $P android.permission.CAMERA
adb shell am start -W -n $P/.MainActivity; sleep 30
adb shell input keyevent HOME; sleep 8; adb shell am start -W -n $P/.MainActivity
for n in $(seq 15); do ui | grep -q "berspringen" && break; sleep 4; done
tap 'berspringen'; tap '(text|content-desc)="Essen'; tap 'stück hinzuf'; adb exec-out screencap -p > shots/1-suche.png
if [ "$1" = tippen ]; then tap 'Barcode eintippen' && tap 'class="android.widget.EditText"' && adb shell input text 3017620422003; adb exec-out screencap -p > shots/2-code.png; tap '(text|content-desc)="Suchen"'
else tap 'Barcode scannen'; sleep 4; adb exec-out screencap -p > shots/2-scanner.png; fi
for n in $(seq 8); do ui > shots/produkt.xml; grep -q Nutella shots/produkt.xml && break; sleep 2; done
adb exec-out screencap -p > shots/3-produkt.png; adb logcat -d > shots/log.txt
grep -q Nutella shots/produkt.xml && echo "$1 OK" || { echo "$1 FEHLER"; exit 1; }
