## Update 0.80 · 18.12.2026

Über der Karte kann jede Person ihren Namen eingeben und anschließend direkt antippen. Der erste Name übernimmt das bisherige Revier. Weitere Namen starten jeweils mit einer eigenen Karte und können die vorgefertigte Karte laden. Karte, Taler, Bauten, Position und Kids-Modus bleiben beim jeweiligen Namen.

REVIER speichert beim Wechsel, alle zwei Minuten und beim Verlassen automatisch im selben Browser. Der Spielstand enthält alle Namen und lässt sich gemeinsam exportieren und importieren. Die QR-Geräteübertragung überträgt das aktuell ausgewählte Revier.

Prüfung: `npm test` und `npm run test:profiles`.

## Update 0.79 · 16.12.2026

- Das Dreibein hat ein eigenes Vorschaubild mit drei Bodenfüßen, gemeinsamer Spitze und hängendem Fisch. Sein Angebot steht direkt unter der Feuerstelle statt bei den Reittieren. Preis 50 Taler, Einmalkauf, Besitzstatus und Kochen bleiben erhalten.
- Gekaufte, noch aufstellbare Objekte erscheinen mit Bild und Namen im seitlichen Baumenü: Hundehütte, Hochsitz, Reitstall, Feuerstelle, Boot und Quad. Mehrere ausstehende Hütten/Feuerstellen werden gezählt und nacheinander platziert. Nicht gekaufte oder vollständig aufgestellte Angebote sind ausgeblendet. Abbruch, ungültiger Bauplatz oder fehlgeschlagene Speicherung verlieren keine Exemplare. Hundehütten erscheinen erst mit vorhandener Jagdhütte. Die bisherigen Verwaltungsfunktionen bleiben erreichbar.
- Die Jagdansicht besitzt eine einzelne, kontrolliert wiederaufnehmbare Animationsschleife. Hintergrund-/Vordergrundwechsel setzen Zeitbasis und Touch-Eingaben zurück; ein stecken gebliebener Bildaufruf wird erneut angefordert. Grafik-Kontextverlust pausiert die bestehende Jagdsitzung und setzt sie nach Wiederherstellung ohne Umweg über die Baukarte fort. Einzelne Bildfehler werden abgefangen; wiederholte Fehler bieten „Jagd fortsetzen“ und einen weiterhin erreichbaren Rückweg. Position und Besitz bleiben erhalten. Gemeinsame 3D-Grundformen werden beim Entfernen einzelner Modelle nicht mehr mit freigegeben; unveränderte Bildschirmgrößen lösen keine erneute Zeichenpuffer-Zuweisung aus.

Prüfung: 156 Modelltests; Browserprüfungen für Shopbild/Reihenfolge, tatsächliche Platzierung aller sechs Objektarten, Mehrfachbestände, ungültige Bauplätze, Abbruch, Schreibfehler, reale Grafik-Kontextunterbrechung/-wiederherstellung, vorübergehende und anhaltende Bildfehler, simulierte Seiten-Lebenszykluswechsel, Tablet-Drehungen, Touch-Abbruch, wiederholte Jagdeinstiege, Offline-Neustart und manuellen Updatewechsel mit Datenerhalt. Dichte Waldszene über 40 Sekunden ohne Stillstand geprüft und GPU-Geometriebestand bei wiederholtem Öffnen kontrolliert. Bestehende Angelabläufe separat geprüft.

Die genaue Ursache des vom Nutzer beobachteten Tablet-Hängers bleibt ohne Reproduktion am betroffenen Gerät unbestätigt. Die geprüften Wiederaufnahme- und Grafikfehler sind abgesichert; eine vollständige Behebung aller gerätespezifischen Hänger wird nicht behauptet.

## Update 0.78 · 16.12.2026

- Zehn echte, artspezifische Fischfotos in Fangmeldung und Fangbuch, lokal/offline verfügbar. Bildnachweise sind eingeklappt abrufbar; Quelldateien und Nutzungslizenzen stehen in `assets/fish-photos/credits.json`. Der Wartehinweis lautet nur noch: „Hab Geduld. Wenn die Pose untergeht, tippe auf den Angler.“ Angelzeiten und Fangregeln bleiben erhalten.
- Eigenständige Gebäude: Reitstall mit rotem Scheunendach, Fachwerkdetails, Koppel und sichtbarem Shopbild; kleine Hundehütten mit gewölbtem Dach und den bisherigen geschnitzten Namensschildern. Karte, Shop und 3D zeigen dieselben Gebäudetypen.
- Koppelzaun mit Kollision und dauerhaft nach innen offenem Tor. Zu Fuß und beim Reiten führt der Weg durch die Toröffnung. Auf-/Absteigen und Rückgabe bieten keinen Weg durch den Zaun.
- Stallbau und Erweiterungen räumen Bäume, Totholz und Berg-/Felsfelder samt zugehörigen Daten. Wege, Gewässer, Hütten und aufgestellte Gegenstände blockieren den Bau. Vollständige Prüfung vor Räumung/Kauf; fehlgeschlagene Speicherung stellt Gelände, Totholzdaten, Besitz und Geld wieder her.
- Pferd, Wildschwein und neuer Bär mit Sattel: je 100 Taler und jede Art einmal. Untergebrachte Tiere sind gleichzeitig auf der Koppel sichtbar. Wildschwein mit langem Rüssel, Borsten, spitzen Ohren und Hauern; Bär mit rundem Kopf, runden Ohren und breiten Pfoten.
- Zwei Tiere teilen sich die Grundkoppel. Ab dem dritten kommt jeweils ein schmales seitliches Feld hinzu. Alte größere Koppeln und bereits bezahlte Mehrfachkäufe bleiben erhalten; spätere Erweiterungen sind auch dort linear. Reiten, Abstellen und Rückkehr bleiben gespeichert.

Prüfung: 152 Modelltests; Browserprüfungen für Shop/Käufe, Speicherfehler, Bär-Reiten/Absteigen, drei sichtbare 3D-Tiere, Handy-/Tablet-Ansichten, echte Angelversuche, Fischbilder/Bildnachweise, Holzschilder, Offline-Neustart und manuellen Updatewechsel mit Datenerhalt. Kein Test auf echter Fire-Kids-Hardware.

## Update 0.77 · 16.12.2026

Unter dem Spielfeld stehen dauerhaft zwei große Buttons: „Vorgefertigte Karte laden“ öffnet die Kartenvorschau; „Neue leere Karte starten“ erstellt nach Bestätigung eine neue Karte und sichert das bisherige Revier für die Wiederherstellung. Bei fehlgeschlagener Sicherung oder Speicherung bleibt der aktuelle Stand erhalten. Der lange Bereich „Tipps für dein Revier“ einschließlich Feldnotizbuch ist aus der Oberfläche entfernt.

## Update 0.76 · 16.12.2026

Angeln: 5–120 Sekunden reale Wartezeit und durchschnittlich ein Versuch ohne Biss pro 15 Versuche. Ältere laufende Angelversuche bleiben ladbar und werden auf höchstens zwei Minuten begrenzt. Das 20-Sekunden-Zeitfenster zum Einholen bleibt bestehen.

Hundenamen stehen auf einem Holzschild mit Bodenpfosten seitlich vor der Hundehütte. Holzmaserung und vertiefte, geschnitzte Serifenschrift ersetzen die schwebenden Namensschilder in 3D und auf der Baukarte.

## Update 0.75 · 16.12.2026

Dreibein korrigiert: Drei breite Fußpunkte am Boden und eine gemeinsame Spitze über der Feuerstelle; von dort hängt die Fischstange senkrecht nach unten. Der große Button „Jagen gehen · 3D“ steht direkt über dem Spielfeld und bleibt beim Scrollen im Bauausschnitt erreichbar. Die Position passt sich auch im Vollbild an.

## Update 0.74 · 16.12.2026

