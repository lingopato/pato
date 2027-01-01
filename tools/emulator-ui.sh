# Helfer: Oberfläche lesen und antippen
mkdir -p shots; P=app.pato.tracker
ui(){ for n in 1 2 3 4; do adb shell rm -f /sdcard/u.xml; adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; X=$(adb exec-out cat /sdcard/u.xml 2>/dev/null); [[ "$X" == *"<node"* ]] && { echo "$X"; return; }; sleep 2; done; }
tap(){ for t in 1 2 3 4; do tap1 "$1" && return 0; sleep 3; done; return 1; }
tap1(){ B=$(ui | tr '>' '\n' | grep -E "$1" | head -1 | grep -oE 'bounds="\[[0-9]+,[0-9]+\]\[[0-9]+,[0-9]+\]"' | grep -oE '[0-9]+' | tr '\n' ' '); N="$1"; set -- $B; [ -z "$4" ] && { echo "nicht gefunden: $N"; return 1; }; echo "tippe $N"; adb shell input tap $((($1+$3)/2)) $((($2+$4)/2)); sleep 3; }

# Der Emulator hat kurz nach dem Hochfahren noch kein Internet. Erst weitermachen, wenn Namen aufgelöst werden
netz(){ for n in $(seq 30); do adb shell ping -c1 -W1 raw.githubusercontent.com 2>/dev/null | grep -q '^PING' && { echo 'Netz da'; return 0; }; sleep 2; done; echo 'kein Netz'; return 1; }
