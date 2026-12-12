# Reviertrainer Niedersachsen · Version 4

Statische Web-App für GitHub Pages. Kein Build, kein Server und keine Geheimnisse nötig. Alle 404 Lernfotos und ihre Nachweise sind enthalten.

## Auf GitHub hochladen

1. Entpacke das ZIP in einen neuen Ordner. Erstelle auf GitHub ein Repository, z. B. `reviertrainer`.
2. **Am einfachsten am Rechner:** Klone dein Repository mit GitHub Desktop. Kopiere den **Inhalt** des entpackten Ordners in das geklonte Repository, sodass `index.html` ganz oben liegt. Committe und pushe auf `main`.
3. **Alternativ im GitHub-Browser:** Öffne **Add file → Upload files** und lade zuerst die Startdateien und den kleinen Ordner `assets` hoch. Lade danach **jeweils einen vollständigen Ordner** `fotos-1` bis `fotos-5` per Ziehen ins Upload-Feld und bestätige jeden Upload separat. Ziehe die Ordner selbst hinein, nicht ihre losen Bilder. `.nojekyll` ist optional, falls die versteckte Datei beim Browser-Upload nicht mitkommt.
4. Öffne **Settings → Pages → Build and deployment → Deploy from a branch**. Wähle **main**, **/(root)** und **Save**.
5. Sobald GitHub Pages die Veröffentlichung bestätigt, öffne **Visit site**. Die typische Adresse lautet `https://<nutzername>.github.io/<repository>/`. Die normale Repository-Dateiansicht ist nicht die App.
6. Auf iPhone/iPad in **Safari** öffnen, dann **Teilen → Zum Home-Bildschirm**. Unter **App & Offline → Alle Lernbilder speichern** das Bildpaket auf jedem Gerät einmal herunterladen.

## Lernstand und Sichtbarkeit

Der Lernstand bleibt lokal im jeweiligen Browser. Falls du schon mit der bisherigen Web-App gelernt hast, exportiere den Stand dort unter **App & Offline → Sicherung exportieren**. In der GitHub-Pages-App wählst du **Sicherung einlesen**. Die Datei kannst du in iCloud Drive ablegen; die App synchronisiert sie aber nicht automatisch.

GitHub Pages ist in der üblichen kostenlosen Einrichtung öffentlich. Lade keine Sicherungsdateien mit persönlichem Lernstand hoch. Im Paket stehen nur Lerninhalte, Programmdaten und Bildnachweise. Die bisherige Website wird von diesem Paket nicht geändert.

Quellen und Bildrechte: siehe Artensteckbriefe und `credits.json`.

- [GitHub: Dateien hochladen](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)
- [GitHub: Pages-Quelle konfigurieren](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Einbindung in REVIER 0.41

Wiederhergestellt aus Reviertrainer-Niedersachsen-V4-GitHub-Pages.zip vom 04.12.2026.
Lerninhalte, 404 Fotos, Bildnachweise und Trainingsfunktionen sind unverändert übernommen.
Die Seitennavigation kann im verkürzten Lernfenster vertikal gescrollt werden.
Das Spiel öffnet die App in der Jagdhütte. Statt eines zusätzlichen Service Workers nutzt
sie den gemeinsamen Worker unter ../sw.js; das Offline-Bildpaket bleibt unter App & Offline verfügbar.
Der lokale Lernstand verwendet weiterhin reviertrainer-v1. Eine Sicherung aus der bisherigen,
separat veröffentlichten App kann dort eingelesen werden. Die frühere App wird nicht geändert.
