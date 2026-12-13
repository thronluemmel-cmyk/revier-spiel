# REVIER Android – Prüfbericht

Prüfdatum: 13.12.2026 · Spiel 0.59 · Android-App 1.0.0

Ausgangsstand: GitHub `thronluemmel-cmyk/revier-spiel`, `main`, Commit
`cb98ac42c98e0cd1a71e1b7e497f7488bf62ac26` (Spiel 0.58).
Sicherung: `backup/pre-android-2026-12-13`.

## In dieser Umgebung geprüft

| Prüfung | Ergebnis und Umfang |
| --- | --- |
| `npm test` | **99/99 bestanden**: bestehende Spiellogik, Kalender, Spielstandvalidierung, Tiere, Fahrzeuge, Kleidung, Bauwerke, Taler und Lernfunktionen. |
| Gemeinsame Browserprüfung | Gameplay-Szenarien bestanden: Startauswahl, Beispielrevier, Jagdhütte, Medaillen, Export/Import, ungültige Daten, Speicherfehler, First Person, Zoom, Deckung, Passanten, Touch-Zielen/Schießen und Pirsch. Die alte Update-Testsequenz verwendete identische Release-Nummern und veraltete Versionsassertionen; diese Testdaten wurden korrigiert und separat erneut geprüft. |
| `npm run test:android-web` | Tablet-UA und Touch, App-/Spielversionsanzeige, nativer Export-Hook mit echten JSON-Daten und gültiger Geldbörse sowie Fortschritts-Export aus dem eingebetteten Jagdscheintrainer, Import, doppelte Initialisierung, Grafikwechsel im laufenden 3D-Modus, Drehung ohne Spielabbruch, kalter Offline-Neustart, Spielstand-/Einstellungserhalt und Offline-3D. |
| `npm run test:updates` | **Bestanden**: separater GitHub-Pages-Unterpfad, heruntergeladenes wartendes Update, blockierte Speicherung verhindert Aktivierung, bewusste Installation, Spielstand/Hütte/Blickrichtung erhalten, unvollständiges Folgeupdate verworfen, anschließender Offline-Start und 3D-Eintritt. |
| Android Debug-Build und `lintDebug` | **Bestanden**, JDK 21, Gradle 8.13, AGP 8.9.2, Android SDK 35. |
| Android Release-Build und `lintRelease` | **Bestanden**. Keine Lint-Fehler; fünf Warnungen, erläutert unten. |
| SDK-Build ohne Gradle-Abhängigkeiten | **Bestanden**, `python3 scripts/build-android.py debug`: aapt2 → javac → d8 → zipalign → apksigner. |
| Signatur der ausgelieferten APK | **Gültig**, APK Signature Scheme v2, RSA 4096. Zertifikat in `android/signing-certificate.pem`, Fingerabdruck in `android/signing-certificate.sha256`. |
| Manifest der ausgelieferten APK | App-ID `de.christech.revier`, versionCode 1, versionName 1.0.0, minSdk 28, targetSdk 35, startbare Activity, REVIER-Logo, Internet und optionale Kamera; kein Mikrofon, keine allgemeinen Dateisystemrechte und kein APK-Installationsrecht. |
| Quellcode-/Konfigurationsprüfung | Keine private Schlüsseldatei im Repository. Kein JavaScript-zu-Java-Bridge-Objekt. Navigation auf HTTPS-Spielpfad begrenzt, TLS-Fehler werden nicht übergangen, externe Links benötigen Bestätigung. |

Playwright lief mit Chromium 141/SwiftShader auf Linux, teilweise mit
emulierter Tablet-Touch-Eingabe und Android-UA. Das ist **kein Fire-OS-Test**.
Geprüft wurden exakt der gemeinsame Spielecode und das tatsächlich in der APK
enthaltene JavaScript unter `android/app/src/main/res/raw/runtime.js`.

## GitHub Actions

