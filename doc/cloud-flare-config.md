# Cloudflare-Worker für Markdown-Negotiation

Zurück zur [Funktionsreferenz](README.md).

## Zweck und aktueller Umfang

[cloud-flare-worker.js](cloud-flare-worker.js) wählt für die Startseite
`https://prettyoldpixel.com/` anhand von `Accept` zwischen HTML und der
bereits generierten Datei `/index.md`. Er konvertiert keine Inhalte.
GitHub Pages bleibt der Origin; Cloudflare führt lediglich die Auswahl aus.
Es wird weder Cloudflare Pages noch „Markdown for Agents“ benötigt.

**Der aktuelle Code unterstützt nur die Startseite.** Unterseiten und andere
Methoden als GET/HEAD werden unverändert an den Origin durchgereicht.
Direkte `.md`-URLs funktionieren unabhängig vom Worker. Eine Markdown-404
oder Negotiation für alle Inhaltsseiten ist damit nicht implementiert.

## 1. Lokal generieren und mit GitHub Pages veröffentlichen

```sh
npm run generate:site
```

Der Offline-Build erzeugt HTML und Markdown gemeinsam nach `docs/`.
Die Veröffentlichung erfolgt weiterhin über den vorhandenen
[GitHub-Pages-Workflow](../.github/workflows/pages.yml).
Generierte Dateien nicht manuell bearbeiten oder committen.

Vor der Worker-Aktivierung prüfen, dass die veröffentlichte Markdown-Datei
erreichbar ist:

```sh
curl -sS -L -i https://prettyoldpixel.com/index.md
```

Erwartet: final HTTP 200, `Content-Type: text/markdown` und ein nicht leerer
Markdown-Body. Eine erfolgreiche lokale Generierung ist noch kein Deployment.

## 2. Voraussetzungen in Cloudflare

- Die Zone `prettyoldpixel.com` ist aktiv.
- Der bestehende DNS-Eintrag für die Apex-Domain zeigt weiterhin auf den
  GitHub-Pages-Origin und ist **Proxied** (orange Wolke).
- GitHub-Pages-Domain und HTTPS bleiben wie eingerichtet erhalten.
- Bestehende Cache-Regeln nicht pauschal verändern.
- Worker-Tarif, Request-Kontingent und gegebenenfalls Kosten im Konto prüfen.
  Auch durchgereichte Requests, deren URL eine Worker-Route trifft, rufen
  den Worker auf und zählen zu dessen Nutzung.

Die Hosting-Grenzen beschreibt [ADR 0012](adr/0012-eigene-domain-mit-cloudflare-und-github-pages.md).

## 3. Worker erstellen und Code deployen

1. Auf Kontoebene **Workers & Pages → Create application** öffnen.
2. **Start with Hello World!** wählen und den Worker erstellen/deployen.
3. **Edit code** öffnen und den Beispielcode vollständig durch den Inhalt von
   [cloud-flare-worker.js](cloud-flare-worker.js) ersetzen.
4. **Deploy** ausführen. Nur lokal zu speichern oder zu committen aktualisiert
   den Worker nicht.
5. Unter **Settings → Runtime** kann das Kompatibilitätsdatum `2026-12-15`
   bleiben; der vorliegende Code benötigt kein zusätzliches Compatibility-Flag.

**Nicht „Upload static files“ verwenden:** Der statische Uploader nimmt diesen
JavaScript-Worker nicht als ausführbaren Module-Worker an. Für den hier
beschriebenen Dashboard-Weg sind weder Wrangler noch ein Build-Prozess nötig.

Der Code verwendet absichtlich `redirect: "manual"`. Das zuvor verwendete
`redirect: "error"` verursachte mit diesem Kompatibilitätsdatum ohne
`fetch_redirect_error` einen TypeError und Cloudflare-Fehler 1101. Das Flag
war im verwendeten Dashboard nicht auswählbar. Deshalb nicht wieder auf
`"error"` umstellen. Unerwartete Origin-Weiterleitungen werden protokolliert
und als HTTP 502 beantwortet, statt Clients auf `/index.md` umzuleiten.

## 4. Worker Route aktivieren

Im Worker unter **Settings → Domains & Routes → Add → Route**:

| Einstellung | Wert |
|---|---|
| Zone | `prettyoldpixel.com` |
| Route | `https://prettyoldpixel.com/*` |
| Worker | Den gerade deployten Worker auswählen, falls abgefragt |

Alternativ lässt sich dieselbe Zuordnung in der Zone unter **Workers Routes**
einrichten. Keine zusätzliche Page Rule und keine Worker **Custom Domain**
anlegen: Die Route ergänzt den vorhandenen GitHub-Origin, sie ersetzt ihn nicht.

Die derzeit konfigurierte Route ruft den Worker für alle HTTPS-Pfade auf
`prettyoldpixel.com` auf, einschließlich Query-Strings. Sie gilt nicht für
`www`. Der Code verarbeitet nur den Pfad `/`, auch mit Query-String;
`/index.html`, Unterseiten und Assets reicht er unverändert durch.

### Route und Funktionsumfang unterscheiden