- Lokales Speichern prüft Gültigkeit und exaktes Zurücklesen; Speicherort und bestätigte Zeit werden angezeigt. Ein nicht ladbarer vorhandener Stand wird vor Überschreiben geschützt und kann als Rohdaten exportiert werden. Die 3D-Ansicht übernimmt gespeicherte Position und Blickrichtung. Das Verhalten auf echter Amazon-Fire-Kids-Hardware wurde nicht nachgewiesen.
- Reitstall mit Reitplatz: 250 Taler. Pferd und Wildschwein mit Sattel: je 100 Taler. Jedes zusätzliche Tier verdoppelt die Platzfläche; beanspruchte Bäume werden entfernt. Gebäude und Gewässer blockieren Erweiterungen, ohne abbuchen zu lassen. Reiten, Abstellen, Wiederaufsteigen und Rückkehr in den Reitplatz sind gespeichert.
- Gemeinsamer Fischvorrat neben Holz/Talern, unabhängig von der Art. Wiederverwendbares Dreibein für 50 Taler über einer Feuerstelle; ein Fisch wird nach einer Spielstunde zu 50 Talern. Bestand und laufender Bratvorgang überstehen Laden und Updates; keine doppelte Auszahlung.
- Begleithund fährt im Boot mit und folgt nach dem Aussteigen wieder. Der Kobold legt bei gleichem Besuchszeitraum die dreifache Strecke zurück und bewegt sich damit dreimal so schnell. Fischotter und Biber haben neue, unterscheidbare Modelle und Kartengrafiken.
- Simulation, Spielmodus und Konsole liegen ganz unten in den zunächst geschlossenen Einstellungen. Nur vorhandene Wildtierarten werden direkt angezeigt; Beschreibungen sind eingeklappt. Revierbericht, Erkunden- und Spurensuche-Buttons im Baumodus sind ausgeblendet.

Die wöchentliche Prüfung der gesammelten offenen Wünsche ist für Samstag, 11:00 Uhr (Europe/Berlin), eingerichtet. Neue Ideen werden gesammelt; nach bestandenen Prüfungen wird bei offenen Änderungen veröffentlicht. Erledigte Ideen werden versioniert archiviert.

# REVIER – Deine Wildnis · Version 0.73

Direkt unter „Jagen gehen · 3D“ stehen gut antippbare „Speichern“- und „Laden“-Buttons. Sie sind größer als die normalen Schaltflächen und kleiner als die Hauptaktion. Eine Statuszeile bestätigt erfolgreiches Speichern oder Laden und zeigt Speicherfehler an.

Bei aktiviertem Kids-Modus wird alle zwei Minuten automatisch lokal gespeichert, solange die Seite ausgeführt wird. Ausschalten beendet den Timer, Einschalten startet eine neue Zwei-Minuten-Frist. Beim Verlassen der Seite wird weiterhin zusätzlich gespeichert. Manuelle Speicherung, automatische Speicherung und Lebenszyklus-Sicherung aktualisieren denselben vorhandenen Browserspeicher-Eintrag `revier-wildnis-v02`. Es werden keine Download-Dateien angelegt. In der 3D-Ansicht wird vor dem Speichern die aktuelle Spielfigurposition übernommen. Ein fehlgeschlagener Schreibvorgang ersetzt den letzten gespeicherten Stand nicht.

Prüfung: `npm test` und `npm run test:local-save`.

# REVIER – Deine Wildnis · Version 0.72

Die Konsole hat eine große Schaltfläche „Konsole · Code eingeben“. Antippen fokussiert das Textfeld direkt innerhalb der Berührung, sodass Mobilbrowser ihre Bildschirmtastatur anfordern können. Auch Antippen des Felds oder der freien Konsolenfläche führt zur Eingabe. Eingabemodus und mobile Texteingabe sind ausdrücklich gesetzt.

Der Kids-Modus ist bei einem neuen Browserprofil standardmäßig aus. Die gewählte Einstellung wird sofort im Spielstand und zusätzlich als lokale Browserpräferenz gespeichert. Sie bleibt nach Neustart, Update und auch beim Anlegen eines neuen Reviers erhalten. Ein importierter Spielstand behält seinen enthaltenen Kids-Modus; die lokale Präferenz folgt dieser Einstellung. Fehlgeschlagene Spielstandspeicherung setzt den Schalter zurück.

# REVIER – Deine Wildnis · Version 0.71

Ganz unten auf der Spielseite befindet sich eine Konsole. `Rosebud100` schreibt dem aktuellen Spielstand 100 Taler gut; die positive ganze Zahl steht ohne Leerzeichen direkt hinter `Rosebud`. Groß-/Kleinschreibung spielt keine Rolle. Nur dieser Befehl wird unterstützt. Es gibt keine JavaScript-Auswertung. Nach erfolgreicher Speicherung wird das Eingabefeld geleert; eine bewusste erneute Eingabe kann weitere Taler gutschreiben.

Code-Taler werden getrennt von Lernleistungen erfasst, teilen aber dieselbe Geldbörse und können im Shop ausgegeben werden. Sie bleiben bei Speichern, Export/Import, Offline-Neustart und Updates erhalten. Fehlgeschlagene Speicherung macht die gesamte Gutschrift rückgängig. Ungültige Eingaben und Beträge oberhalb des bestehenden Gesamtlimits von einer Milliarde erhaltenen Talern ändern den Kontostand nicht. Bestehende Spielstände ohne Code-Taler bleiben gültig.

Prüfung: `npm test` und `npm run test:codes`.

# REVIER – Deine Wildnis · Version 0.70

Der Spielkalender läuft jetzt mit der Tagesuhr weiter: Um Mitternacht wird aus dem 1. Dezember der 2. Dezember. Monatslängen, Schaltjahre und Jahreswechsel werden berücksichtigt. Datum, tägliche Sonnenzeiten und Sägefreigabe verwenden denselben Spieltag. Sonn- und Feiertage gelten nur an den betreffenden Tagen; das bisherige Winterfenster und 07:00–20:00 Uhr bleiben die Säge-Spielregeln.

Die Kalendertage werden gespeichert, exportiert, importiert und bei Updates erhalten. Ältere Spielstände ohne Tageszähler starten ohne rückwirkende Zeitsprünge am bisher angezeigten ersten Tag ihres Monats; Uhrzeit, Käufe und Vorräte bleiben erhalten. Die absolute Spielstundenzählung für Lagerfeuer und nassen Boden wird weitergeführt. Automatische Monatswechsel führen die monatliche Tierentwicklung und den jährlichen Waldzyklus jeweils einmal aus. Manuelle Monatssprünge erhalten die Uhrzeit und den Tag, soweit er im Zielmonat existiert.

Prüfung: `npm test` und `npm run test:calendar` überprüfen unter anderem Dezember-Mitternacht, Monats- und Jahreswechsel, Februar/Schaltjahr, Sägefreigabe am Montag statt Sonntag, echte Fällung, Speicherstände, Offline-Neustart und den expliziten Updatewechsel.

# REVIER – Deine Wildnis · Version 0.69

Die Minimap im Baumodus öffnet per Tippen eine bildschirmfüllende Revierübersicht. Ein Kartentipp versetzt den Bauausschnitt; mit ✕ geht es dort weiter. „Jagen gehen · 3D“ ist als Hauptaktion größer dargestellt, direkt darunter steht der speicherbare Kids-Modus.

Im Kids-Modus besucht ein sichtbarer Münzkobold alle fünf aktiven Echtzeit-Spielminuten zu Fuß die Spielfigur und lässt fünf Taler fallen. Darüberlaufen sammelt jede Münze genau einmal ein. Verdeckte Fenster, Menüs, Bauansicht, Fahrzeuge und Hochsitz zählen nicht zur Zeit. Nicht eingesammelte Münzen bleiben bis zum nächsten Koboldbesuch liegen. Pausen und Neustarts erhalten den erreichten Timerstand; es gibt keine Offline-Nachzahlungen.

Alle 16 Arten in **Nester & Eier** zeigen echte, lokal und offline gespeicherte Eierfotos mit Vergrößerung und individuellen Bildnachweisen. Museumspräparate werden ausdrücklich von vollständigen Gelegen unterschieden. [Quellen und Lizenzen](EGG-PHOTO-CREDITS.md).

Gekaufte Hunde lassen sich im Shop benennen (1–24 Zeichen). Der Name steht bei der zugehörigen Hundehütte auf der Baukarte und als Schild in der 3D-Ansicht. Hundenamen, Kids-Modus und Münzfunde sind Teil desselben Spielstands und bleiben bei Export, Import und Updates erhalten.

Neu ausgewählte vorgefertigte Karten enthalten genau ein Viertel der bisherigen Bäume, gerundet auf ganze Bäume. Zwischen verbleibenden Bäumen liegen freie Felder. Waldlichtungen erhalten den Zusammenhang des Waldlebensraums; bestehende gespeicherte Karten werden nicht ausgedünnt.

Prüfung: `npm test`, `npm run test:update69`, `npm run test:dogs`, `npm run test:map-hunting`. Der Funktionstest umfasst Handy, Querformat, Tablet, echte Shop-Eingaben, Speicherausfälle, 3D-Kobold, automatisches Einsammeln, alle 16 Fotos, Offline-Neustart und ein explizit installiertes Update mit Spielstanderhalt.

# REVIER – Deine Wildnis · Version 0.68

