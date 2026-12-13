# REVIER: zukünftige Spiel- und APK-Updates

Stand: 13.12.2026

## Eine Spielbasis

Die Android-App lädt ausschließlich die bestehende HTTPS-Web-App unter
`https://thronluemmel-cmyk.github.io/revier-spiel/`. Karte, 3D, Lerninhalte,
Joystick, Spielstandformat und Service Worker werden gemeinsam entwickelt.
Es wird kein zweiter Spielecode in die APK kopiert.

Beim Start und beim Zurückkehren in die App wird der gemeinsame Service Worker
auf eine neue Version geprüft. Zunächst wird die neue Spielversion vollständig
in einen eigenen Cache geladen. Erst danach erscheint oben **Update installieren**.
Ein Klick speichert den Spielstand und aktiviert die neue Version. Misslingt die
Speicherung oder ist das neue Paket unvollständig, bleibt die bisherige Version aktiv.
Ein geprüftes Update wird also nicht ungefragt mitten im Spiel aktiviert.

„Dieselbe aktuelle Version“ bedeutet dieselbe veröffentlichte Quelle: Ein Gerät
kann bis zum bestätigten Installieren bzw. offline noch eine ältere Version verwenden.
Android-App-Version und Spielversion sind getrennt und in den Einstellungen sichtbar.

## Normales Spielupdate veröffentlichen

1. Vom aktuellen GitHub-`main` ausgehen. Vor größeren Änderungen einen Backup-Branch
   oder Tag des aktuellen Commits anlegen. Der Ausgangsstand für Android ist als
   `backup/pre-android-2026-12-13` gesichert (Commit `cb98ac42c98e0cd1a71e1b7e497f7488bf62ac26`).
2. Änderungen an der gemeinsamen Web-App umsetzen. Spielstände abwärtsverträglich
   behandeln; Speicher-Schlüssel nicht ohne Migration ändern.
3. Spielversion in `package.json`, `index.html`, `sw.js` und `assets/app-update.js`
   konsistent erhöhen. Die Versionswerte in den Testservern unter `tests/*.cjs`
   ebenfalls aktualisieren. In `sw.js` alle neuen erforderlichen Dateien in `FILES`
   aufnehmen. Der Cache-Name muss mit der neuen Version wechseln.
4. `npm ci`, `npm test`, `npm run test:android-web` und
   `node tests/update-cycle.cjs` ausführen; für Änderungen an 3D/Bedienung zusätzlich
   die passenden vorhandenen Browserprüfungen. Für Playwright einmalig
   `npx playwright install chromium` ausführen.
5. Änderungen prüfen und in `main` übernehmen. Die vorhandene GitHub-Pages-
   Veröffentlichung abwarten. Die Android-App zeigt anschließend dieselbe Version an.
6. Auf einem Testgerät Update-Hinweis abwarten, Spielstand sichern, installieren
   und offline neu starten.

Für diesen Ablauf ist **keine neue APK** und kein Signierschlüssel erforderlich.
Keine APK mit einer anderen Domain ausliefern, ohne zuvor eine Spielstandmigration
zu planen: Browserdaten sind an den Ursprung gebunden.

## Wann eine neue APK notwendig ist

Bei Änderungen an Android-Berechtigungen, nativen Sicherungsfunktionen,
App-Symbol oder der WebView-Hülle selbst. Dauerhafte App-ID: **de.christech.revier**.
Debug-Builds verwenden **de.christech.revier.debug** und getrennte App-Daten.

1. In `android/version.json` `versionCode` zwingend erhöhen und `versionName` ändern.
   Beide Build-Wege verwenden dieselbe Datei. App-ID unverändert lassen.
2. Den ursprünglichen privaten Signierschlüssel verwenden. Ein neuer Schlüssel
   wäre für Android eine andere Herausgeberidentität und könnte die installierte
   App nicht als normales Update ersetzen.
3. Signiert bauen und `apksigner verify --verbose --print-certs` ausführen.
   Der Zertifikat-Fingerabdruck muss mit `android/signing-certificate.sha256`
   übereinstimmen. `android/signing-certificate.pem` ist nur das öffentliche Zertifikat.
