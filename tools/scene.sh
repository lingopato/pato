#!/bin/bash
# Hängt den Strichcode direkt vor die virtuelle Kamera
R="$ANDROID_HOME/emulator/resources"; cp code.png "$R/code.png"; cat "$R/Toren1BD.posters"
printf '\nposter code\nsize 0.6 0.6\nposition 0.05 -0.2 -1.5\nrotation 0 0 0\ndefault code.png\n' >> "$R/Toren1BD.posters"