REVIER wird über die [Spielseite](https://thronluemmel-cmyk.github.io/revier-spiel/) im Browser gespielt. Der Android-Download wurde entfernt. Bestehende Browser-Spielstände bleiben am selben Ort gespeichert.

# REVIER – Deine Wildnis · Version 0.67

Die Kartenjagd ist wieder verfügbar: Unter „Ausrüstung“ Waffe und Munition wählen, „Gewehr nehmen“ aktivieren und ein sichtbares Tier antippen. Kurzes Antippen löst einen Schuss aus; Ziehen, langes Halten und Mehrfingergesten schießen nicht. „Gewehr ablegen“, Bauen, Erkunden und Kartenverschieben beenden den Jagdmodus. Trefferflächen, verdeckende Vegetation, Spaziergängerschutz, Jagdzeitwertung, Medaillen und Taler nutzen dieselbe Logik wie bisher. Die 3D-Jagd bleibt zusätzlich verfügbar.

Die neue Kategorie **Prüfungsfragen** enthält zunächst 100 selbst formulierte Übungsfragen, gleichmäßig auf fünf Themenbereiche verteilt. Sie sind ausdrücklich keine amtlichen Originalfragen; der Originalkatalog wird verlinkt. Mehrfachauswahl, Erklärungen und Fehlertraining sind enthalten. Vollständig richtige Prüfungsantworten zahlen in der Jagdhütte jeweils einen Taler. Für den Tagesbonus zählen nun zehn **richtige** Antworten über alle Lernformen hinweg. Fragenbestand und IDs sind für spätere Erweiterungen vorbereitet.

Nach zehn richtigen Antworten im Reviertrainer gibt es einmal pro echtem Kalendertag 10 zusätzliche Taler. Tierbild-Antworten geben weiterhin je 1 Taler, wenn sie richtig sind.

Jeder Hund benötigt eine eigene, für 100 Taler gekaufte und nahe der Jagdhütte aufgestellte Hundehütte. Jede der fünf Rassen ist nur einmal kaufbar. Ein Hund begleitet die Spielfigur, die anderen laufen draußen bei ihren eigenen Hütten. Bestehende Mehrhund-Spielstände behalten ihre Hunde und erhalten die zusätzlich benötigten Hütten ohne erneute Kosten zum Aufstellen.

Alle 24 Pilz-Lernkarten zeigen echte, lokal gespeicherte Pilzfotos mit Vergrößerung und Bildnachweisen. Die Fotos sind im Offline-Paket enthalten. Quellen und Lizenzen: [Pilzfotos](docs/PILZFOTO-NACHWEISE.md).

Die klassische Musik, ihr Generator und alle Musikregler sind entfernt.
Waldgeräusche, Gesamtlautstärke und Waldlautstärke bleiben erhalten; bestehende
Waldklang-Einstellungen werden übernommen.

Die Angel kostet einmalig 100 Taler. Zu Fuß direkt am Ufer unter Aktionen
„Angel auswerfen“ wählen. Eine sichtbare Rute, Schnur und Pose erscheinen;
die Ansicht zeigt die angelnde Figur in Third Person. Jeder Versuch wartet
zufällig 5 Sekunden bis höchstens 2 echte Minuten. Mit einer Wahrscheinlichkeit von 1/15 bleibt der Biss
aus; sonst wird eine der zehn Fischarten gleichverteilt ausgewählt. Dies sind
Spielwahrscheinlichkeiten, keine realen Fangquoten.

Bei einem Biss taucht die Pose ab. Innerhalb von 20 echten Sekunden den
Angler antippen oder „Fisch einholen“ wählen. Anschließend entkommt der Fisch.
Menüs, Hintergrundwechsel und die beschleunigte Spieluhr verlängern das
Zeitfenster nicht. „Angeln beenden“ oder die 3D-Ansicht verlassen holt die
Angel ein. Es wird genau ein Fang pro rechtzeitig eingeholtem Biss gezählt.
Käufe und Fangbuch werden mit dem normalen Spielstand gespeichert/exportiert.

Fischarten: Flussbarsch, Rotauge, Brasse, Karpfen, Hecht, Zander, Schleie,
Rotfeder, Aal und Regenbogenforelle. Die Auswahl typischer Süßwasser-Angelfische
berücksichtigt die Binnengewässer im Spiel und ist keine bundesweite Top-10-
Rangliste. Quellen (13.12.2026):

- https://www.dafv.de/service/zahlen-und-fakten-rund-um-das-angeln
- https://www.av-nds.de/faqs/welche-fischarten-kommen-im-duemmer-duemmer-see-vor

# REVIER – Deine Wildnis · Version 0.62

Eine Hundehütte kostet einmalig 100 Taler. Sie wird auf freiem Land im Umkreis
von höchstens 30 Spielmetern um die Jagdhütte aufgestellt; das Feld davor bleibt
als Eingang frei. Danach sind Dalmatiner, Golden Retriever, Schäferhund,
Labrador und Dackel für je 100 Taler im Reviershop erhältlich.

Alle fünf Hunde können dir gehören. Der erste begleitet dich automatisch;
über „Mitnehmen“ wählst du jeweils genau einen anderen aus. Der Hund läuft
mit beweglichen Beinen und wedelndem Schwanz neben der Spielfigur, wechselt
gelegentlich die Seite und sucht einen Weg um Wasser und Hindernisse.
Während einer Bootsfahrt wartet er an Land. Auf dem Hochsitz bleibt er unten.

Die Hundehütte kann über das Baumenü oder den Shop versetzt werden. Beim
Abreißen der Jagdhütte wird sie eingepackt und später bei der neuen Jagdhütte
aufgestellt. Hundekäufe und Auswahl bleiben dabei erhalten. Alle Käufe,
Standorte und der ausgewählte Begleiter gehören zum normalen Spielstand,
JSON-Export und Offline-Paket. Hunde sind keine jagdbaren Wildtiere.

# REVIER – Deine Wildnis · Version 0.61

Waldwege bleiben im Winter als braune Wege auf der Baukarte und in der
3D-Ansicht sichtbar. Wiese, Wasser und Waldweg haben eigene Vektorsymbole
im Baumenü, auch im Vollbild und offline.

# REVIER – Deine Wildnis · Version 0.58

Neu in 0.58: Die gesamte Zielbeschriftung und das Fadenkreuz leuchten grün,
wenn Jagdzeit und Tageszeit passen. Die Anzeige liest dieselbe Kalenderprüfung
wie die Wertung. Menschen im Gefahrenbereich, Deckung vor der Figur in Third
Person und unzulässige Munition verhindern die grüne Anzeige. Der Text benennt
weiterhin den Grund, sodass die Farbe nicht allein nötig ist. Beim Wegzielen
oder nach einem Treffer wird der grüne Zustand entfernt.

Rehbock, Ricke und Kitz besitzen neue gerundete Modelle mit schmalem Körper,
ausgearbeiteten Ohren und Köpfen, hellem Spiegel, beweglichen Läufen sowie
unterschiedlichem Sommer-/Winterfell. Junge Kitze sind kleiner und zunächst
gefleckt; das Gehörn folgt dem bereits vorhandenen Jahreskalender. Karte und
3D-Welt nutzen dieselben Alters- und Darstellungsmerkmale. In der Jagdansicht
wird neben Rehwild auch die zugehörige Klasse (Rehbock, Ricke, Schmalreh, Kitz)
angezeigt. Wachstum, Fell- und Gehörnwechsel aktualisieren die Darstellung.

Form- und Fellreferenzen: [Bayerische Landesanstalt für Wald und Forstwirtschaft](https://www.lwf.bayern.de/wissenstransfer/forstcastnet/233792/index.php)
und [Deutscher Jagdverband – Kennzeichen des Rehs](https://www.jagdverband.de/zahlen-fakten/tiersteckbriefe/reh-capreolus-capreolus).
Die Modelle sind vereinfachte Spielgrafiken, keine Altersbestimmungshilfe.

Neu in 0.57: Wildschwein, Rotfuchs, Rotwild, Damwild, Dachs, Waschbär und
Biber haben gegenüber 0.56 doppelte Zuwanderungsraten und doppelte
Bestandsziele. Geeigneter Lebensraum wird weiterhin benötigt. Kleine positive
Ziele dieser Arten werden nicht mehr auf null abgerundet. Jede Art behält
nun ihr eigenes Zuwanderungsguthaben, sodass häufige Arten keine gemeinsamen
Ankunftsplätze mehr vor den seltenen Arten verbrauchen. Bereits gespeicherte
Bestände werden nicht rückwirkend verdoppelt; die neuen Raten gelten ab dem
nächsten Spielmonat. Die frühere einmalige Reduktion häufiger Arten wird
nicht wiederholt; Geld, Medaillen und Bauwerke bleiben erhalten.

Quad, Boot, Jagdhütte und Hochsitz besitzen neue detaillierte Vektorsymbole.
Kartenobjekte, Platzierungsschaltflächen, Hütten-Bauwerkzeug und die große
Revierkarte nutzen dieselben Zeichnungen. Fahrtrichtung, Standorte und
Bedienung bleiben erhalten. Die Symbole werden auch offline mitgeliefert.

Neu in 0.56: Auf der Baukarte wird nicht mehr gejagt; Gewehrmodus und
Waffenauswahl sind dort entfernt. Jagd und Waffenwechsel erfolgen in der
3D-Welt. Kleidung bleibt auf der Karte unter Ausrüstung zugänglich.
Die Medaillen mit eigenen Tierköpfen stehen rechts neben der Karte,
der Revierbericht an der bisherigen Medaillenposition. Die Jagdzeitenübersicht
zeigt alle Spielarten und Altersklassen einschließlich aktueller Schon- und
Nachtzeiten aus denselben Regeln wie die Wertung. Fuchs und Wildschwein
haben neue 3D-Modelle und neue Kartengrafiken.

Die Kettensäge kostet einmalig 100 Taler. Zu Fuß einen nahen Baum anvisieren
und unter Aktionen fällen: ein Baum liefert 5 Holz. Geschützte Habitatbäume
bleiben stehen. Das konservative **Spiel-Waldpflegefenster** gilt von Oktober
bis Ende Februar, 07–20 Uhr, außerhalb von Sonn- und NI-Feiertagen. Wie bei
der Jagdprüfung gilt das aktuelle Datum des laufenden Spielkalenders. Die Quellenhinweise
im Shop erklären ausdrücklich, dass das Sommer-Schnittverbot nicht pauschal
für Waldbäume gilt und dass die Lärmschutzzeiten gebietsabhängig sind.

Feuerstellen kosten je 50 Taler und sind mehrfach kaufbar. Jede Stelle wird
auf freiem Land platziert. In der Jagdansicht kann ein nahes Feuer mit einem
Holz für genau 24 Spielstunden entzündet werden, ohne automatisches Nachlegen.
Animation, Rauch und Kartenmarkierungen zeigen die Feuerstellen. Taler und Holz
haben eigene Symbole und gemeinsame Speicher-/Exportunterstützung. Käufe,
Fällungen und Entzünden werden bei Speicherfehlern zurückgenommen.
Der Schussknopf ist 72–78 Pixel hoch; die Zieltaste mit Fadenkreuz sitzt direkt
darüber. Ein pausierendes Aktionsmenü bündelt Fahrzeuge, Hochsitz, Säge,
Feuerstellen und Jagdzeiten, damit die Haupttasten gut erreichbar bleiben.

Neu in 0.55: Brückenecken werden als durchgehend ebene Eckplattformen
erkannt; Geländer bleiben an den Übergängen offen. Tageslicht zwischen
Sonnenaufgang und Sonnenuntergang läuft halb so schnell, Nacht unverändert.
Der Hochsitz kostet 100 Taler, wird auf freiem Land mit einem freien Feld
für die Leiter aufgestellt und kann in der Jagdansicht bestiegen werden.
Auf der Plattform bleibt die Position fest; Kamera und Schussursprung liegen
über den Baumkronen. Jagdwertung, Taler und Passantensperre gelten weiterhin.
Kauf, Standort und Aufenthalt auf dem Hochsitz werden gespeichert/exportiert.

Neu in 0.54: Jäger und Spaziergänger besitzen rundere Köpfe, Gesichtszüge,
strukturierte Kleidung, erkennbare Schuhe und bewegliche Arme und Beine.
Im Reviershop gibt es je drei zusätzliche Oberteile, Hosen, Schuhe, Mützen und
Rucksäcke für je 25 Taler (15 Teile). Die kostenlose Grundausstattung bleibt
verfügbar. Unter Ausrüstung → Kleidung lassen sich gekaufte Teile einzeln
kombinieren; Vorschau und Third Person zeigen die Auswahl einschließlich Rucksack.
Käufe und Auswahl werden gemeinsam mit Geldbörse, Fahrzeugen und Spielstand
gespeichert und exportiert. Fehlgeschlagene Speicherungen nehmen Änderungen zurück.

Neu in 0.53: Das Quad fährt mit 4 Feldern/s, gegenüber 1,8 Feldern/s beim
Rennen zu Fuß (gut 2,2-fach). Zoom und Schleichen drosseln den Motor nicht.
Alle 23 Baumarten besitzen eigene Kronenprofile, strukturierte Rinde und aus
der Nähe einzelne Blatt- oder Nadelformen. Anvisieren zeigt Art und Merkmale.
Winterlaubfall und die kahle Winterlärche bleiben erhalten.
Die zusätzliche Detailstufe wird auf nahe Bäume begrenzt.

Grundlagen der Baummerkmale: [Universität Göttingen](https://www.uni-goettingen.de/de/23630.html),
[Nationalpark Bayerischer Wald](https://www.nationalpark-bayerischer-wald.bayern.de/service/downloads/doc/broschuere/walddynamik_unterrichtsmaterialien.pdf),
[amtliche Bestimmungshilfe](https://www.lwg.bayern.de/mam/cms04/biodiversitaet/dateien/ia_inkl_anlagen_12-2019.pdf).

Neu in 0.52: Waldwege mit Wasser auf zwei gegenüberliegenden Seiten werden
automatisch zu Holzbrücken. Zu Fuß, mit dem Quad und für Spaziergänger liegt
der Weg oben; Boote können darunter hindurchfahren. Angrenzende Waldwegfelder
bilden Rampen. Ein- und Aussteigen im Boot bleibt auf das Ufer beschränkt.
Die Erkennung gilt auch für vorhandene Wege und importierte Spielstände.

Neu in 0.51: Der Zoom-Knopf sitzt rechts unten direkt über dem Spielschuss.
Die Vergrößerung wechselt weiterhin zwischen 1×, 2× und 4×.
Der Passanten-Sperrradius beträgt jetzt 50 statt 100 Spielmeter (5 statt 10 Felder).
Kartenanzeige, Zielbereich und 3D-Schusslinie verwenden denselben Abstand.

Neu in 0.50: Rehwild, Feldhase und Stockente haben 20 % niedrigere Zielbestände
und Zuwanderungsraten. Beim Übernehmen eines alten Spielstands werden ihre
vorhandenen Bestände einmalig um rund 20 % reduziert (auf ganze Tiere gerundet).
Wildschwein, Rotfuchs und Fischotter erhalten 50 % höhere Ziele und Zuwanderungsraten.
Ein Rundungsproblem bei kleinen positiven Zielen ist für diese drei Arten behoben:
bei geeignetem Lebensraum ist mindestens ein Ansiedlungsplatz verfügbar.
Wildschwein braucht dafür mindestens 1 ha zusammenhängenden Wald, der Fuchs
1 ha geeignete Nahrungsfläche; beim Fischotter bleiben mindestens 5 ha
zusammenhängendes Gewässer/Feuchtgebiet und bepflanzte Ufer erforderlich.
Die Änderung erzeugt keine Abschüsse und verändert weder Taler noch Medaillen.
Bestehende seltene Tiere bleiben erhalten; ihre Bestände wachsen über Spielmonate.

Neu in 0.49: Ein besetztes Quad hat einen Schreckradius von 100 Spielmetern
(zu Fuß 50 m, beim Rennen 80 m, beim Schleichen 20 m). Schleichen oder Zoomen
verringert den Motorlärm nicht. Nach dem Absteigen gelten wieder die Fuß-Regeln.
Jeder neu gewertete Abschuss mit **+1 Wertungspunkt** gibt gleichzeitig **5 Reviertaler**.
Schonzeit, Nachtjagdverbot, geschützte Arten, Fehlschüsse und gesperrte Schüsse
bringen keine Jagd-Taler. Die Vergabe folgt genau der bestehenden Punktewertung.
Alte Abschüsse werden beim Update nicht nachträglich ausgezahlt. Jagd-Taler,
Lern-Taler und Fahrzeugkäufe werden gemeinsam im Spielstand gespeichert.

Neu in 0.48: Die Spurensuche und alle acht Detektivfälle verwenden echte,
quellenzugeordnete Spurfotos. 14 fotografisch belegte Arten sind im Quiz aktiv;
Damwild und Steinmarder bleiben in alten Spielständen gültig, erscheinen aber
bis zu einem geeigneten Fotobeleg nicht als neue Fotoaufgabe.
Die Pflanzen- und Gefiederrunden im Memory verwenden ebenfalls echte Fotos:
Blatt/Frucht, Rinde/Baum, Federn/Vogel; beim Schwarzspecht ein Museumspräparat.
Neu: sechs Paare **Rinde & Baum**. Die exakten Zahnformeln bleiben als Text-Lernrunde.
Spurfotos und zuletzt gelöste Fotopaare lassen sich bis 400 % vergrößern.
Kein Foto wird für die Anzeige beschnitten. Urheber, Artzuordnung, Lizenz und
Formatänderung sind direkt am Spiel verlinkt; alle Bilder sind offline gespeichert.
Taler, begonnene Runden und Fahrzeuge bleiben beim Update erhalten.

Seit 0.47: **Revierdetektiv** (acht Fälle mit je drei Hinweisen, 3 Taler pro Lösung)
und **Natur-Memory** (Blätter/Bäume, Federn/Vögel, Gebisse/Tiere, je sechs Paare).
Memory gibt 1 Taler pro richtigem Paar und 3 Bonustaler für eine fehlerfreie Runde.
Angefangene Runden, aufgedeckte Karten und Belohnungen bleiben gespeichert.
Im Shop kostet das **Revier-Quad 150 Taler**. Einmal kaufen, auf freiem Land abstellen,
in der Jagdansicht aufsteigen und mit Knüppel oder WASD fahren. Links/rechts lenkt;
Wasser, Berge, Baumstämme, Hecken, Totholz und Hüttenwände stoppen das Fahrzeug.
Absteigen setzt die Figur auf begehbares Land daneben. Beide Kameraperspektiven,
Kartenmarkierungen, Offlinebetrieb und Spielstandübertragung sind eingebunden.
Fachquellen und Fotolizenzen stehen direkt unter den Spielen.

Die Jagdansicht zeigt Hecken als unregelmäßige Blattbüschel mit sichtbaren Zweigen,
feineren Blättern aus der Nähe und jahreszeitlichen Farben. Die bestehende Deckung
wird separat geprüft, damit die neue Silhouette keine Schüsse durch die Hecke ermöglicht.
Fasanenhähne besitzen jetzt einen runden kupferbraunen Körper, grünlichen Kopf,
rote Gesichtsmaske, hellen Halsring und einen langen, schmal gebänderten Federschwanz.
Hennen haben ein dezentes braunes Federkleid und einen kürzeren Schwanz.
Die beiden Beine bewegen sich weiterhin beim Laufen; die Teile werden für wenige
Grafikaufrufe zusammengefasst. Die vorhandenen Kartenbilder bleiben eingebunden.

Auch im integrierten **Jagdscheintrainer** zahlen richtig angeklickte Tier-Bildantworten
jetzt jeweils **einen Reviertaler** in dieselbe Geldbörse ein. Das gilt auch für Tierfragen
in gemischten Runden, Merkliste und Fehlertraining. Ein richtig gewähltes Tier mit
Merkmal-Tipp bleibt eine richtige Tierantwort; die Lernstufe wird weiterhin getrennt bewertet.
Der Talerstand steht im Kopf des Lernfensters, die Gutschrift bei der Lösung.
Mehrfaches Tippen, Vergleichen oder Wiederöffnen derselben beantworteten Frage
zahlt keinen zweiten Taler. Neue Aufgaben können wieder einen Taler geben.
Bei einem Speicherfehler wird die Gutschrift zurückgenommen und kann bei derselben
Lösung mit **Gutschrift erneut versuchen** wiederholt werden. Importierte alte Lernstatistiken
werden nicht nachträglich in Taler umgerechnet. Die separat geöffnete Lern-App bleibt eigenständig.
Die neuen Lern-Taler und ihre Vergabesperre gehören zum normalen Revier-Spielstand.

In der **Jagdhütte** findest du jetzt neben dem vollständigen Jagdscheintrainer:

- **Spurensuche**: 16 Arten mit schematischen Trittbildern und vier Tierfotos mit Namen zur Auswahl.
- **Nester & Eier**: 16 Vogelarten mit Beispielgelegen, Eierfarbe, Eierzahl und Nestumgebung. Die Inhalte orientieren sich an Fachgebiet 1 der niedersächsischen Jägerprüfung; Beispielzahlen sind keine unveränderlichen Artmerkmale.
- **Reviershop** und **Geldbörse**: Jede richtig beantwortete Aufgabe zahlt genau einmal einen Reviertaler. Falsche Antworten kosten keine Taler. Ein Boot kostet **50 Reviertaler** und lässt sich nur einmal kaufen.

24 Pilzarten wachsen automatisch in passenden Lebensräumen und Spielmonaten:
12 Speisepilze, 8 Giftpilze und 4 ungenießbare Arten. Dazu gehören unter anderem
Birkenpilz, Espen-Rotkappe, Parasol, Krause Glucke, Schopf-Tintling, Pantherpilz,
Karbol-Champignon, Grünblättriger Schwefelkopf, Gallenröhrling und Zunderschwamm.
Nach der Antwort zeigt die Lernkarte ausdrücklich die Einstufung als Speisepilz, giftig
oder ungenießbar. Giftige und ungenießbare Arten werden beide mit **Nicht essen** beantwortet.
In der Jagdansicht nahe an einen Pilz gehen und **Sammeln** antippen.
Die Lernkarte zeigt Namen und Merkmale und fragt nach der Einstufung als Speisepilz.
Auch hier gibt eine richtige Antwort einen Taler. Ein beantworteter Fund wird ins Pilzfundbuch
aufgenommen und verschwindet für diesen Spielmonat; neue Funde erscheinen saisonal.
Die Karten sind Lernmaterial, keine Bestimmungshilfe zur Freigabe echter Pilzmahlzeiten.
Fachquellen und Lizenzen der bereits vorhandenen Tierfotos stehen in jeder Lernkarte.
Die Spur-, Nest- und Pilzzeichnungen sind eigene, ausdrücklich schematische Illustrationen.

Nach dem Kauf kannst du das Boot auf der Revierkarte auf ein Wasserfeld direkt neben
begehbarem Land setzen. Alternativ in der Jagdansicht direkt am Ufer **Boot einsetzen** wählen.
Vom Land neben dem Boot **Einsteigen** antippen und mit derselben Steuerung über das Wasser fahren.
**Aussteigen** wird nur bei angrenzendem begehbarem Land aktiv; mitten auf dem Wasser bleibt
es gesperrt. Die Bootshülle kollidiert mit Land. Unter dem Boot lässt sich kein Wasserfeld
übermalen. Das Boot ist auch auf der großen Revierkarte markiert.

Taler, Lernstatistik, Pilzfundbuch, Boot und ein belegtes Boot bleiben im Spielstand erhalten.
Sie werden auch mit dem normalen JSON-Export/-Import und der Geräteübertragung mitgenommen.
Die neuen Lernspiele inklusive ihrer 30 Tierbilder funktionieren nach vollständiger
App-Vorbereitung offline. Dialoge pausieren Bewegung und Spielzeit.
Das Update wird wie bisher erst mit **Update installieren** aktiviert.

**Jagen gehen** öffnet dein vorhandenes Revier. In der Jagdansicht kannst du jederzeit
mit **Zu Third Person** und **Zu First Person** zwischen beiden Perspektiven wechseln.
First Person zeigt die Sicht aus Augenhöhe, Third Person die eigene animierte Figur von hinten
über die Schulter. Position, Blickrichtung, Zoom und Joystick-Auswahl bleiben beim Wechsel erhalten.
Die gewählte Perspektive wird auf dem Gerät gespeichert, auch nach erneutem Öffnen und offline.
Landschaft, Bäume, Gewässer und Tiere stammen aus demselben Spielstand wie die Karte.

Die Verfolgerkamera rückt vor Bäumen, Felsen und Hüttenwänden näher an die Figur heran;
bei sehr wenig Platz wird die eigene Figur ausgeblendet. In Third Person wird die Schusslinie
zusätzlich von der Figur zum anvisierten Punkt geprüft. Ein Blick der Kamera über ein Hindernis
ermöglicht dadurch keinen Spielschuss durch die Deckung.
Beide Joystick-Modi, 1×/2×/4×-Zoom und die Jagdhütte mit Lerntrainer funktionieren in beiden Ansichten.

## Revierkarte beim Jagen

Die Mini-Map links oben antippen oder anklicken, um die gesamte Revierkarte groß zu öffnen.
Der blaue Pfeil zeigt deinen tatsächlichen Standort und die Blickrichtung in beiden Perspektiven.
Die Jagdhütte ist mit einem Hüttensymbol markiert. Norden bleibt oben; Legende, Feldkoordinaten
und ein 100-Meter-Raster helfen bei der Orientierung. Die Karte passt sich an Hochformat,
Querformat und den Vollbildmodus an und funktioniert auch offline.
Mit **Schließen ×** oder Escape kehrst du zur Mini-Map und derselben Jagdansicht zurück.
Während die große Karte geöffnet ist, pausieren Bewegung und Spielzeit.
Position, Perspektive, Zoom und Joystick-Modus bleiben erhalten; die Karte bearbeitet das Revier nicht.

## Einhändig steuern und Jagdschein lernen

In der Jagdansicht kannst du unter **Steuerknüppel** jederzeit auswählen:

- **Einhändig · drehen:** Links/Rechts dreht deine Blickrichtung um volle 360 Grad.
  Oben/Unten bewegt dich vorwärts/rückwärts; schräg halten lässt dich in Kurven laufen.
- **Klassisch · seitwärts:** Links/Rechts bewegt dich seitlich, ohne die Blickrichtung zu drehen.
  Oben/Unten bewegt dich vorwärts/rückwärts. Umsehen geht durch Ziehen in der Szene.

Die Auswahl bleibt auf dem Gerät gespeichert, auch nach erneutem Öffnen der App.
Beim Wechsel stoppt die Bewegung. Eine kleine Neutralzone verhindert unbeabsichtigte Eingaben.
Mit Zoom wird die Drehung feiner. Ziehen zum Zielen sowie WASD/Pfeiltasten bleiben erhalten.

**Jagdhütte → Jagdschein lernen** öffnet den wiedergefundenen Reviertrainer Niedersachsen V4
innerhalb des Spiels. Enthalten sind 176 Tierarten, 98 Pflanzenarten, 20 Tier- und 24 Pflanzengruppen,
43 Zahnformeln, 176 Jahreslaufprofile und alle 404 Lernfotos samt Quellen und Bildnachweisen.
Die Originalfunktionen umfassen Bildquiz, Wissenstraining, Zahnformeleingabe, Wildkalender,
Vergleich und Fehlerwiederholung. **Zurück zur Jagdhütte** kehrt zum pausierten Spiel zurück.
Der Lernstand bleibt lokal gespeichert; eine Sicherung aus der früheren eigenständigen App
kann unter **App & Offline → Sicherung einlesen** übernommen werden.
Das Offline-Fotopaket wird dort bei Bedarf heruntergeladen; Spielupdates laden nur die
Programmdateien automatisch vor. Lern- und Revierstand bleiben getrennt gespeichert.

## Jagdansicht und Bauwerkzeug

Die Jagdansicht zeigt die kleine Revierkarte links und die Spielinfos mit Datum, Uhrzeit
und Tasten rechts. Beide Bereiche teilen sich ein responsives Raster; auch beim Umbruch
im Hochformat und im Vollbild bleibt **Zurück zum Revier** sichtbar und bedienbar.
Das Hütten-Bauwerkzeug hat ein eigenes Hüttenmotiv mit Dach, Tür und Fenstern,
auch in der kompakten Vollbild-Werkzeugleiste.

## Jagdhütte und Logo

Das freigegebene Hirschlogo steht im Spiel und dient als App-Symbol (iOS, Android und PWA).
Behält iOS bei einer bestehenden Verknüpfung das alte Symbol, die Verknüpfung erneut über Safari
zum Home-Bildschirm hinzufügen. Keine Website-Daten löschen: darin liegt der Spielstand.

Unter den Bauwerkzeugen **Jagdhütte bauen** wählen und auf freies Land tippen.
Das Feld direkt unterhalb muss ebenfalls frei sein; dort liegt der Eingang.
Pro Revier ist genau eine Hütte möglich. Nach dem Bau verschwindet das Bauwerkzeug.
Unter Simulation kann die Hütte nach Bestätigung abgerissen und anschließend anderswo gebaut werden.
Ein Kartentipp auf die Hütte oder das Hineinlaufen durch den Eingang in der Jagdansicht öffnet
das Hüttenfenster mit Jagdschein-Trainer. Weitere Hüttenfunktionen folgen später.
Wände blockieren die Bewegung und Sicht; der Eingang bleibt begehbar.
Hütte und Zugang bleiben beim Malen und beim natürlichen Baumwuchs geschützt.
Speichern, Export/Import, Geräteübertragung und Sicherungen nehmen die Hütte mit;
alte Spielstände ohne Hütte bleiben kompatibel.

## Wasser und Felsen

Gewässer haben eine zusammenhängende blaue Oberfläche mit langsam bewegten Wellen und
Lichtreflexen. Helle Sandkanten, Schaumlinien und kleine Steine
markieren den Übergang zum Land. Unregelmäßige, gedrehte Felsbrocken ersetzen die Würfel,
mit mehreren Größen, Schattierungen und einzelnen Moospolstern.
Die sichtbare Felsgeometrie wird auch für die Sicht- und Trefferprüfung verwendet.
Die bisherigen Wasser-/Bergfelder bleiben für Bewegung gesperrt.
`npm run test:graphics` prüft Wasserbewegung bei eingefrorener Spielzeit, Shader-Kompilierung
und erneuten Eintritt in die Jagdansicht. Die bisherigen Browserprüfungen prüfen weiterhin
verdeckte Ziele hinter Felsen.

## Waldgrafik, Uhr und Nachtjagd

Gräser haben Halme und Blätter, Blumen mehrteilige Blüten, Feuchtflächen Schilf und
Totholz runde Stämme mit Schnittflächen, Ästen, Moos und Pilzen. Die Details werden
als gemeinsame instanzierte Geometrien dargestellt. Dekorative Halme blockieren keine Schüsse.

Oben links in der Jagdansicht stehen Datum, Uhrzeit und das Nachtzeitfenster.
Seit Version 0.70 läuft der Kalender ab dem Startjahr 2026 von Tag zu Tag weiter. Uhrzeit, Sonnenzeiten und Sägeprüfung verwenden denselben aktuellen Spieltag; Monats- und Jahreswechsel erfolgen automatisch.
Sonnenauf- und -untergang werden offline mit SunCalc 1.9.0 für Hannover (52.3759 N, 9.732 E)
und Europe/Berlin einschließlich Sommerzeit berechnet. Das sind Referenzwerte der fiktiven Karte,
keine Sonnenzeiten eines real vermessenen Jagdreviers.

Die Wertung verlangt jetzt sowohl eine offene saisonale Jagdzeit als auch eine zulässige Tageszeit.
§ 19 Abs. 1 Nr. 4 BJagdG verbietet grundsätzlich Nachtabschüsse von Schalenwild außer Schwarzwild
und von Federwild (gesetzliche Ausnahmen betreffen weitere, hier nicht angebotene Vogelarten).
Nachtzeit: 90 Minuten nach Sonnenuntergang bis 90 Minuten vor Sonnenaufgang.
Für die angebotenen Arten sind nachts Reh-, Rot-, Damwild, Fasan und Stockente ausgeschlossen.
Schwarzwild, Fuchs, Dachs, Waschbär und Feldhase fallen nicht unter dieses Nachtjagdverbot;
Schonzeit, Artenschutz, Elterntierschutz und andere Voraussetzungen bleiben eigenständig.
Arten ohne reguläre Jagdzeit bleiben in der Wertung ausgeschlossen.

Niedersachsen ermöglicht behördliche Nachtjagdausnahmen für Rot- und Damwild (§ 24 Abs. 9 NJagdG).
Einzelfallgenehmigungen werden im Spiel nicht angenommen. Vorschriften zur Nachtzieltechnik sind
keine pauschale Nachtjagd-Freigabe; entsprechende Geräte werden hier nicht simuliert.
Geprüft am 12.12.2026 anhand [§ 19 BJagdG](https://www.gesetze-im-internet.de/bjagdg/__19.html),
[NJagdG, Fassung ab 26.06.2026](https://www.ml.niedersachsen.de/download/137418/Konsolidierte_Fassung_des_Niedersaechsischen_Jagdgesetzes_ab_26._Juni_2026_.pdf)
und [DVO-NJagdG, Stand 05.10.2026](https://www.ml.niedersachsen.de/download/179303/Verordnung_zur_Durchfuehrung_des_NJagdG_zuletzt_geaendert_durch_Verordnung_vom_5._Oktober_2026_Nds._GVBl._Nr._84_.pdf).

## Medaillen und Beispielkarte

- Je bejagbarer Wildart: **Bronze ab 5**, **Silber ab 15**, **Gold ab 30** Wertungspunkten.
- Ein tatsächlicher Abschuss bei passender Jagdzeit und Tageszeit zählt **+1**, bei Schonzeit oder Nachtjagdverbot **−1**.
  Die Prüfung berücksichtigt dieselbe Art, Altersklasse, Geschlecht und denselben Spielmonat wie die bisherige Jagdauswertung.
- Abzüge können Punkte unter null und eine Medaille wieder unter ihre Grenze bringen.
  Arten ohne reguläre Jagdzeit geben keine Medaillen, ihre Fehlabschüsse zählen als Abzug in der Gesamtwertung.
- Die Abschussliste bleibt die tatsächliche Zahl entnommener Tiere. Medaillen beruhen auf einer separaten Nettowertung.
  Die Wertung beginnt mit diesem Update: ältere Abschüsse haben keine gespeicherten Jagdzeitdaten und werden nicht rückwirkend angerechnet.
- Wertung und Medaillen gehören zum jeweiligen Spielstand und bleiben bei Speichern, Export/Import und Geräteübertragung erhalten.
- Auf einer leeren Karte erscheint die Wahl **Beispielkarte auswählen** / **Leer beginnen**.
  Später ist die Beispielkarte unter **Simulation** erreichbar.
- Das **Mischrevier am Waldsee** gestaltet exakt **6.742 von 44.944 Feldern** (gerundet 15 %).
  Wald, See, Uferzone, Wege, Hecken, Blumenwiesen und Acker bilden ein direkt nutzbares Revier.
  Es beginnt im September mit durch das vorhandene Habitatmodell begrenzten Tierbeständen und leerer Wertung.
- Vor dem Ersetzen wird der aktuelle Spielstand lokal gesichert. Ohne erfolgreiche Sicherung wird nichts ersetzt.
  **Vorheriges Revier wiederherstellen** bringt Landschaft und Wertung zurück. Beim Ersetzen eines gestalteten Reviers erscheint eine Bestätigung.

## Pirsch und Bedienung

- Umsehen und Schießen funktionieren mit zwei gleichzeitig aufgelegten Fingern.
  Die Schießtaste reagiert beim Berühren; der Blickfinger muss vorher nicht losgelassen werden.
- **Schleichen** (Taste **C** am Computer) schaltet langsames Annähern ein und aus.
  Spielgrenzen: normales Gehen ca. 50 m, Rennen ca. 80 m, Schleichen ca. 20 m.
  Auch beim Schleichen flieht Wild, wenn du diese kleinere Grenze unterschreitest.
- Aufgescheuchtes Wild läuft von dir weg und verschwindet aus der Nähe. Eine Flucht
  zählt nicht als Abschuss und verringert den Bestand nicht. Am Revierrand wird das Tier
  wieder auf einen möglichst weit entfernten passenden Lebensraum verteilt.
- Baumformen folgen der gespeicherten Art: runde verzweigte Laubkronen, weiße Birkenrinde,
  hohe ausladende Kiefernkronen und gestufte Fichten-/Tannenkronen mit unterschiedlichen Details.
  Lärchen verlieren im Winter ihre Nadeln. Ein anvisierter Baum zeigt seinen Artnamen.

Die Entdeckungsabstände und das Fluchtverhalten sind Spielregeln, keine wildbiologischen Angaben.

## Einstieg und Zielen

- Der Einstieg liegt bei jedem Öffnen in der **Mitte des gerade sichtbaren Kartenausschnitts**.
  Eine frühere Jagdposition hat keinen Vorrang. Verschiebe zuerst die Karte zum gewünschten Bereich.
- Ist der Mittelpunkt Wasser, Fels oder ein Baumstamm, wird der nächste begehbare Punkt gewählt.
- Beim Verlassen bleibt die Karte auf deiner zuletzt erreichten Position zentriert.
- iPad/iPhone: links mit dem Joystick laufen; rechts auf der Landschaft wischen, um dich umzusehen.
  Links wischen dreht nach links, rechts wischen nach rechts. Beide Finger können gleichzeitig arbeiten.
- **Zoom 1× / 2× / 4×** schaltet die Vergrößerung durch. Beim Zoomen bewegt sich der Blick feiner.
  Der Zoom vergrößert um dasselbe Fadenkreuz und versetzt die Kamera nicht.
- Der separate **Zielen**-Button entfällt. Am Computer ändert auch das Mausrad den Zoom.
- Computer: WASD/Pfeiltasten laufen, Ziehen dreht den Blick, Umschalt läuft schneller.
- **Ansprechen** zeigt Art und Lernhinweis. **Spielschuss** oder Leertaste nutzt die bisherige Jagdauswertung.
  **Ausrüstung** öffnet die Waffen-/Munitionsauswahl. **Zurück zur Karte** oder Escape beendet den Jagdmodus.
- Wasser, Berge und Baumstämme begrenzen das Laufen. Bäume und Hügel verdecken Tiere.
- Sichtbare Teile eines Tieres lassen sich über niedrige Büsche und neben Hindernissen treffen.
  Die Trefferprüfung berücksichtigt den kleinen Bereich innerhalb des Fadenkreuzes. Jede Sichtlinie
  endet am ersten sichtbaren Hindernis; vollständig verdeckte Tiere werden nicht getroffen.
- Spaziergänger an der Figur, am Ziel und entlang der Schusslinie blockieren den Spielschuss.

Das ist eine stilisierte Spielansicht: Größen, Laufgeschwindigkeit und sichtbare Entfernungen sind vereinfacht.
Bis zu 80 nahe Tiere werden gleichzeitig in 3D dargestellt; die Revierbestände gelten weiterhin für die ganze Karte.
Die bestehende Jagdzeit-/Munitionsauswertung wurde übernommen; ihre Rechtsinhalte wurden mit diesem Update nicht neu geprüft.

## App und Updates

Online über HTTPS öffnen. Auf iPad/iPhone in Safari: **Teilen → Zum Home-Bildschirm**.
Das Spiel startet dann als eigenständige Web-App. Die 3D-Ansicht nutzt eine feste Bildschirmansicht,
die keine native Browser-Vollbildfreigabe benötigt.

Beim Öffnen und bei der Rückkehr zur App wird nach neuen Versionen gesucht.
Ein fertiges Update erscheint oben als **Update installieren**. Erst der Klick speichert den
Spielstand, aktiviert die neue Version und lädt das Spiel neu. Scheitert das Speichern,
bleibt die Installation gesperrt und die Exportfunktion auf der Karte verfügbar.
Unter **Spielmodus → Nach Updates suchen** kann man die Prüfung selbst starten.

Version 0.30 hatte noch keinen Update-Dienst: Nach dieser Veröffentlichung die bestehende
Verknüpfung einmal online neu öffnen/neu laden. Ab 0.31 stehen die Update-Funktionen bereit.
Spielstände verwenden weiterhin denselben Browserspeicherschlüssel `revier-wildnis-v02`.
Beim Wechsel von Domain oder Browser müssen sie weiterhin exportiert/importiert werden.

Nach vollständiger Erstinstallation funktionieren Karte und 3D offline. Lernbilder stehen
offline zur Verfügung, nachdem sie einmal geöffnet wurden. Geräteübertragung benötigt Internet.
Unvollständige Downloads aktivieren kein Update. Der Update-Dienst ist auf den jeweiligen
Projekt-Unterpfad beschränkt und löscht keine Spielstände.

## Entwicklung und Prüfung

Das Spiel läuft ohne Build und ohne externes CDN. Die lokale 3D-Bibliothek Three.js 0.180.0
liegt mit MIT-Lizenz unter `assets/vendor/`.

```sh
python3 -m http.server 8000
npm install
npm test
npx playwright install chromium
npm run test:browser
npm run test:learning
npm run test:perspective
npm run test:map
npm run test:adventure
npm run test:expansion
npm run test:trainer-rewards
```

Die Lernprüfung kontrolliert beide Touch-Steuerungen einschließlich gespeicherter Auswahl und Wechsel,
Zahnformeleingabe, Wildkalender, Lernstandsicherung, alle 404 Offline-Fotos sowie die Rückkehr
vom Lernfenster zur Karte und zur 3D-Jagdhütte im Vollbild.

Die Browserprüfungen decken Beispielkartenauswahl, Vorschau ohne Änderung, Bestandsinitialisierung,
Medaille und Abzug, Sicherung und Wiederherstellung, Speicherfehler, Wertungsexport/-import sowie Schießen mit einem zweiten aufgelegten Finger, fortgesetztes Umsehen,
Schleichen und Flucht ohne Bestandsverlust sowie den GitHub-Pages-Unterpfad und einen 3D-Treffer mit Speicherung,
Spaziergängerschutz, First-Person-Augenposition, 1×/2×/4×-Zoom, Wischrichtung,
gleichzeitiges Touch-Laufen und Drehen, Einstieg nach Verschieben der echten Karte,
Update 0.37 → 0.38 mit manueller Freigabe, fehlgeschlagenes Speichern, unvollständiges Update
und Offline-Start ab. Touch wird in Chromium emuliert; ein echter iPad-/Safari-Test steht aus.

Für ein Release müssen die Versionsnummern in `sw.js`, `assets/app-update.js`, `index.html`
und `package.json` gemeinsam erhöht werden. Neue notwendige App-Dateien in `FILES` in `sw.js`
aufnehmen. Der Offline-Speicher behält die aktuelle und eine vorherige Version.

## Frühere Versionen

# REVIER – Deine Wildnis · Wildtierwelt 0.11.1

Neu in 0.11.1: anklickbarer Wächterkaste-Werbebanner unter dem Spiel mit „Sponsored by WKST.shop“.

Kleinere Karte, leerer Start, 14 lebensraumabhängige Tierarten und Bestandsaufträge mit Zielvisier und Lernkartenfenster. Die zehn neuen Tierarten haben eigene Spielbilder. Alle Tiere werden ausschließlich oberhalb der Karte angezeigt.

- **Start:** Ordner vollständig entpacken und index.html öffnen; alternativ auf GitHub Pages hochladen.
- **GitHub:** [UPLOAD.md](UPLOAD.md) erklärt die Upload-Schritte mit maximal 80 Dateien je Ordner.
- **Spiel:** [docs/UPDATE-0.11.md](docs/UPDATE-0.11.md) erklärt Lebensräume, Tiere, Bestandswarnungen und das Speichern.
- **Lernkarten:** [docs/LERNKARTEN.md](docs/LERNKARTEN.md), mit 136 Karten und 190 Bildern.
- **Musik:** [docs/WALDKLANG.md](docs/WALDKLANG.md).
- **Bildrechte:** [docs/BILDNACHWEISE.md](docs/BILDNACHWEISE.md).

Neue Landschaften starten ohne Tiere und Bäume. Vorhandene Spielstände bleiben erhalten; **Neue Landschaft** beginnt leer. Die Karte umfasst 212 × 212 Felder, rund 50 % der bisherigen Fläche. Speicherung vorerst lokal im Browser, zusätzlich Export/Import; keine Servernummer.

## Frühere Versionen und Grafikherstellung


## Neu in 0.10

Alle 136 Artenkarten haben Bilder. Insgesamt 190 lokale Abbildungen: 136 Artansichten und 54 Zusatzbilder mit Pflanzenmerkmalen, Trittsiegeln, Fraßspuren und Kopfschmuck. 18 Tierarten haben eigene Spurenbilder. Alle Bilder lassen sich vergrößern. Im Karteneditor kannst du eigene Bilder hinzufügen, entfernen und beschriften; Export/Import enthält auch die eigenen Bilder. Musik und Waldgeräusche aus 0.9 bleiben enthalten. Bedienung: [docs/LERNKARTEN.md](docs/LERNKARTEN.md). Bildrechte: [docs/BILDNACHWEISE.md](docs/BILDNACHWEISE.md).

## Neu in 0.9

Eigene ruhige Musik im klassischen Stil und synthetische Waldgeräusche. Beide Spuren sind standardmäßig eingeschaltet und einzeln abschaltbar. Musik-, Wald- und Gesamtlautstärke können getrennt eingestellt werden. Der Ton startet nach der ersten Bedienung oder über **Ton starten**; Einstellungen bleiben auf dem Gerät gespeichert. Details: [docs/WALDKLANG.md](docs/WALDKLANG.md).

## Neu in 0.8

136 ausgearbeitete Artenkarten mit Suche und sieben Kategorien. Unter **Spielmodus → Lernkarten-Einstellungen** lassen sich Karten einzeln oder zusammen aktivieren/deaktivieren sowie Namen, Lerntexte und Quellen bearbeiten. Eigene Texte bleiben nach dem Neuladen erhalten. Export/Import sichert die Lernkarteneinstellungen separat vom Landschaftsspielstand.

Die genaue Bedienung und der Umfang stehen in [docs/LERNKARTEN.md](docs/LERNKARTEN.md). Alle Dateien des Ordners gemeinsam verwenden; die Bilder aus 0.7 sind enthalten.

Statisches 2D-Browserspiel für GitHub Pages. Kein Backend, keine Installation von Node oder PHP nötig.

## Online stellen mit GitHub Pages

1. Kostenlos bei https://github.com anmelden.
2. Rechts oben **+ → New repository** wählen, Namen `revier-spiel` vergeben, **Public** auswählen und **Create repository** klicken.
3. Auf der Repository-Seite **Add file → Upload files** klicken.
4. **Den INHALT dieses entpackten Ordners** hochladen: `index.html`, `assets/` und optional `README.md`. Wichtig: `index.html` muss im Stammverzeichnis des Repositorys liegen, nicht in einem Unterordner.
5. Mit **Commit changes** bestätigen.
6. **Settings → Pages → Build and deployment → Source: Deploy from a branch** einstellen, **Branch: main**, Ordner **/(root)** wählen und **Save** klicken.
7. Nach der Bereitstellung wird die Spieladresse unter **Settings → Pages** angezeigt, normalerweise `https://BENUTZERNAME.github.io/revier-spiel/`.
8. Diese URL in Shopify als externen Menülink hinterlegen (je nach Shopify-Oberfläche unter **Inhalt → Menüs** oder **Onlineshop → Navigation**).

## Lokal testen

`index.html` im Browser öffnen. Falls der Browser lokale Dateien einschränkt, in diesem Ordner `python3 -m http.server 8000` ausführen und `http://localhost:8000` öffnen.

## Spielen

- 300 × 300 Felder, Zoom und Verschieben.
- Landschaft malen, Monate/Jahre fortschalten, Tiere beobachten.
- Jagdschein-Lernmodus abschaltbar (Kindermodus).
- Spielstände werden im Browser gespeichert; Export/Import als JSON möglich.

## Hinweise

- Spielstände sind pro Browser und Domain gespeichert. Ein Umzug von WordPress zu GitHub Pages übernimmt sie nicht automatisch: auf der alten Seite exportieren und auf der neuen importieren.
- Das Wildtiermodell und die Lerninhalte sind ein Prototyp und ersetzen keine offiziellen Jagdschein-Lernunterlagen.
- GitHub Pages ist für öffentlich erreichbare statische Dateien; keine Geheimnisse oder Zugangsdaten hochladen.


## Grafik-Update 0.6
Die Karte verwendet nun zusätzliche deterministische 2D-Naturdetails (Gras, Blüten, Bodenstrukturen, Wasserreflexe, Wege, Schneeakzente). Keine externen Bilddateien erforderlich. Die 300×300-Welt bleibt bearbeitbar und auf GitHub Pages hostbar. Die Grafik ist stilisiert und kein fotorealistisches 3D-Spiel.


## Grafikedition 0.7
- 16 KI-erzeugte Bildmotive in zwei transparenten Grafikdateien: 12 Naturmotive und 4 Wildtiere.
- Eiche, Birke, Fichte, Herbstlaub und Winterbäume; Hecken, Totholz mit Pilzen, Blumen, Schilf, Felsen und Getreide.
- Rehbock, Feldhase, Rotfuchs und Wildschwein als bewegte Bildfiguren (noch keine einzelnen Laufphasen).
- Tiefensortierung der Objekte, zwischengespeicherter Boden, neue Werkzeugbilder und mobile Kartenansicht vor den Werkzeugen.
- Vorhandenes Speicherformat und 300×300-Welt bleiben erhalten. Die Grafikdateien müssen im Ordner assets/art mit hochgeladen werden.
- Fuchs und Wildschwein dienen wie zuvor als illustrative Beobachtungen; eigene Populationsmodelle gibt es weiterhin nur für Reh und Hase.
- Technische Prüfung: JavaScript-Syntax, Canvas-Rendering mit geladenen Bildern, Monatswechsel, Zoom, Malen, Speichern/Laden, Kindermodus. Kein vollständiger Browser-/iPhone-Test in dieser Umgebung möglich.

## Bildherstellung
Erstellt mit der integrierten Bildgenerierung. Dateien: assets/art/woodland.png und assets/art/wildlife.png.
Prompt Natur: Transparentes 4×3-Spriteatlas, naturalistisch handgemalte 2D-Spielgrafik in leicht erhöhter Dreiviertelansicht; grüne Eiche, Fichte, Herbsteiche, Wintereiche, Hecke, moosiger Baumstamm mit Pilzen, Wiesenblumen, Schilf, Felsen, Birke, Schneefichte, Getreide; isolierte vollständige Motive ohne Text.
Prompt Wildtiere: Transparentes 2×2-Spriteatlas; Rehbock mit kurzem Gehörn, Feldhase, Rotfuchs und Wildschwein; vollständige Körper, Blick nach rechts, leicht erhöhte Dreiviertelansicht, naturalistische Fellzeichnung, gleiche Beleuchtung, ohne Text und Landschaft.
