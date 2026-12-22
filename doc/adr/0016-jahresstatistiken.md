# ADR 0016: Jahresstatistiken

- Status: Umgesetzt und lokal geprüft (Tests, Build, Sichtprüfung im Browser).
- Regelstand: Es gelten die [Vorrang- und Abschlussregeln](README.md).
  Die Zahlen unten sind ein Snapshot des lokalen Datenstands vom 2026-12-21,
  keine festgeschriebenen Produktionswerte.
- Datum: 2026-12-21.
- Ergänzt [ADR 0005](0005-wiederverwendbare-widgets-und-komponenten.md),
  [ADR 0009](0009-offlinefaehige-web-app-fuer-iphone.md),
  [ADR 0011](0011-agentenlesbare-inhalte-und-maschinenlesbare-zugaenge.md) und
  [ADR 0014](0014-spielestatistiken-fuer-re-play.md).
- Umfang: Statistik-Startseite `statistik/` und je eine Unterseite
  `statistik/<Jahr>/` für Videos, Laufzeit, Kategorien, Monate und die
  Top 10 der re.play-Spiele.

## Kontext

ADR 0014 beschreibt den Spielekatalog nach Erscheinungsjahr, Genre und
Publisher. Es fehlt eine zeitliche Sicht auf den Kanal selbst: Wie viele
Videos mit welcher Laufzeit erscheinen pro Jahr, wie verteilen sie sich auf
die Kategorien der Website, und welche Spiele prägten welches Jahr?

## Untersuchung des Bestands

Grundlage ist `loadContentData("./cache", …)`; die Auswertung verwendet nur
das gemeinsame Inhaltsmodell. 2.200 öffentliche Videos mit
Veröffentlichungsdatum aus den Jahren 2015 bis 2026:

| Jahr | Videos | Laufzeit (ca.) | Jahr | Videos | Laufzeit (ca.) |
|---|---:|---:|---|---:|---:|
| 2015 | 73 | 17 h | 2021 | 217 | 216 h |
| 2016 | 220 | 60 h | 2022 | 215 | 201 h |
| 2017 | 192 | 63 h | 2023 | 205 | 247 h |
| 2018 | 193 | 152 h | 2024 | 191 | 217 h |
| 2019 | 157 | 154 h | 2025 | 178 | 212 h |
| 2020 | 144 | 158 h | 2026 | 215 | 269 h |

Kategorien und Überschneidungen: Ein Video kann zu einem Bereich
(re.ware, Projekte, Interviews, re.consider, Sonstiges), zu Blätterabenden
und zu Spielen gehören. Im Bestand haben nur 13 Videos sowohl einen Bereich
als auch ein Spiel. Damit die Summen stimmen, zählt jedes Video genau einer
Kategorie.

Weitere Auswertungen mit klarem Nutzen und ausschließlich belegten Daten:
Videos je Monat (Rhythmus des Jahres), durchschnittliche und längste
Videolänge, Anzahl der Spiele mit Videos im Jahr, Spiele, die im Jahr ihr
erstes Video erhielten, und die Kennzeichnung laufender Reihen.
Im untersuchten Datenstand lagen Aufrufe, Likes und Kommentare nicht im Cache.
Inzwischen ergänzt der YouTube-Workflow Aufrufzahlen und Abrufzeitpunkte;
Likes und Kommentare werden weiterhin nicht ausgewertet.

## Entscheidung

### 1. Routen und Seiten

- `statistik/`: Kennzahlen, Diagramme „Videos pro Jahr“ und „Videolaufzeit
  pro Jahr“, Jahrestabelle, Kategorien insgesamt als Tabelle und Matrix
  Kategorie × Jahr sowie Aufrufe und Anzahl der Abschlussgespräche und
  Fazits nach Veröffentlichungsjahr.
- `statistik/<Jahr>/`: eine Seite für jedes Jahr mit mindestens einem Video.
  Kennzahlen einschließlich Gesamtaufrufen, Kategorien (Anzahl und Laufzeit als Diagramme),
  Videos und Gesamtaufrufe je Veröffentlichungsmonat, Top 10 re.play-Spiele,
  neue Spiele, Abschlussgespräche und Fazits sowie die längsten Videos.
- Navigation: Jahresleiste auf allen Statistikseiten, kurzer Textlink zur
  Jahresstatistik unter den Themen auf der Startseite, Eintrag in `llms.txt`. Die Hauptnavigation bleibt
  unverändert. Markdown-Fassungen und Sitemap entstehen wie bei allen Seiten.
