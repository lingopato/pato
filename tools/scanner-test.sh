#!/bin/bash
# Prüft den Barcode-Scanner: Strichcode steht in der virtuellen Szene vor der Kamera.
source tools/emulator-ui.sh
adb install PATO.apk || exit 1
adb shell pm grant $P android.permission.CAMERA
adb shell am start -W -n $P/.MainActivity; sleep 25
adb shell input keyevent HOME; sleep 8; adb shell am start -W -n $P/.MainActivity; sleep 10
tap 'berspringen'; tap '(text|content-desc)="Essen'; tap 'Frühstück hinzufügen|stück hinzuf'; adb exec-out screencap -p > shots/1-suche.png
tap 'Barcode'; sleep 4; adb exec-out screencap -p > shots/2-scanner.png; sleep 12; adb exec-out screencap -p > shots/3-produkt.png
ui > shots/produkt.xml; adb logcat -d > shots/log.txt
grep -q Nutella shots/produkt.xml && echo "SCANNER OK" || { echo "SCANNER FEHLER"; exit 1; }
