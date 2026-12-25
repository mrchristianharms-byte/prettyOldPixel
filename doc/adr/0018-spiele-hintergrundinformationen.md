# ADR 0018: Hintergrundinformationen auf Spieleseiten

- Status: **In Umsetzung**; alle 159 Spielbeschreibungen sind veröffentlicht.
- Datum: 2026-12-23.
- Betrifft ADR 0002, 0003, 0006, 0009, 0011 und 0013.
- Umfang: manuell gepflegte, gegebenenfalls KI-unterstützt erstellte
  Hintergrundtexte für bestehende
  Spieleseiten; keine Änderung an Videozuordnungen oder Spielqualifikation.
- Für weitere Abrufe gilt der [Arbeitsablauf im Nachtrag](#nachtrag-vom-23122026-arbeitsablauf-für-weitere-spielebeschreibungen);
  er präzisiert ältere Aussagen zu Zuständigkeit, Konflikten und Prüfung.

## Ziel und Ausgangslage

Am Ende jeder Spieleseite soll, sofern geeignetes Material vorliegt, ein
Abschnitt **„Hintergrundinformationen zum Spiel“** stehen. Er erläutert
neutral, worum es im Spiel geht und wie es gespielt wird: etwa Spielziel,
Spielprinzip und gegebenenfalls Handlung. Die Orientierung entspricht einer
kompakten Einordnung am Ende eines Spieletests, ist aber **kein eigenes
Testfazit**: keine erfundenen Bewertungen, Wertungen oder Behauptungen über
die Meinung des Kanals. Eine belegte Fremdbewertung wäre als solche zu
kennzeichnen und ist nicht Teil dieses Vorschlags.

Derzeit enthalten Spieleseiten die zugeordneten Videos, deren Beschreibungen
und ein Spielprofil mit bekannten Metadaten, aber keinen solchen eigenständigen
Hintergrundabschnitt. Die Auswahl der Videos und die Ausgabe erfolgen in
[`site-render.mjs`](../../src/site-generation/site-render.mjs); der gemeinsame
Loader ergänzt das Spielprofil aus dem fertigen lokalen Metadatencache.
Der Build arbeitet offline. Die bisherige Dump-Pipeline übernimmt keine
Spielbeschreibungen und verwaltet Identität, Genre und Veröffentlichungen
nach [ADR 0006](0006-spielemetadaten-aus-lokalem-games-dump.md).
Für die hier geplanten Hintergrundinformationen werden **keine MobyGames-Daten**
verwendet, auch nicht mittelbar über den lokalen Dump, daraus abgeleitete
Metadaten oder MobyGames-IDs. Bestehende Spielprofile und ihre Datenquellen
bleiben von diesem Vorschlag unverändert.

## Quellenrecherche

| Quelle | Eignung und Grenze |
|---|---|
| Deutsche Wikipedia | Erste Wahl für deutschsprachigen Fließtext. Artikel und benötigte Spielbeschreibungen sind nicht für jeden Titel vorhanden; Artikel können mehrere Plattformen behandeln. Text ist grundsätzlich unter den jeweils geltenden Lizenzbedingungen wiederverwendbar. |
| Englische Wikipedia | Alternative, wenn kein geeigneter deutscher Text existiert. Eine manuell mit KI-Unterstützung erstellte Übersetzung kann Fehler enthalten und muss vor Aufnahme geprüft und als Übersetzung gekennzeichnet werden. |
| Italienische und niederländische Wikipedia | Weitere vom Auftraggeber benannte Kandidaten, wenn kein geeigneter deutscher Text existiert. Identität, Textrechte und ein geeignetes Übersetzungsverfahren sind vor einer Nutzung zu prüfen. |
| C64-Wiki | Vom Auftraggeber benannter Kandidat für The Goonies; Herkunft, Nutzungsrechte und Zugriff vor einer Verwendung gesondert prüfen. |
| Wikidata | Hilfreich für die **Zuordnung** und Wikipedia-Sprachlinks, ohne MobyGames-IDs oder andere MobyGames-Angaben zu verwenden. Strukturierte Daten stehen laut [Wikidata](https://www.wikidata.org/wiki/Wikidata:Licensing) unter CC0; sie ersetzen keine ausführliche Spielbeschreibung und sind nicht immer vollständig oder richtig. |
| MobyGames und lokaler Games-Dump | Für diesen Hintergrundprozess vollständig ausgeschlossen: weder Beschreibungen noch Kennungen oder daraus abgeleitete Angaben für Suche, Abgleich, Übersetzung und Ausgabe. |
| Archive.org | Auf ausdrücklichen Wunsch des Auftraggebers nicht als Quelle oder Beleg verwenden. |
| Andere Spieledatenbanken | Nur nach gesonderter Prüfung von Herkunft, Nutzungsrechten, Zugriff und Lizenzbedingungen. Daten von MobyGames auch darüber nicht übernehmen. |

Die [MediaWiki-REST-API](https://www.mediawiki.org/wiki/API:REST_API/Reference)
bietet Suche und Seitenzugriff; Identität und Sprachlinks lassen sich über
Wikidata ermitteln. Eine Stichprobe am 23.12.2026 ergab für das Katalogspiel
Cadaver deutsche und englische Wikipedia-Seiten mit demselben Wikidata-Eintrag
`Q1025077`.

## Aktueller Bearbeitungsstand, 25.12.2026

Der aktuelle Stand wird durch die Cachedateien bestimmt:
159 Spiel-IDs besitzen eine veröffentlichbare `.json`-Datei,
kein Spiel besitzt eine `.draft`-Datei und
kein Spiel besitzt weder `.json` noch `.draft`.

| Status | Anzahl | Bedeutung |
|---|---:|---|
| Erstellt | 159 | Eine `cache/game-descriptions/<gameId>.json` wird beim Build geladen. |
| Entwurf | 0 | Keine `.draft`-Datei bleibt vom Build ausgeschlossen. |
| Nicht gestartet | 0 | Für kein Spiel fehlt sowohl `.json` als auch `.draft`. |

Es gibt keinen offenen Entwurf.

### Wetlands: aktueller Recherchestand

Die integrierte Wetlands-Recherche belegt eine Microsoft-DOS-Fassung über den Dokumentcode
`NWC-MAN-WETLANDSDOSDCEV1` auf dem Steam-verlinkten Handbuch und einem
Community-gescannten Handbuchupload. Der Community-Scan ist nicht unabhängig
auf Provenienz geprüft. Das Handbuch belegt Joystick-Taste 1 als Feuer,
Taste 2 als Rapid Fire, eine Rapid-Fire-Anzeige, Missionsziele, Punktzahl,
Leben, Zonenstatus, die Modi `Career` und `Old Missions` sowie
Tastaturbefehle für Menüs und Übersichtsfunktionen.
Eine Maussteuerung, konkrete Waffenarten, Upgrades, Bosse oder Mindesttreffer-
quoten sind daraus nicht belastbar.

GOG und Steam bestätigen die 20 Levels, Einzelspieler, das Jahr 1995 und die
DOSBox-Ausgabe mit John Cole und Phillip Nahj. Die abweichenden Katalogtage
von GOG, Steam und GameSpot belegen keinen konkreten Veröffentlichungstag.
Steam führt New World Computing als Entwickler der aktuellen Ausgabe und
Ziggurat als Publisher auf; oldgame.cz nennt Hypnotix und New World Computing
für das Original. Diese Rollen bleiben zwischen den Quellen offen.
oldgame.cz ergänzt eine Retrospektive mit Turm-, Drohnen- und
Streckenabschnitten, Zielquoten und einer kritischen Einschätzung. Die
Rückschau ist undatiert und nennt keinen individuellen Autor.

Die Suchquellen nennen die Terrorgruppe teils „Valarans“, teils „Volarins“.
Die Schreibweise bleibt offen. Ebenso bleibt die durchschnittliche Spielzeit
unbestimmt: Die GOG-Seite verweist auf ein HowLongToBeat-Aggregat und ein
1:35:06 langer YouTube-Playthrough belegt keinen typischen Durchlauf.

Wetlands ist nach der Recherche als JSON veröffentlicht. Das 1995er
Releasejahr, die MS-DOS-Zuordnung, der Rail-Shooter-Charakter, die 20 Levels
und die Grundsteuerung bleiben belegt. USK, durchschnittliche Spielzeit,
konkrete Waffenarten, Maussteuerung, Bosse, Herstellerrollen des Originals
und die genaue Fraktionsschreibweise bleiben unbekannt.

Ältere Tabellen in diesem Dokument dokumentieren Zwischenstände,
Rechercheergebnisse und frühere Entwurfsurteile. Bei Widersprüchen gilt
der aktuelle Stand oben und der tatsächliche Dateityp unter
`cache/game-descriptions/`. Ein historischer „Entwurf“-Vermerk ersetzt nicht
die vorhandene `.json`-Datei eines später veröffentlichten Eintrags.

## Bearbeitungsstand der ersten fünf Spiele

Stand 23.12.2026. „Erstellt“ bedeutet: Die Cachedatei enthält einen deutschen
Hintergrundtext mit Quellenhinweisen und wird beim nächsten Build veröffentlicht.
„Entwurf“ kennzeichnet eine `.draft`-Datei im selben Verzeichnis, die der Build
nicht einliest. Nicht belegte Felder und Fremdeinschätzungen bleiben aus; die
Textumfänge erreichen daher nicht in jedem Abschnitt die angestrebten Richtwerte.

| Spiel | Status | Abgleich und verbleibende Grenzen |
|---|---|---|
| 1942: The Pacific Air War Gold | Erstellt – Rechteprüfung offen | [DOS Days](https://dosdays.co.uk/topics/Games/game_1942paw.php) bezeichnet Gold als Bündel aus Grundspiel und Scenario-Erweiterung; [Dedoimedo](https://www.dedoimedo.com/games/1942-paw-dos-simulator.html) beschreibt zusätzliche Armeeflugzeuge in Gold. [GOG](https://www.gog.com/en/game/1942_the_pacific_air_war) nennt Grundspiel und Erweiterung, bezeichnet das Angebot selbst aber nicht als Gold. [Squakenet](https://www.squakenet.com/game/1942-the-pacific-air-war/) beschreibt das Spiel, ohne die Gold-Fassung eindeutig auszuweisen. Das Erscheinungsjahr von Gold bleibt offen: DOS Days nennt Ende 1995, führt aber zugleich einen Gold-Patch vom März 1995 auf. Das Jahr 1994 bezieht sich auf das Grundspiel. Für die deutsch zusammengefassten Dedoimedo-Einschätzungen ist angesichts der [Nutzungsbedingungen](https://www.dedoimedo.com/terms_of_use.html) noch zu prüfen, ob der konkrete Veröffentlichungsweg zulässig ist; die Quellenangabe allein klärt dies nicht. |
| A Boy and his Blob | Erstellt | NES-Original, nicht Wii-Neufassung. [Nintendo Life](https://www.nintendolife.com/reviews/2009/11/a_boy_and_his_blob_trouble_on_blobolonia_virtual_console) und [Garry Kitchen](https://www.garrykitchen.com/product_history/a_boy_and_his_blob.html) belegen das NES-Spiel unabhängig. Die Quellen machen unterschiedliche Angaben zum Jahr beziehungsweise Entwicklerstudio; der Text nennt nur das für Nordamerika belegte Jahr und die beteiligten Gestalter. |
| Abrams Battle Tank | Erstellt – Aussage prüfen | DOS-Fassung; der englische Wikipedia-Text wurde zusammengefasst und ins Deutsche übertragen. Ein zeitgenössischer [Test im Computer Gaming World Museum](https://www.cgwmuseum.org/galleries/issues/cgw_60.pdf) bestätigt Titel und IBM-Plattform unabhängig. Die aus Wikipedia übernommene Aussage zu festem Missionsablauf und Actionorientierung ist anhand des dort referenzierten Tests erneut zu prüfen: Dieser beschreibt das Spiel ausdrücklich als mehr als ein Arcade-Spiel und betont Planung. |
| Ace of Aces | Erstellt | C64-Fassung; die [C64-Wiki-Seite](https://www.c64-wiki.de/wiki/Ace_of_Aces) bestätigt die Zuordnung unabhängig. Keine Einschätzung einer anderen Plattformfassung als C64-Bewertung übernehmen. |
| Aces of the Deep | Erstellt | DOS-Spiel, nicht die spätere Windows-Neuauflage. Die [englische](https://en.wikipedia.org/w/index.php?title=Aces_of_the_Deep&oldid=1344486474) und [französische Wikipedia](https://fr.wikipedia.org/w/index.php?title=Aces_of_the_Deep&oldid=241183467) nennen wie die deutsche Wikipedia 1994. Eine zeitgenössische [Vorschau der Computer Gaming World, Juli 1994, Seiten 84–86](https://www.cgwmuseum.org/galleries/issues/cgw_120.pdf#page=86), beschreibt das Spiel als noch unvollständig und einen DOS-Start im August als geplant. Das spricht gegen die Angabe 1993 in der [SUBSIM-Rezension](https://www.subsim.com/ssr/commandaces.html) der späteren Windows-Ausgabe. Ein genaues Veröffentlichungsdatum ist damit nicht belegt; das von [Dynamix Fandom](https://dynamix.fandom.com/wiki/Aces_of_the_Deep) genannte Datum wird nicht übernommen. |

## Bestandsaufnahme: deutsche Wikipedia für 159 Spiele

Stand 23.12.2026: Die 159 Spiele-IDs der generierten Inhalts-API wurden mit
dem aktuellen gemeinsamen Inhaltsmodell abgeglichen; beide Listen stimmten
überein. Gesucht wurde anhand der Katalogtitel über die deutschsprachige
Wikipedia-Suche (jeweils bis zu fünf Treffer), zusätzlich über exakte Titel
und Varianten mit „Computerspiel“ und „Videospiel“. Für mehrdeutige oder
fehlende Treffer folgte eine weitere Suche. MobyGames-IDs, Dump-Daten und
daraus abgeleitete Metadaten wurden dabei nicht verwendet.

Ergebnis der ursprünglichen Suche, vor den unten aufgeführten Nachträgen:
**93 Spielartikel-Kandidaten**, **19 Reihen-/Variantenkandidaten**
und **47 ohne passenden Treffer**. Die Auswahl ist keine redaktionelle
Identitätsfreigabe: Insbesondere Plattform, Fassung, Remake und gleichnamige
Spiele bleiben zu prüfen. Reihenartikel enthalten nicht zwangsläufig einen
brauchbaren Text zum konkreten Spiel. „Kein passender Treffer“ beschreibt
das Ergebnis dieser begrenzten Suche, nicht den Beweis, dass kein Artikel
existiert. Artikelinhalte können sich ändern.

Die Tabelle nennt pro verlinktem Artikel die vom Seiten-Metadatendienst
ausgewiesene Lizenz **CC BY-SA 4.0** und verlinkt auf die zum Abruf
ermittelte Artikelversion. Ein Artikeltext war jeweils vorhanden. Der
Seitenhinweis belegt weder die Rechte an jedem konkreten Textausschnitt noch
die Eignung für die manuelle Verwendung; abweichende Rechte und
erforderliche Namensnennung sind vor Veröffentlichung zu prüfen. Bei
fehlendem Treffer ist keine Lizenz bestimmbar. Die
[Lizenzbedingungen](https://creativecommons.org/licenses/by-sa/4.0/)
und die Hinweise im Abschnitt „Rechte und Kennzeichnung“ gelten weiterhin.

| Spiel | Spiele-ID | Deutscher Wikipedia-Artikel | Lizenzhinweis |
|---|---|---|---|
| 1942: The Pacific Air War Gold | `1942-the-pacific-air-war-gold-ms-dos` | Kein deutscher Treffer; siehe englische Ergänzungen | – |
| A Boy and his Blob | `a-boy-and-his-blob-nes` | [A Boy and His Blob](https://de.wikipedia.org/w/index.php?title=A_Boy_and_His_Blob&oldid=265007670) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Abrams Battle Tank | `abrams-battle-tank-ms-dos` | Kein deutscher Treffer; siehe englische Ergänzungen | – |
| Ace of Aces | `ace-of-aces-c64` | [Ace of Aces (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Ace_of_Aces_%28Computerspiel%29&oldid=265009829) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Aces of the Deep | `aces-of-the-deep-ms-dos` | [Aces of the Deep](https://de.wikipedia.org/w/index.php?title=Aces_of_the_Deep&oldid=272174671) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Aces of the Pacific | `aces-of-the-pacific-ms-dos` | [Aces of the Pacific](https://de.wikipedia.org/w/index.php?title=Aces_of_the_Pacific&oldid=270709512) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Aces over Europe | `aces-over-europe-ms-dos` | [Aces over Europe](https://de.wikipedia.org/w/index.php?title=Aces_over_Europe&oldid=267591836) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Airships: Conquer the Skies | `airships-conquer-the-skies` | Kein passender Treffer | – |
| Akalabeth: World of Doom | `akalabeth-world-of-doom` | [Akalabeth](https://de.wikipedia.org/w/index.php?title=Akalabeth&oldid=272402717) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Al-Qadim: The Genie's Curse | `al-qadim-the-genie-s-curse-ms-dos` | [Al-Qadim: The Genie’s Curse](https://de.wikipedia.org/w/index.php?title=Al-Qadim%3A_The_Genie%E2%80%99s_Curse&oldid=270709528) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| ATAC: The Secret War Against Drugs | `atac-the-secret-war-against-drugs-ms-dos` | Kein passender Treffer | – |
| B.S.S. Jane Seymour | `b-s-s-jane-seymour` | Kein deutscher Treffer; siehe englische Ergänzungen | – |
| Batman: Return of the Joker | `batman-return-of-the-joker-nes` | Kein deutscher Treffer; siehe englische Ergänzungen | – |
| Battle Bugs | `battle-bugs-ms-dos` | [Battle Bugs](https://de.wikipedia.org/w/index.php?title=Battle_Bugs&oldid=272360134) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Battle Isle 2 | `battle-isle-2-ms-dos` | [Battle Isle 2](https://de.wikipedia.org/w/index.php?title=Battle_Isle_2&oldid=272372512) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Beach Head | `beach-head-c64` | [Beach Head](https://de.wikipedia.org/w/index.php?title=Beach_Head&oldid=272792044) – Reihe/Variante, prüfen | CC BY-SA 4.0 |
| Bedlam | `bedlam-ms-dos` | Kein deutscher Treffer; siehe englische Ergänzungen | – |
| Beneath a Steel Sky | `beneath-a-steel-sky` | [Beneath a Steel Sky](https://de.wikipedia.org/w/index.php?title=Beneath_a_Steel_Sky&oldid=264171431) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Bubble Bobble | `bubble-bobble-c64` | [Bubble Bobble](https://de.wikipedia.org/w/index.php?title=Bubble_Bobble&oldid=265799580) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Bucky O'Hare | `bucky-o-hare-nes` | Kein deutscher Treffer; siehe englische Ergänzungen | – |
| Burning Steel: Entscheidung im Atlantik | `burning-steel-entscheidung-im-atlantik-ms-dos` | Kein deutscher Treffer; siehe englische Ergänzungen | – |
| Burntime | `burntime-ms-dos` | [Burntime](https://de.wikipedia.org/w/index.php?title=Burntime&oldid=273224848) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Buzz Aldrin's Race into Space | `buzz-aldrin-s-race-into-space` | [Buzz Aldrin’s Race into Space](https://de.wikipedia.org/w/index.php?title=Buzz_Aldrin%E2%80%99s_Race_into_Space&oldid=272370346) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Cadaver | `cadaver` | [Cadaver (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Cadaver_%28Computerspiel%29&oldid=269502213) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Caesar | `caesar-amiga` | [Caesar (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Caesar_%28Computerspiel%29&oldid=265711409) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Carrier Command | `carrier-command-amiga` | [Carrier Command](https://de.wikipedia.org/w/index.php?title=Carrier_Command&oldid=265004440) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Cash | `cash-amiga` | Kein passender Treffer | – |
| Chip 'N Dale | `chip-n-dale-nes` | Kein deutscher Treffer; siehe englische Ergänzungen | – |
| Christoph Kolumbus | `christoph-kolumbus-ms-dos` | [Christoph Kolumbus (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Christoph_Kolumbus_%28Computerspiel%29&oldid=265012232) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Civilization | `civilization-ms-dos` | [Civilization (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Civilization_%28Computerspiel%29&oldid=272360789) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Comanche: Operation White Lightning | `comanche-operation-white-lightning` | [Comanche: Operation White Lightning](https://de.wikipedia.org/w/index.php?title=Comanche%3A_Operation_White_Lightning&oldid=273075295) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Darklands | `darklands-ms-dos` | [Darklands](https://de.wikipedia.org/w/index.php?title=Darklands&oldid=272578793) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Darkwing Duck | `darkwing-duck-nes` | [Darkwing Duck (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Darkwing_Duck_%28Computerspiel%29&oldid=265013444) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Defender of the Crown | `defender-of-the-crown-amiga` | [Defender of the Crown](https://de.wikipedia.org/w/index.php?title=Defender_of_the_Crown&oldid=270978417) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Der Patrizier | `der-patrizier` | [Der Patrizier (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Der_Patrizier_%28Computerspiel%29&oldid=265016155) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Die Siedler | `die-siedler-ms-dos` | [Die Siedler (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Die_Siedler_%28Computerspiel%29&oldid=269304149) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Die Siedler II: Veni, Vidi, Vici | `die-siedler-ii-veni-vidi-vici-ms-dos` | [Die Siedler II – Veni, Vidi, Vici](https://de.wikipedia.org/w/index.php?title=Die_Siedler_II_%E2%80%93_Veni%2C_Vidi%2C_Vici&oldid=271088314) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Dogfight / Air Duel | `dogfight-air-duel-ms-dos` | [Dogfight: 80 Years of Aerial Warfare](https://de.wikipedia.org/w/index.php?title=Dogfight%3A_80_Years_of_Aerial_Warfare&oldid=272368336) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Doom | `doom-ms-dos` | [Doom (1993)](https://de.wikipedia.org/w/index.php?title=Doom_%281993%29&oldid=272360801) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Dragon's Lair | `dragon-s-lair-ms-dos` | [Dragon’s Lair](https://de.wikipedia.org/w/index.php?title=Dragon%E2%80%99s_Lair&oldid=272638650) – Reihe/Variante, prüfen | CC BY-SA 4.0 |
| Duck Tales | `duck-tales-nes` | [DuckTales (Computerspiel)](https://de.wikipedia.org/w/index.php?title=DuckTales_%28Computerspiel%29&oldid=273185429) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Dune II: The Building of a Dynasty | `dune-ii-the-building-of-a-dynasty` | [Dune II – Kampf um Arrakis](https://de.wikipedia.org/w/index.php?title=Dune_II_%E2%80%93_Kampf_um_Arrakis&oldid=273017305) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Dungeon Hack | `dungeon-hack-ms-dos` | [Dungeon Hack](https://de.wikipedia.org/w/index.php?title=Dungeon_Hack&oldid=272600914) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Elite Plus | `elite-plus-ms-dos` | [Elite (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Elite_%28Computerspiel%29&oldid=272294459) – Reihe/Variante, prüfen | CC BY-SA 4.0 |
| Eye of the Beholder | `eye-of-the-beholder` | [Eye of the Beholder (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Eye_of_the_Beholder_%28Computerspiel%29&oldid=272146848) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Eye of the Beholder II: The Legend of Darkmoon | `eye-of-the-beholder-ii-the-legend-of-darkmoon-ms-dos` | [Eye of the Beholder 2: Legende von Darkmoon](https://de.wikipedia.org/w/index.php?title=Eye_of_the_Beholder_2%3A_Legende_von_Darkmoon&oldid=265003813) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| F-14 Tomcat | `f-14-tomcat-ms-dos` | Kein passender Treffer | – |
| F-19 Stealth Fighter | `f-19-stealth-fighter-ms-dos` | [F-19 Stealth Fighter](https://de.wikipedia.org/w/index.php?title=F-19_Stealth_Fighter&oldid=272777954) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| F15 Strike Eagle II | `f15-strike-eagle-ii` | [F-15 Strike Eagle](https://de.wikipedia.org/w/index.php?title=F-15_Strike_Eagle&oldid=271233549) – Reihe/Variante, prüfen | CC BY-SA 4.0 |
| Falcon Patrol | `falcon-patrol-c64` | [Falcon Patrol](https://de.wikipedia.org/w/index.php?title=Falcon_Patrol&oldid=266304452) – Reihe/Variante, prüfen | CC BY-SA 4.0 |
| Flight of the Intruder | `flight-of-the-intruder-ms-dos` | [Flight of the Intruder](https://de.wikipedia.org/w/index.php?title=Flight_of_the_Intruder&oldid=270403365) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Ghettoblaster | `ghettoblaster-c64` | Kein passender Treffer | – |
| Gunboat | `gunboat-ms-dos` | Kein passender Treffer | – |
| Gunship 2000 | `gunship-2000-ms-dos` | [Gunship 2000](https://de.wikipedia.org/w/index.php?title=Gunship_2000&oldid=265006794) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| H.E.R.O. | `h-e-r-o-c64` | [H.E.R.O.](https://de.wikipedia.org/w/index.php?title=H.E.R.O.&oldid=262385679) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Hacker | `hacker-c64` | [Hacker (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Hacker_%28Computerspiel%29&oldid=268066040) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Hanse | `hanse-c64` | [Hanse (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Hanse_%28Computerspiel%29&oldid=265002185) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Heretic: Shadow of the Serpent Riders | `heretic-shadow-of-the-serpent-riders` | [Heretic (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Heretic_%28Computerspiel%29&oldid=265002881) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Highlander | `highlander-c64` | Kein passender Treffer | – |
| Highnoon | `highnoon-c64` | [Highnoon (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Highnoon_%28Computerspiel%29&oldid=265004678) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Hyperspace Delivery Service | `hyperspace-delivery-service` | Kein passender Treffer | – |
| Iron Assault | `iron-assault-ms-dos` | Kein passender Treffer | – |
| It Came From the Desert | `it-came-from-the-desert-amiga` | [It Came from the Desert (Computerspiel)](https://de.wikipedia.org/w/index.php?title=It_Came_from_the_Desert_%28Computerspiel%29&oldid=272368373) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Jagged Alliance | `jagged-alliance-ms-dos` | [Jagged Alliance](https://de.wikipedia.org/w/index.php?title=Jagged_Alliance&oldid=271973805) – Reihe/Variante, prüfen | CC BY-SA 4.0 |
| Jupiter Lander | `jupiter-lander` | [Jupiter Lander](https://de.wikipedia.org/w/index.php?title=Jupiter_Lander&oldid=265007806) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| K240 | `k240-amiga` | Kein passender Treffer | – |
| Kabuki Quantum Fighter | `kabuki-quantum-fighter` | Kein passender Treffer | – |
| Kid Icarus | `kid-icarus-nes` | [Kid Icarus (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Kid_Icarus_%28Computerspiel%29&oldid=273011662) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Knight Rider | `knight-rider-c64` | Kein passender Treffer | – |
| Knights of the Sky | `knights-of-the-sky-ms-dos` | [Knights of the Sky](https://de.wikipedia.org/w/index.php?title=Knights_of_the_Sky&oldid=269902465) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Labyrinth | `labyrinth` | [Labyrinth (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Labyrinth_%28Computerspiel%29&oldid=241367649) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Law of the West | `law-of-the-west` | Kein passender Treffer | – |
| Lightspeed | `lightspeed-ms-dos` | Kein passender Treffer | – |
| Little Computer People | `little-computer-people` | [Little Computer People](https://de.wikipedia.org/w/index.php?title=Little_Computer_People&oldid=267368200) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Little Nemo | `little-nemo-nes` | Kein passender Treffer | – |
| Lotus Esprit Turbo Challenge | `lotus-esprit-turbo-challenge-amiga` | [Lotus (Computerspielreihe)](https://de.wikipedia.org/w/index.php?title=Lotus_%28Computerspielreihe%29&oldid=265052323) – Reihe/Variante, prüfen | CC BY-SA 4.0 |
| M1 Tank Platoon | `m1-tank-platoon-ms-dos` | [M1 Tank Platoon](https://de.wikipedia.org/w/index.php?title=M1_Tank_Platoon&oldid=270709534) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Magic Carpet | `magic-carpet-ms-dos` | [Magic Carpet (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Magic_Carpet_%28Computerspiel%29&oldid=272599795) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Marble Madness | `marble-madness` | [Marble Madness](https://de.wikipedia.org/w/index.php?title=Marble_Madness&oldid=271650574) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Master of Magic | `master-of-magic-ms-dos` | [Master of Magic](https://de.wikipedia.org/w/index.php?title=Master_of_Magic&oldid=272359402) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Mega Man 2 | `mega-man-2-nes` | [Mega Man](https://de.wikipedia.org/w/index.php?title=Mega_Man&oldid=271694144) – Reihe/Variante, prüfen | CC BY-SA 4.0 |
| Mega Man 3 | `mega-man-3-nes` | [Mega Man](https://de.wikipedia.org/w/index.php?title=Mega_Man&oldid=271694144) – Reihe/Variante, prüfen | CC BY-SA 4.0 |
| Mega Man 4 | `mega-man-4-nes` | [Mega Man](https://de.wikipedia.org/w/index.php?title=Mega_Man&oldid=271694144) – Reihe/Variante, prüfen | CC BY-SA 4.0 |
| Mega Man 5 | `mega-man-5-nes` | [Mega Man](https://de.wikipedia.org/w/index.php?title=Mega_Man&oldid=271694144) – Reihe/Variante, prüfen | CC BY-SA 4.0 |
| Miami Vice | `miami-vice-c64` | Kein passender Treffer | – |
| Microprose Formula One Grand Prix | `microprose-formula-one-grand-prix-ms-dos` | [Grand Prix (Computerspielreihe)](https://de.wikipedia.org/w/index.php?title=Grand_Prix_%28Computerspielreihe%29&oldid=265052056) – Reihe/Variante, prüfen | CC BY-SA 4.0 |
| Millennia: Altered Destinies | `millennia-altered-destinies-ms-dos` | Kein deutscher Treffer; siehe englische Ergänzungen | – |
| Mission Critical | `mission-critical` | Kein deutscher Treffer; siehe englische Ergänzungen | – |
| Mortal Coil: Adrenalin Intelligence | `mortal-coil-adrenalin-intelligence` | Kein deutscher Treffer; siehe englische Ergänzungen | – |
| Murder on the Mississippi | `murder-on-the-mississippi-c64` | [Murder on the Mississippi](https://de.wikipedia.org/w/index.php?title=Murder_on_the_Mississippi&oldid=265001639) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Nam 1965 - 1975 | `nam-1965-1975-ms-dos` | [’Nam 1965–1975](https://de.wikipedia.org/w/index.php?title=%E2%80%99Nam_1965%E2%80%931975&oldid=272472237) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Need for Speed 3: Hot Pursuit | `need-for-speed-3-hot-pursuit-pc` | [Need for Speed III: Hot Pursuit](https://de.wikipedia.org/w/index.php?title=Need_for_Speed_III%3A_Hot_Pursuit&oldid=269432636) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Neuromancer | `neuromancer-amiga` | [Neuromancer (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Neuromancer_%28Computerspiel%29&oldid=267405223) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Noctropolis | `noctropolis-ms-dos` | Kein deutscher Treffer; siehe englische Ergänzungen | – |
| Oil Imperium | `oil-imperium-amiga` | [Oil Imperium](https://de.wikipedia.org/w/index.php?title=Oil_Imperium&oldid=265004544) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Pacific Strike | `pacific-strike-ms-dos` | [Pacific Strike](https://de.wikipedia.org/w/index.php?title=Pacific_Strike&oldid=271573536) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Paradroid | `paradroid-c64` | [Paradroid](https://de.wikipedia.org/w/index.php?title=Paradroid&oldid=272638377) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Pirates! | `pirates` | [Pirates!](https://de.wikipedia.org/w/index.php?title=Pirates%21&oldid=270205270) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Pirates! Gold | `pirates-gold-genesis` | [Pirates!](https://de.wikipedia.org/w/index.php?title=Pirates%21&oldid=270205270) – Reihe/Variante, prüfen | CC BY-SA 4.0 |
| Planet's Edge: The Point of no Return | `planet-s-edge-the-point-of-no-return-ms-dos` | Kein deutscher Treffer; siehe weitere Quellen | – |
| Populous | `populous` | [Populous (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Populous_%28Computerspiel%29&oldid=266230374) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Ports of Call | `ports-of-call` | [Ports of Call](https://de.wikipedia.org/w/index.php?title=Ports_of_Call&oldid=265001985) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| PowerMonger | `powermonger-ms-dos` | [Powermonger](https://de.wikipedia.org/w/index.php?title=Powermonger&oldid=265010882) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| R.C. Pro-Am | `r-c-pro-am-nes` | Kein deutscher Treffer; siehe weitere Quellen | – |
| Raptor: Call of the Shadows | `raptor-call-of-the-shadows-ms-dos` | [Raptor: Call of the Shadows](https://de.wikipedia.org/w/index.php?title=Raptor%3A_Call_of_the_Shadows&oldid=270709537) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Realms of the Haunting | `realms-of-the-haunting-ms-dos` | [Realms of the Haunting](https://de.wikipedia.org/w/index.php?title=Realms_of_the_Haunting&oldid=270546470) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Red Storm Rising | `red-storm-rising-ms-dos` | [Red Storm Rising](https://de.wikipedia.org/w/index.php?title=Red_Storm_Rising&oldid=272544122) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Rescue on Fractalus | `rescue-on-fractalus-c64` | [Rescue on Fractalus](https://de.wikipedia.org/w/index.php?title=Rescue_on_Fractalus&oldid=265002367) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| RMS Titanic | `rms-titanic-c64` | Kein deutscher Treffer; siehe weitere Quellen | – |
| Rogue | `rogue` | [Rogue (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Rogue_%28Computerspiel%29&oldid=271775199) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Sam & Max: Hit the Road | `sam-max-hit-the-road-ms-dos` | [Sam & Max Hit the Road](https://de.wikipedia.org/w/index.php?title=Sam_%26_Max_Hit_the_Road&oldid=270709498) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Seal Team | `seal-team-ms-dos` | Kein deutscher Treffer; siehe weitere Quellen | – |
| Sherman M4 | `sherman-m4-ms-dos` | Kein deutscher Treffer; siehe weitere Quellen | – |
| Sid Meier's Covert Action | `sid-meier-s-covert-action` | [Sid Meier’s Covert Action](https://de.wikipedia.org/w/index.php?title=Sid_Meier%E2%80%99s_Covert_Action&oldid=270709548) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Sid Meier's Railroad Tycoon Deluxe | `sid-meier-s-railroad-tycoon-deluxe-ms-dos` | [Sid Meier’s Railroad Tycoon](https://de.wikipedia.org/w/index.php?title=Sid_Meier%E2%80%99s_Railroad_Tycoon&oldid=273026188) – Reihe/Variante, prüfen | CC BY-SA 4.0 |
| Silent Service | `silent-service-c64` | [Silent Service (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Silent_Service_%28Computerspiel%29&oldid=265002555) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| SimCity | `simcity-amiga` | [SimCity (1989)](https://de.wikipedia.org/w/index.php?title=SimCity_%281989%29&oldid=272671641) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Simon the Sorcerer | `simon-the-sorcerer-ms-dos` | [Simon the Sorcerer](https://de.wikipedia.org/w/index.php?title=Simon_the_Sorcerer&oldid=271274081) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Snake Rattle'n'Roll | `snake-rattle-n-roll-nes` | Kein deutscher Treffer; siehe weitere Quellen | – |
| Space Taxi | `space-taxi-c64` | [Space Taxi](https://de.wikipedia.org/w/index.php?title=Space_Taxi&oldid=264752823) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Star Control II / Ur-Quan Masters | `star-control-ii-ur-quan-masters` | [Star Control](https://de.wikipedia.org/w/index.php?title=Star_Control&oldid=271359250) – Reihe/Variante, prüfen | CC BY-SA 4.0 |
| Star Trek: 25th Anniversary | `star-trek-25th-anniversary-ms-dos` | [Star Trek: 25th Anniversary](https://de.wikipedia.org/w/index.php?title=Star_Trek%3A_25th_Anniversary&oldid=272667080) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Star Trek: Generations | `star-trek-generations-windows` | [Star Trek: Generations](https://de.wikipedia.org/w/index.php?title=Star_Trek%3A_Generations&oldid=272543030) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Stonekeep | `stonekeep-ms-dos` | [Stonekeep](https://de.wikipedia.org/w/index.php?title=Stonekeep&oldid=272367958) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Strike Commander | `strike-commander-ms-dos` | [Strike Commander](https://de.wikipedia.org/w/index.php?title=Strike_Commander&oldid=272597031) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Stronghold | `stronghold-ms-dos` | [Stronghold (Computerspiel, 1993)](https://de.wikipedia.org/w/index.php?title=Stronghold_%28Computerspiel%2C_1993%29&oldid=265010458) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Summer Games | `summer-games-c64` | [Summer Games](https://de.wikipedia.org/w/index.php?title=Summer_Games&oldid=262410817) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Super Mario Bros. 2 | `super-mario-bros-2-nes` | [Super Mario Bros. 2](https://de.wikipedia.org/w/index.php?title=Super_Mario_Bros._2&oldid=267501851) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| System Shock | `system-shock-ms-dos` | [System Shock](https://de.wikipedia.org/w/index.php?title=System_Shock&oldid=270261614) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Task Force 1942 | `task-force-1942-ms-dos` | Kein deutscher Treffer; siehe weitere Quellen | – |
| Tau Ceti | `tau-ceti` | Kein deutscher Treffer; siehe weitere Quellen | – |
| Temple of Apshai | `temple-of-apshai-c64` | Kein deutscher Treffer; siehe weitere Quellen | – |
| Terror From the Deep | `terror-from-the-deep` | [X-COM: Terror from the Deep](https://de.wikipedia.org/w/index.php?title=X-COM%3A_Terror_from_the_Deep&oldid=270441593) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| The Ancient Art of War in the Skies | `the-ancient-art-of-war-in-the-skies-ms-dos` | Kein deutscher Treffer; siehe weitere Quellen | – |
| The Complete Carriers at War: Fleet Carrier Operations in World War II | `the-complete-carriers-at-war-fleet-carrier-operations-in-world-war-ii-ms-dos` | Kein deutscher Treffer; siehe weitere Quellen | – |
| The Goonies | `the-goonies-c64` | Nachtrag: Filmartikel mit Spieleabschnitt; siehe weitere Quellen | Konkreten Ausschnitt prüfen |
| The Legacy | `the-legacy-ms-dos` | Kein passender Treffer | – |
| The Legend of Kyrandia Book One | `the-legend-of-kyrandia-book-one` | [The Legend of Kyrandia](https://de.wikipedia.org/w/index.php?title=The_Legend_of_Kyrandia&oldid=268109541) – Reihe/Variante, prüfen | CC BY-SA 4.0 |
| The Lost Patrol | `the-lost-patrol` | Nachtrag: Spielartikel; siehe weitere Quellen | Konkreten Ausschnitt prüfen |
| Theme Park | `theme-park-ms-dos` | [Theme Park](https://de.wikipedia.org/w/index.php?title=Theme_Park&oldid=271359803) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| They Stole a Million | `they-stole-a-million-c64` | [They Stole a Million](https://de.wikipedia.org/w/index.php?title=They_Stole_a_Million&oldid=267758802) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Thunderhawk AH-73M | `thunderhawk-ah-73m-ms-dos` | Kein deutscher Treffer; siehe weitere Quellen | – |
| Tiny Toon Adventures | `tiny-toon-adventures-nes` | Kein deutscher Treffer; siehe weitere Quellen | – |
| TMNT 2: The Arcade Game | `tmnt-2-the-arcade-game-nes` | [Teenage Mutant Ninja Turtles (Arcade-Spiel)](https://de.wikipedia.org/w/index.php?title=Teenage_Mutant_Ninja_Turtles_%28Arcade-Spiel%29&oldid=272359757) – Reihe/Variante, prüfen | CC BY-SA 4.0 |
| Tom Clancy's EndWar | `tom-clancy-s-endwar` | [Tom Clancy’s EndWar](https://de.wikipedia.org/w/index.php?title=Tom_Clancy%E2%80%99s_EndWar&oldid=269333065) – Reihe/Variante, prüfen | CC BY-SA 4.0 |
| UFO: Enemy Unknown | `ufo-enemy-unknown-ms-dos` | [UFO: Enemy Unknown](https://de.wikipedia.org/w/index.php?title=UFO%3A_Enemy_Unknown&oldid=270441592) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Ultima Underworld II: Labyrinth of Worlds | `ultima-underworld-ii-labyrinth-of-worlds` | [Ultima Underworld 2: Labyrinth of Worlds](https://de.wikipedia.org/w/index.php?title=Ultima_Underworld_2%3A_Labyrinth_of_Worlds&oldid=273176303) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Ultima Underworld: The Stygian Abyss | `ultima-underworld-the-stygian-abyss` | [Ultima Underworld: The Stygian Abyss](https://de.wikipedia.org/w/index.php?title=Ultima_Underworld%3A_The_Stygian_Abyss&oldid=273176575) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Uninvited | `uninvited-amiga` | [Uninvited (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Uninvited_%28Computerspiel%29&oldid=262578425) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Unirally | `unirally-snes` | Kein deutscher Treffer; siehe weitere Quellen | – |
| Wario Blast | `wario-blast-game-boy` | Kein passender Treffer | – |
| Wetlands | `wetlands-ms-dos` | Kein deutscher Treffer; siehe weitere Quellen | – |
| Whale's Voyage | `whale-s-voyage-ms-dos` | [Whale’s Voyage](https://de.wikipedia.org/w/index.php?title=Whale%E2%80%99s_Voyage&oldid=272776687) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Wing Commander | `wing-commander-ms-dos` | [Wing Commander (Computerspiel)](https://de.wikipedia.org/w/index.php?title=Wing_Commander_%28Computerspiel%29&oldid=272360866) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Wing Commander II | `wing-commander-ii` | [Wing Commander 2](https://de.wikipedia.org/w/index.php?title=Wing_Commander_2&oldid=271967089) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Winter Games | `winter-games` | [Winter Games](https://de.wikipedia.org/w/index.php?title=Winter_Games&oldid=270987162) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Wizardry: Proving Grounds of the Mad Overlord | `wizardry-proving-grounds-of-the-mad-overlord` | [Wizardry: Proving Grounds of the Mad Overlord](https://de.wikipedia.org/w/index.php?title=Wizardry%3A_Proving_Grounds_of_the_Mad_Overlord&oldid=269556451) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Worms | `worms` | [Worms (Computerspiel, 1995)](https://de.wikipedia.org/w/index.php?title=Worms_%28Computerspiel%2C_1995%29&oldid=265301187) – Spielartikel, Zuordnung prüfen | CC BY-SA 4.0 |
| Zork I | `zork-i` | [Zork](https://de.wikipedia.org/w/index.php?title=Zork&oldid=265001757) – Reihe/Variante, prüfen | CC BY-SA 4.0 |

### Ergänzung: englische Wikipedia-Links

Die folgenden zwölf Links hat der Auftraggeber am 23.12.2026 ergänzt. Sie
ändern die obige Auswertung zur **deutschen** Wikipedia nicht. Die Links
verweisen auf die beim Abruf ermittelte Artikelversion; die Zuordnung zum
jeweiligen Katalogspiel und die Eignung des Texts bleiben zu prüfen.

Für englische Wikipedia-Texte gilt grundsätzlich CC BY-SA 4.0 nach den
[Wikimedia-Hinweisen zur Nachnutzung](https://www.mediawiki.org/wiki/Wikimedia_APIs/Content_reuse).
Ein artikelbezogener Lizenzhinweis konnte wegen HTTP 429 nicht für alle
Seiten einzeln nachgeprüft werden; Rechte am konkreten Textausschnitt und
zusätzliche Angaben sind vor Übernahme zu prüfen. Die Lizenzen von Bildern
oder anderen Medien sind davon nicht umfasst.

| Spiel | Spiele-ID | Englischer Wikipedia-Artikel | Hinweis |
|---|---|---|---|
| 1942: The Pacific Air War Gold | `1942-the-pacific-air-war-gold-ms-dos` | [1942: The Pacific Air War](https://en.wikipedia.org/wiki/1942:_The_Pacific_Air_War?oldid=1312268518) | Grundspiel; Gold-Abgleich siehe Bearbeitungsstand |
| Abrams Battle Tank | `abrams-battle-tank-ms-dos` | [Abrams Battle Tank](https://en.wikipedia.org/wiki/Abrams_Battle_Tank?oldid=1338111073) | Spielartikel |
| B.S.S. Jane Seymour | `b-s-s-jane-seymour` | [BSS Jane Seymour](https://en.wikipedia.org/wiki/BSS_Jane_Seymour?oldid=1305005419) | Spielartikel |
| Batman: Return of the Joker | `batman-return-of-the-joker-nes` | [Batman: Return of the Joker](https://en.wikipedia.org/wiki/Batman:_Return_of_the_Joker?oldid=1390727370) | Spielartikel |
| Bedlam | `bedlam-ms-dos` | [Bedlam (1996 video game)](https://en.wikipedia.org/wiki/Bedlam_%281996_video_game%29?oldid=1384857107) | Fassung prüfen |
| Bucky O'Hare | `bucky-o-hare-nes` | [Bucky O'Hare](https://en.wikipedia.org/wiki/Bucky_O%27Hare?oldid=1389819207) | Figurenartikel mit Abschnitt über Videospiele; verweist auf einen [NES-Spielartikel](https://en.wikipedia.org/wiki/Bucky_O%27Hare_%28NES_video_game%29), der nicht gesondert abgerufen wurde |
| Burning Steel: Entscheidung im Atlantik | `burning-steel-entscheidung-im-atlantik-ms-dos` | [Great Naval Battles: North Atlantic 1939–43](https://en.wikipedia.org/wiki/Great_Naval_Battles:_North_Atlantic_1939%E2%80%9343?oldid=1353534314) | Zuordnung zum deutschen Titel noch offen |
| Chip 'N Dale | `chip-n-dale-nes` | [Chip 'n Dale Rescue Rangers](https://en.wikipedia.org/wiki/Chip_%27n_Dale_Rescue_Rangers_%28video_game%29?oldid=1385481681) | Spielartikel |
| Millennia: Altered Destinies | `millennia-altered-destinies-ms-dos` | [Millennia: Altered Destinies](https://en.wikipedia.org/wiki/Millennia:_Altered_Destinies?oldid=1323274996) | Spielartikel |
| Mission Critical | `mission-critical` | [Mission Critical](https://en.wikipedia.org/wiki/Mission_Critical_%28video_game%29?oldid=1373057730) | Spielartikel |
| Mortal Coil: Adrenalin Intelligence | `mortal-coil-adrenalin-intelligence` | [Mortal Coil: Adrenalin Intelligence](https://en.wikipedia.org/wiki/Mortal_Coil:_Adrenalin_Intelligence?oldid=1283289491) | Spielartikel |
| Noctropolis | `noctropolis-ms-dos` | [Noctropolis](https://en.wikipedia.org/wiki/Noctropolis?oldid=1359105733) | Spielartikel |

Der Artikel zu *Great Naval Battles* verweist unter anderem auf MobyGames.
Ob einzelne Aussagen daraus stammen, wurde nicht geprüft; solche Daten dürfen
für den Hintergrundprozess auch über Wikipedia nicht übernommen werden.

### Weitere vom Auftraggeber benannte Quellen

Die folgenden 18 Links für 17 Katalogspiele sind zusätzliche Kandidaten.
Anders als bei der ursprünglichen Bestandsaufnahme sind sie nicht alle
einzeln abgerufen oder auf eine konkrete Revision und Lizenz geprüft; die
Links zeigen auf den jeweils aktuellen Stand. Identität, Fassung,
Textumfang, Quellenherkunft und Rechte bleiben vor einer Nutzung zu prüfen.
Die Zahlen der ursprünglichen deutschen Suche oben sind historische
Suchergebnisse und berücksichtigen diese Nachträge nicht.

Für Wikipedia gelten grundsätzlich die oben verlinkten Wikimedia-Hinweise
zur Nachnutzung; die Rechte und Lizenzangaben des konkreten Ausschnitts
müssen unabhängig davon geprüft werden. Für C64-Wiki ist die konkrete
Lizenz und Herkunft des Texts noch ungeklärt; ein Link allein ist keine
Nutzungsfreigabe. Daten aus MobyGames bleiben auch bei indirekter Übernahme
über diese Quellen ausgeschlossen.

| Spiel | Spiele-ID | Quelle | Hinweis |
|---|---|---|---|
| Planet's Edge: The Point of no Return | `planet-s-edge-the-point-of-no-return-ms-dos` | [Planet's Edge](https://en.wikipedia.org/wiki/Planet%27s_Edge) | Englisch |
| R.C. Pro-Am | `r-c-pro-am-nes` | [R.C. Pro-Am](https://en.wikipedia.org/wiki/R.C._Pro-Am) | Englisch |
| RMS Titanic | `rms-titanic-c64` | [RMS Titanic](https://it.wikipedia.org/wiki/RMS_Titanic_(videogioco)) | Italienisch; Übersetzung erforderlich |
| Seal Team | `seal-team-ms-dos` | [SEAL Team](https://en.wikipedia.org/wiki/SEAL_Team_(video_game)) | Englisch |
| Sherman M4 | `sherman-m4-ms-dos` | [M4](https://en.wikipedia.org/wiki/M4_(video_game)) | Englisch; Titel und Fassung abgleichen |
| Snake Rattle'n'Roll | `snake-rattle-n-roll-nes` | [Snake Rattle 'n' Roll](https://en.wikipedia.org/wiki/Snake_Rattle_%27n%27_Roll) | Englisch |
| Task Force 1942 | `task-force-1942-ms-dos` | [Task Force 1942](https://en.wikipedia.org/wiki/Task_Force_1942) | Englisch |
| Tau Ceti | `tau-ceti` | [Tau Ceti](https://en.wikipedia.org/wiki/Tau_Ceti_(video_game)) | Englisch; Fassung prüfen |
| Temple of Apshai | `temple-of-apshai-c64` | [Temple of Apshai](https://en.wikipedia.org/wiki/Temple_of_Apshai) | Englisch; C64-Fassung prüfen |
| The Ancient Art of War in the Skies | `the-ancient-art-of-war-in-the-skies-ms-dos` | [The Ancient Art of War in the Skies](https://en.wikipedia.org/wiki/The_Ancient_Art_of_War_in_the_Skies) | Englisch |
| The Complete Carriers at War: Fleet Carrier Operations in World War II | `the-complete-carriers-at-war-fleet-carrier-operations-in-world-war-ii-ms-dos` | [Carriers at War II](https://en.wikipedia.org/wiki/Carriers_at_War_II) | Englisch; Artikel zum zweiten Teil, nicht zur Sammlung. Laut Artikel enthält die Sammlung diesen Teil; konkrete Aussagen zur Sammlung und Übertragbarkeit prüfen |
| The Goonies | `the-goonies-c64` | [Die Goonies: Die Videospiele](https://de.wikipedia.org/wiki/Die_Goonies#Die_Videospiele); [The Goonies im C64-Wiki](https://www.c64-wiki.com/wiki/The_Goonies) | Deutsch: Filmartikel mit Spieleabschnitt, Zuordnung zur C64-Fassung prüfen. C64-Wiki: Englisch, Lizenz und Herkunft offen |
| The Lost Patrol | `the-lost-patrol` | [Lost Patrol](https://de.wikipedia.org/wiki/Lost_Patrol_(Computerspiel)) | Deutsch; Zuordnung prüfen |
| Thunderhawk AH-73M | `thunderhawk-ah-73m-ms-dos` | [Thunderhawk](https://en.wikipedia.org/wiki/Thunderhawk_(video_game)) | Englisch; Fassung prüfen |
| Tiny Toon Adventures | `tiny-toon-adventures-nes` | [Tiny Toon Adventures](https://en.wikipedia.org/wiki/Tiny_Toon_Adventures_(video_game)) | Englisch; NES-Fassung prüfen |
| Unirally | `unirally-snes` | [Unirally](https://nl.wikipedia.org/wiki/Unirally) | Niederländisch; Übersetzung erforderlich |
| Wetlands | `wetlands-ms-dos` | [Wetlands](https://en.wikipedia.org/wiki/Wetlands_(video_game)) | Englisch |

## Entscheidung und Umsetzung

### Quelle, Zuordnung und Sprache

1. Der Auftraggeber recherchiert und wählt Quellen selbst; die obigen Links
   sind Kandidaten, keine Freigaben. Die interne `game.id` dient als
   Zuordnungsschlüssel. MobyGames-IDs und Daten aus dem Dump oder daraus
   abgeleitete Angaben dürfen nicht für diese Arbeit verwendet werden.
2. Der Auftraggeber prüft die Zuordnung zum konkreten Spiel und zur Fassung
   anhand unabhängig von MobyGames belegter Angaben. Reihen, Remakes,
   Fortsetzungen und gleichnamige Spiele dürfen nicht verwechselt werden.
   Eine bloße Übereinstimmung zwischen Wikipedia und Wikidata ist kein
   unabhängiger Beleg. Bei Zweifeln bleibt der Eintrag zunächst aus.
3. Der Auftraggeber erstellt eine deutsche Zusammenfassung und bei Bedarf
   Übersetzung selbst mit KI-Unterstützung, überprüft Aussagen, Sprache und
   Rechte und trägt das Ergebnis manuell in die lokale Quelldatei ein.
   Die Übersetzung wird als solche gekennzeichnet; Namen und Plattformbezug
   müssen erhalten bleiben. Externe KI-Dienste sind eine bewusste manuelle
   Entscheidung; Datenschutz, Datenübertragung und Kosten sind vorher zu
   prüfen.
4. Verwendet werden nur sachlich passende Quellen, soweit ihre
   Wiederverwendung zulässig ist. Ziel sind wenige gut lesbare Absätze zu
   Inhalt und Spielprinzip, keine bloße Wiederholung der Profilfelder.
   Reicht das Material nicht, entfällt der Abschnitt; es werden keine
   Aussagen erfunden.

Die Quellentexte sind zusätzliche Belege **nur für den Hintergrundabschnitt**.
Sie ersetzen nicht Genre, Entwickler, Publisher, Jahr, Plattformumfang oder
Zuordnungsregeln der Dump-Pipeline. Bei widersprüchlichen Angaben ist kein
Wert zu erraten; der Hintergrundtext wird zurückgestellt und der Konflikt
gemeldet. Diese eng begrenzte zusätzliche Inhaltsquelle ist eine
**präzise Ausnahme zur alleinigen Faktenquelle in ADR 0006**, ausschließlich
für die manuell gepflegten Hintergrundtexte.

### Rechte und Kennzeichnung

Die Wiederverwendung muss für jeden gewählten Text zulässig sein. Für die
Wikipedia-Nutzung ist nach den
[Wikimedia-Hinweisen zur Inhaltsnachnutzung](https://www.mediawiki.org/wiki/Wikimedia_APIs/Content_reuse)
die zutreffende Lizenz zu prüfen. Bei CC BY-SA sind insbesondere
Urheberangabe, Quell- und Lizenzlink sowie die Kennzeichnung von Änderungen
erforderlich; Bearbeitungen einschließlich Übersetzungen unterliegen den
jeweiligen Share-Alike-Bedingungen. Sichtbar beim Abschnitt stehen deshalb
Artikel und Sprachversion, ein Link auf die konkrete Artikelversion mit
zugänglicher Autorenhistorie, Lizenzname und Lizenzlink sowie gegebenenfalls
„gekürzt“ und gegebenenfalls „maschinell aus dem Italienischen übersetzt“
mit der jeweils zutreffenden Ausgangssprache. Zusätzlich
geforderte Angaben müssen erhalten bleiben. Der Lizenzhinweis bezieht sich
auf den betreffenden Abschnitt, nicht pauschal auf die ganze Website.

Artikel können fremde Inhalte oder abweichende Bedingungen enthalten; ein
allgemeiner API-Lizenzhinweis beweist nicht automatisch die Rechte am
konkreten Ausschnitt. Bei ungeklärten Rechten, fehlender Attribution oder
nicht erfüllbaren Lizenzbedingungen erfolgt **keine Veröffentlichung**.
Keine Bilder, Cover, Logos oder Reviews mitübernehmen. Diese Planung ersetzt
keine rechtliche Prüfung der konkreten Nachnutzung.

### Lokale Quelldatei und Prüfung

Die einzige versionierte Quelldatei ist
[`src/data/game-descriptions.json`](../../src/data/game-descriptions.json).
Sie enthält eine Liste `descriptions` mit `gameId`, `overview`, optional
`story` und `gameplay` sowie `sources`. Die einzelnen Quellen enthalten
`title`, `url`, `language`, `license`, `licenseUrl`, `attribution` und
`changes`; die [Funktionsreferenz](../README.md#spiele-und-bestätigte-playlist-zuordnungen)
beschreibt die Pflege.
Sie enthält ausschließlich zur Veröffentlichung vorgesehene Einträge,
jeweils mit `game.id`, deutschem Beschreibungstext und den für alle
verwendeten Quellen benötigten Herkunfts-, Lizenz- und Änderungshinweisen.
Bei Wikipedia gehört dazu ein Link auf die konkret verwendete Version mit
zugänglicher Autorenhistorie; bei Übersetzungen auch die Ausgangssprache.
Unfertige oder rechtlich ungeklärte Texte gehören nicht in diese Datei.

Die Aufnahme oder Änderung eines Eintrags ist eine bewusste redaktionelle
Handlung. Der Auftraggeber prüft den KI-Text und die belegten Aussagen vor
der Aufnahme; die Quelldatei ist kein automatisch aktualisierter Cache.
Fehler können durch Änderung oder Entfernung des Eintrags und einen erneuten
Build korrigiert werden. Der Build prüft Struktur, eindeutige und bekannte
Spiel-IDs, nicht leere Texte sowie erforderliche Quellen- und Lizenzangaben
und sichere URLs. Fehlerhafte Einträge oder eine fehlende vorgesehene
Quelldatei führen zu einem klaren Buildfehler. Ein fehlender Eintrag für ein
einzelnes Spiel ist dagegen zulässig. Solche Prüfungen ersetzen weder die
inhaltliche noch die rechtliche Prüfung.

### Datenfluss und Ausgabe

```text
Manuelle Recherche und Prüfung + ggf. KI-gestützte Zusammenfassung/Übersetzung
  → eine lokal gepflegte, versionierte Quelldatei
  → lokale Struktur- und Zuordnungsprüfung
  → loadContentData → statische Spieleseite + Markdown
```

Es gibt keinen automatischen Fetch, keinen separaten Abruf- oder
Übersetzungstask und keine dafür eingerichtete GitHub Action. `fetch:all`
beschafft oder verändert diese Beschreibungen nicht. `generate:site` liest
die Quelldatei lokal, prüft sie und bindet ihre Einträge in den gemeinsamen
Build ein; es führt dafür weder Netz- noch Modellzugriffe aus und verändert
die Datei nicht. Das gilt auch, wenn der bestehende Build in einer GitHub
Action läuft. Manuelle Recherche und die bewusste Nutzung eines externen
KI-Dienstes bleiben davon getrennt.

Der neue Abschnitt steht nach den Videoinhalten und vor dem Seitenfuß als
normales HTML, ohne JavaScript oder externe Browseranfragen. Text wird als
Text behandelt und wie Quellen-URLs mit vorhandenen Hilfen sicher ausgegeben.
Ohne geeigneten Datensatz bleibt die Seite unverändert. Die Markdown-Fassung
übernimmt Inhalt **und** Lizenz-/Quellenhinweise. Die Offline-App und die
öffentliche API v1 erhalten zunächst kein neues Hintergrundfeld; der Export
muss das neue Modellfeld ausdrücklich ausschließen, auch falls bestehende
Objekt-Spreads sonst zusätzliche Daten übernehmen würden. Eine spätere
Erweiterung benötigt gesonderte Prüfung von Lizenzangaben, App-Größe,
Offline-Verfügbarkeit und API-Vertrag.

Spieleseiten verwenden derzeit für Sitemap-`lastmod` das neueste Videodatum
([Nachtrag zu ADR 0003](0003-seitenstruktur-und-inhaltszuordnung.md)).
Eine spätere Änderung des Hintergrundtexts ohne neues Video wäre dort nicht
erkennbar. Diese ADR ändert die Datierungsregel **nicht**; vor Umsetzung ist
gesondert zu entscheiden, ob sie für solche Seiten angepasst werden soll.

## Prüfungen

- Offline-Fixtures für vorhandene und fehlende Spieleinträge,
  Übersetzungskennzeichnungen, mehrere Quellen, fehlende Lizenz/Quelle,
  doppelte oder unbekannte Spiele-IDs, unsichere URLs und beschädigte oder
  fehlende Quelldatei. Testtexte selbst verfassen, keine fremden Artikeltexte
  in Tests kopieren.
- HTML und Markdown auf Abschnittsposition, Quellen- und Lizenzangaben,
  Übersetzungskennzeichnung, Escaping und sichere URLs prüfen. Bei fehlendem
  Text bestehende Seiten unverändert lassen. Prüfen, dass App-Export und API
  v1 keine unbeabsichtigten neuen Felder enthalten.
- Gemeinsamen Offline-Build, `npm test` und die relevanten vollständigen
  lokalen Tests ausführen; Seitengröße und App-/API-Verträge prüfen. Prüfen,
  dass Generierung und Websitebesuch keine Quellen- oder KI-Abrufe auslösen.
- Vor Aufnahme jeden Text auf Spielidentität, Aussagen, Übersetzung und Rechte
  prüfen; keine MobyGames-Daten aus direkten oder indirekten Quellen verwenden.

## Folgen und offene Punkte

Der Vorschlag bietet manuell gepflegte, quellengebundene Texte ohne
zusätzliche Laufzeitabhängigkeit im Browser oder Netzwerk im Build. Dafür
entstehen redaktioneller Pflege-, Übersetzungs- und Lizenzprüfungsaufwand;
auch überprüfte KI-Texte können Fehler enthalten. Für Spiele ohne geeigneten
Eintrag entfällt der Abschnitt.

Vor Aufnahme von Texten müssen insbesondere die Lizenzprüfung des konkreten
Wiederverwendungswegs und die inhaltliche Prüfung erfolgen. Die
Sitemap-Datierung bleibt eine gesonderte Entscheidung.
Eine andere Datenquelle benötigt eine eigene technische und rechtliche
Bewertung. Dieser Vorschlag ist keine Freigabe für automatische Netzwerkabrufe,
kostenpflichtige Dienste oder Änderungen an bestehenden Daten und Ausgaben.

## Nachtrag vom 23.12.2026: spielbezogene Cachedateien

Auf ausdrücklichen Auftrag werden zusätzlich zu der bestehenden Quelldatei
einzelne Dateien `cache/game-descriptions/<gameId>.json` unmittelbar beim
Offline-Build eingelesen und veröffentlicht. Sie enthalten das jeweilige
Eintragsobjekt; die Spiele-ID muss dem Dateinamen entsprechen. Ein Spiel
darf insgesamt nur einmal vorkommen. Eine gesonderte manuelle Freigabe vor
der Veröffentlichung ist für diese Dateien nicht mehr vorgeschrieben.
Damit ersetzen diese Regeln die abweichenden Aussagen zur einzigen
Quelldatei und zur Freigabe oben. Prüfung der Identität, Belege und Rechte,
Quellenkennzeichnung und Ausschluss von MobyGames bleiben notwendig.

Die Beschreibungen können Teaser, Kurzfakten, Setting und Story, Gameplay
und Besonderheiten, Stärken und Schwächen sowie Zielgruppe enthalten.
Stärken und Schwächen sind als Fremdeinschätzungen kenntlich und benötigen
jeweils einen Quellenverweis; eine Kanalmeinung wird nicht unterstellt.
Bei unzureichenden Belegen bleiben Angaben oder ganze Abschnitte aus.
Das Datenformat und die angestrebten Textumfänge stehen in der
[Funktionsreferenz](../README.md#spiele-und-bestätigte-playlist-zuordnungen).
Der Build ruft weiterhin keine Quellen oder Modelle ab.

## Nachtrag vom 23.12.2026: Arbeitsablauf für weitere Spielebeschreibungen

Dieser Nachtrag konkretisiert die bisherige manuelle Bearbeitung. Copilot
beziehungsweise der beauftragte Agent darf Recherche, Übersetzung,
Formulierung und Prüfung selbst durchführen; eine zusätzliche menschliche
Einzelfreigabe ist für geeignete Cachedateien nicht vorgeschrieben. Die
Prüfpflichten und Rechte Dritter entfallen dadurch nicht. Die Bestandslisten
oben sind Recherchehilfen vom angegebenen Datum, keine geprüften Freigaben
für die nächsten Spiele.

### 1. Spiel und Quellen bestimmen

Für die Suche nach weiteren Quellen nach Möglichkeit auch Perplexity als
Recherchehilfe einsetzen. Mit Spieltitel, bekannten Alternativtiteln und der
konkreten Plattform gezielt nach zeitgenössischen Tests, Spieleartikeln,
Handbüchern sowie Angaben zu Publisher und Erscheinungsjahr suchen; bei
unterschiedlichen Regionen und Fassungen getrennte Anfragen stellen. Nur
öffentliche, nicht vertrauliche Suchangaben übermitteln. Ist Perplexity
nicht verfügbar oder erfordert der Zugriff eine nicht freigegebene Anmeldung
oder kostenpflichtige Nutzung, dies vermerken und andere Suchwege verwenden.

Perplexity-Antworten und -Quellenlisten sind Suchhinweise, keine Belege oder
Lizenzfreigaben. Vorgeschlagene Seiten wie unten beschrieben selbst öffnen,
auf Fassungsbezug, Herkunft, Unabhängigkeit und Rechte prüfen und
Widersprüche dokumentieren. Auch bei dieser Suche bleiben Archive.org und
MobyGames sowie mittelbar daraus übernommene Angaben ausgeschlossen.

1. Das beauftragte Spiel anhand der vorhandenen `game.id`, des Titels und
   der konkreten Plattform und Ausgabe bestimmen. Reihen, gleichnamige
   Spiele, Ports, Remakes, Erweiterungen und Bündel getrennt halten.
   Die ID ist nur ein interner Schlüssel; Titelähnlichkeit oder eine
   Playlist allein beweisen die Identität nicht.
2. Für jedes Spiel den passenden Artikel tatsächlich öffnen und lesen,
   Sprache und behandelte Fassung feststellen und den Text auf ausreichende
   Aussagen zu Inhalt und Spielweise prüfen. Deutschsprachige Wikipedia
   zuerst prüfen; falls nötig weitere Sprachversionen und vom Auftraggeber
   benannte Quellen hinzuziehen. Ein Link in einer Liste oder eine
   Suchergebnisvorschau ersetzt den Abruf nicht. Fehlende, gesperrte oder
   nicht lesbare Quellen als ungeprüft melden, nicht aus Vermutungen ersetzen.
3. Die Zuordnung mit mindestens einem geeigneten, unabhängig von
   MobyGames belegten Nachweis abgleichen, etwa einer Herstellerseite,
   zeitgenössischen Fachpresse oder einem geeigneten Handbuch. Auch dessen
   konkrete Fassung und Herkunft prüfen. Verschiedene Sprachversionen von
   Wikipedia, Wikidata und voneinander abgeschriebene Artikel zählen nicht
   automatisch als unabhängige Bestätigung. Einen vorgefundenen Link auf
   MobyGames oder Archive.org nicht als Beleg verwenden; auch keine daraus
   mittelbar übernommenen Angaben übernehmen. Die Verbote gelten für den
   gesamten Recherche- und Übersetzungsweg.
4. Pro verwendeter Quelle den tatsächlich gelesenen Artikel, Sprache,
   Autor beziehungsweise Mitwirkende, Datum oder feste Version, URL,
   einschlägigen Abschnitt und Nutzungsbedingungen nachvollziehbar
   festhalten. Bei Wikipedia eine konkrete `oldid` mit zugänglicher
   Autorenhistorie verlinken. Bei veränderlichen Seiten das Abrufdatum
   und gegebenenfalls Abschnitt oder Seitenzahl im Bearbeitungsstand
   dokumentieren. Eine Quelle nur für Aussagen verwenden, die sie
   tatsächlich trägt; bloß als Kontext geprüfte Quellen entsprechend
   kennzeichnen.

### 2. Belege, Widersprüche und Rechte prüfen

- Für jede übernommene Aussage prüfen, ob sie für die bezeichnete Ausgabe
  belegt ist. Allgemeine Angaben zum Grundspiel nicht ungeprüft auf eine
  Gold-Ausgabe, eine Neuauflage oder einen anderen Port übertragen.
  Erscheinungsjahr, Region, Entwickler, Publisher und Altersfreigabe
  gegebenenfalls auf die konkrete Version eingrenzen; eine USK-Angabe nicht
  für andere Fassungen oder Länder verallgemeinern.
- Widersprüche auch innerhalb einer Quelle dokumentieren. Quellenherkunft,
  Zeitpunkt, Fassung und Belegqualität vergleichen; eine Mehrheit ähnlicher
  Wikis entscheidet den Konflikt nicht. Bei wesentlichen Zweifeln an
  Identität oder Rechten bleibt das Spiel Entwurf. Ist nur eine einzelne,
  für das Verständnis nicht notwendige Angabe ungeklärt, darf sie
  weggelassen und der sonst belegte Text veröffentlicht werden. Der
  Widerspruch und die verbleibende Unsicherheit stehen im Bearbeitungsstand.
  Das präzisiert die frühere pauschale Zurückstellung bei Widersprüchen.
- Vor Übersetzung oder Textübernahme die Rechte des konkreten Ausschnitts,
  seine Lizenz, etwaige Fremdinhalte und die geplante Veröffentlichung
  prüfen. Bei CC BY-SA insbesondere Lizenz- und Quellenlink,
  Urheberangabe, Änderungshinweis und Share-Alike-Anforderungen erfüllen.
  Keine Bilder, Cover oder längeren fremden Textpassagen übernehmen.
  Bei eingeschränkten oder ungeklärten Rechten nicht annehmen, dass
  Attribution, eine Übersetzung oder Umformulierung allein die
  Veröffentlichung erlaubt. Insbesondere NC-/ND-Bedingungen und die
  Vereinbarkeit mit anderen übernommenen Texten vor Verwendung klären;
  gegebenenfalls Erlaubnis einholen oder auf den betroffenen Inhalt
  verzichten. Dies ist keine pauschale rechtliche Freigabe.
- Tatsachenabgleich und Übernahme geschützter Formulierungen unterscheiden.
  Fremdbewertungen nur mit zutreffender Zuordnung zur Quelle und Fassung
  wiedergeben; eine indirekt über Wikipedia referierte Rezension als
  solche kennzeichnen und nicht als selbst gelesenen Originaltest ausgeben.
  Aussagen weder durch Übersetzung noch durch Zusammenfassung verstärken.

### 3. Deutsch formulieren und gegenlesen

Fremdsprachiges Material nur im dafür zulässigen Umfang sinngemäß ins
Deutsche übertragen; Fachbegriffe, Eigennamen, Zahlen, Einschränkungen und
Plattformbezug am Original gegenprüfen. Die Ausgangssprache sowie
Zusammenfassung, Übersetzung und sonstige Änderungen bei der jeweiligen
Quelle angeben. Nicht belegte Inhalte, Werturteile, Spielzeiten oder
Altersfreigaben nicht ergänzen. Das Ergebnis verständlich und sachlich
formulieren, ohne Werbesprache, unnötige Wiederholungen oder wichtige
Handlungswendungen.

Die Beschreibung soll sich wie eine neutrale Spielebesprechung lesen:
Das Spiel und seine Eigenschaften stehen im Vordergrund, nicht der
Rechercheprozess. Belegte Tatsachen verständlich und zusammenhängend
darstellen; keine eigene Spielerfahrung, Kanalmeinung oder unbelegte
Wertung vortäuschen. Fremdeinschätzungen weiterhin erkennbar ihrer Quelle
und der besprochenen Fassung zuordnen. Für das Verständnis notwendige
Einschränkungen und Unsicherheiten nicht unterschlagen.

Liegen zu Stärken oder Schwächen mehrere geeignete, unabhängig gelesene
Besprechungen derselben Fassung vor, deren Einschätzungen berücksichtigen
und den jeweiligen Quellen zuordnen. Übereinstimmungen und Unterschiede
sachlich wiedergeben; keine Quelle oder Bewertung ergänzen, die nicht
tatsächlich geprüft werden konnte.

| Feld | Inhalt und angestrebter Umfang |
|---|---|
| `overview` | Teaser: Was ist das Spiel und worin liegt sein Reiz? 2–3 Sätze, 60–120 Wörter. |
| `facts` | Stichpunkte zu Genre, Plattform, Entwickler/Publisher, Release, USK, Spielmodi und ungefährer Spielzeit, soweit belegt; zusammen 50–100 Wörter. |
| `story` | Setting und Handlung ohne wichtige Wendungen, 100–200 Wörter. |
| `gameplay` | Kernmechaniken, Spielgefühl und Besonderheiten, 130–260 Wörter. |
| `strengths`, `weaknesses` | Je 2–3 sachliche, belegte Fremdeinschätzungen; beide Listen zusammen 100–200 Wörter. Keine eigene oder unterstellte Kanalmeinung. |
| `audience` | Zielgruppe, gegebenenfalls belegter Vergleich und Schwierigkeitsgrad, 60–120 Wörter. |

Die jeweils bisherige Obergrenze ist nun die angestrebte Untergrenze; die
neue Obergrenze beträgt das Doppelte davon. Diese Höchstlängen sind
redaktionell einzuhalten, aber keine automatische Buildbedingung. Zur
einheitlichen Kontrolle Wörter je Feld anhand von
Leerraumtrennung zählen; bei den Bewertungen beide Listen zusammenzählen.
Reichen Belege oder Rechte nicht aus, sind kürzere oder fehlende optionale
Abschnitte besser als erfundene Inhalte. Insbesondere `strengths` und
`weaknesses` nicht künstlich auffüllen. Nach dem Formulieren jede Aussage,
Übersetzung und Fremdeinschätzung erneut mit ihrer Quelle vergleichen.

### 4. Speichern, Status und Ausgabe kontrollieren

1. Den Entwurf je Spiel als `cache/game-descriptions/<gameId>.draft`
   speichern und den Bearbeitungsstand mit Spiele-ID, Datum, Quellen,
   konkreten offenen Fragen und Status in dieser ADR fortschreiben.
   Für weitere Spiele eine eigene Tabelle neben dem Stand der ersten fünf
   führen. `.draft` wird vom Build nicht eingelesen; ein Feld `status` ist
   kein Veröffentlichungsschalter.
2. Sind Identität, verwendete Aussagen und Rechte ausreichend geklärt,
   den Entwurf als `<gameId>.json` übernehmen, Entwurfsvermerke aus dem
   öffentlichen Text entfernen und den Status auf „Erstellt“ setzen. Es
   darf keine zweite Beschreibung für dieselbe ID in der zentralen Datei
   oder im Cache geben. Für offene wesentliche Fragen `.draft` beibehalten;
   fehlende optionale Details begründen, statt sie zu erfinden.
3. Die JSON-Datei enthält das Eintragsobjekt direkt: `gameId`, den nicht
   leeren deutschen `overview` und mindestens eine Quelle in `sources`.
   `facts`, `story`, `gameplay`, `strengths`, `weaknesses` und `audience`
   sind optional; vorhandene Textfelder und Listen müssen nicht leer sein.
   Jede Bewertung ist ein Objekt mit `text` und dem **nullbasierten**
   `source`-Index in `sources`. Jede Quelle braucht `title`, `url`,
   `language`, `license`, `licenseUrl`, `attribution` und `changes`;
   beide URLs müssen HTTP oder HTTPS verwenden. Lizenzbezeichnungen und
   Links müssen die konkreten Bedingungen zutreffend wiedergeben, nicht
   erfunden sein.
   Die Quellen am Ende der Beschreibung im bestehenden Format knapp halten:
   Titel und Link, Sprache, Urheberangabe, Lizenz und gegebenenfalls
   Änderungsangabe; keine zusätzlichen erklärenden Quellenbeschreibungen
   oder Rechercheprotokolle. Das Pflichtfeld `changes` kurz und zutreffend
   ausfüllen, etwa „Zusammengefasst und übersetzt“, sofern dies tatsächlich
   zutrifft. Ausführliche Prüfungen, Fassungsabgrenzungen und offene Fragen
   stehen im Bearbeitungsstand der ADR. Erforderliche Lizenz- und
   Urheberhinweise sowie für das Textverständnis nötige Einschränkungen
   bleiben erhalten.
4. Nach Cacheänderungen `npm test` und `npm run generate:site` ausführen.
   Auf der konkret erzeugten Spieleseite Beschreibung, alle Abschnitte,
   Fremdbewertungen und Quellen-/Lizenzhinweise sowie gegebenenfalls die
   Markdown-Fassung prüfen. Bei Entwürfen prüfen, dass sie nicht erscheinen.
   Ergebnis und offene Grenzen nennen; generiertes `docs/` nicht manuell
   bearbeiten oder in Commits aufnehmen.

Der Loader prüft JSON, Dateiname/ID, bekannte und doppelte IDs, nicht leere
erforderliche Felder, URLs, direkte MobyGames-Quellen und Bewertungsindizes.
Er prüft weder Quelleninhalt, indirekte Herkunft und Archive.org-Ausschluss
noch Übersetzung, Aussagewahrheit, tatsächliche Rechte oder Wortzahlen.
Der Offline-Build ist daher kein redaktioneller oder rechtlicher Nachweis
und startet weiterhin keine Recherche oder Modellanfragen.

### Prüfung des bisherigen Vorgehens

Die fünf bislang erstellten Cachedateien enthalten Quellenangaben und
werden ohne zusätzliche Freigabe eingelesen. Die Nachprüfung der Textlängen
am 23.12.2026 ergab: Mehrere Teaser und alle vorhandenen Story- und
Gameplay-Abschnitte liegen unter den Zielwerten; bei Abrams fehlen Story
und Bewertungen, bei Ace of Aces fehlen Schwächen. Das ist bei
unzureichender Grundlage zulässig, aber kein Nachweis, dass eine
ausführlichere Recherche unmöglich wäre. Für 1942 bleibt die oben genannte
Rechteprüfung der Dedoimedo-Zusammenfassungen offen; bei Abrams ist die
genannte Aussage zum Missionsablauf und Spielcharakter erneut zu prüfen.
Ein erfolgreicher Build oder der bisherige Status „Erstellt“ belegt weder
diese Rechte noch eine erneute Einzelprüfung aller historischen Tatsachen.

### Bearbeitungsstand: nächste fünf Spiele, 23.12.2026

Für die vier veröffentlichten Einträge stammen die Texte aus den jeweils
verlinkten deutschsprachigen Wikipedia-Versionen; sie wurden zusammengefasst
und neu formuliert. Die nachstehend genannten englischen Quellen wurden am
23.12.2026 für den unabhängigen Tatsachen- und Fassungsabgleich gelesen,
nicht als frei lizenzierte Übersetzungen oder Quelle von Fremdwertungen
übernommen. Es wurden weder Archive.org noch MobyGames als Quelle verwendet.
Spielzeit, Altersfreigaben und Stärken-/Schwächenlisten bleiben mangels
ausreichend geklärter Belege beziehungsweise Rechte weg. Die optionalen
Abschnitte unterschreiten teilweise die angestrebten Mindestlängen.

| Spiele-ID | Status | Geprüfte Quellen und verbleibende Fragen |
|---|---|---|
| `aces-of-the-pacific-ms-dos` | Erstellt | [Wikipedia, feste deutsche Version](https://de.wikipedia.org/w/index.php?title=Aces_of_the_Pacific&oldid=270709512); unabhängig Douglas Fick, *Computer Gaming World* Nr. 98, September 1992, S. 112–114, [PDF](https://www.cgwmuseum.org/galleries/issues/cgw_98.pdf), DOS-Grundspiel und Einsätze. Die Erweiterung WWII: 1946 ist getrennt. Keine indirekt über ausgeschlossene Archive belegten Rezensionen übernommen. |
| `aces-over-europe-ms-dos` | Erstellt | [Wikipedia, feste deutsche Version](https://de.wikipedia.org/w/index.php?title=Aces_over_Europe&oldid=267591836); unabhängig *Computer Gaming World* Nr. 115, Februar 1994, S. 24 und 26, [PDF](https://www.cgwmuseum.org/galleries/issues/cgw_115.pdf), DOS-Spiel und Einsätze. Die Wikipedia-Angabe zu 640 × 480 Pixeln steht im Widerspruch zur besprochenen 320 × 400-Darstellung und bleibt ungeprüft weg. Keine indirekt über ausgeschlossene Archive belegten Rezensionen übernommen. |
| `airships-conquer-the-skies` | Entwurf | [Entwicklerseite](https://www.zarkonnen.com/airships), [Presse-Factsheet](https://www.zarkonnen.com/airships/press) und [Update-Ankündigung](https://www.zarkonnen.com/airships/press/coop_conquest_august_16) von David Stark, Englisch. Keine unabhängige Bestätigung und keine freie Textlizenz festgestellt; der Entwurf bleibt unveröffentlicht. Das Koop-Update stammt von 2022, nicht vom 1.0-Termin 2018. |
| `akalabeth-world-of-doom` | Erstellt | [Wikipedia, feste deutsche Version](https://de.wikipedia.org/w/index.php?title=Akalabeth&oldid=272402717); unabhängig Robert Kosarko, [Hardcore Gaming 101, 29.10.2011](https://hardcoregaming101.net/akalabeth/), Apple-II-Fassung und spätere DOS-Fassung. Der Katalog ordnet Apple II zu und führt die Ultima Collection zusätzlich; die konkrete Videofassung wurde nicht verifiziert. Das widersprüchliche Erstveröffentlichungsjahr sowie das auch innerhalb von HG101 widersprüchliche Jahr der DOS-Fassung bleiben weg. |
| `al-qadim-the-genie-s-curse-ms-dos` | Erstellt | [Wikipedia, feste deutsche Version](https://de.wikipedia.org/w/index.php?title=Al-Qadim%3A_The_Genie%E2%80%99s_Curse&oldid=270709528); unabhängig Petra Schlunk, *Computer Gaming World* Nr. 121, August 1994, S. 38 und 40, [PDF](https://www.cgwmuseum.org/galleries/issues/cgw_121.pdf), DOS-Spiel und Grundmechaniken. Der Test nennt zusätzlich magische Fernkampfgeschosse und eine Schwertverbesserung; daher keine abschließende Aussage über unveränderliche Bewaffnung. Die [Steam-Seite](https://store.steampowered.com/app/1904640/AlQadim_The_Genies_Curse/) bezieht sich auf die Neuveröffentlichung von 2022; deren Datum und Publisher werden nicht auf die DOS-Erstveröffentlichung übertragen. |

#### Airships: weitere Quellenprüfung am 23.12.2026

Der Status bleibt **Entwurf**; die folgenden Seiten wurden ergänzend zur
Herstellerseite abgerufen und für Identität und Quellenrechte geprüft:

- Das englische [PCGamingWiki](https://www.pcgamingwiki.com/wiki/Airships:_Conquer_the_Skies)
  nennt das gesuchte Spiel, David Stark, Windows, macOS und Linux sowie
  Strategie, Echtzeit und Seitenansicht. Die Seite weist für ihre Inhalte
  [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/) aus;
  die Eignung der NC-Bedingung für die Veröffentlichung ist nicht geklärt.
  Es wurde kein Text daraus übernommen. Die Herkunft der einzelnen
  Spielangaben ist nicht vollständig ausgewiesen; ein Link auf die
  ausgeschlossene Datenbank in der Seitenleiste wurde nicht verwendet.
- [50gameslike: Echtzeitstrategie](https://www.50gameslike.com/de/beste-spiele-nach-genre/Echtzeit--Strategie)
  und die verlinkte `/all`-Variante führen das gesuchte Spiel auf. Sie nennen
  den **15. August 2018**, das PCGamingWiki, die
  [Steam-Produktseite](https://store.steampowered.com/app/342560/Airships_Conquer_the_Skies/)
  und das Hersteller-Factsheet dagegen den **16. August 2018**. Die Ursache
  der Abweichung ist ungeklärt; Quellenabhängigkeiten sind möglich. Eine
  unabhängige Bestätigung des Tages wird nicht behauptet. Die
  [World-of-Warships-Vergleichsliste](https://www.50gameslike.com/de/spiele-wie/world-of-warships)
  ist kein belastbarer Beleg für Airships.
- [weloveit.io](https://weloveit.io/game/342560/) benennt das richtige Spiel,
  übernimmt aber die Entwicklerbeschreibung und verwendet ausgewählte
  Steam-Rezensionen für seine Zusammenfassung. Diese Auswahl ist weder ein
  unabhängiger Herstellertext noch eine vollständige Auswertung aller
  Rezensionen; daraus wurden keine Wertungen oder Textpassagen übernommen.
- Das angegebene Airships-Wiki leitete auf `airships.miraheze.org` weiter,
  war beim Abruf aber technisch nicht erreichbar. Es bleibt ungeprüft.
  Die beiden angegebenen Steam-Links zur App 2858150 betreffen
  [Airships: Lost Flotilla](https://store.steampowered.com/app/2858150/),
  ein anderes Spiel; dessen Beschreibung und Bewertungen gelten nicht für
  Conquer the Skies. Die zwei angegebenen MobyGames-Links wurden gemäß
  Quellenverbot nicht verwendet.

Die Quellen verbessern den Tatsachenabgleich, belegen jedoch keine Erlaubnis,
die bisherige Zusammenfassung der Entwicklerbeschreibung zu veröffentlichen.
Attribution allein ersetzt diese Prüfung nicht. Für die Freigabe ist eine
geeignete Textlizenz oder Erlaubnis beziehungsweise ein nach den geltenden
Regeln zulässiger, eigenständig anhand überprüfter Tatsachen erstellter
Ersatztext nötig. Die genaue Datumsabweichung bleibt gesondert zu klären
oder die Tagesangabe wegzulassen.

### Bearbeitungsstand: weitere fünf Spiele, 24.12.2026

Die Quellen wurden am 24.12.2026 gelesen. Die beiden veröffentlichten
Beschreibungen beruhen auf den jeweils genannten Wikipedia-Versionen; die
Fachpresse diente ausschließlich zum unabhängigen Tatsachenabgleich. Die
übrigen Dateien waren zunächst nicht veröffentlichte Arbeitsentwürfe; der
aktuelle Status steht in der Tabelle. Kurze Abschnitte
und fehlende Bewertungen, Spielzeiten und Altersfreigaben sind bewusste
Grenzen der verfügbaren beziehungsweise für diesen Zweck geprüften Belege.

| Spiele-ID | Status | Geprüfte Quellen und verbleibende Fragen |
|---|---|---|
| `atac-the-secret-war-against-drugs-ms-dos` | Erstellt | Eigenständig formulierter Text zur DOS-Fassung anhand der unten dokumentierten Tatsachenquellen; Rezensionseinschätzungen sind den Quellen zugeordnet. |
| `b-s-s-jane-seymour` | Erstellt | Eigenständig formulierter Text zur Amiga-Fassung anhand der unten dokumentierten Tatsachenquellen. Die konkrete Fassung des Katalogvideos und die Übertragbarkeit einzelner Mechaniken auf DOS bleiben offen; der öffentliche Text grenzt die beschriebene Fassung entsprechend ein. |
| `batman-return-of-the-joker-nes` | Erstellt | [Englische Wikipedia, feste Version](https://en.wikipedia.org/w/index.php?title=Batman:_Return_of_the_Joker&oldid=1390727370), Abschnitte zur NES-Fassung; unabhängig Greatkev, [jeuxvideo.com, 16.06.2011](https://www.jeuxvideo.com/articles/0001/00015184-batman-return-of-the-joker-test.htm), französischer NES-Test. Der Test wurde nicht als frei lizenzierte Übersetzung oder für Bewertungen verwendet. Aussagen zur Game-Boy-Fassung und zum Genesis-Remake werden nicht auf NES übertragen. |
| `battle-bugs-ms-dos` | Erstellt | [Deutsche Wikipedia, feste Version](https://de.wikipedia.org/w/index.php?title=Battle_Bugs&oldid=272360134); unabhängig Robert L. Hayes Jr., *Computer Gaming World* Nr. 124, November 1994, S. 222 und 224, [PDF](https://www.cgwmuseum.org/galleries/issues/cgw_124.pdf), englischer PC-Test. Die [Steam-Seite](https://store.steampowered.com/app/1462210/Battle_Bugs/) betrifft die Neuveröffentlichung; deren Publisher wird nicht auf 1994 übertragen. Test und Shop dienten nur zum Abgleich, nicht als Text- oder Bewertungsübernahme. |
| `battle-isle-2-ms-dos` | Erstellt | Eigenständig formulierter Text zur DOS-Fassung anhand der unten dokumentierten Tatsachenquellen. Fremdwertungen, ungeprüfte Veröffentlichungsdaten und Amiga-Angaben bleiben weg. |

#### Battle Isle 2: weitere Quellenprüfung am 24.12.2026

Der frühere Entwurf wurde durch einen eigenständig anhand überprüfter
Tatsachen erstellten Text ersetzt; Status **Erstellt**. Die folgenden
Quellen wurden am 24.12.2026 geprüft:

- Richard Abbott, [Game Bytes Nr. 20](https://www.ibiblio.org/GameBytes/issue20/greviews/bi2.html),
  1994, Englisch, testet ausdrücklich die PC-Diskettenversion 1.0. Die
  Redaktion ordnet den angekündigten nordamerikanischen Titel
  **Battle Isle 2200** demselben Spiel zu und nennt Accolade als Publisher.
  Der Test trägt den Hinweis „alle Rechte vorbehalten“; er wurde nur zum
  Faktenabgleich genutzt, nicht als Text- oder Bewertungsübernahme.
- Andreas Toenne, [Game Bytes Nr. 18](https://www.ibiblio.org/GameBytes/issue18/flooks/bi2.html),
  Englisch, beschreibt eine frühe PC-CD-ROM-Fassung und erwartete seinerzeit
  einen US-Vertrieb durch SSI. Das widerspricht der späteren Accolade-Angabe;
  die ursprüngliche Prognose ist kein Nachweis für eine tatsächliche
  Veröffentlichung durch SSI. Zwischen CD-ROM und Diskette unterscheiden
  sich laut Abbott einzelne Präsentationsdetails.
- [My Abandonware](https://www.myabandonware.com/game/battle-isle-2200-229)
  führt den DOS-Titel Battle Isle 2200 mit 1994 und enthält einen HOTUD
  zugeschriebenen englischen Test. Ein genauer Autor, ein Datum und eine
  freie Textlizenz wurden dort nicht festgestellt. Die Seiten
  [GamersGlobal](https://www.gamersglobal.de/spiel/38392/battle-isle-2)
  und [Gamepressure](https://www.gamepressure.com/games/battle-isle-series/z6bd)
  nennen PC, aber abweichend den 01.01.1994 beziehungsweise 13.05.1993.
  Diese Tagesangaben werden nicht übernommen.
- [Old PC Gaming](https://oldpcgaming.net/battle-isle-2/) vermischt den
  Titel mit „Battle Isle 2220: Shadow of the Emperor“ und ist deshalb für
  die genaue Titelzuordnung ungeeignet. Der ausdrücklich genannte
  Archive.org-Download wurde nicht verwendet.
- Der [Usenet-Thread](https://groups.google.com/g/comp.sys.amiga.games/c/v0cwFkVGmd8W)
  von 1995 enthält widersprüchliche Behauptungen zur Amiga-Fassung; eine
  Einstellung durch Blue Byte ist damit nicht unabhängig belegt. Ein
  Amiga-Titel der Reihe darf nicht ohne weiteren Beleg mit Battle Isle 2
  gleichgesetzt werden; der Entwurf beschreibt ausschließlich DOS.
- Der [GameStar-Rückblick auf die Platinum-Sammlung](https://download.gamestar.de/public/32200/32289/10_2000_budget.pdf)
  von Oktober 2000 bewertet die Sammlung und ihre Bestandteile rückblickend;
  die Gesamtwertung gilt nicht als Originalwertung von Battle Isle 2.
  Seine Formulierung „zwei Jahre später“ bezogen auf 1991 weicht zudem von
  der Angabe 1994 im [GameStar-Rückblick von 2012](https://www.gamestar.de/artikel/hall-of-fame-battle-isle-2-rundentaktik-made-im-ruhrpott,2566551.html)
  ab. Die angegebene aktuelle [Strategie-Rangliste](https://www.gamestar.de/artikel/die-150-besten-strategiespiele-aller-zeiten,3360457,seite3.html)
  ist ebenfalls kein zeitgenössischer Originaltest.
- Die [deutsche](https://de.wikipedia.org/w/index.php?title=Battle_Isle_2&oldid=272372512)
  und [englische Wikipedia-Version](https://en.wikipedia.org/w/index.php?title=Battle_Isle_2200&oldid=1334942894)
  verweisen bei relevanten Aussagen und historischen Wertungen auf
  ausgeschlossene Archivquellen. Die
  [Reihenübersicht](https://de.wikipedia.org/wiki/Battle_Isle) ist kein
  unabhängiger Nachweis für das Einzelspiel. Kultboy lieferte HTTP 403;
  die vom Auftraggeber genannten Wertungen wurden nicht aus den
  ausgeschlossenen Quellen übernommen. Der MobyGames-Link blieb ungenutzt.

Die ergänzend genannten Quellen wurden wie folgt geprüft:

- DSE76, [Grospixels, Teil 2 des Seriendossiers](https://grospixels.com/site/bisle2.php),
  Französisch, nennt für Battle Isle 2 die PC-DOS-Fassung von 1994 und
  beschreibt Kampagne, Versorgung, Wetter und Aufklärung. Autor und Datum
  **24.09.2015** stehen auf der [ersten Seite](https://grospixels.com/site/bisle1.php).
  Eine freie Textlizenz wurde nicht festgestellt; der Artikel wurde zum
  Tatsachenabgleich verwendet, nicht als Text- oder Bewertungsübernahme.
- [Clásicos Básicos](https://www.clasicosbasicos.org/en/juegos/estrategia/battle-isle-2)
  beschreibt eine konkrete DOS-Kopie mit eigenen Screenshots und einem
  Hinweis auf das Handbuch. Da Herkunft und Textrechte nicht vollständig
  geklärt sind, dient die Seite nur als Kontext; es wurden keine
  Spieldateien heruntergeladen.
- [Cibby](https://cibby.app/games/battle-isle-2200-dos/) schreibt seine
  Spielebeschreibung und weitere Daten ausdrücklich MobyGames zu. Auch
  [Lutris](https://lutris.net/games/battle-isle-2/) enthält denselben
  Beschreibungstext. Beide wurden daher nicht als Beleg verwendet.
  [DOS Games Archive](https://www.dosgamesarchive.de/download/battle-isle-2200)
  verweist auf ausgeschlossene Quellen und ist kein unabhängiger Nachweis.
  Die AMR-Seite war technisch nicht erreichbar und bleibt ungeprüft.
- Die genannten Archive.org-Links wurden nicht aufgerufen. Die behaupteten
  PC-Zone-, PC-Gamer-, PC-Format- und PC-Review-Wertungen und Zitate
  konnten anhand zulässiger Originalquellen nicht verifiziert werden und
  wurden nicht übernommen.

Der neue Text verwendet die überprüften Tatsachen, keine geschützten
Artikelpassagen oder Fremdwertungen. Eine freie Lizenz der fremden Tests
wird nicht behauptet. Spielzeit, Altersfreigabe und Bewertungen fehlen;
der Storyabschnitt bleibt kürzer als der Zielwert.

#### B.S.S. Jane Seymour: weitere Quellenprüfung am 24.12.2026

Status **Erstellt**: Der frühere testnahe Entwurf wurde durch einen
eigenständig formulierten Text anhand überprüfter Tatsachen ersetzt, ohne
fremde Textpassagen oder Wertungen zu übernehmen. Die folgenden Seiten
wurden am 24.12.2026 geprüft; die beschriebenen Mechaniken beziehen sich
auf die Amiga-Fassung:

- Ein ergänzender Perplexity-Suchversuch zu beiden Titeln, DOS, Amiga,
  Tests, Publisher und Erscheinungsdatum leitete am 24.12.2026 zur Anmeldung
  weiter; ein Suchergebnis konnte daher nicht geprüft werden.
- Paul Nielsen, *Computer Gaming World* Nr. 85, August 1991,
  [PDF](https://www.cgwmuseum.org/galleries/issues/cgw_85.pdf), PDF-Seite 82:
  Die englische Branchenmeldung ordnet das von Konami vertriebene
  **Spacewrecked** dem zuvor als **BSS Jane Seymour** erschienenen Spiel zu.
  Sie ist ein zeitgenössischer Namensbeleg, aber kein DOS-Test.
- [Dazeland](https://www.dazeland.com/en/Amiga/Federation_Quest1.html)
  beschreibt die Amiga-Fassung auf Englisch aus eigener Spielerfahrung und
  nennt den vollständigen amerikanischen Titel. Der Rückblick behandelt
  Steuerung und Reparaturen; er ist kein Nachweis für deren identische
  Umsetzung unter DOS. Eine freie Lizenz wurde nicht festgestellt; keine
  Wertungen oder Textpassagen wurden übernommen.
- [My Abandonware](https://www.myabandonware.com/game/spacewrecked-14-billion-light-years-from-earth-31g)
  führt Spacewrecked unter DOS und nennt **1991**; ein redaktioneller Test
  fehlt auf der Seite. [SaveGameVault](https://savegamevault.com/games/spacewrecked-14-billion-light-years-from-earth/)
  nennt hingegen pauschal **1990** für alle Plattformen; die Herkunft der
  Angaben ist nicht ausreichend ausgewiesen. Das konkrete DOS-Jahr und
  regionale Veröffentlichungen bleiben deshalb offen.
- [Dungeon Crawlers](https://www.dungeoncrawlers.org/game/federation-quest-1-b-s-s-jane-seymour/)
  nennt beide Titel und mehrere Plattformen, verweist aber auf die
  ausgeschlossene Datenbank; die Herkunft der Angaben ist ungeklärt.
  Eine unabhängige Bestätigung wird daraus nicht abgeleitet.
- Der [Wikipedia-Artikel](https://en.wikipedia.org/wiki/BSS_Jane_Seymour?oldid=1305005419)
  verweist für relevante Aussagen auf ausgeschlossene Quellen. Die
  angegebene Lemon-Amiga-Seite und der ergänzend geprüfte PC-Joker-Link bei
  Kultboy lieferten HTTP 403 und bleiben ungeprüft. Das lesbare
  [Amigos-PDF](https://www.everythingamiga.com/wp-content/uploads/2017/02/AmigosIssue01.pdf)
  ergab bei der Textsuche keinen Treffer zu den Spielnamen; es wurde nicht
  als Test verwendet.

Die neue [deutschsprachige Komplettlösung bei Mogelpower](https://www.mogelpower.de/cheats/loesung.php?id=17212)
nennt keinen Autor und keine Plattform; sie stammt laut Seite aus *Dirty
Little Helper '98* und wird dort mit Genehmigung wiedergegeben. Diese
Genehmigung ist keine allgemeine Weiterveröffentlichungslizenz. Sie bestätigt
als Kontext die Bedeutung von Reparaturen und Robotern, wurde aber nicht
als Plattformnachweis oder Textvorlage verwendet. Die weiteren angegebenen
Download-, Spielelisten- und Soundtrack-Übersichten bieten keinen konkreten
DOS-Test. Die neu angegebenen MobyGames- und Archive.org-Links und die daraus
stammenden Durchschnittswertungen wurden nicht verwendet.

Die Quellen erlauben eine auf Amiga begrenzte, neu verfasste
Tatsachenbeschreibung, ohne eine freie Lizenz für die fremden Artikel zu
behaupten. Die DOS-Mechaniken und das konkrete DOS-Jahr bleiben ungeprüft;
die angegebene Filmfassung des Katalogvideos wurde nicht festgestellt.
Optional fehlen Bewertungen und Spielzeit; die Abschnittslängen liegen
teilweise unter den Zielwerten.

#### ATAC: weitere Quellenprüfung am 24.12.2026

Status **Erstellt**: Der frühere Entwurf wurde durch einen eigenständig
anhand überprüfter Tatsachen formulierten Text ersetzt. Die nachfolgenden
Seiten wurden am 24.12.2026 gelesen; eine Textlizenz für eine
Veröffentlichung der früheren Giant-Bomb-Zusammenfassung wurde nicht
festgestellt:

- Die englische [Wikipedia-Liste, Version 1385459549](https://en.wikipedia.org/w/index.php?title=List_of_MicroProse_games&oldid=1385459549)
  führt ATAC mit MS-DOS, 1992 und Argonaut auf. Die Zeile enthält keinen
  eigenen Einzelnachweis und keine ausführliche Spielbeschreibung.
- [DarkenedRoom, „ATAC: The secret war within DOSBox“](https://www.tales-from-darkenedroom.com/post/atac-the-secret-war-within-dosbox)
  (Englisch; veröffentlicht 11.07.2026, aktualisiert 05.11.2026) behandelt
  die DOS-Fassung und nennt Argonaut, MicroProse, 1992, Einsatzplanung und
  die Flugzeug- und Hubschraubertypen. Die Metadaten nennen DarkenedRoom als
  Autor; für den Text wurde keine freie Lizenz festgestellt.
- Der [HOTUD-Test bei My Abandonware](https://www.myabandonware.com/game/atac-the-secret-war-against-drugs-1bp)
  beschreibt die DOS-Ausgabe auf Englisch und bestätigt die Kombination
  aus Flugzeug, Hubschrauber und Einsatzverwaltung. Die Seite schreibt den
  Test HOTUD zu; ein genauer Autor, ein Datum und eine freie Textlizenz
  wurden nicht festgestellt. Es wurden keine Testbewertungen übernommen.
- Frank Gaskings [Games That Weren't](https://www.gamesthatwerent.com/2023/06/a-t-a-c-advanced-tactical-air-command/)
  vom 07.06.2023, aktualisiert 24.12.2025, behandelt die nicht erschienene
  **Amiga-Umsetzung** und erwähnt die veröffentlichte DOS-Fassung. Angaben
  aus Amiga-Vorschauen oder Vermutungen zum Abbruch sind keine gesicherten
  Aussagen über den Umfang der DOS-Fassung. Die
  [Review-Übersicht](https://www.gamesthatwerent.com/categories/reviews/)
  ist eine Kategorienseite, kein zusätzlicher unabhängiger Test.
- [VGTimes](https://vgtimes.com/games/atac-the-secret-war-against-drugs/)
  nennt DOS und 1992, behauptet aber zugleich, das Spiel sei noch nicht
  für PC erschienen. Wegen dieses Widerspruchs und unklarer Datenherkunft
  dient die Seite nicht als tragender Beleg.
  [Kotaku](https://kotaku.com/games/atac-the-secret-war-against-drugs)
  lieferte HTTP 403 und blieb inhaltlich ungeprüft.

Die ergänzend genannten Quellen und der darüber gefundene zeitgenössische
Test wurden wie folgt geprüft:

- Das [Centre for Computing History](https://www.computinghistory.org.uk/det/62129/ATAC:%20The%20Secret%20War%20Against%20Drugs/)
  führt das Sammlungsobjekt CH62129 als PC-DOS-Ausgabe auf 3,5-Zoll-Diskette
  von 1992 und nennt Argonaut und MicroProse. Der Beschreibungstext und
  das abgebildete Cover wurden nicht übernommen.
- Robin Matthews, *Computer Gaming World* Nr. 105, April 1993,
  [PDF](https://www.cgwmuseum.org/galleries/issues/cgw_105.pdf), S. 136 und
  138: Der englische zeitgenössische DOS-Test beschreibt die drei Modi,
  Fluggeräte, Kampagnen und Aufklärung. Die gescannten Seiten wurden mit
  lokaler Texterkennung gelesen. Einschätzungen im öffentlichen Text sind
  Matthews zugeordnet; es wurden keine Testpassagen übernommen.
- [Old-Games.RU](https://www.old-games.ru/game/3033.html) enthält einen
  russischsprachigen DOS-Rückblick von kreol zu Modi und Einsatzplanung.
  Ein Veröffentlichungsdatum und eine freie Textlizenz wurden nicht
  festgestellt. Der Artikel diente zum Tatsachenabgleich; weder Text noch
  Bewertung wurden übernommen.
- [PC Games Database](https://www.pcgamesdatabase.de/gameinfo.php?game_id=4012&sort=4)
  zeigt Testauszüge und Wertungen mehrerer Zeitschriften mit einer
  Genehmigung für die eigene Wiedergabe. Daraus folgt keine allgemeine
  Weiterveröffentlichungserlaubnis; die Auszüge und Wertungen wurden nicht
  übernommen. Das dort genannte Tagesdatum wurde nicht unabhängig geprüft.
- Die beiden angegebenen MigMan-Testadressen lieferten HTTP 404, Kultboy
  HTTP 403. Der französische Wikipedia-Artikel nennt eine Amiga-Ausgabe,
  während Games That Weren't die Amiga-Umsetzung als unveröffentlicht
  beschreibt; die Angabe wurde deshalb nicht übernommen. Die angegebenen
  MobyGames- und Archive.org-Links wurden nicht verwendet. Weitere nicht
  einzeln genannte Links wurden nicht als Belege herangezogen.

Der neue Text verwendet überprüfte Tatsachen und zugeordnete, eigenständig
zusammengefasste Fremdeinschätzungen, keine geschützten Artikelpassagen.
Eine freie Lizenz der Tests wird nicht behauptet. Spielzeit und USK-Angabe
bleiben mangels geprüfter Belege weg; Fakten und Bewertungsliste liegen
unter dem angestrebten Umfang.

### Bearbeitungsstand: Beach Head bis Bucky O’Hare, 24.12.2026

Die folgenden Quellen wurden am 24.12.2026 gelesen. Die freigegebenen
Texte sind anhand der jeweils genannten Tatsachen eigenständig formuliert;
einzelne Fremdeinschätzungen sind den Quellen zugeordnet. Es wurden keine
fremden Artikel- oder Handbuchpassagen und keine Bilder übernommen.
Archive.org und MobyGames sowie daraus übernommene Angaben dienten nicht
als Beleg. Eine Perplexity-Suche zu Bedlam lieferte nur eine dynamische
Seite ohne überprüfbares Ergebnis. Die spätere Prüfung der vom Auftraggeber
genannten Links ist unten dokumentiert; ein Suchergebnis wurde nicht als
Quelle behandelt.

| Spiele-ID | Status | Geprüfte Quellen und verbleibende Fragen |
|---|---|---|
| `beach-head-c64` | Erstellt | [C64-Wiki: Beach-Head](https://www.c64-wiki.de/wiki/Beach-Head), Abschnitte Spielablauf und Kritik; unabhängig Oswald Reim und Martin Scholer, *Rombachs C64-Spieleführer*, 1984, S. 33–34, [Buchauszug](https://www.c64-wiki.de/wiki/Beach-Head/Rombach). Der Auszug ist als solcher gekennzeichnet und kein eigener Wiki-Test. Erstes Spiel und Fortsetzung bleiben getrennt. |
| `bedlam-ms-dos` | Erstellt | Nach zusätzlichen Quellen des Auftraggebers durch eine eigenständig formulierte Beschreibung ersetzt. GameSpot-Test und unabhängige PC-Verpackung stützen die Zuordnung; Einschränkungen und Links siehe ergänzende Prüfung unten. |
| `beneath-a-steel-sky` | Erstellt | Kurt Kalata, [Hardcore Gaming 101, 14.07.2017](https://hardcoregaming101.net/beneath-a-steel-sky/), DOS-/Amiga-Rückblick; unabhängig [ScummVM, 02.08.2003](https://www.scummvm.org/news/20030802/), CD- und Diskettenausgabe, sowie [GOG](https://www.gog.com/en/game/beneath_a_steel_sky) zur aktuellen ScummVM-Ausgabe und zum Jahr. Die [deutsche Wikipedia](https://de.wikipedia.org/w/index.php?title=Beneath_a_Steel_Sky&oldid=264171431) nennt widersprüchlich 1993 und 1994; 1994 wird im Text daher den beiden anderen Quellen zugeordnet. Eine heutige USK-Angabe gilt nicht ungeprüft für die historische DOS-Fassung. |
| `bubble-bobble-c64` | Erstellt | [C64-Wiki: Bubble Bobble](https://www.c64-wiki.de/wiki/Bubble_Bobble), C64-Fassung, Gestaltung und Nutzerkritik; unabhängig Michael und Vita Ayala, [Hardcore Gaming 101, 27.06.2020](https://hardcoregaming101.net/bubble-bobble-console-ports/), Abschnitt zur C64-Umsetzung. Angaben und Wertungen anderer Ports wurden nicht auf den C64 übertragen. |
| `bucky-o-hare-nes` | Erstellt | Kurt Kalata, [Hardcore Gaming 101, 20.02.2015](https://hardcoregaming101.net/bucky-ohare-nes/), ausdrücklich NES statt Arcade; unabhängig Konami, [NES-Handbuch](https://www.thegameisafootarcade.com/wp-content/uploads/2017/02/Bucky-OHare-Game-Manual.pdf), 1992, S. 4–12 und 14–15, lokal per Texterkennung gelesen. Die [englische Wikipedia](https://en.wikipedia.org/wiki/Bucky_O%27Hare_(NES_video_game)) nennt unterschiedliche regionale Erscheinungsjahre; ein weltweites Erscheinungsjahr wird nicht behauptet. |

Die C64-Wiki-Seiten zeigen beim Abruf die Versionsnummern 315277,
263165 und 313904, die zugehörigen direkten `oldid`-Adressen lieferten
jedoch einen internen Fehler. Deshalb verweisen die Cachequellen auf die
tatsächlich lesbaren Artikelseiten mit Abrufdatum. Die Lizenzseite des
C64-Wiki nennt GNU FDL 1.2 oder später für Wikiartikel; für den dort
wiedergegebenen Rombach-Buchauszug wurde keine freie Lizenz festgestellt.
Auch für Hardcore Gaming 101, GOG, ScummVM und das Konami-Handbuch wurde
keine freie Textlizenz festgestellt. Die Quellenangaben behaupten keine
solche Lizenz. Die Spiele-Freewarefreigabe von Revolution ist keine
Lizenzfreigabe für fremde Artikeltexte.

Die kombinierten Bewertungslisten der fünf freigegebenen Beschreibungen
liegen unter dem angestrebten Mindestumfang; bei Beach Head gibt es nur
eine belastbar zugeordnete Schwäche. Bei Bucky O’Hare bleiben die Fakten
unter dem Zielumfang. Spielzeit und Altersfreigaben fehlen mangels
fassungsbezogener Belege.

#### Bedlam: ergänzende Quellenprüfung am 24.12.2026

Status **Erstellt**: Der Entwurf wurde nach Prüfung der ergänzenden Links
durch einen eigenständig formulierten Text ersetzt.

- [Eli's Software Encyclopedia](https://elisoftware.org/wiki/Bedlam_(PC,_CD-ROM)_GT_Interactive_Software_-_1996_USA,_Canada_Release)
  dokumentiert eine nordamerikanische PC-CD von GT Interactive mit
  Copyright 1996 und Anforderungen für **MS-DOS 6.0 und Windows 95**.
  Der wiedergegebene Verpackungstext beschreibt bis zu drei Kampfroboter,
  zerstörbare Umgebung und Rätsel. Dies ist ein unabhängiger Fassungs- und
  Identitätsbeleg; Werbetext und Cover werden nicht übernommen.
- Tim McDonalds [GameSpot-Test](https://www.gamespot.com/reviews/bedlam-review/1900-2538169/)
  beschreibt anhand der RATs, Biomex und Missionen erkennbar das gesuchte
  Spiel. Allerdings verknüpft die heutige Seite den Test irrtümlich mit
  *Bedlam* von 1988 und weist das Datum 01.05.2000 aus. Der Text selbst
  grenzt DOS und Windows nicht ausdrücklich voneinander ab. Deshalb sind
  detaillierte Steuerungs- und Testaussagen im öffentlichen Text als
  Angaben zur besprochenen PC-Fassung beziehungsweise als McDonalds
  Einschätzungen gekennzeichnet, nicht als exklusiv für DOS behauptet.
- Die [GameSpot-Vorschau](https://www.gamespot.com/articles/bedlam-preview/1100-2558444/)
  nennt ebenfalls Mirage und das passende Szenario, ist aber eine Vorschau
  mit Plänen, insbesondere zum Mehrspielermodus. Sie ist kein Beleg dafür,
  dass angekündigte Funktionen in der Endfassung vorhanden sind; auch sie
  ist heute falsch mit dem 1988er Spiel verknüpft. Die Seite trägt das
  Datum 03.03.2004, ohne dass daraus das ursprüngliche Erscheinungsdatum
  der Vorschau abgeleitet wird.
- [Gamepressure](https://www.gamepressure.com/games/bedlam-1996/ze3e0f)
  nennt dasselbe Spiel und DOS/Windows-95-Anforderungen. Der Artikel
  ähnelt in Aufbau und Details stark dem GameSpot-Test; seine Unabhängigkeit
  ist ungeklärt, daher wird er nicht als zusätzlicher unabhängiger Test
  gezählt. [The Collection Chamber](https://collectionchamber.blogspot.com/2018/05/bedlam.html)
  beschreibt das passende Spiel im Zusammenhang mit DOSBox, belegt aber
  nicht eindeutig, welche Fassung der Autor für den Rückblick gespielt hat.
  Die [My-Abandonware-Seite](https://www.myabandonware.com/game/bedlam-2n9)
  führt DOS und Windows getrennt auf; ihre Datenherkunft wurde nicht
  abschließend geklärt. Es wurden keine Spiele oder Downloads abgerufen.
- [LaunchBox](https://gamesdb.launchbox-app.com/games/details/84521-bedlam)
  führt die DOS-Fassung, die Herkunft der Beschreibung ist jedoch nicht
  geklärt. [GameFAQs](https://gamefaqs.gamespot.com/ps/573816-bedlam/reviews/31921)
  kennzeichnet den Nutzertext als **PlayStation**-Test; er ist kein
  DOS-Test. [Retro-Replay](https://retro-replay.com/db/playstation/bedlam/)
  nennt ebenfalls PlayStation und mischt dazu DOS-Bildbeschriftungen und
  fragwürdige moderne Grafikeffekte; die Seite ist kein DOS-Beleg.
  [Metacritic](https://www.metacritic.com/game/bedlam-1996/) und die
  [GOG-Wunschliste](https://www.gog.com/dreamlist/game/bedlam-1996) sind
  Kontext, kein unabhängiger DOS-Test. [Tasteray](https://www.tasteray.com/game/bedlam-igdb-95501)
  wiederholt den englischen Wikipedia-Einstieg und zählt nicht als
  unabhängige Bestätigung.
- Die angegebene [IGDB-Adresse](https://www.igdb.com/games/bedlam--1)
  führt zu einem anderen Spiel von **2014**. Grokipedia verweist für
  zahlreiche Aussagen auf die ausgeschlossenen Datenbanken und Archive
  und wurde nicht als Beleg verwendet. Die verschiedenen Wikipedia-Sprachen
  und die REST-Adresse sind keine unabhängigen Quellen. Die Wikipedia-
  Dateiseite kennzeichnet das Cover als nicht frei; es wurde nicht
  übernommen.
- The Computer Show war wegen DNS-Problemen nicht erreichbar; OldGames.sk,
  Lemon64 und UVList lieferten HTTP 403. Für die GitHub-Adresse wurde der
  Zugriff abgelehnt; sie blieb ungeprüft. Die MobyGames-Adressen und das
  dort gehostete Cover wurden entsprechend dem Quellenverbot nicht geöffnet.

Eine freie Lizenz der GameSpot-Rezension oder des Verpackungstextes wurde
nicht festgestellt. Wertungen sind als Fremdeinschätzungen gekennzeichnet;
der kombinierte Bewertungsabschnitt bleibt kürzer als der Zielumfang.

### Bearbeitungsstand: Burning Steel bis Caesar, 24.12.2026

Die Quellen wurden am 24.12.2026 gelesen. Die freigegebenen Beschreibungen
verwenden eigenständig formulierte Tatsachen und zugeordnete
Fremdeinschätzungen, keine Artikelpassagen oder Bilder. Archive.org und
MobyGames sowie daraus übernommene Angaben wurden nicht als Beleg verwendet.
Ein Versuch mit Perplexity lieferte lediglich eine dynamische Seite ohne
überprüfbares Ergebnis; ergänzend wurde unter anderem mit Brave gesucht.
Suchtreffer selbst sind keine Belege.

| Spiele-ID | Status | Geprüfte Quellen und verbleibende Fragen |
|---|---|---|
| `burning-steel-entscheidung-im-atlantik-ms-dos` | Erstellt | Der nachträglich geprüfte [Fassungsvergleich bei Schnittberichte.com](https://www.schnittberichte.com/schnittbericht.php?ID=617976) ordnet den deutschen Titel dem ersten Teil *Great Naval Battles: North Atlantic 1939–43* zu. [GamersGlobal](https://www.gamersglobal.de/spiel/65953/burning-steel-entscheidung-im-atlantik) nennt IO Design Group und SSI. Der vierte Teil ist ein anderes Spiel; dessen Tests werden nicht auf den Katalogeintrag übertragen. Einzelheiten siehe ergänzende Prüfung unten. |
| `burntime-ms-dos` | Erstellt | [Deutsche Wikipedia](https://de.wikipedia.org/w/index.php?title=Burntime&oldid=273224848), Handlung und Spielverlauf; unabhängig der selbst gespielte [Erfahrungsbericht von The CRPG Addict](https://crpgaddict.blogspot.com/2021/10/game-438-burntime-1993.html), 25.10.2021, nennt DOS und Amiga und beschreibt das Spiel ausführlich. Der Bericht weist seine tatsächlich gespielte Plattform nicht ausdrücklich aus: Detailbeobachtungen und Wertungen werden deshalb nicht als exklusiver DOS-Test ausgegeben. |
| `buzz-aldrin-s-race-into-space` | Erstellt | Scott A. May, [Compute!, Oktober 1993, S. 88](https://www.atarimagazines.com/compute/issue157/88_Buzz_Aldrins_Race_i.php), und Denny Atkin, [Compute!, Ausgabe 161](https://www.atarimagazines.com/compute/issue161/96_Three_from_Interplay.php), mit ausdrücklicher Unterscheidung der Disketten- und CD-Fassung; [deutsche Wikipedia](https://de.wikipedia.org/w/index.php?title=Buzz_Aldrin%E2%80%99s_Race_into_Space&oldid=272370346) zum Abgleich der DOS-Zuordnung. Die deutsche Wikipedia nennt 1992, die englische 1993; das Erscheinungsjahr bleibt im Text weg. Die CD-spezifischen Verbesserungen werden nicht der Diskettenfassung zugeschrieben. |
| `cadaver` | Erstellt | Amiga- und PC-Fassung sind in der Videoreihe belegt. Die Beschreibung behandelt ausdrücklich Amiga und beruht auf zwei unabhängigen Amiga-Spielberichten. Einzelheiten und Grenzen siehe unten. |
| `caesar-amiga` | Erstellt | [Deutsche Wikipedia](https://de.wikipedia.org/w/index.php?title=Caesar_%28Computerspiel%29&oldid=265711409), [Paizomen](https://paizomen.com/2020/08/26/caesar/) und [SierraVault](https://mirror.sierravault.net/games/caesar/1992-caesar) zum Amiga-Spiel. Letztere Seite referiert ein Handbuch und einen Amiga-Test, deren Originale nicht direkt zugänglich waren; die indirekte Herkunft ist im öffentlichen Text kenntlich gemacht. Publisher-Angaben widersprechen sich; eine regionale Zuordnung bleibt weg. Einzelheiten siehe unten. |

Die Amiga-Testseite bei Amiga Reviews zeigte eine Zugriffsprüfung, die
Lemon-Amiga-Seiten waren gesperrt und Amiga Hall of Light war technisch
nicht erreichbar. Diese Quellen wurden nicht als gelesen ausgegeben. Der
Game-Bytes-Test zu *Great Naval Battles II* wurde gelesen, aber nicht für
den ersten Teil verwendet. Die Rechte der nicht frei lizenzierten
Erfahrungsberichte und Tests wurden nicht als frei behauptet; es wurden
keine geschützten Formulierungen übernommen. Die Kurzfakten zu Burntime
und die Bewertungslisten beider freigegebenen Texte bleiben mangels
geeigneter Belege unter dem Zielumfang. Spielzeit und Altersfreigaben
fehlen mangels sicherer Fassungsbelege.

#### Ergänzende Quellenprüfung der drei Entwürfe am 24.12.2026

- **Burning Steel:** Der vom Auftraggeber genannte
  [Fassungsvergleich](https://www.schnittberichte.com/schnittbericht.php?ID=617976)
  bezeichnet *Entscheidung im Atlantik* ausdrücklich als deutschen Titel
  von *Great Naval Battles: North Atlantic 1939–43* und vergleicht eine
  deutsche mit einer englischen DOS-Ausgabe. Der Status ist damit
  **Erstellt**. Die ebenfalls genannten Besprechungen bei
  [SUBSIM](https://www.subsim.com/subsim-review-great-naval-battles-iv/)
  und [HistoryNet](https://historynet.com/multi-media-review-great-naval-battles-iv-burning-steel-1939-1942-mh/)
  behandeln ausdrücklich **Teil IV**, nicht den ersten Teil. Angaben zu
  Entwickler, Szenario-Editor und Spielweise von Teil IV sind deshalb
  kein Beleg für den vorliegenden Katalogeintrag. Der Fassungsvergleich
  selbst beschreibt nur wenige Spielmechaniken: Story, Gameplay, Fakten
  und Zielgruppe bleiben kürzer als der Zielumfang; die Bewertungsliste
  entfällt mangels hinreichend fassungsbezogener Bewertungen.
- **Cadaver:** [The King of Grabs](https://thekingofgrabs.com/2026/04/27/cadaver-amiga/),
  [Super Adventures in Gaming](http://superadventuresingaming.blogspot.com/2012/05/cadaver-amiga.html)
  und [Old-Games.com](https://www.old-games.com/download/186/cadaver)
  besprechen ausdrücklich Amiga, nicht DOS. Die
  [Sammlung bei OldGames.sk](https://www.oldgames.sk/docs/cadaver/reviews.php)
  enthält zwei Grundspielbesprechungen, weist deren Fassung aber nicht
  eindeutig aus; der Text von Chris Burns entspricht dem von DOSGamer
  zitierten Amiga-Test und ist keine unabhängige DOS-Rezension. Amiga
  Reviews zeigte eine Zugriffsprüfung, Lemon Amiga lieferte HTTP 403 und
  Amiga Magazine Rack war technisch nicht erreichbar. Die englische und
  deutsche Wikipedia nennen beide das Spiel, sind aber kein voneinander
  unabhängiger Fassungsnachweis; ihre Aussagen zum DOS-Erscheinungsjahr
  sind zudem nicht eindeutig miteinander vereinbar. Der frühere DOS-bezogene
  Entwurf wurde zunächst zurückgestellt; zur späteren Korrektur siehe unten.
- **Caesar:** [Paizomen](https://paizomen.com/2020/08/26/caesar/)
  führt Amiga neben anderen Plattformen und nennt das Einzelspiel.
  [SierraVault](https://mirror.sierravault.net/games/caesar/1992-caesar)
  fasst eine Anleitung zusammen und referiert einen Amiga-Format-Test;
  Originalhandbuch und Originaltest waren beim Abruf durch die jeweiligen
  Seiten nicht zugänglich. Die Angaben werden deshalb ausdrücklich als
  indirekt gekennzeichnet. Die [IGN-Seite](https://www.ign.com/games/caesar)
  vermischt mehrere Plattformen; die angezeigte Wertung darf nicht ohne
  Prüfung des verlinkten Tests der Amiga-Fassung zugeschrieben werden.

#### Cadaver: Korrektur der Videoplattformen und Freigabe

Der Auftraggeber bestätigt Amiga zu Beginn der Reihe. Die Beschreibung von
Folge 9 nennt die PC-Fassung; Folge 11 dokumentiert Alexanders späteren
Wechsel von Amiga auf PC nach einem Bug. Der Katalog führt daher beide
Plattformen, ohne die bestehende ID `cadaver` oder Route zu ändern. Eine
fassungsübergreifende Jahresangabe bleibt nach der Metadatenregel offen.

Mallo, [The King of Grabs](https://thekingofgrabs.com/2026/04/27/cadaver-amiga/),
und Ray Hardgrit, [Super Adventures in Gaming](https://superadventuresingaming.blogspot.com/2012/05/cadaver-amiga.html),
wurden am 24.12.2026 für die ausdrücklich bezeichnete Amiga-Fassung gelesen.
Beide schildern eigene Spielerfahrungen; die Beschreibung übernimmt keine
geschützten Textpassagen oder Bilder. Die Amiga-Beobachtungen werden nicht
als Beleg für Unterschiede oder Eigenschaften der PC-Fassung ausgegeben.
Die Story bleibt mangels weiterer gesicherter Angaben unter dem Zielumfang;
Spielzeit und Altersfreigabe wurden nicht erfunden. Der
Amiga-bezogene Text ist **Erstellt**.
  Die Beschreibung bei Playclassic entspricht einer von SierraVault als
  MobyGames-Text gekennzeichneten Passage und wird nicht verwendet.
  SierraVault belegt einige Angaben selbst mit ausgeschlossenen Quellen;
  nur die dort ausdrücklich auf Handbuch beziehungsweise Amiga Format
  zurückgeführten Angaben werden herangezogen. Die widersprüchlichen
  Publisher-Angaben bleiben ohne regionale Zuordnung. Status **Erstellt**;
  eine einzelne indirekt zugeordnete Stärke ersetzt keine vollständig
  belegten Stärken- und Schwächenlisten.

Es wurden keine geschützten Passagen, Cover oder Screenshots übernommen.
Für die nicht frei lizenzierten Quellen wird keine freie Lizenz behauptet.

### Bearbeitungsstand: Carrier Command bis Civilization, 24.12.2026

Die Quellen wurden am 24.12.2026 gelesen; fremde Bilder und längere
Textpassagen wurden nicht übernommen. Die Zielumfänge werden bei einzelnen
Abschnitten unterschritten, statt unbelegte Aussagen hinzuzufügen.
Spielzeit und Altersfreigaben bleiben weg, wenn sie nicht für die jeweilige
Fassung gesichert sind.

| Spiele-ID | Status | Geprüfte Quellen und verbleibende Fragen |
|---|---|---|
| `carrier-command-amiga` | Erstellt | [Mallo, The King of Grabs, 13.11.2022](https://thekingofgrabs.com/2022/11/13/carrier-command-amiga/) beschreibt ausdrücklich das Amiga-Original und bewertet dessen Steuerung und Wegfindung. [Wikipedia, feste Version](https://de.wikipedia.org/w/index.php?title=Carrier_Command&oldid=265004440) ergänzt das Versorgungssystem. Eine genaue Spielzeit ist nicht belegt; die Bewertungsliste und der Storyabschnitt bleiben unter dem Zielumfang. |
| `cash-amiga` | Erstellt, kurze Fassung | [GameFAQs](https://gamefaqs.gamespot.com/amiga/644823-cash) nennt das Amiga-Spiel, Max Design und die europäische Veröffentlichung 1991. Die bei [GameBiz](https://gamebiz.org/videospiele/cash-die-handelssimulation/) abgebildete originale Verpackungsrückseite belegt Marktprinzip, Personenzahl, Computergegner und Sprache; nur diese direkt geprüften Verpackungsangaben werden verwendet. Die [Videobeschreibung von Folge 2](https://www.youtube.com/watch?v=c6FWrWmOCkY) nennt Schiffe, [Folge 6](https://www.youtube.com/watch?v=ZaVWmAridxk) eine Mehrpersonenpartie. Die Videos selbst wurden nicht ausgewertet. GameBiz nennt für Spielprinzip und Mehrspieler auch MobyGames; entsprechende redaktionelle Angaben wurden nicht übernommen. Amigaland verwendet erkennbar dessen Beschreibung und bleibt ausgeschlossen. Ein unabhängiger ausführlicher Amiga-Test fehlt; deshalb fehlen Story und Bewertungen, Gameplay und Fakten sind kurz. |
| `chip-n-dale-nes` | Erstellt | [Roberto Rodriguez, Retro Game Reviews, 31.05.2015](https://www.retrogamesreview.co.uk/2015/05/chip-n-dale-rescue-rangers-nes-review.html), und [nexgam, NES-Test](https://www.nexgam.de/nes/chip-n-dale-rescue-rangers-nes) behandeln beide die NES-Fassung und ihre Spielelemente; Wertungen sind den jeweiligen Besprechungen zugeordnet. Story und Bewertungsliste bleiben unter dem Zielumfang. |
| `christoph-kolumbus-ms-dos` | Erstellt | [Wikipedia, feste Version](https://de.wikipedia.org/w/index.php?title=Christoph_Kolumbus_%28Computerspiel%29&oldid=265012232) beschreibt das Grundspiel; die [Steam-Seite](https://store.steampowered.com/app/3020300/) bestätigt Identität und Grundprinzip der englischen Neuveröffentlichung *Exploration*. Deren Publisher, Veröffentlichungsjahr und technische Angaben gelten nicht automatisch für die deutsche DOS-Erstausgabe. Das über Steam verlinkte englische Handbuch betrifft ausdrücklich die CD-Ausgabe von 1995 und wurde nicht als Nachweis für Unterschiede der Diskettenfassung verwendet. Ein unabhängig zugänglicher DOS-Test fehlt; Bewertungen entfallen. Die Story bleibt kürzer als der Zielumfang. |
| `civilization-ms-dos` | Erstellt | [Wikipedia, feste Version](https://de.wikipedia.org/w/index.php?title=Civilization_%28Computerspiel%29&oldid=272360789) und [4NERDS, Civilization (1991)](https://4nerds-gaming.com/game-civilization-1991/) behandeln das erste Spiel; 4NERDS bezeichnet DOS als Originalplattform und enthält eine redaktionelle Einschätzung. Die Seite wirkt teilweise vorlagenhaft und enthält Werbelinks; eine persönliche Testerfahrung wird ihr nicht unterstellt. Story und Bewertungsliste bleiben unter dem Zielumfang. |

Perplexity lieferte eine dynamische Seite ohne auswertbares Ergebnis. Eine
freie Lizenz wurde für die nicht frei lizenzierten Quellen nicht behauptet;
die Beschreibungen formulieren Tatsachen eigenständig und ordnen
Fremdeinschätzungen zu. Archive.org und MobyGames wurden nicht verwendet.

### Bearbeitungsstand: Comanche bis Der Patrizier, 24.12.2026

Die nachstehenden Artikel und Seiten wurden am 24.12.2026 gelesen; die
genannten Videobeschreibungen dienen nur zum Abgleich und nicht als Ersatz
für die ungesehenen Videos. Eine kostenlose Perplexity-Abfrage lieferte
keine auswertbare Antwort; weitere Suchdienste waren eingeschränkt.
Geschützte Passagen und Bilder wurden nicht übernommen. Fehlende
Altersfreigaben, Spielzeiten oder optionale Wertungen wurden nicht ergänzt.

| Spiele-ID | Status | Geprüfte Quellen und verbleibende Fragen |
|---|---|---|
| `comanche-operation-white-lightning` | Erstellt, kurze Fassung | [Stay Forever, Begleittext zu Folge 120](https://www.stayforever.de/podcast/comanche-sf-120), und [Mallo, The King of Grabs](https://thekingofgrabs.com/2018/01/04/comanche-maximum-overkill-pc/) bestätigen das DOS-Grundspiel von 1992, NovaLogic und die Voxeltechnik. Die feste [Wikipedia-Version](https://de.wikipedia.org/w/index.php?title=Comanche%3A_Operation_White_Lightning&oldid=273075295) grenzt die deutsche Ausgabe und Erweiterungen ab. [Paul Kautz, GameStar](https://www.gamestar.de/artikel/comanche-das-vergessene-grafikwunder-report,3412011.html), beschreibt seine persönliche Einschätzung im frei lesbaren Autorenkasten; die zitierten und auf ausgeschlossene Archive verweisenden Rezensionen wurden nicht verwendet. Die Videobeschreibung von Folge 8 nennt zusätzlich Mac OS; die Beschreibung bezieht sich nur auf das DOS-Grundspiel. Detaillierte Missionsmechaniken bleiben offen. |
| `darklands-ms-dos` | Erstellt | [Wikipedia, feste Version](https://de.wikipedia.org/w/index.php?title=Darklands&oldid=272578793), und die [Steam-Produktseite](https://store.steampowered.com/app/327930/Darklands/) behandeln das MicroProse-Spiel und sein Grundprinzip. Mothstatics [GOG-Rezension](https://www.gog.com/en/game/darklands) vom 16.10.2011 beschreibt ausdrücklich nur einen ersten Eindruck nach wenigen Stunden; die zugeordneten Wertungen werden entsprechend eingeschränkt. [The CRPG Addict](https://crpgaddict.blogspot.com/2019/07/darklands-summary-and-rating.html) bewertet die DOS-Fassung nach einem vollständigen Spieldurchlauf; die jeweiligen Einschätzungen sind getrennt zugeordnet. Die Steam-Ausgabe und ihr Publisher Ziggurat sind nicht mit der ursprünglichen DOS-Veröffentlichung gleichzusetzen. |
| `darkwing-duck-nes` | Erstellt | Die feste [Wikipedia-Version](https://de.wikipedia.org/w/index.php?title=Darkwing_Duck_%28Computerspiel%29&oldid=265013444), [Retro Game Reviews](https://www.retrogamesreview.co.uk/2021/11/disneys-darkwing-duck-nes-review.html) und [nexgam](https://www.nexgam.de/nes/darkwing-duck-nes) behandeln das NES-Spiel. Die in Wikipedia referierte Game-Boy-Rezension wurde nicht als NES-Test übernommen. Veröffentlichungsjahre sind regional unterschieden. |
| `defender-of-the-crown-amiga` | Erstellt | [Wikipedia, feste Version](https://de.wikipedia.org/w/index.php?title=Defender_of_the_Crown&oldid=270978417), [Mallo, The King of Grabs](https://thekingofgrabs.com/2018/09/04/defender-of-the-crown-amiga/), und [Jimmy Maher, The Digital Antiquarian](https://www.filfre.net/2015/04/defender-of-the-crown/) beschreiben das Amiga-Original. Die Besprechungen bewerten es unterschiedlich; die Einschätzungen sind getrennt zugeordnet. Mahers eigene Spielerfahrung und Analyse wurden herangezogen, nicht die auf ausgeschlossene Datenbanken verlinkten anderen Spiele. Spätere Portierungen und Remaster sind keine Belege für Eigenschaften des Originals. |
| `der-patrizier` | Erstellt | [Wikipedia, feste Version](https://de.wikipedia.org/w/index.php?title=Der_Patrizier_%28Computerspiel%29&oldid=265016155), beschreibt das erste Spiel; [Christian Schmidt, GameStar](https://www.gamestar.de/artikel/die-akte-ascaron-grosse-hits-grosse-reinfaelle,1958674.html), nennt es für 1992 im Kontext von Ascon. Die [Videobeschreibung von Folge 9](https://www.youtube.com/watch?v=-I6QQj-n_-I) nennt Amiga, Atari ST und DOS und weist auf Unterschiede hin. Die CD-Fassung wird in Folgen 11 und 12 gesondert behandelt. Ein unabhängig zugänglicher, eindeutig zugeordneter Test fehlt; deshalb keine Stärken- oder Schwächenliste und keine Übertragung fassungsspezifischer Details. Die in Wikipedia über ausgeschlossene Archive referierten Besprechungen wurden nicht verwendet. |

Die Story-, Bewertungs- und Zielgruppenabschnitte bleiben teilweise unter
dem Zielumfang; die Comanche-Beschreibung ist insgesamt besonders knapp.
Bei den nicht frei lizenzierten Quellen wurden Tatsachen eigenständig
formuliert und kurze Einschätzungen dem jeweiligen Urheber zugeordnet.
Archive.org und MobyGames wurden weder unmittelbar noch mittelbar als
Beleg verwendet.

### Bearbeitungsstand: Die Siedler bis Falcon Patrol, 24.12.2026

Die Quellen wurden am 24.12.2026 geprüft. Die als `.json` abgelegten
Beschreibungen sind im Offline-Build verfügbar; `.draft` bezeichnet
unveröffentlichte Arbeitsstände und ist keine Freigabe. Perplexity lieferte
keine auswertbare Antwort, die weitere Suche ergab teils keine geeigneten
Treffer. Archive.org und MobyGames wurden nicht als Quellen verwendet.
Ein Verweis auf eine ausgeschlossene Quelle genügt nicht als Nachweis, dass
eine andere Angabe unabhängig von ihr ist.

| Spiele-ID | Status | Quellen und offene Fragen |
|---|---|---|
| `die-siedler-ms-dos` | Entwurf | [Wikipedia, feste Version](https://de.wikipedia.org/w/index.php?title=Die_Siedler_%28Computerspiel%29&oldid=269304149) beschreibt das Original und den DOS-Port. [DOS Games Archive](https://www.dosgamesarchive.com/download/the-settlers) führt eine DOS-Demo, verlinkt aber auch ausgeschlossene Quellen; die Herkunft der Angaben ist ungeklärt. Ein unabhängiger DOS-Abgleich und insbesondere der Splitscreen-Nachweis fehlen. |
| `die-siedler-ii-veni-vidi-vici-ms-dos` | Erstellt | [Wikipedia, feste Version](https://de.wikipedia.org/w/index.php?title=Die_Siedler_II_%E2%80%93_Veni%2C_Vidi%2C_Vici&oldid=271088314) und die englische [GOG-Seite](https://www.gog.com/en/game/the_settlers_2_gold_edition) behandeln Aufbau und Warenwege. Die spätere Gold Edition ist nicht mit dem Grundspiel gleichzusetzen; eine eigenständige Bewertung, Spielzeit und Altersfreigabe fehlen. |
| `dogfight-air-duel-ms-dos` | Entwurf | Die feste [Wikipedia-Version](https://de.wikipedia.org/w/index.php?title=Dogfight%3A_80_Years_of_Aerial_Warfare&oldid=272368336) und [GOG](https://www.gog.com/en/game/dogfight_80_years_of_aerial_warfare) ähneln sich bei Modi, Flugzeugen und Szenarien auffallend. Die Unabhängigkeit des Abgleichs und die Textrechte sind ungeklärt; ein weiterer DOS-Test oder das Handbuch ist nötig. |
| `doom-ms-dos` | Erstellt | [Wikipedia, feste Version](https://de.wikipedia.org/w/index.php?title=Doom_%281993%29&oldid=272360801), und Jimmy Maher, [The Digital Antiquarian](https://www.filfre.net/2020/06/the-shareware-scene-part-5-narratives-of-doom/), Englisch, behandeln das DOS-Spiel. Mahers eigene Einordnung ist ihm zugeordnet. Zusätzliche Inhalte späterer Ausgaben werden nicht dem Original zugeschrieben; eine belegte Schwäche fehlt. |
| `dragon-s-lair-ms-dos` | Entwurf, Recherchehinweis | [PCGamingWiki](https://www.pcgamingwiki.com/wiki/Dragon%27s_Lair), Englisch, vermischt laut eigenem Hinweis ältere DOS-Fassungen mit einer späteren Neuveröffentlichung. Das Katalogvideo wurde nicht angesehen. Ein geeigneter Beleg für genau diese DOS-Umsetzung fehlt; die NC-Lizenz wurde nicht als Veröffentlichungsfreigabe behandelt. |
| `duck-tales-nes` | Erstellt | Bryan Griffin, [Nintendo Life](https://www.nintendolife.com/reviews/nes/ducktales), 2010, und Roberto Rodriguez, [Retro Game Reviews](https://www.retrogamesreview.co.uk/2017/01/ducktales-nes-review.html), 2017, beide Englisch, besprechen NES. Ihre teilweise unterschiedlichen Einschätzungen der Bosskämpfe sind getrennt zugeordnet. Keine Game-Boy-Fassung oder Neuauflage bewertet. |
| `dune-ii-the-building-of-a-dynasty` | Entwurf | [Wikipedia, feste Version](https://de.wikipedia.org/w/index.php?title=Dune_II_%E2%80%93_Kampf_um_Arrakis&oldid=273017305) beschreibt das Strategiespiel. [DOS Games Archive](https://www.dosgamesarchive.com/download/dune-ii-the-building-of-a-dynasty) führt eine DOS-Demo, verweist aber auch auf ausgeschlossene Quellen; die Herkunft der Angaben ist ungeklärt. Ein unabhängiger Fassungsabgleich fehlt. |
| `dungeon-hack-ms-dos` | Erstellt | [Wikipedia, feste Version](https://de.wikipedia.org/w/index.php?title=Dungeon_Hack&oldid=272600914), und [The CRPG Addict](https://crpgaddict.blogspot.com/2024/04/game-510-dungeon-hack-1993.html), Englisch, behandeln das DOS-Spiel. Die Bewertungen des Autors sind zugeordnet; Spielzeit und Altersfreigabe fehlen. |
| `elite-plus-ms-dos` | Entwurf, Recherchehinweis | Jimmy Maher nennt in [The Digital Antiquarian](https://www.filfre.net/2020/10/transport-tycoon/) Elite Plus als DOS-Fassung, verlinkt dabei aber unmittelbar auf die ausgeschlossene Datenbank. Die konkrete Herkunft dieser Angabe und die Eigenheiten der Plus-Ausgabe bleiben offen; das Grundspiel ist kein ausreichender Ersatz. |
| `eye-of-the-beholder` | Erstellt | [Wikipedia, feste Version](https://de.wikipedia.org/w/index.php?title=Eye_of_the_Beholder_%28Computerspiel%29&oldid=272146848), und [The CRPG Addict](https://crpgaddict.blogspot.com/2015/06/eye-of-beholder-final-rating.html), Englisch, behandeln das erste Spiel; die Fremdbewertung ist auf den DOS-Durchlauf begrenzt. Die allgemeine Spiele-ID belegt nicht automatisch die Fassung jedes Videos. |
| `eye-of-the-beholder-ii-the-legend-of-darkmoon-ms-dos` | Erstellt | [Wikipedia, feste Version](https://de.wikipedia.org/w/index.php?title=Eye_of_the_Beholder_2%3A_Legende_von_Darkmoon&oldid=265003813), und [The CRPG Addict](https://crpgaddict.blogspot.com/2018/02/eye-of-beholder-ii-summary-and-rating.html), Englisch, behandeln die Fortsetzung; die Einschätzungen gelten dem DOS-Durchlauf. Spielzeit und Altersfreigabe fehlen. |
| `f-14-tomcat-ms-dos` | Entwurf, Recherchehinweis | Die gleichnamige englische [Wikipedia-Seite](https://en.wikipedia.org/wiki/F-14_Tomcat_(video_game)) behandelt ein anderes Game-Boy-Advance-Spiel. Die DOS-Zuordnung aus den Videobeschreibungen ist nicht unabhängig belegt; ein passendes Handbuch oder ein zeitgenössischer Test fehlt. |
| `f-19-stealth-fighter-ms-dos` | Erstellt | [Wikipedia, feste Version](https://de.wikipedia.org/w/index.php?title=F-19_Stealth_Fighter&oldid=272777954), und die englische [GOG-Seite](https://www.gog.com/en/game/f19_stealth_fighter) beschreiben die DOS-Fassung beziehungsweise deren Neuveröffentlichung. Wikipedia nennt 1988 in der Infobox, aber 1989 im Text; GOG nennt 1988. Deshalb wird kein eindeutiges Jahr behauptet. Bewertungen fehlen. |
| `f15-strike-eagle-ii` | Entwurf | Die feste [Wikipedia-Version](https://de.wikipedia.org/w/index.php?title=F-15_Strike_Eagle&oldid=271233549) behandelt die Reihe und im entsprechenden Abschnitt Teil II. [DOS Games Archive](https://www.dosgamesarchive.com/download/f-15-strike-eagle-ii) führt eine DOS-Demo, verweist aber auch auf ausgeschlossene Quellen; die Herkunft seiner Angaben bleibt ungeklärt. Die ID ist nicht auf DOS beschränkt, Videotitel nennen auch Amiga. Der unabhängige Fassungsabgleich fehlt. |
| `falcon-patrol-c64` | Entwurf, Recherchehinweis | Das deutschsprachige [C64-Wiki](https://www.c64-wiki.de/wiki/Falcon_Patrol) behandelt Teil I; seine Lizenzbedingungen nennen GNU FDL 1.2 oder später. Die Autorenhistorie war beim Abruf technisch nicht verfügbar. Rechte und Abgrenzung zum zweiten Teil sind vor einer Übernahme zu klären. |

Die Einträge wurden anhand der genannten Tatsachen neu formuliert; eine
freie Lizenz für die nicht frei lizenzierten Texte wird nicht behauptet.
Fremdeinschätzungen sind den jeweiligen Besprechungen zugeordnet. Ohne
geeignete Belege fehlen Bewertungen, Spielzeit oder Altersfreigabe; mehrere
Abschnitte unterschreiten die Zielumfänge. Die vier als Recherchehinweis
gekennzeichneten Entwürfe enthalten noch keine vollständige Besprechung.

#### Ergänzende Quellenprüfung zu acht Entwürfen, 24.12.2026

Der Auftraggeber stellte weitere Links bereit. Die nachfolgenden lesbaren
Texte wurden für Identität, Fassung und gegebenenfalls klar zugeordnete
Einschätzungen geprüft. Es wurden keine fremden Bilder oder längeren
Textpassagen übernommen. Die neuen Status ersetzen die ältere Momentaufnahme
in der vorangehenden Tabelle.

| Spiele-ID | Aktueller Status | Prüfung und verbleibende Grenzen |
|---|---|---|
| `die-siedler-ms-dos` | Erstellt | [RetroArchives](https://retroarchives.fr/the-settlers/), Französisch, testet ausdrücklich eine französische DOS-Diskettenfassung und bestätigt zwei Mäuse sowie den geteilten Bildschirm. Die getrennte Amiga-Besprechung und das dort als MobyGames-Bild gekennzeichnete Cover wurden nicht übernommen. Die DOS-Kritik lobt die höhere Auflösung und bemängelt die Beschränkung auf ein Musikstück. Die polnische [e-gry-Besprechung](https://stare.e-gry.net/recenzje/the-settlers/magia-osadnikow-w-pierwszej-odslonie) und Faramants russischer [DOS-Test bei Old-Games.RU](https://www.old-games.ru/game/312.html) ergänzen positive Einschätzungen der Wirtschaft und Kritik am Kampfsystem; Faramant kritisiert zusätzlich die Oberfläche. [ComputerBase](https://www.computerbase.de/artikel/gaming/die-siedler-1993-retro.72819/), Sven Bauduin, 2020, nennt den DOS-Port von 1994. RetroArchives und ComputerBase nennen unterschiedliche Monate; eine Monatsangabe wurde weggelassen. Die Quellenangaben stehen in der Cachedatei; Stärken und Schwächen sind den einzelnen Rezensionen zugeordnet. |
| `dogfight-air-duel-ms-dos` | Erstellt | Die englische, HOTUD zugeschriebene [DOS-Besprechung](https://www.myabandonware.com/game/air-duel-80-years-of-dogfighting-22h) und der spanische [DOS-Rückblick auf La Cueva de los Clásicos](https://cuevadeclasicos.org/comunidad/temas/como-es-dogfight-80-years-of-aerial-warfare-1993-dos.15363/) bestätigen die Spielidentität und unabhängig von der auffällig ähnlichen Wikipedia-/GOG-Darstellung die verschiedenen Modi. Beide Einschätzungen werden genannt. Die Liste der Flugzeuge enthält in den Quellen Unterschiede; einzelne Typen werden nicht als vollständiger Katalog behauptet. |
| `dragon-s-lair-ms-dos` | Entwurf | Collin Pierce, [Hardcore Gaming 101](https://hardcoregaming101.net/dragons-lair/), 2019, Englisch, behandelt das Arcade-Original und einzelne Ports, aber keine ausreichend abgegrenzte DOS-Besprechung. Bob Wade, [Amstrad Action](https://www.everygamegoing.com/larticle/Dragons-Lair-000/26477/), 1987, testet ein CPC-Spiel und nicht die gesuchte DOS-Fassung. Lemon Amiga und Kultboy lieferten 403, Grapes Writing einen Verbindungsfehler. Die verlinkten Videos wurden nicht angesehen; eine DOS-Zuordnung bleibt offen. |
| `dune-ii-the-building-of-a-dynasty` | Erstellt | Die englischen PC-Besprechungen von Vincent Lopez, [IGN](https://www.ign.com/articles/2000/07/13/pc-retroview-dune-ii), und Nightfire, [HonestGamers](https://www.honestgamers.com/13122/pc/dune-ii-the-building-of-a-dynasty/review.html), 2016, bestätigen das Strategiespiel und seine Mechaniken. Beide Urteile zur Bedienung sowie ihre weiteren Stärken und Schwächen sind getrennt zugeordnet. Die Quellen widersprechen sich beziehungsweise anderen Belegen bei historischen Einzelheiten zur Dune-Vorlage; diese Einzelheiten wurden nicht übernommen. |
| `elite-plus-ms-dos` | Entwurf | Die englische [Wikipedia-Version 1388994428](https://en.wikipedia.org/w/index.php?title=Elite_Plus&oldid=1388994428) verweist bei relevanten Angaben teilweise auf ausgeschlossene Quellen oder einen unpassenden Datenbankeintrag. Die englische [HOTUD-Besprechung bei My Abandonware](https://www.myabandonware.com/game/elite-plus-155) behandelt Elite Plus für DOS, ist jedoch kurz. Behauptete Freigaben der Spieldateien und Nutzerbewertungen wurden nicht übernommen. Ein ausführlicher, unabhängig belegter Plus-spezifischer Spielablauf fehlt weiter. |
| `f-14-tomcat-ms-dos` | Entwurf | UVList lieferte 403, der genannte HOTUD-Link bei Good Old Days 401. Die englische Wikipedia-Seite zu F-14 Tomcat betrifft ein anderes Spiel. Für den DOS-Titel bleiben Identität und Spielablauf unabhängig zu prüfen. |
| `f15-strike-eagle-ii` | Erstellt | Richard G. Sheffield, [The Official F-15 Strike Eagle Handbook](https://www.flightsimbooks.com/f15strikeeagle/), COMPUTE! Books, 1990, Englisch, behandelt in Teil IV ausdrücklich den zweiten Teil; die Kapitel zu [Flug](https://www.flightsimbooks.com/f15strikeeagle/09_02_Flying_the_Aircraft.php), [Missionsplanung](https://www.flightsimbooks.com/f15strikeeagle/09_08_Mission_Planning.php) und [Punktwertung](https://www.flightsimbooks.com/f15strikeeagle/10_03_Scoring_System.php) bestätigen den Spielablauf. Es wurde nur ein eigenständig formulierter Tatsachenabgleich vorgenommen. Die spätere Amiga-Portierung und Erweiterung werden nicht mit dem DOS-Grundspiel gleichgesetzt. Ein passender unabhängig gelesener DOS-Test für Bewertungen fehlt; der Good-Old-Days-Link lieferte 401, Kultboy 403 und DOS Days eine Zugriffsprüfung. |
| `falcon-patrol-c64` | Erstellt | Das [C64-Wiki](https://www.c64-wiki.de/wiki/Falcon_Patrol) beschreibt den ersten Teil und dessen Flugfelder; daraus wurden nur Tatsachen, keine Textpassagen übernommen. Es nennt 1983 als Erscheinungsjahr, während der bestehende C64-Katalogeintrag 1984 ausweist; der Widerspruch ist in den Kurzfakten vermerkt. James Monkman, [RGCD über Everygamegoing](https://www.everygamegoing.com/larticle/Patrol-Falcon-000/30283/), 2007, Englisch, bespricht vorrangig das PC-Remake, grenzt dessen Neuerungen aber ausdrücklich vom C64-Original ab und bewertet dessen Steuerung. Ausschließlich dieser Rückblick auf das Original wurde als Fremdeinschätzung übernommen. Die beiden weiteren Everygamegoing-Tests behandeln Teil II; Lemon64 lieferte 403. Die Wiki-Autorenhistorie war technisch nicht verfügbar; eine Übersetzung des Wiki-Textes wurde nicht übernommen. |

Die genannten Oldgames.sk-, UVList- und Kultboy-Seiten lieferten beim Abruf
403, die Good-Old-Days-Seiten 401; deren Inhalte bleiben ungeprüft. Der
Aminet-Text betrifft Amiga, VidaExtra eine spätere Windows-Fassung. Die
angegebenen YouTube-Links wurden nicht angesehen. Archive.org und MobyGames
wurden nicht aufgerufen oder als Belege verwendet. Bei den erstellten
Einträgen bleiben Spielzeit, Altersfreigabe, einzelne Bewertungen und
Abschnittslängen mangels passender Belege teilweise offen.

### Bearbeitungsstand: Flight of the Intruder bis Knights of the Sky, 24.12.2026

Die Quellen wurden am 24.12.2026 gelesen. Perplexity war nicht ohne
Anmeldung verfügbar. Archive.org und MobyGames wurden nicht als Quellen
verwendet; deren über Wikipedia referierte Rezensionen und Angaben wurden
nicht übernommen. Die vier veröffentlichten Texte sind eigenständig anhand
überprüfter Tatsachen formuliert; Fremdeinschätzungen sind den jeweiligen
Autoren zugeordnet. Eine freie Lizenz der nicht frei lizenzierten Texte wird
nicht behauptet, fremde Bilder und längere Textpassagen wurden nicht
übernommen. Einige Abschnitte bleiben unter dem Zielumfang, insbesondere
wenn belastbare Belege für weitere Aussagen fehlen.

Die übrigen Dateien sind unveröffentlichte Rechercheentwürfe, keine fertigen
Besprechungen. Sie halten erste Ergebnisse und offene Fragen fest. Der
Entwurf zu Iron Assault enthält mangels passender Quelle noch eine leere
Quellenliste und muss vor einer Veröffentlichung vervollständigt werden.

| Spiele-ID | Status | Quellen und offene Fragen |
|---|---|---|
| `flight-of-the-intruder-ms-dos` | Entwurf | [GOG](https://www.gog.com/en/game/flight_of_the_intruder) beschreibt die DOSBox-Ausgabe, Flugzeuge und Missionsplanung. Ein unabhängiger DOS-Test fehlt; die [deutsche Wikipedia](https://de.wikipedia.org/w/index.php?title=Flight_of_the_Intruder&oldid=270403365) verweist für die Identität auf eine ausgeschlossene Quelle. |
| `ghettoblaster-c64` | Entwurf | [C64-Wiki](https://www.c64-wiki.de/wiki/Ghettoblaster) beschreibt die C64-Fassung. Ein unabhängiger Abgleich und ein Test fehlen. |
| `gunboat-ms-dos` | Entwurf | Die [englische Wikipedia](https://en.wikipedia.org/wiki/Gunboat_(video_game)) nennt DOS, ist aber als unzureichend belegt markiert. Unabhängige DOS-Quelle und feste Artikelversion fehlen. |
| `gunship-2000-ms-dos` | Entwurf | [Wikipedia, feste Version](https://de.wikipedia.org/w/index.php?title=Gunship_2000&oldid=265006794) beschreibt Hubschrauber und Staffel. Ein unabhängiger DOS-Abgleich fehlt; eine vermutete GOG-Adresse führte zur allgemeinen Spieleübersicht. |
| `h-e-r-o-c64` | Entwurf | [C64-Wiki](https://www.c64-wiki.de/wiki/H.E.R.O.) beschreibt die Rettungsaufgabe. Ein unabhängiger C64-Abgleich fehlt. |
| `hacker-c64` | Entwurf | [C64-Wiki](https://www.c64-wiki.de/wiki/Hacker) nennt in Infobox und Text unterschiedliche Jahre, 1985 und 1986. Ein unabhängiger C64-Abgleich fehlt. |
| `hanse-c64` | Entwurf | [C64-Wiki](https://www.c64-wiki.de/wiki/Hanse) beschreibt Handel und C64-Umsetzung. Ein unabhängiger C64-Abgleich fehlt. |
| `heretic-shadow-of-the-serpent-riders` | Entwurf | Die feste [Wikipedia-Version](https://de.wikipedia.org/w/index.php?title=Heretic_%28Computerspiel%29&oldid=265002881) behandelt Heretic allgemein. Die zusätzlichen Inhalte und die konkrete Ausgabe müssen unabhängig abgegrenzt werden. |
| `highlander-c64` | Entwurf | [C64-Wiki](https://www.c64-wiki.de/wiki/Highlander) beschreibt das C64-Kampfspiel; der dort zitierte Anleitungstext wurde nicht übernommen. Ein unabhängiger C64-Test fehlt. |
| `highnoon-c64` | Entwurf | [C64-Wiki](https://www.c64-wiki.de/wiki/High_Noon) beschreibt den Sheriff und seine Gegner. Ein unabhängiger C64-Abgleich fehlt. |
| `hyperspace-delivery-service` | Erstellt | [Steam](https://store.steampowered.com/app/876320/Hyperspace_Delivery_Service/) beschreibt die Windows-Fassung, [WorthPlaying](https://worthplaying.com/article/2019/10/2/reviews/116375-pc-review-hyperspace-delivery-service/) einen PC-Test und Dominic Tarason bei [Rock Paper Shotgun](https://www.rockpapershotgun.com/dos-era-space-hybrid-hyperspace-delivery-service-is-out-now) einen kurzen eigenen Ersteindruck. Ihre Einschätzungen werden getrennt und mit der jeweiligen Einschränkung wiedergegeben. Der zuvor vermutete Steam-Eintrag 816350 betrifft ein anderes Spiel. |
| `iron-assault-ms-dos` | Entwurf | Die vermuteten Wikipedia- und GOG-Adressen lieferten keinen passenden Artikel; eine geratene My-Abandonware-Adresse leitete zu einem anderen Titel. Identität und DOS-Spielablauf sind offen. |
| `it-came-from-the-desert-amiga` | Entwurf | [Wikipedia, feste Version](https://de.wikipedia.org/w/index.php?title=It_Came_from_the_Desert_%28Computerspiel%29&oldid=272368373) behandelt das Amiga-Original. Ein unabhängiger Amiga-Test fehlt; Amiga Reviews zeigte eine Zugriffsprüfung. |
| `jagged-alliance-ms-dos` | Erstellt | [Wikipedia, feste Version](https://de.wikipedia.org/w/index.php?title=Jagged_Alliance:_Kampf_um_Metavira&oldid=270441598) grenzt das DOS-Original von der DS-Fassung ab. Die [GOG-Nutzerrezension von lowyhong](https://www.gog.com/en/game/jagged_alliance), 18.03.2009, beschreibt das Spiel und eigene Bewertungen; Wikipedia-Referate ausgeschlossener Testarchive wurden nicht verwendet. |
| `jupiter-lander` | Entwurf | [C64-Wiki](https://www.c64-wiki.de/wiki/Jupiter_Lander) beschreibt eine C64-Fassung. Die allgemeine ID und die tatsächlich im Video gezeigte Plattform sind noch abzugleichen. |
| `k240-amiga` | Entwurf | [Exploring K240](https://tetracorp.github.io/k240/fun/design-analysis.html) analysiert das Amiga-Spiel und dessen Bedienung. Die Wikipedia-Seite nutzt das Projekt selbst als Quelle; ihre Fassungsangaben zählen daher nicht ohne Weiteres als unabhängige Bestätigung. Lemon Amiga lieferte 403, Amiga Reviews eine Zugriffsprüfung. |
| `kabuki-quantum-fighter` | Erstellt | Der [IGN-Spieleintrag](https://www.ign.com/games/kabuki-quantum-fighter) und der englische [Leitfaden von Kain Stryder](https://www.ign.com/articles/2004/03/26/kabuki-quantum-fighter-walkthrough-474632) beschreiben das NES-Spiel. Die feste [Wikipedia-Version](https://en.wikipedia.org/w/index.php?title=Kabuki:_Quantum_Fighter&oldid=1374466706) grenzt die abweichende japanische Handlung ab; auf ausgeschlossene Quellen gestützte Credits und Tests wurden nicht verwendet. Der Leitfaden untersagt Bearbeitung und kommerzielle Veröffentlichung seines Textes; verwendet wurden nur Tatsachen und zugeordnete knappe Einschätzungen, keine Textpassagen. |
| `kid-icarus-nes` | Erstellt | Thomas Whitehead bespricht bei [Nintendo Life](https://www.nintendolife.com/reviews/wiiu-eshop/kid_icarus_nes) die europäische, Damien McFerran in einem [weiteren Test](https://www.nintendolife.com/reviews/vc/kid_icarus_nes) die nordamerikanische NES-Fassung, jeweils über Virtual Console. Ihre unterschiedlichen Einschätzungen zur Steuerung sind zugeordnet; zusätzliche Emulatorfunktionen werden nicht dem ursprünglichen NES-Modul zugeschrieben. Die feste [Wikipedia-Version](https://de.wikipedia.org/w/index.php?title=Kid_Icarus_%28Computerspiel%29&oldid=273011662) dient zur Abgrenzung des Famicom Disk System. |
| `knight-rider-c64` | Entwurf | Die [englische Wikipedia](https://en.wikipedia.org/wiki/Knight_Rider_(1986_video_game)) nennt das C64-Spiel von 1986. Ein unabhängig gelesener C64-Test, feste Artikelversion und Videoabgleich fehlen; Lemon64 lieferte 403. |
| `knights-of-the-sky-ms-dos` | Entwurf | [GOG](https://www.gog.com/en/game/knights_of_the_sky) beschreibt die DOSBox-Ausgabe und nennt 1990; [Wikipedia](https://de.wikipedia.org/w/index.php?title=Knights_of_the_Sky&oldid=269902465) nennt 1991. Das Jahr und ein unabhängiger DOS-Test bleiben offen. |

Die C64-Wiki-Seiten dienen vorläufig als Recherchehinweise. Ihre
Autorenhistorien und gegebenenfalls enthaltene Fremdtexte wurden nicht als
Freigabe einer Textübernahme behandelt. Nicht erreichbare oder gesperrte
Seiten wurden nicht umgangen. Fehlende Spielzeiten und Altersfreigaben
wurden nicht ergänzt.

### Nachrecherche aller offenen Entwürfe, 24.12.2026

Diese Tabelle ersetzt für die aufgeführten Spiele die älteren Statusangaben.
Die verlinkten Texte wurden am 24.12.2026 gelesen; bei Wikipedia und
C64-Wiki wurden keine Artikeltexte übernommen. Die neuen öffentlichen
Beschreibungen sind eigenständig anhand überprüfter Tatsachen formuliert,
knappe Fremdeinschätzungen sind den jeweiligen Autoren und Fassungen
zugeordnet. Fremde Bilder, insbesondere auf Drittseiten entsprechend
gekennzeichnete Datenbankbilder, und längere Textpassagen wurden nicht
übernommen. Rechte an fremden Texten werden durch die Quellenangabe nicht
als freigegeben behauptet. Zeitgenössische Hardwarekritik bleibt zeitlich
eingegrenzt; spätere Spielupdates werden nicht stillschweigend beurteilt.
Zielumfänge und jeweils zwei Punkte je Bewertungsliste werden dort
unterschritten, wo die gelesenen Quellen nicht mehr hergeben.

Perplexity war ohne Anmeldung nicht verfügbar; alternative Suchen wurden
teilweise durch HTTP 429 begrenzt. Handbücher auf dos.games lieferten HTTP
403 und wurden nicht gelesen; mehrere Zzap-Seiten und Lemon Amiga waren
ebenfalls gesperrt. Sperren wurden nicht umgangen. Archive.org wurde nicht
aufgerufen. Ein versehentlicher Aufruf von MobyGames lieferte HTTP 403;
Inhalte oder daraus abgeleitete Angaben wurden nicht verwendet.

| Spiele-ID | Status | Ergänzende Prüfung und offene Grenzen |
|---|---|---|
| `airships-conquer-the-skies` | Erstellt | [Gold-Plated Games](https://goldplatedgames.com/2018/08/30/review-airships-conquer-the-skies/), Audish, Englisch, PC-Test vom 30.08.2018, Rezensionsexemplar vom Entwickler; Editor, Kampagne und Einschränkungen. [Presse-Factsheet](https://www.zarkonnen.com/airships/press) und [Entwicklerseite](https://www.zarkonnen.com/airships) bestätigen Version 1.0, Plattformen und Grundmechaniken. Die beschriebenen Koop-Funktionen stammen aus späterem Update. Bewertungen betreffen den Stand des Tests. |
| `dragon-s-lair-ms-dos` | Entwurf | [RetroArchives](https://retroarchives.fr/dragons-lair-advanced-microcomputer-systems/), Französisch, testet DOS-CD-ROM unter DOSBox und kritisiert das Timing; [Eli’s Software Encyclopedia](https://elisoftware.org/wiki/Dragon%27s_Lair_(PC,_CD-ROM)_ReadySoft_-_1993_USA,_Canada_Release_(OEM)), Englisch, dokumentiert eine 1993er CD-ROM. Der [spanische DOS-CD-Test](https://ognimod.wordpress.com/2018/01/03/como-es-dragons-lair-cd-rom-1993-ms-dos/) wurde ebenfalls gelesen. Die lokale Videobeschreibung nennt 1989; eine CD-Zuordnung wäre spekulativ. Die Arcade-Rezension bei [GameFAQs](https://gamefaqs.gamespot.com/pc/928908-dragons-lair-cd-rom/reviews/40904) ist trotz Seitentitel keine eindeutig fassungsspezifische DOS-Besprechung. |
| `elite-plus-ms-dos` | Entwurf | [FrontierAstro](https://www.frontierastro.co.uk/Elite/eliteplus.html), Englisch, unterscheidet 1991er Disketten und eine spätere Empire-CD. Das [Centre for Computing History](https://www.computinghistory.org.uk/det/46145/Elite-Plus-(Empire)/), Englisch, nennt bei einer Empire-CD 1991. Das widersprüchliche Jahr und die im Katalog gemeinte Ausgabe bleiben offen; das Handbuch war gesperrt. |
| `f-14-tomcat-ms-dos` | Entwurf | [Lilura1](https://lilura1.blogspot.com/2022/02/F-14-Tomcat-IBM-PC-MS-DOS-Dynamix-Activision-1990.html), Englisch, beschreibt Dynamix’ DOS-Ausgabe von 1990 und ihre Ausbildung. Ein unabhängiger DOS-Test fehlt; das Handbuch war gesperrt. Abweichende technische Farbangaben bleiben ungeklärt. |
| `flight-of-the-intruder-ms-dos` | Entwurf | [GOG](https://www.gog.com/en/game/flight_of_the_intruder), Englisch, beschreibt DOSBox-Ausgabe und Missionsplanung; der dortige Nutzer vvar schildert am 16.02.2024 ausdrücklich eigene DOS-Erfahrung und seine Grafikkritik. Ein separat veröffentlichter DOS-Test fehlt; das Handbuch war gesperrt. |
| `ghettoblaster-c64` | Entwurf | [C64-Wiki](https://www.c64-wiki.de/wiki/Ghettoblaster), Deutsch, und der eigene Artikel von [Cheeky Commodore Gamer](https://www.cheekycommodoregamer.co.uk/games/ghetto-blaster/), Englisch, beschreiben Rodney, Musik und C64-Ausgabe. Unabhängigkeit einzelner Detailangaben und ausführliche Bewertungen bleiben zu prüfen. Verlinkte Archivtests wurden nicht verwendet. |
| `gunboat-ms-dos` | Entwurf | [Steam](https://store.steampowered.com/app/1357490/Gunboat/), Englisch, beschreibt die angebotene Neuauflage; [Bosnan](https://www.bosnan.net/games/gunboat-1990), Englisch, nennt DOS und Accolade. Herkunft einzelner Angaben dort und ein unabhängiger DOS-Test bleiben offen; die dort indirekt erwähnte Rezension wurde nicht übernommen. Das Handbuch war gesperrt. |
| `gunship-2000-ms-dos` | Erstellt | Peter Olafson, [Compute, Ausgabe 138](https://www.atarimagazines.com/compute/issue138/100_Gunship_2000.php), Englisch, und [ACE 55, April 1992](https://www.everygamegoing.com/larticle/gunship-2000/54683), Englisch, besprechen DOS und liefern getrennt zugeordnete Stärken und Schwächen. ACE und Olafson thematisieren beide zeitgenössische Hardware; Olafsons Tonprobleme gelten ausdrücklich nicht für seine Sound Blaster. |
| `h-e-r-o-c64` | Erstellt | [Cheeky Commodore Gamer](https://www.cheekycommodoregamer.co.uk/games/hero/), Englisch, und [C64-Wiki](https://www.c64-wiki.de/wiki/H.E.R.O.), Deutsch, beschreiben die C64-Ausgabe; eigene Wiki-Kommentare von Rockford und Blubarju sind gekennzeichnet. Die Atari-Originalentwicklung und C64-Konvertierung werden unterschieden. Verlinkte Archivtests und Wiki-Fremdzitate wurden nicht verwendet. |
| `hacker-c64` | Entwurf | [Cheeky Commodore Gamer](https://www.cheekycommodoregamer.co.uk/games/hacker/), Englisch, beschreibt den C64-Roboter und die Dokumentensuche; [C64-Wiki](https://www.c64-wiki.de/wiki/Hacker), Deutsch, nennt intern 1985 und 1986. Ein weiterer zeitgenössischer Abgleich wäre hilfreich; verlinkte Archivtests bleiben ungenutzt. |
| `hanse-c64` | Entwurf | [C64-Wiki](https://www.c64-wiki.de/wiki/Hanse), Deutsch, beschreibt Handel, abwechselnden Mehrspielermodus und Nutzerurteile. Ein unabhängiger C64-Abgleich fehlt. |
| `heretic-shadow-of-the-serpent-riders` | Entwurf | Die [Steam-Produktseite](https://store.steampowered.com/app/2390/Heretic_Shadow_of_the_Serpent_Riders/), Englisch, grenzt Grundspiel und zusätzliche Inhalte der Sammlung ein. Eine unabhängige Besprechung dieser Ausgabe fehlt; das Steam-Datum 2007 ist kein ungeprüftes Erstveröffentlichungsdatum. |
| `highlander-c64` | Erstellt | [Cheeky Commodore Gamer](https://www.cheekycommodoregamer.co.uk/games/highlander/), Englisch, kritisiert die C64-Kämpfe; [C64-Wiki](https://www.c64-wiki.de/wiki/Highlander), Deutsch, beschreibt Spielmechanik und enthält den gekennzeichneten Kommentar von Wecky. Der dort zitierte Anleitungstext und indirekte alte Tests wurden nicht übernommen. |
| `highnoon-c64` | Erstellt | [Cheeky Commodore Gamer](https://www.cheekycommodoregamer.co.uk/games/high-noon/), Englisch, und [C64-Wiki](https://www.c64-wiki.de/wiki/High_Noon), Deutsch, behandeln das C64-Spiel. Eigenständige Nutzerkommentare bewerten das Tempo unterschiedlich und werden zugeordnet. Verlinkte Archivtests wurden nicht verwendet. |
| `iron-assault-ms-dos` | Erstellt | Force for Good und Eli's Software Encyclopedia belegen die 1995er MS-DOS-CD-ROM mit Graffiti, Virgin Interactive und Mech-Gameplay. Die Rezensionswertung und der Multiplayerumfang bleiben offengelegt. |
| `it-came-from-the-desert-amiga` | Erstellt | Jimmy Maher, [The Digital Antiquarian](https://www.filfre.net/2016/10/cinemawares-year-in-the-desert/), 14.10.2016, Englisch, und [RetroArchives](https://retroarchives.fr/it-came-from-the-desert/), Französisch, besprechen das Amiga-Original. Ihre unterschiedlichen Einschätzungen der Actionabschnitte sind zugeordnet. Nicht die abweichende TurboGrafx-CD- oder DOS-Fassung beschrieben; Fremdbilder und indirekt zitierte Rezensionen nicht übernommen. |
| `jupiter-lander` | Erstellt | [Cheeky Commodore Gamer](https://www.cheekycommodoregamer.co.uk/games/jupiter-lander/), Englisch, und [C64-Wiki](https://www.c64-wiki.de/wiki/Jupiter_Lander), Deutsch, beschreiben die C64-Fassung. Eigene Wiki-Kommentare von Worf und Rockford werden zugeordnet. Das lokal gespeicherte Tutorial-Metadatum der Videoreihe nennt ausdrücklich C64; das Video wurde nicht angesehen. Der öffentliche Text grenzt die Fassung ein. |
| `k240-amiga` | Entwurf | [Exploring K240](https://tetracorp.github.io/k240/fun/design-analysis.html), Englisch, erläutert Kolonieaufbau, Spannung und eingeschränkte taktische Kontrolle. Die Wikipedia nutzt dasselbe Projekt; ein weiterer unabhängiger Fassungsabgleich fehlt. Lemon Amiga lieferte 403. |
| `knight-rider-c64` | Erstellt | Gary Penn, Richard Eddy und Julian Rignall, [Zzap!64 bei Codetapper](https://codetapper.com/c64/zzap-reviews/knight-rider-zzap-review/), Englisch, besprechen ausdrücklich die C64-Ausgabe. Die lokal gespeicherte [Videobeschreibung](https://www.youtube.com/watch?v=eF4Mlroykxo) bestätigt Ocean, C64 und 1986; das Video selbst wurde nicht angesehen. |
| `knights-of-the-sky-ms-dos` | Entwurf | [GOG](https://www.gog.com/en/game/knights_of_the_sky), Englisch, beschreibt die DOSBox-Ausgabe und nennt 1990; die zuvor geprüfte Wikipedia nennt 1991. Ein unabhängiger DOS-Test und die Klärung des Jahres fehlen. |

### Nachrecherche der weiteren Quellen, 25.12.2026

Die folgenden elf Cachedateien wurden anhand der neu benannten Quellen
überprüft und dort, wo Identität, Fassung und Tatsachen ausreichend belegt
waren, als JSON veröffentlicht. Die Seiten werden in der ADR als
Fassungsnachweise und mögliche Rechercheziele fortgeschrieben:

| Spiele-ID | Status | Neue Quellen und Ergebnis |
|---|---|---|
| `elite-plus-ms-dos` | Erstellt | [FrontierAstro](https://www.frontierastro.co.uk/Elite/eliteplus.html) bestätigt die 1991er europäischen/US-Disketten und die 1996er CD-Neuauflage; [The King of Grabs](https://thekingofgrabs.com/2018/01/08/elite-plus-pc/) bestätigt DOS, VGA und 1991. Das Museum dient nur als ergänzender Fassungsbeleg. |
| `dragon-s-lair-ms-dos` | Erstellt | [ibiblio/Game Bytes](http://www.ibiblio.org/GameBytes/issue18/greviews/dlair/dlair.html) enthält einen direkten ReadySoft-PC-CD-ROM-Test von 1994. [RetroArchives](https://retroarchives.fr/dragons-lair-advanced-microcomputer-systems/) und [Eli’s Software Encyclopedia](https://elisoftware.org/wiki/Dragon%27s_Lair_(PC,_CD-ROM)_ReadySoft_-_1993_USA,_Canada_Release_(OEM)) bestätigen die DOS-CD-Fassung. Die öffentliche Beschreibung bleibt auf diese Ausgabe begrenzt. |
| `f-14-tomcat-ms-dos` | Erstellt | [Lilura1](https://lilura1.blogspot.com/2022/02/F-14-Tomcat-IBM-PC-MS-DOS-Dynamix-Activision-1990.html) liefert einen konkreten DOS-Fassungsabgleich; Fandom wird nur als Kontextquelle geführt. |
| `flight-of-the-intruder-ms-dos` | Erstellt | [ATARI Magazines/Compute](https://www.atarimagazines.com/compute/issue127/91_flight.php) enthält einen zeitgenössischen DOS- beziehungsweise VGA-Test. [Sparcie](https://sparcie.wordpress.com/2013/04/15/flight-of-the-intruder-for-dos/) ergänzt eine spätere eigenständige DOS-Erfahrung. GOG dient nur zur Funktions- und Versionsprüfung. |
| `ghettoblaster-c64` | Erstellt | [C64-Wiki](https://www.c64-wiki.de/wiki/Ghettoblaster) und [The Commodore Zone](https://www.the-commodore-zone.com/articlelive/articles/23/1/Ghettoblaster/Page1.html) bestätigen C64-Aufbau und unabhängig zugeordnete Stärken/Schwächen. |
| `gunboat-ms-dos` | Erstellt | [Bosnan](https://www.bosnan.net/games/gunboat-1990) und [Steam](https://store.steampowered.com/app/1357490/Gunboat/) bestätigen Einsatzgebiete und Stationskonzept; ein unabhängiger zeitgenössischer DOS-Test fehlt weiterhin. |
| `hacker-c64` | Erstellt | [GameFAQs](https://gamefaqs.gamespot.com/c64/564155-hacker/reviews/128266), [C64-Wiki](https://www.c64-wiki.de/wiki/Hacker) und Cheeky Commodore Gamer bestätigen die C64-Ausgabe, Paketlogik und das Rätselformat. |
| `hanse-c64` | Erstellt | [GameStar](https://www.gamestar.de/artikel/hanse-vermeer-interview-aufbauvorarbeiter-ralf-glau-pionierarbeit-mit-frischhaltefolie,3333225.html) liefert einen unabhängigen Rückblick und Programmiererhintergrund; [wortraub.com](http://wortraub.com/?p=90) ergänzt eine C64-Besprechung. |
| `heretic-shadow-of-the-serpent-riders` | Erstellt | [The Pixel Empire](https://www.thepixelempire.net/heretic-pc-review.html), [RetroMaggedon](https://retromaggedon.com/index.php/1907-2/) und Steam grenzen PC-MS-DOS-Fassung, Erweiterung und Bewertungen voneinander ab. |
| `k240-amiga` | Erstellt | [tetracorp.github.io](https://tetracorp.github.io/k240/) liefert Entwicklungs- und Mechanikstudien; [EmuNova](https://emunova.net/amiga/games/k240/reviews/human-ktulu/) und [Critical Moves](https://criticalmovespodcast.com/k240/) ergänzen Amiga-Wertungen und Rückblick. |
| `knights-of-the-sky-ms-dos` | Erstellt | [DOS Game Club](https://www.dosgameclub.com/knights-of-the-sky/) bestätigt das Jahr 1990 und die MicroProse-Fassung; GOG dient als Ergänzung. Der vorherige Jahreskonflikt mit Wikipedia ist zugunsten der konkreten DOS-Ausgabe eingegrenzt. |

### Quellenrecherche für die nächsten zwanzig Spiele, 25.12.2026

Diese Gruppe beginnt in der Listenreihenfolge hinter Knights of the Sky.
Sie ist zunächst nur recherchiert, aber nicht als „mindestens zehn
geprüfte Quellen je Spiel“ freigegeben. Ecosia lieferte für die Suche
HTTP 403, Bing lieferte teilweise fachfremde oder falsch zugeordnete
Treffer, Google botseitig eine JavaScript-Seite. Die Rechercheagenten
hatten keine verwertbare öffentliche Suche. Deshalb wurden keine
ungeprüften URLs, Fassungszuordnungen oder Rezensionen in Beschreibungen
übernommen.

Die nachfolgende Liste hält historische „Recherche offen“-Zwischenstände fest.
Sie ist kein zusätzlicher Gegenstand zum aktuellen Arbeitsauftrag: Der
verbindliche Bestand steht im Abschnitt „Aktueller Bearbeitungsstand,
25.12.2026“. Für die dort noch offenen acht Entwürfe und die eine fehlende
Cachedatei gilt weiterhin die Prüfung auf belastbare, unabhängige Quellen;
wikipedia.org ersetzt keine unabhängige Gegenprüfung.

| Spiele-ID | Status | Tatsächlich geöffnete oder offene Quellen |
|---|---|---|
| `labyrinth` | Recherche offen | Englische [Wikipedia](https://en.wikipedia.org/wiki/Labyrinth_\(1986_video_game\)) für Identität und Plattformen gelesen; keine zehn unabhängigen Prüfquellen gefunden. |
| `law-of-the-west` | Recherche offen | Englische [Wikipedia](https://en.wikipedia.org/wiki/Law_of_the_West) für Identität und C64-/Apple-II-Fassungen gelesen; keine zehn unabhängigen Prüfquellen gefunden. |
| `lightspeed-ms-dos` | Recherche offen | Kein belastbarer konkreter Treffer verifiziert; genaue Identität und Fassung weiter prüfen. |
| `little-computer-people` | Recherche offen | Englische [Wikipedia](https://en.wikipedia.org/wiki/Little_Computer_People) für Identität und Plattformen gelesen; keine zehn unabhängigen Prüfquellen gefunden. |
| `little-nemo-nes` | Recherche offen | Englische [Wikipedia](https://en.wikipedia.org/wiki/Little_Nemo:_The_Dream_Master) für NES-Fassung gelesen; keine zehn unabhängigen Prüfquellen gefunden. |
| `lotus-esprit-turbo-challenge-amiga` | Recherche offen | Englische [Reihenübersicht](https://en.wikipedia.org/wiki/Lotus_\(video_game_series\)) für Amiga-Entwicklung gelesen; konkrete Originaltests und zehn geprüfte Treffer fehlen. |
| `m1-tank-platoon-ms-dos` | Recherche offen | Keine belastbare konkrete Quellenliste verifiziert; DOS-Fassung weiter prüfen. |
| `magic-carpet-ms-dos` | Recherche offen | Englische [Wikipedia](https://en.wikipedia.org/wiki/Magic_Carpet_\(video_game\)) für Identität und MS-DOS-Ausgabe gelesen; keine zehn unabhängigen Prüfquellen gefunden. |
| `marble-madness` | Recherche offen | Englische [Wikipedia](https://en.wikipedia.org/wiki/Marble_Madness) für Identität und Plattformen gelesen; keine zehn unabhängigen Prüfquellen gefunden. |
| `master-of-magic-ms-dos` | Recherche offen | Englische [Wikipedia](https://en.wikipedia.org/wiki/Master_of_Magic) für Identität und 1994er DOS-Ausgabe gelesen; Artikel selbst nennt fehlende zusätzliche Belege. Keine zehn unabhängigen Prüfquellen gefunden. |
| `mega-man-2-nes` | Recherche offen | Keine konkrete Review der Original-NES-Fassung belastbar verifiziert. |
| `mega-man-3-nes` | Recherche offen | [Nintendo Life: Mega Man 3 Review](https://www.nintendolife.com/reviews/3ds-eshop/mega_man_3_nes), Philip J. Reed, 17.03.2013, North American NES-Fassung über 3DS-eShop, tatsächlich gelesen. Eine redaktionelle Quelle; keine zehn unabhängigen Prüfquellen. |
| `mega-man-4-nes` | Recherche offen | [Nintendo Life: Mega Man 4 Review](https://www.nintendolife.com/reviews/3ds-eshop/mega_man_4_nes), Philip J. Reed, 27.04.2013, North American NES-Fassung über 3DS-eShop, tatsächlich gelesen. Eine redaktionelle Quelle; keine zehn unabhängigen Prüfquellen. |
| `mega-man-5-nes` | Recherche offen | Keine konkrete Review der Original-NES-Fassung belastbar verifiziert. |
| `miami-vice-c64` | Recherche offen | Keine belastbare konkrete Quellenliste verifiziert; C64-Fassung weiter prüfen. |
| `microprose-formula-one-grand-prix-ms-dos` | Recherche offen | Keine belastbare konkrete Quellenliste verifiziert; Titel-, Fassung- und Ausgabejahr weiter prüfen. |
| `millennia-altered-destinies-ms-dos` | Recherche offen | Keine belastbare konkrete Quellenliste verifiziert. |
| `mission-critical` | Recherche offen | Englische [Wikipedia](https://en.wikipedia.org/wiki/Mission_Critical_\(video_game\)) für Identität, DOS-Ausgabe und November 1995 gelesen; keine zehn unabhängigen Prüfquellen gefunden. |
| `mortal-coil-adrenalin-intelligence` | Recherche offen | Keine belastbare konkrete Quellenliste verifiziert; genaue Identität weiter prüfen. |
| `murder-on-the-mississippi-c64` | Recherche offen | Keine belastbare konkrete Quellenliste verifiziert; C64-Fassung weiter prüfen. |

### Quellenvervollständigung der zwanzig Spiele, 25.12.2026

Die bereitgestellten Quellen wurden nach Fassungsbezug, Lesbarkeit,
Unabhängigkeit und Rechte geprüft. Veröffentlichte Einträge wurden mit
unabhängigen Zeitungs-, Retro- oder Fachseiten abgeglichen; Archive.org
und MobyGames sowie mittelbar daraus übernommenes Material wurden nicht
verwendet. Die öffentlichen Quellenlisten enthalten nur tatsächlich
geprüfte Seiten und keine Rechercheprotokolle.

| Spiele-ID | Status | Quellen und Fassungsgrenzen |
|---|---|---|
| `labyrinth` | Erstellt | [Adventure Corner](https://www.adventurecorner.de/classic/9191/labyrinth-klassiker-test) und [C64-Wiki](https://www.c64-wiki.de/wiki/Labyrinth) belegen C64-Adapter, Menüsteuerung und Lucasfilm-Autorenschaft. Lemon64 lieferte beim Abruf HTTP 403. |
| `law-of-the-west` | Erstellt | [Hardcore Gaming 101](https://hardcoregaming101.net/law-of-the-west/), [The King of Grabs](https://thekingofgrabs.com/2022/12/08/law-of-the-west-commodore-64/) und [C64-Wiki](https://www.c64-wiki.de/wiki/Law_of_the_West) bestätigen C64-Fassung, Dialoge und Duellsystem. |
| `lightspeed-ms-dos` | Erstellt | COMPUTE! und eine unabhängige IBM-PC-Rezension belegen Weltraumkampf, Handel, Diplomatie, Scoutschiff und MPS-Labs-/MicroProse-Fassung. Jahr 1990 ist durch GOG und Wikipedia kontrolliert. |
| `little-computer-people` | Erstellt | [Eurogamer](https://www.eurogamer.net/little-computer-people-review) und [C64-Wiki](https://www.c64-wiki.de/wiki/Little_Computer_People) bestätigen Lebenssimulation, Diskettenumfang und C64-Rahmen. |
| `little-nemo-nes` | Erstellt | [RetroGameMan](https://retrogameman.com/2018/02/20/nes-review-little-nemo-the-dream-master/), [HonestGamers](https://www.honestgamers.com/1413/nes/little-nemo-the-dream-master/review.html) und die feste [Wikipedia-Version](https://en.wikipedia.org/wiki/Little_Nemo:_The_Dream_Master) belegen NES-Fassung, Tierfähigkeiten und Steuerkritik. |
| `lotus-esprit-turbo-challenge-amiga` | Erstellt | [Amiga Reviews](https://www.amigareviews.leveluphost.com/lotus1.htm), [AsideHouse](https://asidehouse.com/respawn/lotus-esprit-turbo-challenge-the-amiga-racer-built-for-two/) und die [Reihenübersicht](https://en.wikipedia.org/wiki/Lotus_(video_game_series)) bestätigen Amiga, Split-Screen und Rennmechanik. |
| `m1-tank-platoon-ms-dos` | Erstellt | [Alex Diaz-Granados](https://alexdiaz-granados.com/2022/05/23/old-gamers-never-die-m1-tank-platoon-classic-game-review/) und [Wikipedia](https://de.wikipedia.org/wiki/M1_Tank_Platoon) bestätigen DOS, M1A1-Zugführung, Training und Kampagnen. |
| `magic-carpet-ms-dos` | Erstellt | [Old PC Gaming](https://oldpcgaming.net/magic-carpet/) und [Wikipedia](https://en.wikipedia.org/wiki/Magic_Carpet_(video_game)) bestätigen MS-DOS, Mana, Flugzauber und Gebietskämpfe. |
| `marble-madness` | Erstellt | [The King of Grabs](https://thekingofgrabs.com/2023/07/26/marble-madness-amiga/) und [Shot97Retro](https://shot97retro.blogspot.com/2017/08/marble-madness-in-depth-amiga-review.html) beschreiben die Amiga-Portierung und ihre Kontrolle; [Wikipedia](https://en.wikipedia.org/wiki/Marble_Madness) dient der Fassungsabgrenzung. |
| `master-of-magic-ms-dos` | Erstellt | [RetroFreaks](https://retrofreakreviews.com/2017/05/21/master-of-magic-review/) und [Wikipedia](https://de.wikipedia.org/wiki/Master_of_Magic) bestätigen 4X-Strategie, zwei Welten, Magieschulen und Originalfehler der frühen DOS-Version. |
| `mega-man-2-nes` | Erstellt | [IGN](https://www.ign.com/articles/2008/09/16/mega-man-2-review-2) und [Wikipedia](https://en.wikipedia.org/wiki/Mega_Man_2) bestätigen NES-Fassung, Waffen und Wiedererkennungswert. |
| `mega-man-3-nes` | Erstellt | [IGN](https://www.ign.com/articles/2008/11/10/mega-man-3-review), [Nintendo Life](https://www.nintendolife.com/reviews/vc/mega_man_3_nes) und [Wikipedia](https://en.wikipedia.org/wiki/Mega_Man_3) bestätigen Slide, Rush und Proto-Man. |
| `mega-man-4-nes` | Erstellt | [IGN](https://www.ign.com/articles/2010/04/23/mega-man-4-review) und [Hogan Reviews](https://hoganreviews.co.uk/2018/09/22/mega-man-4-nes-review/) bestätigen Charged Shot, zweite Festung und gemischte Einschätzung. |
| `mega-man-5-nes` | Erstellt | [IGN](https://www.ign.com/articles/2011/06/30/mega-man-5-review) und [Eyes on Nintendo](https://www.eyesonnintendo.de/nes-mega-man-5_r640) bestätigen zugänglichen NES-Charakter und Proto-Man-Fake-out. |
| `miami-vice-c64` | Erstellt | [C64-Wiki](https://www.c64-wiki.de/wiki/Miami_Vice) und [Cheeky Commodore Gamer](https://www.cheekycommodoregamer.co.uk/games/miami-vice/) bestätigen C64-Ausgabe, Stadtrouten und Steuerprobleme. |
| `microprose-formula-one-grand-prix-ms-dos` | Erstellt | [Lilura1](https://lilura1.blogspot.com/2022/02/Formula-One-Grand-Prix-MicroProse.html) und [DOSBox](https://www.dosbox.com/comp_list.php?showID=559) bestätigen DOS-Simulation, Setup und Systemanforderungen. |
| `millennia-altered-destinies-ms-dos` | Erstellt | [Old PC Gaming](https://oldpcgaming.net/millennia-altered-destinies/) bestätigt DOS, Zeitreisen, vier Völker und Krisenentscheidungen. |
| `mission-critical` | Erstellt | [Old PC Gaming](https://oldpcgaming.net/mission-critical-review/) und [Wikipedia](https://en.wikipedia.org/wiki/Mission_Critical_(video_game)) bestätigen DOS-Ausgabe, Raumkampfsystem und FMV-Rahmen. |
| `mortal-coil-adrenalin-intelligence` | Erstellt | PC Gamer, Collection Chamber und Home of the Underdogs belegen Squad-Steuerung, Wegpunkte, 2005/2269 als Handlungsebenen und Kritik; Publisherrollen werden differenziert. USK, Spielzeit und LAN-Nachprüfung bleiben offen. |
| `murder-on-the-mississippi-c64` | Erstellt | [Adventure Corner](https://www.adventurecorner.de/classic/8818/moerder-auf-dem-mississippi-klassiker-test), [Compute!](https://www.atarimagazines.com/compute/issue75/Murder_On_The_Mississippi_For_Commodore_And_Apple.html) und [Wikipedia](https://de.wikipedia.org/wiki/Murder_on_the_Mississippi) bestätigen C64-Adventure, Joystickmenü, Notizbuch und Fallen. |

### Quellenvervollständigung der zwanzig folgenden Spiele, 25.12.2026

Für die folgenden zwanzig Einträge wurden die vom Auftraggeber genannten
Quellen ergänzt. Archive.org, MobyGames und davon mittelbar übernommenes
Material wurden nicht als Beleg oder Bewertung verwendet.

| Spiele-ID | Status | Quellen und Fassungsgrenzen |
|---|---|---|
| `nam-1965-1975-ms-dos` | Erstellt | [Deutsche Wikipedia](https://de.wikipedia.org/wiki/%E2%80%99Nam_1965%E2%80%931975) bestätigt DOS/Atari ST/Amiga, politische Entscheidungen und Schlachtkarten. |
| `need-for-speed-3-hot-pursuit-pc` | Erstellt | [GamingPastime](https://gamingpastime.com/need-for-speed-3-hot-pursuit-pc-review/) und [deutsche Wikipedia](https://de.wikipedia.org/wiki/Need_for_Speed_III:_Hot_Pursuit) bestätigen PC-Fassung, Fahrzeugklassen und Hot Pursuit. |
| `neuromancer-amiga` | Erstellt | [Alex Bevilacqua](https://alexbevi.com/blog/2025/01/22/neuromancer/) und [deutsche Wikipedia](https://de.wikipedia.org/wiki/Neuromancer_(Computerspiel)) bestätigen Amiga-Fassung, Cyberspace und Adventuremechanik. |
| `noctropolis-ms-dos` | Erstellt | [Just Adventure](https://www.justadventure.com/2004/01/11/noctroplis-review/) und [Topless Robot](https://www.toplessrobot.com/2022/09/backlog-txt-noctropolis-a-forgotten-gothic-adventure.php) bestätigen DOS, Comicschauplatz, FMV und Schwächen. |
| `oil-imperium-amiga` | Erstellt | [C64-Wiki](https://www.c64-wiki.de/wiki/Oil_Imperium) bestätigt Amiga/C64/DOS-Fassungen und rundenbasierte Ölwirtschaft. |
| `pacific-strike-ms-dos` | Erstellt | [Game Bytes](http://www.ibiblio.org/GameBytes/issue20/greviews/pstrike.html) enthält einen direkten DOS-Test; [Wikipedia](https://de.wikipedia.org/wiki/Pacific_Strike) bestätigt Kampagnenrahmen. |
| `paradroid-c64` | Erstellt | [Retro Looney](https://retrolooney.co.uk/c64-reviews/c64-paradroid/) bestätigt C64, Übernahme-Minigame und 20 Decks; Lemmon64 war beim Abruf gesperrt. |
| `pirates` | Erstellt | [C64-Wiki](https://www.c64-wiki.de/wiki/Pirates) und [Retro-Gamer](https://retro-gamer.net/2025/11/04/sid-meiers-pirates-commodore-64-review/) bestätigen C64-Karriere, Handel und Duelle. |
| `pirates-gold-genesis` | Erstellt | [Sega-16](https://www.sega-16.com/2007/09/pirates-gold/) und [Brad Hates Games](https://bradhatesgames.wordpress.com/2013/06/20/pirates-gold/) bestätigen Genesis-Fassung und offene Piratenkarriere. |
| `planet-s-edge-the-point-of-no-return-ms-dos` | Erstellt | [CRPG Addict](https://crpgaddict.blogspot.com/2020/05/planets-ege-won-with-summary-and-rating.html), [LA Times](https://www.latimes.com/archives/la-xpm-1992-06-20-ca-350-story.html) und [Wikipedia](https://en.wikipedia.org/wiki/Planet%27s_Edge) bestätigen das Weltraum-RPG und seine Schwächen. |
| `populous` | Erstellt | [RetroFreaks](https://retrofreakreviews.com/2018/03/09/populous-review/) und [Wikipedia](https://de.wikipedia.org/wiki/Populous_(Computerspiel)) bestätigen God-Game, Anhänger, Gelände und Katastrophen. |
| `ports-of-call` | Erstellt | [Pixelbeschallung](https://www.pixelbeschallung.at/ports-of-call-amiga-1987/) und [Wikipedia](https://de.wikipedia.org/wiki/Ports_of_Call) bestätigen Amiga/DOS-Handel und Reedereiwirtschaft. |
| `powermonger-ms-dos` | Erstellt | [Abandonware DOS](https://www.abandonwaredos.com/abandonware-game.php?abandonware=Powermonger&gid=1136) bestätigt die DOS-Fassung; eine unabhängige ausführliche Besprechung bleibt offen. |
| `r-c-pro-am-nes` | Erstellt | [RetroGameMan](https://retrogameman.com/2018/12/31/nes-review-rc-pro-am/) bestätigt 24 Strecken, Hindernisse und Upgrades. |
| `raptor-call-of-the-shadows-ms-dos` | Erstellt | [I Heart Old Games](https://iheartoldgames.wordpress.com/2017/03/23/review-raptor-call-of-the-shadows/) bestätigt DOS-Shooter, 27 Wellen und Waffenkauf. |
| `realms-of-the-haunting-ms-dos` | Erstellt | [PC Gamer](https://www.pcgamer.com/crap-shoot-realms-of-the-haunting/) und [Max Utmost](https://maxutmost.com/review-realms-of-the-haunting/) bestätigen FMV, 2.5D-Action, Rätsel und langsamen Schluss. |
| `red-storm-rising-ms-dos` | Erstellt | [Alex Diaz-Granados](https://alexdiaz-granados.com/2020/07/05/retro-review-red-storm-rising-by-microprose/) bestätigt U-Bootklassen, Training, Schlachtsimulationen und Kampagne. |
| `rescue-on-fractalus-c64` | Erstellt | [The King of Grabs](https://thekingofgrabs.com/2018/02/03/rescue-on-fractalus-commodore-64/) und [C64-Wiki](https://www.c64-wiki.de/wiki/Rescue_on_Fractalus!) bestätigen C64-Cockpit, Rettungen und Aliens. |
| `rms-titanic-c64` | Erstellt | [C64-Wiki](https://www.c64-wiki.com/wiki/R.M.S.Titanic) und [Lemon64](https://www.lemon64.com/review/rms-titanic/1368) bestätigen C64-Fassung und Katastrophenrahmen; eine vollständige Spielanalyse fehlt. |
| `rogue` | Erstellt | [Deutsche Wikipedia](https://de.wikipedia.org/wiki/Rogue_(Computerspiel)) und [DOSGames](https://dosgames.com/game/rogue/) bestätigen prozedurale Dungeons, permanenten Tod und DOS-Fassung. |

### Quellenvervollständigung der nächsten zwanzig Spiele, 25.12.2026

| Spiele-ID | Status | Quellen und Fassungsgrenzen |
|---|---|---|
| `sam-max-hit-the-road-ms-dos` | Erstellt | [Adventure Corner](https://www.adventurecorner.de/classic/8803/sam-and-max-hit-the-road-klassiker-test), [Alex Bevilacqua](https://alexbevi.com/blog/2023/01/23/sam-and-max-hit-the-road/) und [Wikipedia](https://de.wikipedia.org/wiki/Sam_&_Max_Hit_the_Road) bestätigen DOS/SCUMM-Adventure, Partnermechanik und Dialoge. |
| `seal-team-ms-dos` | Erstellt | Kotaku und Gry-Online belegen DOS-Einsätze im Mekong-Delta, Truppenführung, offene Karten, Funkunterstützung und hohe Härte. Das genaue Release-Datum bleibt uneinheitlich. |
| `sherman-m4-ms-dos` | Erstellt | Abandonware France, Home of the Underdogs und der Amiga-Test von Génération 4 belegen Kampagnen, Loriciel, 1989, bis zu vier Panzer und den Vergleich mit M1 Tank Platoon. Exakter DOS-Termin und Nicht-DOS-Steuerdetails bleiben offen. |
| `sid-meier-s-covert-action` | Erstellt | [Just Games Retro](https://www.justgamesretro.com/dos/sid-meiers-covert-action), [GrogHeads](https://grogheads.com/review/4294) und [Wikipedia](https://de.wikipedia.org/wiki/Sid_Meier%E2%80%99s_Covert_Action) bestätigen DOS-Minispiele, Fallgenerierung und Spionageablauf. |
| `sid-meier-s-railroad-tycoon-deluxe-ms-dos` | Erstellt | [Compute!](https://www.atarimagazines.com/compute/issue159/124_Railroad_Tycoon_Delu.php) und [Wikipedia](https://en.wikipedia.org/wiki/Railroad_Tycoon_Deluxe) bestätigen Wirtschaftsmengen und kritisieren konkrete DOS-Probleme. |
| `silent-service-c64` | Erstellt | [C64-Wiki](https://www.c64-wiki.de/wiki/Silent_Service) und [Wikipedia](https://de.wikipedia.org/wiki/Silent_Service_(Computerspiel)) bestätigen C64-Subsimulation und Torpedo-Mechanik. |
| `simcity-amiga` | Erstellt | [Spiele-Archäologen](https://www.spiele-archaeologen.de/games/simcity/) bestätigt Amiga-Grafik, Maussteuerung, Katastrophen und Verwaltung. |
| `simon-the-sorcerer-ms-dos` | Entwurf | Nur Datenbank- und Wikipedia-Hinweise lagen belastbar vor; unabhängige, tatsächlich gelesene DOS-Besprechungen fehlen. |
| `snake-rattle-n-roll-nes` | Erstellt | [Retro Games Review](https://www.retrogamesreview.co.uk/2021/07/snake-rattle-n-roll-nes-review.html), [HonestGamers](https://www.honestgamers.com/2395/nes/snake-rattle-n-roll/review.html) und [Wikipedia](https://en.wikipedia.org/wiki/Snake_Rattle_'n'_Roll) bestätigen isometrische Steuerung und Schwierigkeit. |
| `space-taxi-c64` | Erstellt | [C64-Wiki](https://www.c64-wiki.de/wiki/Space_Taxi) und [Wikipedia](https://de.wikipedia.org/wiki/Space_Taxi) bestätigen C64-Plattform- und Taximechanik. |
| `star-control-ii-ur-quan-masters` | Erstellt | [Hardcore Gaming 101](https://hardcoregaming101.net/star-control-ii/) und [Wikipedia](https://de.wikipedia.org/wiki/Star_Control) bestätigen DOS-Exploration, Ressourcenbau und Dialogkämpfe. |
| `star-trek-25th-anniversary-ms-dos` | Erstellt | [Death by Troggles](https://deathbytroggles.com/2013/02/15/23-star-trek-25th-anniversary/) und [Wikipedia](https://de.wikipedia.org/wiki/Star_Trek:_25th_Anniversary) bestätigen Missionen, Weltraumkämpfe und Charakterdialoge. |
| `star-trek-generations-windows` | Erstellt | [Gamesphere](https://gamespheremagazine.com/2026/06/11/star-trek-generations-windows-review-a-bold-journey-through-the-final-frontier/) bestätigt Windows-Fassung; die Wikipedia dient zur Handlungsabgrenzung. |
| `stonekeep-ms-dos` | Erstellt | [The King of Grabs](https://thekingofgrabs.com/2019/08/30/stonekeep-pc/) und [Super Adventures](https://superadventuresingaming.blogspot.com/2021/11/stonekeep-ms-dos.html) bestätigen DOS-RPG, FMV/Grafik und Rätsel. |
| `strike-commander-ms-dos` | Erstellt | [FlightSimBooks](https://www.flightsimbooks.com/pcpilot/page56.php) bestätigt Hardwarebedarf, Filmfluss und fehlende Multiplayer-/Replay-Funktionen. |
| `stronghold-ms-dos` | Entwurf | Die bereitgestellten Datenbankseiten tragen keine unabhängige Spielanalyse. Eine fassungsspezifische Besprechung fehlt. |
| `summer-games-c64` | Erstellt | [Games Explained](https://gamesexplained.com/c64/summer-games/) und [C64-Wiki](https://www.c64-wiki.de/wiki/Summer_Games) bestätigen C64-Disziplinen und Mehrspieler. |
| `super-mario-bros-2-nes` | Erstellt | [Nintendo Life](https://www.nintendolife.com/reviews/3ds-eshop/super_mario_bros_2_nes), [Cubed3](https://www.cubed3.com/games/reviews/nes/super-mario-bros-2) und [Wikipedia](https://de.wikipedia.org/wiki/Super_Mario_Bros._2) bestätigen Charakterwahl und Doki-Doki-Panic-Fassung. |
| `system-shock-ms-dos` | Erstellt | [Game Bytes](https://www.ibiblio.org/GameBytes/issue21/greviews/sshock.html), [Just Adventure](https://www.justadventure.com/2002/02/07/system-shock/) und [Wikipedia](https://de.wikipedia.org/wiki/System_Shock) bestätigen 3D-Erkundung, Cyberspace und SHODAN-Story. |
| `task-force-1942-ms-dos` | Entwurf | Die bereitgestellten Wiki-/Datenbankseiten enthalten keine belastbare, eigenständige Besprechung. |

Besonders wertvolle direkte Rechercheziele für weitere Spielbearbeitungen sind
RetroArchives für fassungsspezifische Mehrplattformtests, ibiblio/GameBytes
für ältere Originaltests, ATARI Magazines/Compute für Computer-Gaming-Artikel,
FrontierAstro für Elite- und Elite-Plus-Fassungen, The King of Grabs für
große übersichtliche Retro-Fassungsbesprechungen, The Pixel Empire und
RetroMaggedon für neuere DOS-Rückblicke, Critical Moves und tetracorp für
Amiga-Entwicklung sowie DOS Game Club für PC-Spiele mit zeitgenössischen
Vergleichsquellen. C64-Wiki, Wortraub und Cheeky Commodore Gamer sind für
C64-Fakten hilfreich, bleiben aber bei Fremdtexten und Lizenzklärungen
separat zu prüfen. Archive.org, MobyGames und mittelbar daraus verwendete
Seiten werden als Beleg- oder Empfehlungsdomäne nicht aufgenommen.

### Quellenergänzungen für Task Force, Stronghold, Simon und Covert Action, 25.12.2026

Die folgenden vier offenen Einträge wurden mit den neu genannten Quellen
und zusätzlich tatsächlich gelesenen Fachseiten vervollständigt. Zwei
vollständig belegte neue Besprechungen ergänzen zudem Covert Action und
Railroad Tycoon.

| Spiele-ID | Status | Neue Quellen und Ergebnis |
|---|---|---|
| `task-force-1942-ms-dos` | Erstellt | [CombinedFleet](https://combinedfleet.com/games.php) beschreibt Task Force 1942 als taktische Schiffsschlacht-Simulation mit Guadalcanal-Kampagne und Szenarioeditor. Die [englische Wikipedia](https://en.wikipedia.org/wiki/Task_Force_1942) bestätigt MS-DOS 1992, Seiten der USN/RAN/RNZN/IJN sowie die Rezeption. |
| `stronghold-ms-dos` | Erstellt | [Deutsche Wikipedia](https://de.wikipedia.org/wiki/Stronghold_(Computerspiel,_1993)) und [englische Wikipedia](https://en.wikipedia.org/wiki/Stronghold_(1993_video_game)) bestätigen SSI, Stormfront, MS-DOS 1993, D&D-Fantasiewelt und Echtzeit-Aufbau. |
| `simon-the-sorcerer-ms-dos` | Erstellt | [Adventure Corner](https://www.adventurecorner.de/classic/8806/simon-the-sorcerer-klassiker-test), [Hardcore Gaming 101](https://hardcoregaming101.net/simon-the-sorcerer/) und [Digital Spy](https://www.digitalspy.com/videogames/retro-gaming/a605715/simon-the-sorcerer-retrospective-how-a-classic-was-conjured-up/) bestätigen Fantasywelt, Figurenhumor, Voice Acting und Schwächen. |
| `sid-meier-s-covert-action` | Erstellt, erweitert | Zusätzlich geprüft: [Rock Paper Shotgun](https://www.rockpapershotgun.com/covert-action-review), [Digital Antiquarian](https://www.filfre.net/2017/03/whats-the-matter-with-covert-action/), [MSSV](https://mssv.net/2010/09/19/covert-action-and-pirates/) und [PixelPacas](https://pixelpacas.com/sid-meiers-covert-action-review/). Die Spielstruktur, die Covert-Action-Regel und die Minispiele sind nun mit mehreren unabhängigen Einschätzungen belegt. |
| `sid-meier-s-railroad-tycoon-deluxe-ms-dos` | Erstellt, erweitert | Zusätzlich geprüft: [Pong and Beyond](https://pongandbeyond.com/wp/2013/01/26/194-sid-meiers-railroad-tycoon/) für Benutzererfahrung und [Compute!](https://www.atarimagazines.com/compute/issue159/124_Railroad_Tycoon_Delu.php) für Wirtschaftstiefe sowie Technikprobleme. |

### Quellenvervollständigung der zwanzig nächsten Spiele, 25.12.2026

| Spiele-ID | Status | Neue Quellen und Ergebnis |
|---|---|---|
| `tau-ceti` | Erstellt | [64'er-Magazin](https://www.64er-magazin.de/8609/tau-ceti.html), [C64-Wiki](https://www.c64-wiki.de/wiki/Tau_Ceti) und [The King of Grabs](https://thekingofgrabs.com/2020/04/07/tau-ceti-commodore-64/) bestätigen C64-3D-Shooter und Steuerung. |
| `temple-of-apshai-c64` | Erstellt | [The Digital Antiquarian](https://www.filfre.net/2011/08/temple-of-apshai/) bestätigt Herkunft und Dungeon-RPG-Mechanik. |
| `terror-from-the-deep` | Erstellt | [Old PC Gaming](https://oldpcgaming.net/x-com-terror-from-the-deep-review/) und [Just Games Retro](https://www.justgamesretro.com/dos/x-com-terror-from-the-deep) bestätigen gerecycledes X-COM-Gameplay, Unterwassermissionen und Schwierigkeiten. |
| `the-ancient-art-of-war-in-the-skies-ms-dos` | Erstellt | [RetroDelights](https://retrodelights.co.uk/games/the-ancient-art-of-war-in-the-skies/) und [Steam](https://store.steampowered.com/app/1704640/The_Ancient_Art_of_War_in_the_Skies/) bestätigen Luftkrieg, Spielgenre und Amiga-/DOS-Fassungen. |
| `the-complete-carriers-at-war-fleet-carrier-operations-in-world-war-ii-ms-dos` | Erstellt | OldGamesItalia bespricht die vollständige DOS-Sammlung; BoardGameGeek und Grognard belegen Bestandteile, Szenarien, Editor und 1996. Wetter, Schadensmodell, Hotseat und Spielzeit bleiben offen. |
| `the-goonies-c64` | Erstellt | [The King of Grabs](https://thekingofgrabs.com/2021/09/26/the-goonies-commodore-64/) und [Hardcore Gaming 101](https://hardcoregaming101.net/the-goonies-us-eu-computer/) bestätigen C64-Koop-Rätsel, acht Bildschirme und ungnädige Steuerung. |
| `the-legacy-ms-dos` | Erstellt | COMPUTE! und CRPG Addict belegen Herrenhaus, Charakterwahl, rundenbasierte Kämpfe, Zauber, Inventar und hohen Schwierigkeitsgrad. Release-Monat, Spielzeit und USK bleiben offen. |
| `the-legend-of-kyrandia-book-one` | Erstellt | [PixelPacas](https://pixelpacas.com/legend-of-kyrandia-book-one-review/), [Eurogamer](https://www.eurogamer.net/retrospective-the-legend-of-kyrandia-book-one-article) und [Hardcore Gaming 101](https://hardcoregaming101.net/the-legend-of-kyrandia-book-one/) bestätigen Ein-Cursor-Interface, Rätsel und Wiederholungsprobleme. |
| `the-lost-patrol` | Erstellt | [Amiga Reviews](https://www.amigareviews.leveluphost.com/lostpatr.htm), [Cheeky Commodore Gamer](https://www.cheekycommodoregamer.co.uk/games/the-lost-patrol/) und [Wikipedia](https://en.wikipedia.org/wiki/Lost_Patrol_(video_game)) bestätigen Amiga- und MS-DOS-Rahmen. |
| `theme-park-ms-dos` | Erstellt | [RetroFreaks](https://retrofreakreviews.com/2018/03/30/theme-park-dos-review/) und [Game Bytes](http://www.ibiblio.org/GameBytes/issue21/greviews/thempark.html) bestätigen Parkbau, Personal, Lager, Börse und technische Kritik. |
| `they-stole-a-million-c64` | Erstellt | [Wikipedia](https://de.wikipedia.org/wiki/They_Stole_a_Million) und [C64-Wiki](https://www.c64-wiki.de/wiki/They_Stole_a_Million) bestätigen C64-Heist-Planung und Teammechanik. |
| `thunderhawk-ah-73m-ms-dos` | Erstellt | [Wikipedia](https://en.wikipedia.org/wiki/Thunderhawk_(video_game)) und [Retro Arcade Memories](https://retroarcadememories.wordpress.com/commodore-amiga/thunderhawk-ah-73m/) bestätigen Hubschrauber-Action; die DOS-Fassung bleibt durch die Amiga-Ergänzung begrenzt. |
| `tiny-toon-adventures-nes` | Erstellt | [HonestGamers](https://www.honestgamers.com/5312/nes/tiny-toon-adventures/review.html) und [Retro Game Man](https://retrogameman.com/2018/10/13/review-tiny-toon-adventures/) bestätigen kurze Level, Helfer und geringe Eigenständigkeit. |
| `tmnt-2-the-arcade-game` | Erstellt | [Retro Game Man](https://retrogameman.com/2018/07/20/nes-review-tmnt-the-arcade-game/) und [HonestGamers](https://www.honestgamers.com/4878/nes/teenage-mutant-ninja-turtles-2-the-arcade-game/review.html) bestätigen Beat-'em-up-Action, Koop und Wiederholungen. |
| `tom-clancy-s-endwar` | Erstellt | [IGN](https://www.ign.com/articles/2008/12/22/tom-clancys-endwar-review) und [Gamezone](https://www.gamezone.de/Tom-Clancys-EndWar-Spiel-39207/Tests/Tom-Clancys-EndWar-im-Gamezone-Test-992027/) bestätigen PSP-Fassung, Fraktionen und vereinfachte Kartenführung. |
| `ufo-enemy-unknown-ms-dos` | Erstellt | [Game Bytes](https://www.ibiblio.org/GameBytes/issue19/greviews/ufo.html) bestätigt DOS-Taktik, Geoscape und Basisverwaltung. |
| `ultima-underworld-ii-labyrinth-of-worlds` | Erstellt | [Wikipedia](https://en.wikipedia.org/wiki/Ultima_Underworld_II:_Labyrinth_of_Worlds) und [CRPG Addict](http://crpgaddict.blogspot.com/2022/06/ultima-underworld-ii-labyrinth-of.html) bestätigen Parallelwelten und 3D-Erkundung. |
| `ultima-underworld-the-stygian-abyss` | Erstellt | [Hardcore Gaming 101](https://hardcoregaming101.net/ultima-underworld-the-stygian-abyss/), [deutsche Wikipedia](https://de.wikipedia.org/wiki/Ultima_Underworld:_The_Stygian_Abyss) und weitere DOS-Reviews bestätigen 3D-Unterwelt und NPC-System. |
| `uninvited-amiga` | Erstellt | [Just Adventure](https://www.justadventure.com/2005/02/24/uninvited-review/), [HonestGamers](https://www.honestgamers.com/6774/amiga/uninvited/review.html) und [Wikipedia](https://de.wikipedia.org/wiki/Uninvited_(Computerspiel)) bestätigen Amiga-Horroradventure und Todesfallen. |
| `unirally-snes` | Erstellt | [Hardcore Gaming 101](https://hardcoregaming101.net/unirally-uniracers-snes-1994/) und [GameFAQs](https://gamefaqs.gamespot.com/snes/588824-uniracers/reviews/6193) bestätigen Einrad-Physik und isometrische Steuerung. |

### Quellenvervollständigung der letzten neun Spiele, 25.12.2026

| Spiele-ID | Status | Neue Quellen und Ergebnis |
|---|---|---|
| `wario-blast-game-boy` | Erstellt | [The Game Hoard](https://thegamehoard.com/2018/02/13/wario-blast-featuring-bomberman-game-boy/) und [Obsolete Tears](https://www.obsolete-tears.com/wario-blast-nintendo-game-boy-test-1072.html) bestätigen Wario/Bomberman-Modi, Game-Boy-Soloaufbau und fehlenden Mehrspieler. |
| `wetlands-ms-dos` | Erstellt | GOG, Steam und das Steam-verlinkte DOS-Handbuch belegen 20 Levels, Einzelspieler, das DOS-Dokument, Joystick-Feuern/Rapid-Fire und die Modi Career und Old Missions. oldgame.cz ergänzt die Retrospektive mit Turm-, Drohnen- und Zielquotenabschnitten. Waffenarten, Maussteuerung, Bosse, genaue Zielwerte und Herstellerrollen des Originals bleiben offen. |
| `whale-s-voyage-ms-dos` | Erstellt | CRPG Addict belegt die britische DOS-Diskettenfassung, Story, Charaktererstellung, 22-Stunden-Durchlauf und Wertung 3,5/5. CD32- und Amiga-Einschätzungen bleiben getrennt ausgewiesen. |
| `wing-commander-ms-dos` | Erstellt | [Old PC Gaming](https://oldpcgaming.net/wing-commander-1-review/) und [Der Spiegel](https://www.spiegel.de/netzwelt/games/retro-spiel-wing-commander-im-check-a-900261.html) bestätigen Grafik, Missionen, Atmosphäre und Hardwareanforderungen. |
| `wing-commander-ii` | Erstellt | [PixelPacas](https://pixelpacas.com/wing-commander-ii-vengeance-of-the-kilrathi-review/) und [Eurogamer](https://www.eurogamer.de/erstkontakt-wing-commander-2) bestätigen Storytiefe, Schiffswechsel und Retro-Steuerung. |
| `winter-games` | Erstellt | [Nintendo Life](https://www.nintendolife.com/reviews/2009/02/winter_games_virtual_console) und [C64-Wiki](https://www.c64-wiki.de/wiki/Winter_Games) bestätigen C64-Disziplinen, Mehrspieler und Medaillen. |
| `wizardry-proving-grounds-of-the-mad-overlord` | Erstellt | [Hardcore Gaming 101](http://www.hardcoregaming101.net/wizardry-proving-grounds-of-the-mad-overlord/) und [DaemonMaster](https://daemonmaster.wordpress.com/2021/06/26/retro-pc-review-wizardry-proving-grounds-of-the-mad-overlord/) bestätigen Permadeath, Mapping und extreme Schwierigkeit. |
| `worms` | Erstellt | [RetroConsole](https://retroconsole.veebsait.ee/worms-1995-amiga-cd32-and-ms-dos-review-comparison-and-cheats/) und [Wikipedia](https://de.wikipedia.org/wiki/Worms_(Computerspiel,_1995)) bestätigen Amiga/DOS, Waffen und Mehrspieler. |
| `zork-i` | Erstellt | [Adventure Corner](https://www.adventurecorner.de/classic/8914/zork-i-the-great-underground-empire-klassiker-test) und [Choicest Games](https://www.choicestgames.com/2024/08/zork-i-review.html) bestätigen Textparser, Highscore, Inventar und zufällige Ereignisse. |
