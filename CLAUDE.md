# PATO
Android-App (Capacitor 9) zum Tracken von Training, Ernährung, Körper und Business. Sprache der App: Deutsch, einfache Wörter, keine Emojis.

## Änderungen ausliefern (ohne neue APK)
1. Nur Dateien in `www/` ändern. Vorschau: `node tools/serve.js`, dann http://localhost:5173 (Handygröße).
2. `node --check` auf geänderte JS-Dateien, Ablauf in der Vorschau testen.
3. Auf `main` committen und pushen, wenn die Person die Änderung ausliefern will. Die erste Zeile der Commit-Nachricht sieht sie in der App als Update-Text.
4. Der Workflow „Update verteilen“ legt das Paket auf den Branch `updates`. Die App holt es beim Öffnen. Mit `gh run watch` prüfen.

Laufwerk D speichert keine Besitzer. Auf diesem PC deshalb `git -c safe.directory=D:/PATO …` benutzen.

## Wann doch eine neue APK nötig ist
Nur bei neuen Capacitor-Plugins, neuen Android-Berechtigungen, Icon oder App-Name. Dann `NATIVE_API` in `www/native.js` und `PatoShell/N` in `capacitor.config.json` gemeinsam um 1 erhöhen; der Workflow „APK bauen“ erstellt ein Release. Vorher prüfen, ob ein eingebautes Plugin reicht: Kamera, Barcode, Benachrichtigungen, Dateien, Teilen, Haptik, Standort, Bewegungssensor, Schrittzähler, Health Connect, Spracherkennung, Sprachausgabe, Fingerabdruck, Wachhalten, Browser, Zwischenablage, Netzwerk, HTTP ohne CORS.

## Lebensmittel
- `www/bls.js`: 7.140 Grundlebensmittel (BLS 4.0, CC BY 4.0), erzeugt mit `tools/bls.py`.
- Branch `produkte`: Supermarkt-Produkte mit Barcode (Open Food Facts, ODbL). Der Workflow „Produkt-Datenbank erneuern“ baut ihn monatlich mit `tools/produkte.py`. Quellenhinweis in den Einstellungen nicht entfernen.
- Scanner prüfen: `gh workflow run scanner.yml` (Kamera und eingetippter Barcode auf einem Android-Emulator).

## Vermögen
- Menüpunkt Finanzen (Tab-ID bleibt `biz`): Filter `finT` Einnahmen, Ausgaben (`finPage` in geld.js), Alle Werte (`vBiz`).
- `www/geld.js`: Menüpunkt Vermögen (`vGeld`, Tab `wealth`), Anlagen, Verlauf (24 Std. bis 5 Jahre, `HS`/`KH`/`GP`), Einnahmen, Ausgaben, Zähler der letzten 24 Stunden. Kurse kommen von Yahoo Finance (inoffizielle Schnittstelle, kein Schlüssel). Nur das Kürzel geht hinaus, nie Mengen oder Beträge. Im Browser blockt CORS die Kurse, echter Abruf nur auf Android (`scanner.yml`, Lauf „geld“).

## Regeln
- Daten liegen in localStorage (`pato:cfg`, `pato:d:JJJJ-MM-TT`), Fotos im App-Ordner. Schlüssel, Feldnamen und IDs nie umbenennen, ohne alte Daten zu übernehmen.
- Benachrichtigungen immer mit `isExactNotification:false` planen, sonst öffnet Android jedes Mal die Seite „Wecker und Erinnerungen“.
- Die App fragt `manifest.json` ab 1.0.22 zuerst über api.github.com ab (sofort aktuell), sonst über raw.githubusercontent.com (bis zu 5 Minuten alt).
- Nach jedem Push prüfen, ob Manifest, Zip und SHA-256 im Feed stimmen.
- Jeder Eintrag bekommt einen Zeitstempel `t`.
- Das Repo ist öffentlich: keine persönlichen Daten, Schlüssel oder Passwörter hinein.
- `.signing/` nie löschen oder committen. Ohne diesen Schlüssel lässt sich die installierte App nicht mehr durch eine neue APK ersetzen.
- `N.start()` muss nach dem ersten `render()` laufen: Es bestätigt das Update. Bleibt es aus, springt die App auf die letzte Version zurück.
