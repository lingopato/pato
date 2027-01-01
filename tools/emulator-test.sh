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