4. APK und SHA-256-Prüfsumme bereitstellen. Auf dem Tablet über die vorhandene
   App installieren. **Nicht deinstallieren**, wenn lokale Daten erhalten bleiben sollen.

## GitHub Actions

`.github/workflows/android.yml` baut bei Android-Änderungen Debug-APKs, führt
Android Lint und Web-Tests aus und stellt Ergebnisse als Actions-Artefakte bereit.
Unter **Actions → REVIER Android APK → Run workflow** lässt sich zusätzlich auf
`main` eine signierte Release-APK anfordern (`signed_release = true`). Diese wird
erst nach erfolgreichem Debug-Build, Lint und Web-Tests gebaut. Die Ausgabe heißt
`REVIER-release-APK`. Debug-Artefakte ersetzen keine Release-Installation.

### Einmalige Einrichtung der Signierung

Die initiale APK wurde mit einem dauerhaften RSA-4096-Schlüssel signiert. Der private
Schlüssel wird ausschließlich im separat bereitgestellten privaten Sicherungspaket
übergeben und gehört **nicht** in dieses öffentliche Repository.

Unter **Repository → Settings → Secrets and variables → Actions** diese drei
**Repository Secrets** eintragen; die exakten Werte stehen im privaten Paket:

| Secret | Inhalt |
| --- | --- |
| `REVIER_KEYSTORE_BASE64` | Base64-Inhalt von `revier-release.jks` |
| `REVIER_STORE_PASSWORD` | Passwort des Keystores |
| `REVIER_KEY_PASSWORD` | Passwort des Schlüssels mit Alias `revier` |

Die vorhandene GitHub-Verbindung erlaubt keine Verwaltung von Repository Secrets.
Dieser Schritt erfordert daher einmalig den Repository-Eigentümer. Ohne die
Secrets funktionieren automatische Debug-Builds; der signierte Release-Lauf bricht
mit einer ausdrücklichen Fehlermeldung ab und verwendet niemals einen Ersatzschlüssel.
Die bereits ausgelieferte signierte APK ist davon unabhängig installierbar.

Alternativ auf einem Rechner mit angemeldetem GitHub CLI die drei `REVIER_*`
Signier-Umgebungsvariablen setzen, `REVIER_KEYSTORE` auf den lokalen Schlüsselpfad
zeigen lassen und `python3 scripts/configure-android-secrets.py` ausführen.
Das Skript übergibt Geheimnisse über stdin, ohne sie auszugeben.

## Lokal bauen

Voraussetzungen: JDK 21, Android SDK Platform 35, Build Tools 35.0.0 und Gradle 8.13.
SDK-Lizenzen akzeptieren. `ANDROID_HOME` und `JAVA_HOME` setzen.

```bash
gradle -p android assembleDebug lintDebug
```

Für Release zusätzlich folgende Umgebungsvariablen setzen (Passwörter nicht als
Befehlsargumente in der Shell-Historie verwenden):

```text
REVIER_KEYSTORE=/absoluter/pfad/revier-release.jks
REVIER_STORE_PASSWORD=<aus privater Sicherung>
REVIER_KEY_PASSWORD=<aus privater Sicherung>
REVIER_KEY_ALIAS=revier
```

Dann `gradle -p android assembleRelease lintRelease` ausführen.
Ausgabe: `android/app/build/outputs/apk/release/app-release.apk`.
Das Projekt lässt sich alternativ direkt über den Ordner `android` in Android Studio öffnen.

Für Umgebungen ohne Gradle-Abhängigkeiten gibt es denselben Quellcode über
`python3 scripts/build-android.py debug` bzw. `release`: Android SDK/aapt2, javac,
d8, zipalign und apksigner. Ausgabe unter `android/app/build/sdk/<buildtyp>/`.
Auch dieser Weg verlangt bei Release den dauerhaften Schlüssel. Das Skript
lädt weder ein zweites Spiel noch eigene Spielfunktionen in die APK.

## Grenzen

Es gibt keinen automatischen APK-Selbstinstaller. Normale Spielupdates kommen
über die Web-App; seltene native APK-Updates werden ausdrücklich installiert.
Der Android-Build läuft ohne Google Play Services. Hardware/Home-Gesten, App-Wechsel
und Prozessbeendigung durch Fire OS lassen sich nicht vollständig verhindern.