- Jahreslinks in Diagrammen und Tabellen führen auf den passenden Abschnitt
  der jeweiligen Jahresseite. Dort bietet eine lokale Navigation Sprungziele
  zu den vorhandenen Abschnitten; die Offline-App unterstützt dieselben Ziele.
- Die Offline-App erhält dieselben Routen über das gemeinsame Widget; der
  Test „alle öffentlichen Inhaltsrouten haben eine lokale App-Ansicht“ gilt.

### 2. Regeln der Zählung

- Das Jahr folgt dem Veröffentlichungsdatum in `Europe/Berlin`
  (ein Video vom 31.12. 23:30 UTC zählt für das Folgejahr).
- Kategorie je Video: Bereich vor Blätterabend vor re.play. Fehlende
  Zuordnung wird, falls vorhanden, als „Ohne Kategorie“ ausgewiesen.
- Laufzeiten werden summiert und erst dann auf volle Minuten gerundet
  (`26:01 h`). Unbekannte Laufzeiten gehen nicht in Summen oder Durchschnitt
  ein und werden gekennzeichnet.
- Top 10: Pro Jahr werden die Videos dieses Jahres mit Spielzuordnung nach
  Spiel gruppiert und nach Videoanzahl, dann Laufzeit, dann Name sortiert.
  Läuft eine Reihe über mehrere Jahre, zählen je Jahr nur die Folgen dieses
  Jahres; die Tabelle nennt „Neu in diesem Jahr“ oder „Seit <Jahr>“ und
  summiert die gespeicherten Gesamtaufrufe dieser Folgen je Spiel.
  Fehlende Aufrufzahlen werden als Teilsumme oder „k. A.“ kenntlich gemacht.
  Ein Video mit mehreren Spielen zählt für jedes dieser Spiele.
- Das neueste Jahr kann unvollständig sein; die Seite weist darauf hin.
- Abschlussgespräche und Fazits verwenden die vorhandene Phase
  `conclusion` der Spielreihen. Gezählt wird je veröffentlichtem Video,
  auch bei mehreren Spielzuordnungen nur einmal, im Berliner
  Veröffentlichungsjahr. Die automatische Phasenerkennung umfasst auch
  andere als Fazit bezeichnete Beiträge.
- Aufrufe sind die zuletzt gespeicherten YouTube-Gesamtaufrufe der Videos,
  gruppiert nach deren Berliner Veröffentlichungsjahr und -monat. Sie sind
  keine im jeweiligen Monat oder Jahr angefallenen Aufrufe. Fehlende Werte
  werden nicht als null gezählt; Teilsummen, Datenabdeckung und der Zeitraum
  der Abrufe werden gekennzeichnet.

### 3. Technik

- `src/content-data/year-statistics.mjs` berechnet alles aus dem
  Inhaltsmodell, ohne Renderer-Abhängigkeit.
- `src/site-generation/widget/year-statistics.mjs` liefert Markup und
  SVG-Diagramme; das Widget ist in `css-budget.mjs` registriert.
- Diagramme verwenden die Styles, Farben, Raster und Barrierefreiheit
  (`role="img"`, Titel, Beschreibung, bei Null beginnende Achse, scrollbarer
  Bereich) der Spielestatistik. Der linke Rand der Säulendiagramme berücksichtigt
  die Länge der Achsenwerte. `categoryChartSvg` und `chartStyles` aus
  `game-statistics.mjs` werden wiederverwendet und um Wertbeschriftung und
  Linkziel je Balken ergänzt.
- Zahlen- und Laufzeitformatierung stehen zentral in `site-format.mjs`.
- Kein neues JavaScript und kein Netzwerkzugriff beim Website-Build.
- Der separate YouTube-Workflow ergänzt Aufrufzahlen und Abrufzeitpunkte im
  Video-Cache; das gemeinsame Inhaltsmodell stellt sie Website und App bereit.
  Der App-Export speichert Abrufzeitpunkte platzsparend gemeinsam; ältere
  App-Daten ohne Aufrufzahlen bleiben lesbar.

## Folgen und Grenzen

- Die Seitenzahl steigt um eine Übersicht plus eine Seite je Jahr.
- Die dargestellten Statistiken beschreiben den lokalen Katalogstand und
  gespeicherte YouTube-Gesamtaufrufe, keine Website-Besucherzahlen.
- Die Kategorie-Priorität ist eine Darstellungsregel; sie ändert nicht die
  redaktionelle Zuordnung in den Bereichen.
- Nicht geprüft: Darstellung auf echten Geräten und der Offline-App im Browser
  über die Unit-Tests hinaus.
