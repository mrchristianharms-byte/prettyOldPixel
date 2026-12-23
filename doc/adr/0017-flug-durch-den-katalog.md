# ADR 0017: Flug durch den Katalog

- Status: Umgesetzt; seitenspezifische JavaScript-Budgetausnahme vom Auftraggeber bestätigt.
- Datum: 2026-12-23.
- Ergänzt ADR 0002, 0005, 0007, 0009 und 0011.

## Entscheidung

`entdecken/` erschließt die vorhandenen Themen, Spiele und Zeitschriften.
Die Navigation der Spieleübersichten verlinkt direkt auf die re.play-Ebene.
Ohne JavaScript führen Themenlinks zu den regulären Übersichtsseiten.
Die Spiele- und Zeitschriftenlisten werden hier nicht wiederholt. Die
Offline-App bietet eigene Listen; die Markdown-Fassung verweist auf die
Katalogbereiche.

Der gemeinsame Loader liefert die Daten; Titel, Jahre und Facetten werden
nicht ergänzt oder geraten. Der gesamte Spielekatalog gehört zum bestehenden
Spieleinstieg `re.play`, auch wenn einzelne Spiele aus anderen Formaten
stammen. Weitere Themen erhalten nur anhand zugeordneter Videos belegte
Spiele. Themen ohne zugeordnete Spiele zeigen stattdessen ihre Zeitschriften
oder Videos als verlinkte Knoten; Videothemen haben zusätzlich eine Liste unter
der Karte. Mengen folgen
dem aktuellen Build, nicht historischen Bestandszahlen. Interviews zeigen
immer die zugeordneten Interviewvideos, auch wenn sie zu Spielen gehören.
„Sonstiges“ bietet zuvor eine Zwischenebene aus redaktionell anhand von
Video-IDs zugeordneten Tags. Neue Videos ohne geprüftes Tag bleiben unter
„Noch nicht eingeordnet“ erreichbar; vorhandene Detailseiten bleiben unverändert.
Das Karten-JSON speichert die Gruppennummer jedes Beitrags in `groupMembership`
in derselben Reihenfolge wie `contents`; die Ziffern verweisen auf `groups`.
Im Blätterabend öffnen Zeitschriftenknoten eine Übersicht der bekannten
Ausgaben und nicht eindeutig zugeordneten Beiträge. Bei mehr als 30
verschiedenen Videos erscheint stattdessen die Jahrestabelle der regulären
Zeitschriftenseite innerhalb der Karte; die vollständige Zeitschriftenseite
bleibt für Sonderhefte und ungeklärte Ausgaben verlinkt.

Der Build berechnet Themenpositionen und Kanten. Die Karte ordnet sämtliche
Knoten der aktuellen Ansicht passend zum verfügbaren Kartenbereich ohne
Seiteneinteilung an. Die Knoten verwenden eine viewportabhängige,
freie Verteilung statt eines Rasters. Beschriftungen bleiben mindestens so
groß wie in der Themenübersicht; bei vielen Knoten können sie sich zunächst
überlappen und durch Vergrößern auseinandergezogen werden. Die relative Größe eines Knotens zeigt die Anzahl der nach Auswahl
sichtbaren Knoten. In einer Genre-Ansicht richtet sich die Größe der Spielknoten
stattdessen nach der Zahl ihrer zugeordneten Videos. Die Darstellung skaliert zusätzlich mit dem Kartenbereich
und der Anzahl der darin sichtbaren Knoten. Ein ausgewähltes Spiel und danach das ausgewählte Merkmal stehen jeweils
in der Mitte; angezeigt werden nur ihre direkten Verbindungen. Eine
Kante verbindet zwei Spiele;
`s` und `t` sind Indizes in `games`. `facet` enthält Paare aus Index in
`facetFields` und Index in `facetValues[facetFields[index]]`. So bleiben auch
mehrere belegte Gemeinsamkeiten pro Paar erhalten, ohne das HTML-Budget
unnötig auszuschöpfen. Fehlende Angaben erzeugen keine Facetten.
Das JSON wird mit `jsonLd` gegen das Beenden des Script-Elements gesichert
(vereinfacht, ohne die zusätzlichen Jahrestabellen):