Die breite Route aktiviert keine Negotiation für Unterseiten. Auch
durchgereichte Asset-Anfragen zählen zur Worker-Nutzung. Wer den Aufruf
auf die Startseite ohne Query-String begrenzen möchte, kann stattdessen
`https://prettyoldpixel.com/` konfigurieren; das ist nicht die aktuell
vom Betreiber angegebene Route.

Für eine spätere Erweiterung zuerst den Code ergänzen und testen:

- Inhaltsverzeichnisse auf `<pfad>/index.md` und HTML-Dateien auf `.md` abbilden.
- App, API, Assets und direkte `.md`-Aufrufe unverändert lassen.
- Kanonische Weiterleitungen erhalten; echte 404 dürfen nicht zu HTTP 200 werden.
- Markdown-Fehlerantworten und Cache-Trennung gesondert prüfen.
- Erst danach Negotiation auf der bereits breiten Route für Unterseiten erwarten.

## 5. Live prüfen

Nicht nur HEAD prüfen, sondern den finalen Body mit GET ansehen:

```sh
curl -sS -L -i -H 'Accept: text/markdown' https://prettyoldpixel.com/
curl -sS -L -i -H 'Accept: text/html' https://prettyoldpixel.com/
curl -sS -L -i -H 'Accept: text/markdown;q=0, text/html' https://prettyoldpixel.com/
```

Erwartete Ergebnisse:

| Anfrage | Finaler Status und Inhalt |
|---|---|
| `text/markdown` | 200, `Content-Type: text/markdown; charset=utf-8`, nicht leeres Markdown |
| `text/html` | 200, `Content-Type: text/html`, vollständiges HTML |
| Markdown mit `q=0`, HTML erlaubt | 200, HTML |

Beide Darstellungen müssen `Vary: Accept` enthalten; zusätzliches
`Accept-Encoding` ist zulässig. Keine Weiterleitung auf eine andere URL.
Anfragen abwechselnd wiederholen, damit eine Vermischung auffällt.

Der Worker wählt Markdown nur bei ausdrücklich vorhandenem `text/markdown`,
positivem Qualitätswert und mindestens derselben Präferenz wie HTML.
Bei Gleichstand gewinnt Markdown. Ohne explizites Markdown-Angebot oder
bei alleiniger Wildcard bleibt es bei HTML. Das ist eine begrenzte
Auswahlregel, keine vollständige HTTP-Content-Negotiation mit 406-Antworten.

HEAD muss die entsprechenden Header, aber keinen Body liefern:

```sh
curl -sS -I -H 'Accept: text/markdown' https://prettyoldpixel.com/
curl -sS -I -H 'Accept: text/html' https://prettyoldpixel.com/
```

Der Stand vom 15.12.2026 bestand elf Live-Prüfungen für GET, HEAD,
Qualitätswerte, Wildcards und wiederholte Wechsel auf der exakten Route.
Nach jedem Deployment erneut prüfen; das ist kein Nachweis für Unterseiten.

Mit der anschließend vom Betreiber angegebenen Route `/*` wurden am selben
Tag zusätzlich vier GET-Abrufe geprüft: `/` liefert abhängig von `Accept`
Markdown oder HTML, `/?worker-check=1` liefert bei Markdown-Anforderung
Markdown, `/about/` hingegen weiterhin HTML. Alle vier Antworten hatten
HTTP 200. Das bestätigt den begrenzten Funktionsumfang des aktuellen Codes.

## Cache-Verhalten, Fehler und Rückweg

- Der Code fordert den Origin mit `cache: "no-store"` an und liefert beide
  Darstellungen mit `Cache-Control: no-store`. Das vermeidet zunächst einen
  Varianten-Cache, reduziert aber auch die Cache-Nutzung der Startseite.
  `Vary` allein würde Cloudflares Cache nicht zuverlässig trennen.
- Bedingte und Range-Header werden beim Origin-Abruf entfernt; veraltete
  Body-Validatoren und Größen-/Encoding-Header werden nicht übernommen.
- Es wird keine automatische Trainingsfreigabe per `Content-Signal` ergänzt.
- Bei HTTP 502 die Worker-Logs auf unerwartete Weiterleitungen oder eine
  fehlende/leere Markdown-Datei mit falschem MIME-Typ prüfen.
- Bei HTTP 500/Cloudflare 1101 unter **Observability/Logs** die konkrete
  Exception mit Stacktrace öffnen. Der allgemeine Request-Eintrag mit
  `outcome: "exception"` reicht zur Diagnose nicht. Keine vollständigen
  Request-Logs mit IP-Adressen oder Zugangsdaten veröffentlichen.
- Bei einer Störung die Worker-Route vorübergehend entfernen. GitHub Pages
  liefert dann wieder reguläres HTML; `/index.md` bleibt direkt erreichbar.
  DNS und GitHub-Pages-Konfiguration dafür nicht ändern.

## Referenzen

- [Cloudflare: Routes und Matching einschließlich Query-Strings](https://developers.cloudflare.com/workers/configuration/routing/routes/)
- [Cloudflare: Fetch und Redirect-Kompatibilität](https://developers.cloudflare.com/workers/runtime-apis/fetch/)
- [ADR 0011: Agentenlesbare Inhalte](adr/0011-agentenlesbare-inhalte-und-maschinenlesbare-zugaenge.md)
