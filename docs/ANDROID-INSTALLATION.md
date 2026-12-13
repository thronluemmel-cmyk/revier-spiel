# REVIER auf dem Amazon Fire Tablet installieren

Stand: 13. Dezember 2026 · Android-App 1.0.0 · Spielversion 0.60

## Voraussetzungen

- Ein Fire Tablet mit **Fire OS 7 oder 8** (Android 9/API 28 oder neuer).
- Ein aktueller System-WebView mit JavaScript-Modulen, Service Workern und WebGL 2.
- WLAN für den ersten Start und neue Spielupdates. Danach ist die vollständig heruntergeladene Version offline spielbar.
- Zugriff auf das Erwachsenenprofil. Die normale APK-Installation setzt keine Appstores und keine Google-Dienste voraus.

Die technischen Mindestwerte sind keine Bestätigung für jedes Fire-Modell.
Insbesondere ältere WebViews und günstige Geräte müssen praktisch geprüft werden.
Fire OS 5/6 werden von dieser APK nicht unterstützt. Amazon beschreibt Fire OS 7
als Android 9/API 28 und Fire OS 8 als Android 11/API 30:
[Fire OS 7](https://developer.amazon.com/docs/fire-tablets/fire-os-7),
[Fire OS 8](https://developer.amazon.com/docs/fire-tablets/fire-os-8).

## Installation im Erwachsenenprofil

1. Mit der Eltern-PIN ins **Erwachsenenprofil** wechseln.
2. Die [Spielseite](https://thronluemmel-cmyk.github.io/revier-spiel/) öffnen und oben **Android-App herunterladen** antippen. Alternativ: [REVIER-1.0.0.apk direkt herunterladen](https://thronluemmel-cmyk.github.io/revier-spiel/downloads/REVIER-1.0.0.apk).
3. Die APK in Downloads/Dateien öffnen. Falls Fire OS die Installation sperrt,
   unter **Einstellungen → Sicherheit und Datenschutz → Apps unbekannter Herkunft**
   die Installation für die verwendete Download-/Datei-App erlauben. Die genaue
   Menübezeichnung hängt von Fire OS ab. Bei neueren Geräten wird die Freigabe
   für die jeweilige App, z. B. Silk, erteilt.
4. Zur APK zurückkehren und **Installieren** wählen. Bestehende REVIER-Installationen
   bei späteren APK-Updates ersetzen, nicht vorher deinstallieren.
5. **REVIER** über das Hirsch-Logo öffnen. Die App startet ohne Browserleiste.
6. Beim ersten Start WLAN eingeschaltet lassen. Unter **Spieleinstellungen → Spielmodus**
   die Meldung zur Offline-Vorbereitung abwarten. Die automatische Speicherung des
   Grundpakets kann je nach Verbindung etwas dauern. Bei einer Fehlermeldung
   **Nach Updates suchen** antippen und erneut versuchen.
7. Ein Revier anlegen oder einen bisherigen Spielstand importieren. **Lokal speichern**
   antippen. Erst danach einen Offline-Test durchführen.
8. Die Installationsberechtigung für unbekannte Apps kann anschließend wieder
   ausgeschaltet werden. Normale Spielupdates benötigen sie nicht.

Die APK ist etwa 84 KiB groß, weil das Spiel beim ersten Start aus derselben
Web-App geladen wird: [REVIER öffnen](https://thronluemmel-cmyk.github.io/revier-spiel/).
Für das Offline-Grundpaket werden zusätzlich mehrere MB benötigt. Die vollständige
Lernfoto-Sammlung benötigt entsprechend mehr Speicher.

## Vorhandenen Spielstand übernehmen

App, Silk, ein anderes Tablet und ein Kinderprofil besitzen **getrennte lokale Speicher**.
Eine Übernahme erfolgt nicht automatisch über das Amazon-Konto.

1. In der bisherigen Web-App **Spielstand exportieren** wählen und die JSON-Datei sichern.
2. Diese Datei auf das Fire Tablet kopieren.
3. In der Android-App **Spielstand importieren** wählen und die Datei in der
   System-Dateiauswahl auswählen.
4. Karte, Geldbörse, Jagdhütte, Medaillen und Ausrüstung kontrollieren und speichern.
5. Den Fortschritt der eingebauten Jagdschein-Lernapp bei Bedarf separat über deren
   Sicherungsfunktion exportieren/importieren.

Die vorhandene direkte Geräteübertragung bleibt ebenfalls erhalten, benötigt aber
Internet und einen funktionierenden WebRTC-Datenkanal. Kamera-Zugriff zum QR-Scannen
wird erst auf Anfrage freigegeben. Ein Code kann auch eingegeben oder ein QR-Foto
ausgewählt werden.

## Bedienung und Sicherheit des Spielstands

- **Hoch-/Querformat:** Tablet drehen. Die Android-Ansicht wird dabei nicht neu erstellt.
- **Grafikqualität:** Spieleinstellungen → Grafikqualität. Automatisch beginnt in
  der Android-App mit „Niedrig“. Mittel/Hoch erhöhen nur die Auflösung, nicht die Spielregeln.
- **Zurück-Taste:** Schließt zuerst ein Spielfenster. Auf der Karte folgt eine
  Rückfrage mit **Speichern und schließen**.
- **App-Einstellungen & Sicherung:** Android-Version/WebView-Version anzeigen,
  Update-Prüfung, Export, letzte App-Sicherung wiederherstellen und bestätigtes Neuladen.
- **Externe Quellenlinks:** Werden erst nach Bestätigung im Systembrowser geöffnet.
- **Speicherungen:** Die Web-App speichert lokal; die Android-Hülle legt zusätzlich
  etwa alle 30 Sekunden, beim App-Wechsel und vor dem bestätigten Beenden eine
  private Sicherung an. Bei einem Speicherfehler wird ein Update nicht aktiviert.

Bei einem sofortigen Prozessabbruch/Stromausfall können die seit der letzten
erfolgreichen Speicherung entstandenen Änderungen verloren gehen. App-Daten löschen,
Deinstallation und Werksreset entfernen lokale Spielstände. Deshalb wichtige
Spielstände zusätzlich als Datei exportieren. Die App erzeugt keine Cloud-Sicherung.
Sie löscht bei einem normalen Update weder App-Daten noch WebView-Speicher.

## Offline spielen

Nach vollständiger Vorbereitung WLAN ausschalten, REVIER schließen und erneut öffnen.
Karte und 3D-Modus sollten verfügbar sein. Zusätzliche Lernbilder werden beim Öffnen
zwischengespeichert; für die gesamte Sammlung die vorhandene Offline-Downloadfunktion
des Jagdschein-Trainers verwenden. Externe Websites, Geräteübertragung und neue Updates
benötigen weiterhin Internet. Vom Betriebssystem gelöschte Cache-Dateien müssen erneut
heruntergeladen werden; der Spielstand liegt separat im lokalen Speicher.

## Amazon Kids und geschützte Kinderprofile

| Nutzung | Einordnung |
| --- | --- |
| APK im Erwachsenenprofil eines Fire-Kids-Tablets | Technisch dieselbe Android-App; kein Appstore erforderlich. Auf dem konkreten Gerät testen. |
| APK im geschützten Amazon-Kids-Kinderprofil | Eine reguläre Freigabe beliebiger sideloaded APKs ist in den geprüften offiziellen Unterlagen nicht bestätigt. Daher nicht als unterstützt zugesagt. |
| REVIER als freigegebene Website im Kinderprofil | Offiziell vorgesehener Weg für Webinhalte. WebGL, Speichern, Offline-Cache und Import/Export müssen im jeweiligen Kids-Browser getestet werden. |

Amazon beschreibt das Teilen von Amazon-Inhalten und verwaltete Webinhalte,
einschließlich der Auswahl „Device storage“. Das belegt keine allgemeine Freigabe
unbekannter APKs. Falls REVIER regulär unter **Inhalte verwalten → Apps** erscheint,
können Eltern es dort freigeben. Erscheint es nicht, keine Profil- oder
Systembeschränkungen umgehen.

### Offizielle Website-Alternative

1. Als Eltern im [Amazon Eltern-Dashboard](https://parents.amazon.de/) anmelden
   und das gewünschte Kind auswählen.
2. Unter Einstellungen den Webbrowser und die Verwaltung freigegebener Webinhalte öffnen.
   Je nach Gerät befindet sich die URL-Freigabe direkt auf dem Tablet unter
   **Erwachsenenmenü → Inhalte verwalten → Webinhalte**. Eltern-PIN eingeben.
3. Nur die vollständige Spieladresse freigeben:
   `https://thronluemmel-cmyk.github.io/revier-spiel/`.
   Der eingebaute Trainer liegt darunter in `jagdschein/`; falls Unterpfade separat
   geprüft werden, diesen Pfad zusätzlich über die normale Elternfunktion freigeben.
4. Im Kinderprofil die freigegebene Website öffnen. Einen kleinen Spielstand speichern,
   den Browser schließen und erneut öffnen. Dann den 3D-Modus sowie Offline-Verhalten testen.
5. Zeitlimits, Altersfilter und weitere Amazon-Kids-Vorgaben beibehalten.

Die Website-Freigabe ist keine APK-Installation. Browserleisten oder eingeschränkte
Dateifunktionen können bleiben. In einer Kids-Ansicht können Kamera/WebRTC und
externe Lernquellen gesperrt sein. Eine Freigabe fremder Domains ist für Karte und
3D-Grundspiel nicht nötig. Bestehende Spielstände werden nicht automatisch zwischen
Erwachsenenprofil, APK und Kids-Browser geteilt. Die eingebaute Lernmodus-Einstellung
ist eine Spieloption, keine Kindersicherung oder Altersfreigabe.

Geprüfte offizielle Quellen (13.12.2026):

- [Amazon: Kinderprofil-Einstellungen und Webinhalte](https://digprjsurvey.amazon.com/csad/help/node/TbkJ4QQXahrEp2Lrwn)
- [Amazon: Inhalte zu einem Kinderprofil hinzufügen](https://digprjsurvey.amazon.com/csad/help/node/G84RX2PWJ3WAU76K)
- [Amazon: Was ist Amazon Kids?](https://digprjsurvey.amazon.com/csad/help/node/GHRVRLACAYKJXF7Y)
- [Amazon: HTML5-Hybrid-Apps und WebView](https://developer.amazon.com/docs/fire-tablets/hybrid-apps-overview)

Eine Funktionszusage für ein geschütztes Kinderprofil ist erst nach dem Gerätetest
möglich. Der Testplan steht in [ANDROID-TESTS.md](ANDROID-TESTS.md).