```js
const data = catalogMapData(model, mapConfig.href, (video) => videoHref(video, mapConfig));
const body = catalogMapMarkup(data, jsonLd(data), mapConfig.href(graphAsset));
```

Beispiel aus den vorhandenen Metadaten, gekürzt:

```json
{
  "facetFields": ["developer", "publisher", "genre", "platform", "year"],
  "facetValues": {
    "developer": ["MicroProse"],
    "publisher": ["MicroProse"]
  },
  "games": [
    { "title": "1942: The Pacific Air War Gold", "year": 1994, "platform": ["MS-DOS"], "publisher": ["MicroProse"] },
    { "title": "Silent Service", "year": 1985, "platform": ["C64"], "publisher": ["MicroProse", "U.S. Gold Ltd."] }
  ],
  "edges": [
    { "s": 0, "t": 1, "facet": [[0, 0], [1, 0]] }
  ]
}
```

Ein kleiner lokaler Loader lädt das lokal gebündelte Three.js- und
3d-force-graph-Modul beim Aufruf der Entdecken-Seite. Es gibt keinen Datenabruf zur
Laufzeit und keine externen Grafikressourcen. Das leere interne Force-Graph-
Modell hat `cooldownTicks(0)`; Knotenpositionen und Facettenkanten werden
nicht durch eine laufende Physiksimulation berechnet. Knoten verwenden
`InstancedMesh`, Kanten `LineSegments`; das Rendering pausiert außerhalb des
sichtbaren Bereichs. Auf kleinen Displays oder ohne WebGL gibt es eine
zweidimensionale SVG-Ansicht. Themenname und Anzahl stehen unmittelbar als bedienbare Beschriftung an den
Themenknoten; eine separate Legende entfällt. Auch Spiele, Inhalte und ihre
Merkmale sind direkt beschriftet. Die Zahlen an Merkmalen nennen alle passenden
Spiele einschließlich des Ausgangsspiels; Merkmale ohne weitere passende
Spiele bleiben sichtbar. Themen, Spiele und
Facetten sind über normale Buttons und Links bedienbar.
Kompakte Symbole in der Karte führen zurück oder ändern den Zoom; der zentrale
Spieletitel verlinkt auf die Spielseite. Reduzierte Bewegung schaltet Kameraflüge ab.
Themen-, Gruppen-, Zeitschriften-, Spiel- und Merkmalsauswahl stehen als `karte`, `gruppe`, `zeitschrift`, `spiel`, `merkmal`
und `wert` im URL-Fragment. Die Browser-History stellt diese Ansichten beim
Zurück- und Vorwärtsnavigieren sowie nach erneutem Laden wieder her; andere
Seitensprungziele bleiben unabhängig davon. Ungültige Kartenadressen werden
sichtbar gemeldet.

Für **nur diese Seite** gilt für Theme-Skript, Loader und das nachgeladene
Grafikmodul zusammen ein Limit von **512 KiB gzip**; andere Seiten behalten
das Limit von 5 KiB gzip. Das HTML-Limit von 50 KiB gzip bleibt unverändert.
Der Build prüft beide Grenzen und erhält versionierte Kartenassets für
zwischengespeicherte ältere Seiten.

Die Bibliotheken werden beim Build mit esbuild aus npm-Abhängigkeiten lokal
gebündelt. `npm ci --ignore-scripts --omit=dev` installiert die benötigten
Produktionsabhängigkeiten; der eigentliche Build bleibt offline.

## Nachweisgrenzen

Ein automatisierter Browserlauf ersetzt keine Leistungsmessung auf mittlerer
Hardware oder Tests mit echten mobilen Geräten. 30 fps sind ein Ziel und
werden ohne entsprechende Messung nicht als allgemein nachgewiesen ausgegeben.