Der Workflow wurde tatsächlich auf GitHub ausgeführt. Debug-APK, Android Lint,
99 Logiktests, Tablet-Webtests und der separate Update-Zyklus waren erfolgreich
([Lauf 3](https://github.com/thronluemmel-cmyk/revier-spiel/actions/runs/49110041824)).
Ein erster Lauf auf dem inzwischen geänderten `ubuntu-latest` scheiterte an
fehlendem SDK und einem von Playwright nicht unterstützten Betriebssystem.
Der Workflow ist deshalb auf `ubuntu-24.04` festgelegt und verwendet den expliziten
SDK-Werkzeugpfad. Der optionale signierte GitHub-Release-Job bleibt bis zum
Einrichten der drei privaten Secrets offen; die ausgelieferte Release-APK wurde
lokal mit dem dauerhaften Schlüssel gebaut.

## Noch nicht als Gerätetest bestätigt

Ein Android-11-Tablet-Emulator wurde eingerichtet. In dieser Umgebung steht kein
KVM-Hardwarebeschleuniger zur Verfügung. Software-Emulation wurde versucht, aber der Start wurde innerhalb von sieben
Minuten nicht abgeschlossen. **Installation und native Ausführung wurden deshalb
nicht erfolgreich getestet.** Die Build-/Signatur- und Webtests ersetzen diese
Prüfung nicht.

Insbesondere noch praktisch zu prüfen:

| Test am echten Fire Tablet | Erwartung |
| --- | --- |
| APK öffnen und installieren | Im Erwachsenenprofil nach Freigabe der Installationsquelle möglich, ohne Appstores. |
| Erster Start bei WLAN | Spiel und Offline-Paket vollständig geladen; Version in Einstellungen sichtbar. |
| Vergleich mit vorhandener Web-App | Alle bisherigen Funktionen vorhanden, einschließlich grüner Zielanzeige und Rehwildmodelle aus 0.58. |
| Touch und mehrere Finger | Drehen/Laufen, Zoom, Spielschuss, Karte, Fahrzeuge und Dialoge gleichzeitig zuverlässig bedienbar. |
| Hoch-/Querformat im Spiel und Trainer | Keine unbeabsichtigte Seitennavigation oder Neuerstellung; Position und begonnene Aufgaben erhalten. |
| Hardware-Zurück und Randgesten | Dialoge schließen zuerst; Beenden bestätigt. Home/Systemgesten bleiben durch Fire OS möglich. |
| Mindestens 15 Minuten 3D mit dichtem Wald | Bildrate, Erwärmung und Speicherbedarf für Niedrig/Mittel/Hoch beurteilen. Keine pauschale FPS-Zusage. |
| Offline nach vollständigem Download | App beenden, WLAN aus, neu starten, Karte und 3D nutzen, speichern, erneut starten. |
| Verbindungsabbruch beim Update | Bisherige Version bleibt aktiv. Nach WLAN-Rückkehr neue Version vollständig laden und bewusst installieren. |
| APK-Update über bestehende Installation | Gleiche App-ID, höherer versionCode, identisches Zertifikat; Spiel-/Lernstände und Einstellungen erhalten. |
| Hintergrund/Displaysperre/Prozessende | Spielstand nach Rückkehr vorhanden. Ein abrupter Prozessabbruch kann Änderungen seit der letzten Speicherung verlieren. |
| Native Sicherung und Wiederherstellung | Speichern, schließen, erneut öffnen; Wiederherstellung nur nach Bestätigung. |
| Native System-Dateiauswahl | JSON exportieren, extern ablegen, wieder importieren; Abbrechen funktioniert ohne Änderung. |
| Kamera und Geräteübertragung | Kamera ablehnen/erlauben, QR-Foto/Code als Alternative, PeerJS/WebRTC mit zweitem Gerät. |
| Amazon-Kids-Kinderprofil | Reguläre Freigabeliste prüfen. Keine APK-Freigabe zusagen, falls sie dort nicht erscheint. |
| Freigegebene Website im Kids-Profil | WebGL 2, persistenter lokaler Speicher, Trainer-Unterpfad, Offline-Verhalten und erlaubte Dateifunktionen prüfen. |

## Lint-Warnungen

Fünf Warnungen bleiben bewusst sichtbar: JavaScript ist für das Spiel erforderlich;
`fullUser` erlaubt beide Orientierungen und berücksichtigt die Geräteeinstellung;
Android empfiehlt für neuere Backup-Verfahren zusätzliche Regeln, während
`allowBackup=false` gesetzt ist; das vorhandene quadratische REVIER-Logo ist kein
adaptives Android-Icon; einzelne Texte sind deutsch im Code statt übersetzbar in
Ressourcen abgelegt. Es verbleiben **0 Lint-Fehler**.

## Bewertung

Die APK wurde tatsächlich kompiliert und mit dem dauerhaften Schlüssel signiert.
Die gemeinsame Web-App mit Offline-/Update-System ist automatisiert geprüft.
Eine allgemeine Kompatibilitäts- oder Leistungsgarantie für Fire-Tablets und
geschützte Kinderprofile wäre ohne die oben genannten Gerätetests unbelegt.
Die offiziellen Amazon-Kids-Quellen und die unterstützte Website-Alternative
sind in [ANDROID-INSTALLATION.md](ANDROID-INSTALLATION.md) dokumentiert.
