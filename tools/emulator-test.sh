#!/bin/bash
# Installiert die APK, startet PATO, lädt das Update und hält alles in Bildern fest.
mkdir -p shots; P=app.pato.tracker
adb install PATO.apk || exit 1
adb logcat -c
adb shell am start -W -n $P/.MainActivity; sleep 20; adb exec-out screencap -p > shots/1-start.png
sleep 25; adb exec-out screencap -p > shots/2-update.png
adb shell input keyevent HOME; sleep 8
adb shell am start -W -n $P/.MainActivity; sleep 12; adb exec-out screencap -p > shots/3-danach.png
adb shell am force-stop $P; sleep 2; adb shell am start -W -n $P/.MainActivity; sleep 12; adb exec-out screencap -p > shots/4-neustart.png
adb logcat -d > shots/log.txt
adb shell pidof $P || { echo "PATO läuft nicht"; exit 1; }
! grep -E "FATAL EXCEPTION" shots/log.txt

# Bedienung: Erinnerung einschalten und Foto aufnehmen
ui(){ adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb exec-out cat /sdcard/u.xml; }
tap(){ B=$(ui | tr '>' '\n' | grep -E "$1" | head -1 | grep -oE 'bounds="\[[0-9]+,[0-9]+\]\[[0-9]+,[0-9]+\]"' | grep -oE '[0-9]+' | tr '\n' ' '); N="$1"; set -- $B; [ -z "$4" ] && { echo "nicht gefunden: $N"; return 1; }; echo "tippe $N"; adb shell input tap $((($1+$3)/2)) $((($2+$4)/2)); sleep 3; }
adb shell pm grant $P android.permission.POST_NOTIFICATIONS; adb shell pm grant $P android.permission.CAMERA
ui | grep -q "Willkommen bei PATO" || { echo "Oberfläche nicht sichtbar"; exit 1; }
tap 'Überspringen'
tap 'Einstellungen'; adb shell input swipe 500 1700 500 900 400; sleep 2
tap 'CheckBox.*Wasser|Wasser.*CheckBox|android.widget.(CheckBox|Switch|ToggleButton)'; sleep 3; adb exec-out screencap -p > shots/5-erinnerung.png
adb shell dumpsys alarm | grep -c "$P" | sed 's/^/Alarme: /'
adb shell input keyevent BACK; sleep 2; tap 'text="Essen"'
for i in 1 2 3; do adb shell input swipe 500 1800 500 500 300; sleep 1; done; adb exec-out screencap -p > shots/6-essen.png
tap 'Foto aufnehmen'; sleep 6; adb exec-out screencap -p > shots/7-kamera.png; ui > shots/kamera.xml
tap 'NEXT|resource-id="[^"]*confirm' ; tap 'resource-id="[^"]*shutter_button' || adb shell input keyevent CAMERA; sleep 5; tap 'resource-id="[^"]*done_button'; sleep 6; adb exec-out screencap -p > shots/8-foto.png
adb logcat -d > shots/log2.txt; ! grep "FATAL EXCEPTION" shots/log2.txt
