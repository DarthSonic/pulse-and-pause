# pulse-and-pause

[![Release](https://img.shields.io/github/v/release/DarthSonic/pulse-and-pause)](https://github.com/DarthSonic/pulse-and-pause/releases/latest)
[![CI](https://github.com/DarthSonic/pulse-and-pause/actions/workflows/ci.yml/badge.svg)](https://github.com/DarthSonic/pulse-and-pause/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Listed on ClaudePluginHub](https://www.claudepluginhub.com/badge/darthsonic-pulse-and-pause)](https://www.claudepluginhub.com/plugins/darthsonic-pulse-and-pause?ref=badge)

*English: [README.md](README.md)*

*Bis 0.12.7 hieß der Mod `cache-weather-and-pause-resume`.*

![pulse-and-pause, als Icon eine Pulslinie, die in ein Pause-Zeichen läuft; englisch: der Puls jeder Sitzung in einer Leiste und die geregelte Aufforderung an Claude, zu pausieren oder herunterzufahren — Aufgaben und Läufe, alle Sitzungen, Kontext und Auto-Compact, Nutzungslimits für 5 Stunden, Woche und Fable, Pause / Weiter, Shutdown, Standby oder Ruhezustand, der Prompt-Cache mit Keep-warm, Compact. Die Leiste in der Desktop-App: Compact hervorgehoben; ein grüner Ring mit Cache noch 40 Minuten und Treffer 100 %, „Keep cache warm“ gesetzt, ein roter Ring mit Kontext 89 % bei Auto-Compact ab 95 %; die Limits, jedes mit grünem Ring: 5 h 9 %, neu um 19:00, Woche 51 %, Fable 23 %, beide neu Samstag 21:00; dann 2 von 5 Aufgaben erledigt, Writing tests seit 4 Minuten, eine Testsuite nach ihrer Schätzung zu etwa 63 % durch und ein Subagent seit 2 Minuten bei der Arbeit. Darunter die Leiste in Windows Terminal, mit ihren Kreisen und ihrer Limit-Zeile](docs/social-preview.png)

> [!TIP]
> **Kostenlos und Open Source.** Spart dir die Leiste Zeit oder Cache, kannst du ihre Weiterentwicklung unterstützen,
> auf GitHub oder ohne Konto auf Ko-fi:
>
> [![Unterstütze mich auf GitHub](docs/sponsor-github-de.svg)](https://github.com/sponsors/DarthSonic) [![Support me on Ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/darthsonic)

Ein Mod für [Claude Code](https://code.claude.com), wenn du weg musst. **Pause** lässt Claude Laufendes zu Ende
bringen, den Stand sichern und warten, in dieser Sitzung oder in allen, bis du **Weiter** drückst. **Shutdown**
pausiert sie ebenso und fährt danach den Rechner herunter oder schickt ihn in den Standby oder Ruhezustand. Dazu zeigt
eine schmale Leiste direkt über dem Eingabefeld, wie warm der Prompt-Cache noch ist, mit einem Haken **Keep-warm**, der
ihn kurz vor Ablauf auffrischt, wie voll der Kontext ist, mit einem **Compact**-Knopf, wie viel von den Limits des
Abos verbraucht ist (die 5 Stunden, die Woche, in der Desktop-App auch Fables Woche), und eine Übersicht aller
Sitzungen.

## Beispiele

1. **Weggehen, während ein langer Lauf läuft.** Claude hat eine Testsuite im Hintergrund laufen, und du musst los.
   Drück **Pause**: Claude startet nichts Neues, lässt den Lauf zu Ende laufen (oder fragt dich vorher, mit der
   Restlaufzeit, wenn er länger als 5 Minuten braucht), hält den Stand fest und meldet „Pausiert“. Zurück am Platz
   drückst du **Weiter**, und Claude macht dort weiter, auch nach einem Neustart der App.
2. **Zurück sein, bevor der Cache abläuft.** Die Leiste zählt den Prompt-Cache ab der letzten Antwort herunter, etwa
   `Cache 12 m`. Schickst du deine nächste Nachricht, bevor dort „abgelaufen“ steht, liest die Anfrage die Unterhaltung
   aus dem Cache, statt alles neu zu schreiben und zu bezahlen; der Anteil hinter dem Schrägstrich (`Cache 12 m / 98 %`)
   zeigt, wie viel aus dem Cache kam.
3. **Verdichten, wann es dir passt.** Die Anzeige des Kontexts füllt sich und wird rot, wenn er der
   Auto-Compact-Schwelle nahekommt (`Ctx 87 % / 97 %`). Drück **Compact** zwischen zwei Aufgaben, statt ein Auto-Compact mitten in eine geraten zu
   lassen; danach schreibt die Leiste die Zusammenfassung ins Log, mit der Claude weitermacht.
4. **Den Cache durch einen langen Lauf oder eine Pause warm halten.** Claude wartet auf einen Build, der 70 Minuten
   dauert, oder du bist in einer Besprechung. **Keep-warm**, standardmäßig an, frischt den Cache kurz vor Ablauf auf,
   und die nächste Anfrage liest die Unterhaltung aus dem Cache, statt alles neu zu schreiben: solange Claude arbeitet,
   und ohne Eingabe beim 1-Stunden-Cache 8 Stunden, beim 5-Minuten-Cache 45 Minuten ([unten](#keep-warm)).
5. **Feierabend.** Drück **Shutdown**: Claude fragt zuerst, wann. Bei „baldmöglichst“ fragt Claude sofort nach allem
   Langen, das noch läuft, und pausiert dann wie bei **Pause**, die anderen Sitzungen mit; sobald alle pausiert sind,
   zählt die Leiste 5 Minuten herunter und fährt den Rechner herunter.

Tippen geht auch: „pausieren“ pausiert, „weitermachen“ setzt fort (auf Englisch “pause” und “continue”). Oder bitte
Claude in eigenen Worten darum („lass uns für heute Schluss machen“): Sobald pausiert ist, sagt Claude es der Leiste,
und die zeigt **Weiter**.

## Was die Leiste zeigt

In der Desktop-App erscheint die Leiste mit der ersten Nachricht einer Sitzung, noch nicht auf dem Bildschirm „Neu“
(1.2.2); im Terminal ist sie von Anfang an da.

![Die Leiste in Windows Terminal, englisch: ein voller grüner Kreis mit Cache noch 59 Minuten und Treffer 99 %, Keep-warm gesetzt, ein grüner Viertelkreis mit Kontext 22 % einer Schwelle von 92 %, dann Compact, Sessions, Pause und Shutdown; in der zweiten Zeile die Limits, die Claude Code selbst meldet: 5h 13 %, neu um 19:00, mit Viertelkreis, Wk 51 %, neu Samstag 21:00, mit Halbkreis](docs/band-terminal.png)

![Die Leiste in der Claude-Desktop-App, englisch: oben die Knöpfe Compact (hervorgehoben, weil der Kontext dem Auto-Compact nahe ist), Sessions, Pause und Shutdown; darunter ein grüner, fast voller Ring mit Cache noch 57 Minuten und Treffer 100 %, „Keep cache warm“ gesetzt und ein roter Ring mit Kontext 78 % bei Auto-Compact ab 92 %; in der dritten Zeile die Limits, jedes mit grünem Ring: 5 h 9 %, neu um 19:00, Woche 51 %, Fable 23 %, beide neu Samstag 21:00](docs/band-desktop.png)

| Teil | Was er zeigt |
| --- | --- |
| **Anzeigen** (1.1.0) | Vor jedem Wert eine kleine Anzeige: Cache, Kontext und jedes Limit. In der Desktop-App, in VS Code und auf dem Handy ein Ring, der sich von oben im Uhrzeigersinn füllt; im Terminal ein Kreis in Vierteln, ○ ◔ ◑ ◕ ● (Zeichen ohne Emoji-Darstellung, eine Spalte breit, so gemessen in Windows Terminal, außer ein Terminal zeichnet ostasiatische Zeichen „mehrdeutiger Breite“ breit; Cascadia Mono und Cascadia Code haben alle fünf, Consolas nur ○ und ●, den Rest aus einer Ersatzschrift). Jede ist nach ihren Grenzen gefärbt, überall gleich; grau und leer, solange noch nichts bekannt ist. |
| **Cache** | Restzeit des Prompt-Caches in Minuten ab der letzten Antwort oder Auffrischung durch Keep-warm; grün, ab 60 % Rest gelb, ab 20 % rot, bei 0 „abgelaufen“. Jede Minute neu gezeichnet. Dahinter die Trefferquote: der Anteil der Input-Tokens der letzten Antwort, der aus dem Cache kam (`Cache noch 42 min · Treffer 98 %` in der Desktop-App, `Cache 42 m / 98 %` im Terminal). |
| **Keep-warm** | Ein Haken, in der Desktop-App „☐ / ☑ Warm halten“ (vor 1.1.1 „Cache warm halten“, englisch „Keep cache warm“ wie auf den Bildern), im Terminal `[ ]` / `[✓] Keep-warm`, standardmäßig gesetzt (nicht gesetzt in einem Lauf einer geplanten Aufgabe der Desktop-App, 1.2.0): frischt den Cache kurz vor Ablauf auf (unten). „(2×)“, im Terminal `↻2`, zählt die Auffrischungen seit der letzten Anfrage; warum Keep-warm wartet, wenn es wartet, steht in der Statuszeile. |
| **Kontext** | Füllung des Kontexts in Prozent und die Auto-Compact-Schwelle (`Kontext 5 % · Auto-Compact bei 97 %` in der Desktop-App, `Ctx 5 % / 97 %` im Terminal; „ca. 83 %“, im Terminal `83 %*` = Ersatzwert, wenn die Sitzung keine meldet). Die Anzeige füllt sich gegen die Schwelle: voll beim Auto-Compact, grün bis zur Hälfte davon, gelb bis 80 % davon, rot darüber (wo vor 1.1.0 das Wetter ☀️ 🌧️ ⛈️ umschlug). |
| **Compact** | Wie `/compact`; hervorgehoben, solange die Anzeige des Kontexts rot ist. In der Desktop-App oder während Claude arbeitet wird `/compact` eingereiht. Blass, solange er nichts bewirken würde, und ein Druck sagt dann nur, warum: `Compact …`, während die Unterhaltung verdichtet wird (vom Knopf, per getipptem `/compact` oder Auto-Compact), `Compact eingereiht`, bis das eingereihte `/compact` startet, `Compact ✓` nach einem Compact oder `/clear`, bis ein Zug gelaufen ist. |
| **Sitzungen** | Öffnet eine Seitenleiste mit allen Sitzungen auf dem Rechner, in denen der Mod läuft (unten). |
| **Pause / Weiter** | Bittet Claude, die Sitzung zu pausieren, und setzt sie fort (unten). |
| **Shutdown** | Pausiert wie **Pause**, die anderen Sitzungen mit, und fährt den Rechner dann nach 5 Minuten Countdown herunter (unten). Gedimmt, wo sich der Rechner nicht unbeaufsichtigt herunterfahren lässt; ein Klick sagt, was fehlt. |
| **Version** | Zehn Sekunden lang, nachdem die Leiste geladen wurde, grau oben rechts (`v1.1.0`): in einer neuen Sitzung, einer fortgesetzten (auch nach einem Neustart der App), nach `/clear`, wenn der Mod neu gelesen wurde und beim Wechsel zur Sitzung in der Desktop-App (sie verbindet sich dann neu mit ihr); nach einem Compact nicht. |
| **Limits** (1.1.0) | Eine eigene Zeile unter den Werten, mit den Nutzungsfenstern des Abos und wann sie neu beginnen: `5 h 67 % · neu um 14:00  Woche 50 %  Fable 23 % · beide neu Sa 21:00` (im Terminal, ohne die Woche eines Modells: `5h 67 % →14:00  Wo 50 % →Sa 21:00`). Fenster, die zur selben Minute neu beginnen, nennen die Zeit einmal, hinter dem letzten von ihnen. Grün, ab 80 % gelb, ab 95 % rot; die Worte bleiben in der Grundfarbe, bis es gelb wird. In der Desktop-App kommen die Zahlen von der App selbst, die 5 Stunden, die Woche und die Woche jedes Modells (unten); sonst aus den Werten von Claude Code, die 5 Stunden und die Woche. Option `usageLimits`: `always`, `warn` (erst ab 80 %) oder `off`. Ohne Abo keine Zeile. |
| **Statuszeile** | Unter den Limits, je Meldung eine Zeile und nur, solange es eine gibt, die dringendste zuerst: der Countdown des Shutdowns, die Pause in Vorbereitung mit den noch laufenden Tasks, wie lange die Sitzung pausiert ist (`Pausiert seit 12 min`), wie viele Züge es ungefähr noch bis zum Auto-Compact sind, ab zehn (`Auto-Compact in ≈ 6 Zügen`, ab drei gelb; aus dem Median des Wachstums der letzten fünf Züge, sobald es drei gibt, und nur, wo die Sitzung ihre eigene Schwelle meldet), zehn Minuten lang nach jedem Compact der Hauptunterhaltung, Auto-Compact eingeschlossen, die Zahl des Kontexts davor und danach (`Auto-Compact: 367.412 → 41.230 Tokens (−89 %) · zum 2. Mal in dieser Sitzung`, die Zahl ab dem zweiten; sie bleibt bei der Unterhaltung, kommt also beim Fortsetzen zurück, und `/clear` beginnt sie neu; `Compact gelaufen` (`Auto-Compact gelaufen`), wo eine Zahl fehlt), warum Keep-warm wartet, die Prüfung, auf die ein Klick auf Shutdown wartet. |

**Eingeklappte Leiste** (ab Claude Code 2.1.330, ctrl+x ctrl+a oder `[-]`): Dann ist nichts von ihr zu sehen, also
nennt die Statuszeile von Claude Code solange, was nicht untergehen darf: einen Shutdown im Countdown, im Warten oder
geplant („Shutdown in 42 s · Leiste aufklappen zum Abbrechen“), oder die Pause („Pausiert seit 12 min · Leiste
aufklappen für Weiter“). Aufgeklappt verschwindet die Zeile.

**Aufgaben-Zeilen** (Option `taskProgress`): Solange Claude eine Aufgabenliste abarbeitet (seine Aufgaben-Werkzeuge
oder der Plan der Desktop-App), zeigt eine Zeile in der Leiste, so wie Claude die Liste führt, wie viele Aufgaben
erledigt sind, welche gerade läuft und seit wann (`▰▰▱▱▱ 2/5 erledigt · Schreibe Tests · seit 4 min`), und `5/5
erledigt` noch zehn Sekunden, wenn alle fertig sind. Darunter hat jeder laufende Lauf eine eigene Zeile, bis zu drei,
in der Reihenfolge, in der der Mod sie starten sah, und eine weitere Zeile zählt die übrigen (`+2 weitere Läufe`): die
Hintergrundläufe, ein Befehl im Vordergrund, sobald er zehn Sekunden läuft, und ab 1.0.0 jeder Subagent der
Hauptunterhaltung ab seinem Agent-Aufruf, ob Claude auf ihn wartet oder er im Hintergrund läuft, mit seinem Typ davor,
wo der Aufruf einen anderen als `general-purpose` nennt (`⧗ Explore: API-Aufrufe finden · seit 3 min`). Eine Zeile
lautet `⧗ Testsuite · seit 12 min` oder, wo die Beschreibung des Laufs die Dauer nennt, zeigt einen Balken, wie weit er
etwa ist (`▰▰▰▱▱ ~63 % · Testsuite (ca. 44 min, fertig ca. 11:31)`). Den Zustand eines Subagenten liest der Mod zwei
Sekunden nach seinem Aufruf und dann etwa einmal je Minute: einer, der noch nicht gestartet ist, steht als
`⋯ … · eingereiht`, einer, der auf eigene Hintergrundarbeit oder die Freigabe eines Plans wartet oder zwischen zwei
Zügen ruht, als `⧗ … · wartet`; zwei, auf die Claude wartet, mit derselben Beschreibung behalten die Form
`seit … min`, weil nichts sie unterscheidet. Läuft keiner mehr, steht der zuletzt beendete Hintergrundlauf oder Subagent zehn
Sekunden als fertig oder abgebrochen da. Die Zeilen rechnen jede Minute neu und sobald der Mod einen Lauf
starten oder enden sieht.

> [!TIP]
> **Fortschritt für Hintergrundläufe.** Wie lange ein Lauf dauert, schreibt Claude nicht von sich aus dazu. Füge diese
> Zeile in die `CLAUDE.md` deines Projekts (nur dieses Projekt) oder in `~/.claude/CLAUDE.md` (alle deine Projekte auf
> diesem Rechner) ein, dann zeigt die Leiste den Fortschritt jedes Laufs:
>
> ```
> - Jeder Hintergrundlauf (run_in_background, Monitor, Hintergrund-Agent) nennt in seiner `description` die geschätzte Dauer und die Fertig-Uhrzeit, z. B. „Testsuite (ca. 20 min, fertig ca. 14:35)“.
> ```
>
> Oder drück das **!** am Anfang einer Lauf-Zeile. Es steht beim ersten Hintergrundlauf ohne Schätzung (keinem
> Subagenten), solange keine Pause und kein geplanter Shutdown ansteht, bis die Frage in diesem Ordner gestellt wurde
> oder ein Lauf dort eine Schätzung trug: Claude fragt dich, wo die Zeile hin soll, oder ob überhaupt.

In der Desktop-App ist jeder Knopf ein einfarbiges Icon mit seinem Wort: ⇲ Compact, ⧉ Sitzungen, ⏸ Pause, ▶ Weiter,
⏻ Shutdown (⏾ Standby, ❄ Ruhezustand), ✕ Abbrechen, in einer eigenen Zeile über den Werten. Ein Terminal zeigt nur die
Worte, in der Zeile der Werte.

Kurz vor dem Ablauf werden Cache-Zeit und Anzeige rot; ist der Cache abgelaufen, sind Trefferquote und Kontext (samt
seiner Anzeige) bis zur nächsten Antwort ausgeblendet: Sie beschreiben dann eine Anfrage, die nicht mehr aus dem Cache liest.

![Die Leiste kurz vor dem Ablauf des Caches, englisch, „Keep cache warm“ ohne Haken: „Cache 5 min left“ in Rot neben einem fast leeren roten Ring; Kontext 11 % bei einer Schwelle von 97 % neben einem grünen Ring; darunter die Limits: 5 h 12 %, neu um 19:00, Woche 52 %, Fable 23 %, beide neu Samstag 21:00](docs/band-expiring.png)

![Die Leiste mit abgelaufenem Cache, englisch, „Keep cache warm“ ohne Haken: „Cache expired“ in Rot neben einem leeren Ring, Trefferquote und Kontext samt Ring ausgeblendet; darunter die Limits: 5 h 11 %, neu um 19:00, Woche 52 %, Fable 23 %, beide neu Samstag 21:00](docs/band-expired.png)

Im Terminal zeigt die Leiste schmale Zeichen statt Emoji: Terminals zählen die Breite eines Emoji auf ihre eigene Art
(manche eine Spalte, Claude Code zwei), und die Leiste behielte sonst Reste eines früheren Bilds. Die Desktop-App
zeichnet die Emoji.

Nach `/compact` (oder dem Knopf) schreibt der Mod die Tokens vorher und nachher und die Zusammenfassung, mit der Claude
weitermacht, als Log-Zeilen, die das Modell nicht liest. Nach jedem Compact der Hauptunterhaltung, Auto-Compact
eingeschlossen, sagt es die Statuszeile zehn Minuten lang (1.0.0).

## Der Pause-Knopf

| Zustand | Leiste | Was passiert |
| --- | --- | --- |
| läuft | `Pause` | Ein Klick schickt Claude die Pause-Bitte. |
| Pause in Vorbereitung | `Weiter`; Statuszeile `⏳ Pause wird vorbereitet … · 2 Tasks laufen noch` (`❚❚` im Terminal) | Claude lässt Laufendes zu Ende laufen, fragt bei langen Tasks nach und sichert den Stand. **Weiter** oder getipptes „weitermachen“ nimmt die Bitte zurück. |
| pausiert | `Weiter`; Statuszeile `Pausiert seit 12 min` | Claude wartet. Ein Klick schickt „weitermachen“, genau wie getippt. |

![Die Leiste in der Pause, in der Desktop-App, englisch: Resume (Weiter, hervorgehoben) zwischen Sessions und Shutdown, Compact ebenfalls hervorgehoben; „Cache expired“ in Rot neben einem leeren Ring, „Keep cache warm“ ohne Haken; die Limits: 5 h 11 %, neu um 19:00, Woche 52 %, Fable 23 %, beide neu Samstag 21:00; darunter die Statuszeile „Paused for 12 h 42 min“ (pausiert seit 12 Stunden 42 Minuten)](docs/band-paused.png)

Tippen geht auch: eine Nachricht, die nur „pausieren“ (oder „pause“) ist, pausiert; eine, die mit „weitermachen“ (oder
„continue“, „resume“) beginnt, setzt fort. Beide Sprachen werden verstanden, egal in welcher der Mod gerade spricht.

In anderen Worten oder einer anderen Sprache läuft die Pause über Claude: Der Mod gibt Claude ein Werkzeug,
`pause_state`, dessen Beschreibung dieselben Schritte wie die Bitte unten enthält. Claude ruft es mit `paused` auf,
sobald es fertig pausiert hat, und mit `running`, wenn du die Arbeit wieder aufnimmst, in welchen Worten auch immer;
die Leiste folgt und merkt sich die Pause wie beim Knopf. Knopf und die Wörter oben funktionieren weiter für sich.

Die Bitte an Claude (der genaue Text steht in [`hooks/pause.ts`](hooks/pause.ts)):

1. Nichts Neues mehr starten; was läuft, läuft zu Ende. Schritte, die deine Freigabe bräuchten, warten auf
   „weitermachen“.
2. Je laufendem Hintergrund-Task (Läufe, Agenten, Monitore, Workflows) die Restlaufzeit schätzen. Länger als die
   Schwelle (Standard **5 Minuten**, Option `askAboveMinutes`) oder ohne absehbares Ende: per Dialog, wo verfügbar, fragen, mit
   Restlaufzeit je Task, ob er jetzt beendet und nach „weitermachen“ neu gestartet (nur, wenn er das zulässt) oder zu
   Ende gefahren wird. Kürzere Tasks wartet Claude einfach ab.
3. Den Stand nach den Regeln des Projekts sichern (CLAUDE.md, Memory): erledigt, gelaufen, abgebrochen samt Neustart,
   nächster Schritt. Ohne Projektregel nichts verwerfen und nicht ungefragt committen.
4. Kurz „Pausiert“ melden und warten. Geplante Weckungen (Cron, `/loop`) laufen in der Pause nicht.

Bei „weitermachen“ bekommt Claude den Hinweis, am gesicherten Stand fortzusetzen und Abgebrochenes neu zu starten. Eine
andere Nachricht in der Pause wird beantwortet, ohne die pausierte Arbeit wieder aufzunehmen.

**Freigaben.** Vom Druck auf **Pause**, oder sobald ein Shutdown feststeht (baldmöglichst oder zu einem Zeitpunkt;
noch nicht, während Claude dich nach dem Wann fragt), bis zum Ende der Pause kommt keine neue Freigabe mehr: Ein
Schritt, der dich um Erlaubnis fragen würde, wartet auf „weitermachen“, in jedem Berechtigungsmodus. In **Auto**
entscheidet die Prüfung von Claude Code die meisten Schritte selbst, es warten also weniger. Der Mod weist jede
Berechtigungsabfrage ab, die doch kommt, in jedem Modus, sobald sie kommt (in der Desktop-App blitzt sie dann kurz auf). Die Bitte sagt das Claude, und ein Aufruf, der
trotzdem fragt, wird mit denselben Worten abgewiesen; Claude notiert ihn im Pausenstand und wiederholt ihn nach
„weitermachen“, wo du wie gewohnt gefragt wirst. Eine Freigabe, die beim Druck auf den Knopf schon offen ist, hält die
Pause auf, und einen Shutdown mit ihr, bis jemand sie beantwortet: Ein Mod kann sie nicht abbrechen, deshalb sagt die
Statuszeile das und bittet dich, sie zu beantworten („Eine Freigabe ist offen, und der Mod kann sie nicht abbrechen:
Bitte beantworte sie, damit die Pause eingerichtet werden kann“). Beim Shutdown nennt die Zeile mit den anderen
Sitzungen eine, die auf eine Antwort oder Freigabe wartet, ebenso. Auch die Freigabe eines Subagenten wird abgewiesen
(seit 0.11.0): Er notiert den Schritt für danach und kann seinen Lauf beenden, so hält seine Abfrage keinen Zug auf.

Wie der Mod den Zustand verfolgt:

- **Klick, während Claude arbeitet:** die Bitte kommt als Zeile in den laufenden Zug, Claude liest sie bei der nächsten
  Anfrage (nach dem gerade laufenden Werkzeugaufruf). Endet der Zug vorher, hält der Stop-Hook das Anhalten auf und
  reicht die Bitte weiter; nach einem abgebrochenen Zug trägt die nächste Nachricht sie.
- **Klick, während Claude ruht:** die Bitte geht als Prompt mit deinen Worten.
- **Pausiert** ist die Sitzung, sobald Claude anhält und der Stop-Hook keine Hintergrund-Arbeit mehr meldet, oder
  wenn Claude es über `pause_state` meldet. Laufen noch Tasks, zählt die Leiste sie.
- Eine Pause wird je Sitzung in `~/.claude/pulse-and-pause/state.json` gemerkt: eine pausierte Sitzung, die wieder
  geöffnet wird (Neustart der App, fortgesetzte Sitzung), zeigt wieder **Weiter**. `/clear` hebt die Pause auf.

## Der Shutdown-Knopf

**Shutdown** steht neben **Pause** und beendet den Tag für dich:

1. Ein Klick fragt zuerst, wann (0.11.0): Claude stellt dir einen Dialog, baldmöglichst oder zu einem Zeitpunkt bzw.
   nach einer Dauer (Freitext). Bei „baldmöglichst“ bekommt Claude die Pause-Bitte (oben) mit einem Zusatz: Danach
   geht der Rechner aus. Claude fragt deshalb sofort nach langen Tasks, solange du noch da bist, und nach den Läufen
   der anderen arbeitenden Sitzungen (unten), und danach nichts mehr.
2. Die Statuszeile zeigt „Shutdown wird vorbereitet …“ und die noch laufenden Tasks; in der Knopfzeile steht **Abbrechen**.
3. Sind diese und die anderen Sitzungen pausiert, zählt die Statuszeile 5 Minuten herunter („Shutdown in 4:47“, **Abbrechen** darüber), dann startet der
   Mod den Befehl des Systems und schreibt eine Zeile ins Log. Ist die Sitzung schon pausiert, wartet er nur noch auf
   die anderen Sitzungen, nachdem Claude dich nach den Läufen der arbeitenden gefragt hat, falls es welche gibt. Beim
   Start des Countdowns geht eine Benachrichtigung über den Benachrichtigungsweg deines Terminals (unten).

Nimmst du die Arbeit wieder auf (**Weiter**, „weitermachen“ oder Claude über `pause_state`), endet die Pause, und ein
angeforderter Shutdown fällt weg. **Abbrechen** sagt nur den Shutdown ab: Die Pause dieser Sitzung bleibt, wie sie
ist, und die Sitzungen, die der Shutdown pausiert hat, machen weiter (siehe [Andere Sitzungen](#andere-sitzungen)).

**Zu einem Zeitpunkt (0.11.0).** Beantworte die Frage mit einer Uhrzeit („02:30“) oder Dauer („in 2 Stunden“), oder
sag es Claude in deinen Worten („fahr den Rechner um 02:30 herunter, der Download braucht so lange“): Claude gibt es an
das Werkzeug `schedule_shutdown` des Mods, und jede Leiste zeigt „Shutdown um 02:30 geplant“ mit **Abbrechen** an der
Stelle des Knopfs (eine Dauer fällt auf die nächste volle Minute: „in 4 Minuten“ um 00:23:50 ergibt 00:28; unter einer Minute heißt es
so bald wie möglich). Eine Angabe, die sich nicht so lesen lässt oder mehr als einen Tag voraus liegt, plant
nichts, und Claude soll dich erneut fragen. Ist der Plan
ausgelöst, sagt dieses **Abbrechen** den laufenden Shutdown ab. Claude sagt dir, dass dann noch laufende Arbeit ihn um einige Minuten verzögern kann; früher kommt
er nie. Ändert sich die Option `shutdownMode` bis dahin, tut der Rechner, was sie zum Zeitpunkt sagt.

- **Bis dahin** arbeitet jede Sitzung weiter, beginnt aber nur Schritte, die sicher vorher fertig sind. Sie fragt
  nichts und startet nichts, was deine Freigabe bräuchte: Beides wartet auf die Zeit nach dem Neustart und steht im
  gesicherten Stand. Im Berechtigungsmodus **Auto** entscheidet die Prüfung von Claude Code die meisten Schritte
  selbst, die Sitzungen arbeiten also deutlich störungsfreier weiter; der Mod funktioniert aber auch ohne.
- **Eine halbe Stunde vorher** wird eine arbeitende Sitzung erinnert, ihren Stand zu sichern (Commit, Notizen), damit
  nach dem Neustart alles nachgeholt werden kann.
- **Zum Zeitpunkt** pausiert jede Sitzung: Laufendes wird fertig, der Stand gesichert, nichts gefragt. Ab einer Minute
  vorher bis einige Minuten danach schaut jede Sitzung jede Sekunde statt alle 15 nach, so löst der Plan auf die
  Sekunde aus, und jede Leiste zählt den Countdown mit. Sind alle
  pausiert, zählt die Leiste eine Minute herunter (niemand ist da, um abzubrechen), dann startet der Befehl. Nach dem
  Neustart zeigt jede Sitzung **Weiter**. Sagt die vorliegende Antwort dann, dass sich der Rechner nicht
  unbeaufsichtigt herunterfahren lässt (neu geprüft, wo keine für den aktuellen Modus vorliegt oder die letzte Prüfung
  scheiterte, wie unter **Was es braucht**), sagt eine Zeile im Log, was fehlt, und keine Sitzung pausiert.
- **Der Plan steht in der Zustandsdatei:** Er übersteht einen Neustart der App, und wird die planende Sitzung
  geschlossen, löst eine andere Sitzung mit dem Mod ihn aus. Läuft zum Zeitpunkt keine (der Rechner war aus oder
  schlief), löst eine Sitzung, die binnen zehn Minuten danach läuft, ihn dann aus; später verfällt er, mit einer Zeile
  in der Sitzung, die ihn so vorfindet.
- **Claudes eigener Befehl zum Ausschalten wird abgewiesen:** Ein Shell-Befehl dafür (`shutdown /s`, `Stop-Computer`,
  `systemctl poweroff`, `pmset sleepnow` und ähnliche, auch in `powershell -Command` oder `bash -c`) bekommt den
  Hinweis auf das Werkzeug, damit die Sitzungen vorher pausieren. Die Prüfung liest den Befehl, wie er dasteht; ein
  Shutdown in einer Skriptdatei, die er startet, bleibt unbemerkt. `shutdown /a` und Neustarts darf Claude weiter
  selbst ausführen.
- **Der Rechner tut, was die Option `shutdownMode` sagt;** wünschst du dir eine andere Art (Herunterfahren, Standby,
  Ruhezustand), sagt Claude dir, dass du die Option umstellen musst.

**Was es braucht.** Der Knopf ist gedimmt, bis sich der Rechner ohne jemanden an der Tastatur herunterfahren lässt; ein
Klick sagt dann, was fehlt. Der Mod prüft das bei jedem Sitzungsstart und noch einmal, wenn ein Shutdown angefordert
wird (ein Klick, Claudes Aufruf von `schedule_shutdown`, die Zeit eines Plans) und keine Antwort für den aktuellen
Modus vorliegt oder die letzte Prüfung scheiterte:

| System | Prüfung | Befehl | Wenn es fehlt |
| --- | --- | --- | --- |
| Windows | `whoami /priv` nennt `SeShutdownPrivilege` (das Recht „Herunterfahren des Systems“, das ein normales Konto hat) | `shutdown /s /f /t 10` | ein Administrator vergibt das Recht in der lokalen Sicherheitsrichtlinie |
| Linux | `loginctl can-power-off` antwortet `yes` (bei einer lokalen Desktop-Anmeldung meist so), sonst gelingt `sudo -n -l shutdown` | `systemctl poweroff`, sonst `sudo -n shutdown -h now` | `shutdown` ohne Passwort erlauben: `sudo visudo -f /etc/sudoers.d/shutdown` mit der Zeile `DEIN_NAME ALL=(root) NOPASSWD: PFAD` (PFAD aus `command -v shutdown`) |
| macOS (auf einem Mac noch ungetestet) | `sudo -n -l shutdown` gelingt | `sudo -n shutdown -h now` | dieselbe sudoers-Zeile, mit `/sbin/shutdown` |

**Standby oder Ruhezustand statt Herunterfahren.** Mit der Option `shutdownMode` schickt der Knopf den Rechner in
den Standby (`sleep`) oder den Ruhezustand (`hibernate`), statt ihn herunterzufahren; Knopf, Statuszeile und
Benachrichtigung heißen dann danach („Standby in 4:47“). Geschlossen wird nichts: Die anderen Programme und die
Claude-Sitzungen sind beim Aufwachen wieder da, weiter pausiert, bis du **Weiter** drückst. Jeder Modus wird beim
Sitzungsstart geprüft wie der Shutdown:

| Modus | System | Prüfung | Befehl |
| --- | --- | --- | --- |
| `sleep` | Windows | `whoami /priv` wie oben, und `powercfg /a` nennt Standby (S3 oder S0) als verfügbar | Windows PowerShell mit dem systemeigenen `SetSuspendState('Suspend')` |
| `sleep` | Linux | `loginctl can-suspend` antwortet `yes` | `systemctl suspend` |
| `sleep` | macOS (auf einem Mac noch ungetestet) | `pmset` ist da | `pmset sleepnow` |
| `hibernate` | Windows | `whoami /priv` wie oben, und `reg query …\Control\Power /v HibernateEnabled` liest 1 (einschalten als Administrator mit `powercfg /hibernate on`) | `shutdown /h` |
| `hibernate` | Linux | `loginctl can-hibernate` antwortet `yes` | `systemctl hibernate` |

Unter macOS ist der Ruhezustand eine Einstellung von `pmset`, kein Befehl: Dort bietet der Knopf Standby oder
Shutdown an.

Standby und Ruhezustand sind geprüft und getestet, aber noch nicht auf echter Hardware gelaufen (die Prüfungen und der
gedimmte Knopf schon, unter Windows). Rückmeldungen gern als Issue.

**Beachten:**

- Unter Windows schließt ein Shutdown andere Programme ohne Rückfrage (`/f`; Windows setzt es bei jedem Vorlauf ohnehin),
  damit kein Bildschirm „Apps verhindern das Herunterfahren“ auf jemanden wartet, der gegangen ist. Speichere deine
  Arbeit in anderen Programmen vorher.
- Sitzungen mit dem Mod pausieren vorher ([Andere Sitzungen](#andere-sitzungen)); Sitzungen ohne ihn enden mit dem Rechner.
- macOS ist auf einem echten Mac noch ungetestet: Der Knopf nimmt denselben Weg wie unter Linux (sudo ohne Passwort),
  und wo das scheitert, sagt es die Leiste. Wer einen Mac hat: [Issue #1](https://github.com/DarthSonic/pulse-and-pause/issues/1) sagt, was zu probieren ist.

## Andere Sitzungen

Die Leiste kennt die anderen Claude-Code-Sitzungen auf dem Rechner, in denen der Mod läuft: Jede schreibt alle 15
Sekunden ein Lebenszeichen in die Zustandsdatei (ihren Ordner, ihre Pause, wie lange Claude dort schon arbeitet, ihre
Hintergrund-Läufe nach Beschreibung, wo ein Lauf keine hat, nach der ersten Zeile seines Befehls (bis zu 60 Zeichen),
bis Claude das nächste Mal anhält, danach nach seiner Art, und für die Übersicht ihren Kontext gegen die Schwelle, wann ihr Cache abläuft,
Keep-warm und ihr Modell). Eine Sitzung, die die Desktop-App für ihren Bildschirm „Neu“ vorab startet, zählt ab ihrer
ersten Nachricht (1.2.2).

**Die Übersicht.** Der Knopf **Sitzungen** (⧉ in der Desktop-App) öffnet eine Seitenleiste mit jeder von ihnen, diese
Sitzung zuerst: ihr Zustand (arbeitet seit 12 min, pausiert seit 3 min, untätig, wartet auf eine Freigabe),
`Ctx 42 % / 97 %`, die Restzeit des Caches, Keep-warm, das Modell und die Läufe im Hintergrund; darüber die
Nutzungsfenster eines Abos, alle, gleich was die Option `usageLimits` sagt (in der Desktop-App mit der Woche jedes
Modells). Sie zeigt nur an; Pause und Shutdown über Sitzungen laufen über die Leiste, wie unten.

![Die Sitzungsübersicht in der Desktop-App, englisch: oben die Nutzungsfenster (5-h-Limit 11 %, Wochenlimit 52 %, Fable-Wochenlimit 23 %, jeweils mit dem Zeitpunkt, zu dem es neu beginnt); darunter zehn Sitzungen: diese arbeitet seit 1 Minute, fünf sind untätig (zwei mit abgelaufenem Cache, eine mit Läufen im Hintergrund), vier seit 12 Stunden 40 Minuten pausiert; jede mit Kontext gegen ihre Schwelle, ihrem Cache (Restzeit oder abgelaufen) und Keep-warm, die mit warmem Cache auch mit Modell](docs/sessions-pane.png)

- **Pause** bleibt bei der eigenen Sitzung, solange du nichts anderes sagst. Arbeiten andere Sitzungen gerade, nennt
  die Pause-Bitte sie, und Claude fragt einmal, in derselben Rückfrage wie zu seinen langen Tasks: nur diese Sitzung
  oder alle, und je arbeitender Sitzung, ob ihre Läufe jetzt enden oder zu Ende laufen.
- **Shutdown** nimmt sie immer mit; Claude fragt nur je arbeitender Sitzung, ob ihre Läufe jetzt enden oder
  abgewartet werden.
- Deine Antwort gibt Claude über ein zweites Werkzeug weiter, `pause_sessions`. Ab dann weist die Leiste Fragedialoge
  bis zum Ende der Pause ab: Was Claude noch fragen will, wartet auf „weitermachen“.
- Die anderen Sitzungen übernehmen die Anforderung binnen 15 Sekunden. Eine ohne Lauf, ohne Prompt in Arbeit und ohne
  offenen Dialog gilt sofort als pausiert und zeigt **Weiter**, ohne Prompt. Eine arbeitende bekommt die Pause ohne
  Rückfrage („Stell ihm jetzt keine Frage und zeig keinen Dialog“), ihre Läufe beendet oder zu Ende laufen gelassen,
  wie du geantwortet hast; ihre Statuszeile sagt, woher die Pause kam (`Pausiert seit 3 min · aus repo-a`: der Titel
  der anderen Sitzung, wo sie einen hat, sonst ihr Ordner).
- Der Shutdown wartet auf die Sitzungen, die noch arbeiten (`Shutdown wartet auf 1 Sitzung: repo-b`): auf Läufe, die
  du abwarten wolltest, ohne Grenze, auf eine Sitzung, die die Anforderung nie übernommen hat, höchstens 15 Minuten,
  und gar nicht auf eine, deren Lebenszeichen ausbleibt. Danach zählt er 5 Minuten herunter.
- **Abbrechen** sagt den Shutdown überall ab. Die Sitzungen, die er pausiert hat, machen von selbst weiter (seit
  0.11.0), auch eine, die gerade erst pausiert; die Sitzung, in der du Shutdown gedrückt hast, bleibt pausiert bis
  **Weiter**, und eine, die schon vorher pausiert war, bleibt pausiert. Es steht in jeder Leiste, solange ein Shutdown
  läuft, auch in einer anderen Sitzung als der, die ihn führt (seit 0.11.0): Diese sagt ihn bei ihrem nächsten Blick
  ab, binnen 15 Sekunden, und in jedem Fall unmittelbar vor dem Befehl. **Weiter** dort, wo du Pause oder Shutdown gedrückt
  hast, setzt die anderen Sitzungen mit fort; **Weiter** in einer von ihnen nur diese.
- Sitzungen ohne den Mod, oder mit einer Fassung vor 0.9.4, werden nicht pausiert: Die Statuszeile zählt die
  arbeitenden (`1 weitere Sitzung arbeitet ohne den Mod und wird nicht pausiert`). Eine Sitzung, die nach der
  Entscheidung geöffnet wurde, gehört nicht dazu.

## Keep-warm

Der Prompt-Cache hält die Unterhaltung 5 Minuten oder 1 Stunde, nachdem die letzte Anfrage sie gelesen hat. Ist er
abgelaufen, schreibt die nächste Anfrage alles neu: zum 1,25-fachen (5 Minuten) oder 2-fachen (1 Stunde) des normalen
Input-Preises, wo ein Lesen ein Zehntel davon oder weniger kostet. Mit gesetztem **Keep-warm** frischt der Mod den
Cache kurz vor Ablauf auf:

- **Wann:** eine Minute vor dem Ende eines 5-Minuten-Caches, fünf Minuten vor dem Ende eines 1-Stunden-Caches.
- **Wie:** eine Frage über die Unterhaltung, so wie ihre letzte Anfrage sie geschickt hat (`$.model.fork`, über den
  eigenen Client und die Anmeldung der Sitzung). Die API liest alles aus dem Cache, und das hält den Cache eine weitere
  volle Laufzeit. Die Frage ist fester Text, in jeder Sprache englisch („… Reply with OK and nothing else.“, in
  [`hooks/register.tsx`](hooks/register.tsx)); sie darf
  kein Werkzeug aufrufen, und Frage und Antwort bleiben außerhalb der Unterhaltung. Jede Auffrischung schreibt eine
  graue Zeile: die aus dem Cache gelesenen Tokens, die Tokens der Antwort und was Weitermachen jetzt spart.
- **Was es spart:** Die Zeile jeder Auffrischung endet mit dem, was Weitermachen jetzt gegenüber einem Neuaufbau des
  Caches spart, als Anteil und in Input-Tokens („…; Weitermachen spart jetzt ≈ 92 % (≈ 835.500 Input-Tokens)“). Bist
  du zurück, bestätigt es die erste Anfrage, die diesen Cache liest, in einer Zeile („↻ Keep-warm hat ≈ 92 % gespart
  (≈ 835.500 Input-Tokens): 2 Auffrischungen statt Neuaufbau des Caches.“). Läuft der Cache ungenutzt ab (Keep-warm
  endete oder ist aus, und niemand machte vor Ablauf seiner Laufzeit weiter) oder findet Keep-warm ihn schon
  abgelaufen, sagt eine Zeile, was die Auffrischungen umsonst gekostet haben.
- **Was es gespart hätte:** Ist Keep-warm aus, sagt die Anfrage, die einen abgelaufenen Cache neu schreibt, was
  Keep-warm gespart hätte, wo es die Lücke in seiner Leerlaufspanne überbrückt hätte („Keep-warm hätte hier ≈ 90 %
  gespart (≈ 269.900 Input-Tokens): Der Cache war abgelaufen und wurde neu geschrieben; 3 Auffrischungen hätten ihn
  warm gehalten.“).
- **Die Preise:** Ein Lesen aus dem Cache rechnet der Mod
  zum Preis des Modells der Sitzung: ein Zehntel des Input-Preises, bei Claude Opus 5.5 ein Zwanzigstel, bei Claude
  Fable 5.1 und Mythos 5.1 ein Vierzigstel (ein Modell, das er nicht kennt, mit einem Zehntel, was die Ersparnis eher
  unterschätzt); ein Schreiben zum 1,25-Fachen (5-Minuten-Cache) oder Doppelten (1-Stunden-Cache); die Antwort zum
  Fünffachen.
- **Während Claude arbeitet** (Claudes Zug läuft, mit einem langen Lauf oder Subagenten darin, oder eine Pause ist
  angefordert): so lange es dauert. Läuft ein Hintergrundlauf nach dem Ende des Zugs weiter, gilt die Sitzung als
  ruhend.
- **Während die Sitzung ruht, pausiert ist oder Claude auf dich wartet** (eine Berechtigungsfrage, eine Rückfrage): beim 1-Stunden-Cache 8 Stunden (Option `keepWarmHours`, 1 bis 18), beim 5-Minuten-Cache 45 Minuten, ab
  der letzten Anfrage oder Eingabe. Dann steht in der Statuszeile „Keep-warm: endete nach 8 h ohne Eingabe“, und eine Zeile erklärt
  den Grund: Eine vergessene Sitzung soll nicht weiter kosten. Deine nächste Nachricht baut den Cache neu auf, dann
  übernimmt Keep-warm wieder.
- **Ist der Cache vor seiner Auffrischung schon abgelaufen** (etwa weil der Rechner schlief), schickt Keep-warm keine
  und wartet auf die nächste Anfrage, statt ihn neu aufzubauen; die Leiste zeigt den Cache abgelaufen, und ab 1.0.0
  sagt die Statuszeile bis zu deiner nächsten Nachricht, warum („Keep-warm: Cache war schon abgelaufen“). Kommt eine
  Auffrischung doch ohne Lesen aus dem Cache zurück, wartet Keep-warm ebenso, mit derselben Zeile.
- **Nach `/compact` oder einem Wechsel auf ein anderes Modell** gibt es nichts warmzuhalten: Die Unterhaltung, oder
  das Modell, hat noch keinen Cache, und die nächste Anfrage schreibt den neuen. Die Leiste zeigt den Cache sofort als
  abgelaufen, und Keep-warm sagt, warum es wartet („Keep-warm: wartet auf die nächste Anfrage, denn nach dem Compact
  gibt es noch keinen Cache“, oder „… nach dem Modellwechsel …“). Verfällt bei
  einem Wechsel ein Cache, der noch warm war, sagt eine Zeile, was das neue Schreiben kostet: die Tokens und die eigene
  Schätzung von Claude Code („Modellwechsel auf claude-sonnet-5-5: … schreibt 180.000 Tokens neu in den Cache, ≈ 0,72 $
  (Listenpreis)“).
- **Wenn das Kontingent knapp wird:** Keep-warm frischt nichts mehr auf, sobald ein Nutzungsfenster bei 90 % oder
  mehr steht (das 5-Stunden- oder Wochenfenster eines Abos oder das Ausgabenlimit eines Gateways; „Keep-warm: hält an,
  Kontingent bei 92 %“), damit es nicht den Rest verbraucht, und macht von selbst weiter, wenn das Fenster
  zurückgesetzt ist. Die Woche eines Modells (1.1.0, in der Desktop-App: die von Fable) zählt nur, wo die Sitzung
  dieses Modell nutzt. Die Limit-Zeile zeigt jedes Fenster mit der Uhrzeit, zu der es neu beginnt, wo eine bekannt ist;
  eine Sitzung, die kein Fenster meldet, etwa mit API-Schlüssel, zeigt keins.
- **Nur beantwortete Anfragen zählen:** Eine fehlgeschlagene hat nichts aus dem Cache gelesen und setzt nichts zurück.
- **Standardmäßig an, dann schaltest nur du:** Eine neue Sitzung startet mit gesetztem Haken (mit der Option `keepWarm`
  auf `off` ohne). Der Mod setzt oder löscht ihn nie; deine Wahl gilt für diese Sitzung: Ein Neustart oder Fortsetzen
  behält sie, eine neue Sitzung und `/clear` starten, wie die Option sagt.
- **Aus in geplanten Aufgaben (1.2.0):** Eine Sitzung, die eine geplante Aufgabe der Desktop-App gestartet hat,
  beginnt ohne Haken, egal was die Option sagt: Zu so einem Lauf kommt niemand zurück, eine Auffrischung brächte
  nichts. Der Mod fragt die App beim Start der Sitzung (unten); bis sie antwortet, und wo sie es nicht kann (Claude Code
  im Terminal), entscheidet die Option. Dein Haken wirkt dort wie überall und bleibt. Claude Codes eigene geplante
  Prompts in einer Sitzung (`/loop`, `CronCreate`) und Läufe mit `claude -p` unterscheidet er nicht: Sie starten, wie
  die Option sagt.

Eine Auffrischung ist eine eigene Anfrage und wird wie eine abgerechnet oder gezählt: Sie liest den ganzen Kontext aus
dem Cache, dazu ein paar Tokens Antwort. Sie lohnt sich, wenn die nächste Anfrage später kommt, als der Cache gehalten
hätte.

## Installation

Der Mod steht im Marketplace `darthsonic`, dem Katalog
[DarthSonic/claude-plugins](https://github.com/DarthSonic/claude-plugins); jedes Plugin darin hat ein eigenes Repository.
Im Eingabefeld einer Claude-Code-Sitzung im Terminal:

```
/plugin marketplace add DarthSonic/claude-plugins
/plugin install pulse-and-pause@darthsonic
```

Einen Bereich wählen (Benutzer: alle Projekte). Dasselbe aus einer Shell:

```
claude plugin marketplace add DarthSonic/claude-plugins
claude plugin install pulse-and-pause@darthsonic --scope user
```

Ein Mod, der im Terminal für den Benutzer-Bereich installiert wurde, lädt auch im Code-Tab der Claude-Desktop-App.

**Wer von `cache-wetter` kommt** (der Name bis 0.5.0): den alten zuerst entfernen, mit
`claude plugin uninstall cache-wetter@cache-wetter` und `claude plugin marketplace remove cache-wetter`. Seine
Zustandsdatei (`~/.claude/cache-wetter/`) wird nicht übernommen und kann weg.

**Nach einem Update eine neue Sitzung öffnen.** Die Desktop-App reicht den Mod beim Start der Sitzung herein;
`/reload-plugins` tauscht ihn dort nicht aus. Welche Fassung eine Sitzung ausführt, steht bei jedem Laden als
`codeVersion` in `~/.claude/pulse-and-pause/state.json`.

## Einstellungen

| Option | Standard | Wirkung |
| --- | --- | --- |
| `language` | `auto` | `de` oder `en` für Leiste, Meldungen und die Bitten und Hinweise an Claude; die Beschreibungen der Werkzeuge des Mods, die Frage von Keep-warm und die Antworten der Werkzeuge selbst (außer einer Pause- oder Shutdown-Bitte, der Liste anderer Sitzungen oder einer Hilfezeile, die sie weiterreichen) sind in beiden englisch. `auto` folgt `LC_ALL` / `LC_MESSAGES` / `LANG`, dann der Systemsprache (unter Windows, wo `LANG` meist leer ist). |
| `askAboveMinutes` | `5` | Ab welcher Restlaufzeit eines laufenden Tasks Claude bei einer Pause nachfragt. |
| `keepWarm` | `on` | Ob eine neue Sitzung mit gesetztem Keep-warm startet; `off` startet ohne. Ein Lauf einer geplanten Aufgabe der Desktop-App startet in beiden Fällen ohne (1.2.0). |
| `keepWarmHours` | `8` | Wie lange Keep-warm beim 1-Stunden-Cache in einer Sitzung weiterläuft, in der niemand arbeitet: 1 bis 18 Stunden. Bis 18 kostet eine Auffrischung weniger als ein Neuaufbau (ein Zehntel des Input-Preises oder weniger, bei Opus 5.5 ein Zwanzigstel, gegen das Doppelte); etwa 16 hält ihn über Nacht warm. Der 5-Minuten-Cache bleibt bei 45 Minuten. |
| `notifications` | `on` | Eine Benachrichtigung, wenn der Shutdown-Countdown startet; `off` schickt keine. |
| `taskProgress` | `on` | Die Aufgaben-Zeilen: Claudes Aufgabenliste oder Plan und die laufenden Läufe; `off` zeigt keine und liest keine Aufgabenliste und keinen Plan; die Hintergrund-Läufe, die der Stop-Hook meldet, liest der Mod weiter, für die Pause und die anderen Sitzungen. |
| `usageLimits` | `always` | Die Limit-Zeile (1.1.0): `always` jedes Fenster, `warn` nur die ab 80 %, `off` keins. Gelesen werden die Fenster so oder so: Keep-warm hält bei 90 % an, und die Sitzungsübersicht nennt sie alle. |
| `shutdownMode` | `shutdown` | Was der Shutdown-Knopf tut: `shutdown`, `sleep` (Standby) oder `hibernate` (Ruhezustand); der Knopf heißt danach. |

Setzen mit `/plugin configure pulse-and-pause@darthsonic` oder in `~/.claude/settings.json`:

```json
"pluginConfigs": {
  "pulse-and-pause@darthsonic": { "options": { "language": "de", "askAboveMinutes": 10 } }
}
```

## Die Leiste teilen

Der Platz über dem Eingabefeld ist ein Platz mit einer Kette von Mods. Ein Mod, der nur seine eigene Leiste
zurückgibt, verdeckt alles unter ihm in der Kette, und welcher Mod oben steht, entscheidet die Lade-Reihenfolge, nicht
der Mod. pulse-and-pause ruft den Rest der Kette und setzt dessen Leiste unter die eigene Zeile, mit einem Abstand, der
nur zwischen den beiden entsteht. Ein anderer Mod, der es genauso macht (etwa
[savvy-progress](https://github.com/JohnnyVizz/claude-kit) seit 1.2.1), erscheint in jeder Reihenfolge mit ihm
zusammen.

## Woher die Werte kommen

- **Cache-Laufzeit (5 min / 1 h):** `$.session.usage()` nennt sie (`promptCache.ttl`) ab der ersten Antwort der
  Sitzung; gelesen beim Start und mit jeder Anfrage der Hauptunterhaltung (seit 1.2.2). Nennt Claude Code keine, gilt
  das Transkript der Sitzung, das jede Cache-Schreibung getrennt nach Laufzeit meldet (`ephemeral_5m_input_tokens`,
  `ephemeral_1h_input_tokens`): Die letzte Antwort, die etwas schrieb, entscheidet, ohne das, was sie nach einem Aufruf
  des Advisors schrieb, denn das gilt in jeder Sitzung fünf Minuten. Ein Transkript über 3,5 MiB liest der Mod nicht
  (seit Claude Code 2.1.300 hält ein Transkript auch den System-Prompt und die Tools jeder Anfrage fest, eine lange
  Sitzung kommt also früh dorthin). Bei einem Modellwechsel entscheidet dessen Meldung, und der Start einer
  fortgesetzten Sitzung verrät sie, wenn die letzte Antwort 5 bis 60 Minuten her ist (ob Claude Code den Cache als
  wahrscheinlich abgelaufen meldet). Bis zu einer eigenen Ablesung zeigt eine Sitzung die zuletzt gesehene Laufzeit:
  ohne Zusatz, wenn eine Sitzung sie am letzten Tag gelesen hat (sie folgt der Einstellung deines Kontos, nicht der
  Sitzung), sonst mit `?`.
- **Trefferquote und Zeitpunkt der letzten Antwort:** aus jeder Modellanfrage der Hauptunterhaltung; in einer
  fortgesetzten Sitzung bis zur ersten Anfrage aus der Meldung des Sitzungsstarts, wie lange die letzte Antwort her ist.
- **Kontext und Schwelle:** `$.session.usage()`; die Schwelle aus der lokalen Schätzung (keine API-Anfrage).
- **Nutzungslimits (1.1.0):** in der Desktop-App vom eigenen MCP-Server der App, `ccd_session_mgmt`, Werkzeug
  `get_usage`: die Zahlen ihrer Nutzungsanzeige, die 5 Stunden, die Woche und die Woche jedes Modells, jeweils mit dem
  Zeitpunkt, zu dem es neu beginnt. Gefragt beim Start der Sitzung, alle fünf Minuten, wenn sich ein Wert von Claude
  Code um einen ganzen Punkt bewegt, und einmal, nachdem ein Fenster neu begonnen hat: Andere Sitzungen, claude.ai und
  das Handy verbrauchen dieselben Limits. Wo es diesen Server nicht gibt (Claude Code im Terminal) oder er elf Minuten
  nicht geantwortet hat, gelten die Werte von Claude Code selbst, die 5 Stunden und die Woche, wie die letzte Antwort
  sie gemeldet hat.
- **Ob eine geplante Aufgabe die Sitzung gestartet hat (1.2.0):** in der Desktop-App vom selben Server, Werkzeug
  `get_session` für `self`: Der Eintrag der Sitzung nennt die geplante Aufgabe, die sie gestartet hat
  (`scheduledTaskId`). Gefragt beim Start der Sitzung (wieder, wenn der Mod neu gelesen wird, nicht nach `/clear`),
  und eine Minute lang alle fünf Sekunden, solange keine Antwort kommt.

## Was der Mod auf deinem Rechner tut

Ein unabhängiger Katalog, [awesome-claude-code-mods](https://mods.aidojo.si/mods/DarthSonic--pulse-and-pause--pulse-and-pause/), prüft den Mod und hält fest, worauf er zugreifen kann:
[![reach](https://raw.githubusercontent.com/karanb192/awesome-claude-code-mods/main/badges/DarthSonic--pulse-and-pause--pulse-and-pause-reach.svg)](https://mods.aidojo.si/mods/DarthSonic--pulse-and-pause--pulse-and-pause/)
[![validates](https://raw.githubusercontent.com/karanb192/awesome-claude-code-mods/main/badges/DarthSonic--pulse-and-pause--pulse-and-pause-validates.svg)](https://mods.aidojo.si/mods/DarthSonic--pulse-and-pause--pulse-and-pause/)

pulse-and-pause stellt selbst keine Netzwerk-Anfragen, außer den Auffrischungen von Keep-warm, fragt den eigenen
MCP-Server der Desktop-App nach den Nutzungslimits (unten, unter Umgebung und Einstellungen) und startet Programme nur
für den Shutdown-Knopf (unten). Was er Claude übergibt, kommt wie alles, was du schickst, in die
Unterhaltung:

| Was | Wann | Genau |
| --- | --- | --- |
| ein Prompt in deinem Namen | du drückst **Pause**, während Claude ruht | die Pause-Bitte: fester Text aus [`hooks/pause.ts`](hooks/pause.ts), mit deinem `askAboveMinutes` |
| dasselbe, mit Zusatz, als Antwort eines Werkzeugs | Claude ruft `schedule_shutdown` für baldmöglichst auf, während die Sitzung läuft | die Pause-Bitte und ein fester Hinweis, dass der Rechner danach ausgeht |
| ein Prompt in deinem Namen | du drückst **Weiter**; in einer Sitzung, die eine andere während der Arbeit pausiert hat, auch wenn die Pause dort endet oder ihr Shutdown abgebrochen wird | „weitermachen“ (auf Englisch “continue”) |
| eine Zeile in der Unterhaltung | du drückst **Pause**, während Claude arbeitet, oder **Weiter** | die Pause-Bitte; ein fester Hinweis, dass die Pause vorbei ist, mit ihrer Dauer in Minuten |
| ein Hinweis an deinem Prompt | eine Pause ist angefordert oder läuft, oder du tippst „pausieren“ oder „weitermachen“ | ein fester Hinweis (die Bitte, „die Sitzung ist pausiert“, „die Pause ist beendet“); dein getippter Text bleibt unverändert, und kein Prompt wird zurückgehalten |
| der Slash-Befehl `/compact` | du drückst **Compact**, während Claude arbeitet, oder in der Desktop-App | eingereiht wie ein getipptes `/compact`; sonst verdichtet der Knopf über den eigenen Compact-Aufruf der Sitzung |
| die Antwort des Stop-Hooks | Claude hält an, bevor es die Pause-Bitte gelesen hat | Claude macht einmal weiter, mit der Pause-Bitte als Grund |
| eine Liste in der Pause- oder Shutdown-Bitte | du drückst **Pause**, oder Claude ruft `schedule_shutdown` für baldmöglichst auf, während andere Sitzungen arbeiten | je Sitzung ihre Kurz-ID und ihr Ordner, wie lange Claude dort arbeitet, ihre Hintergrund-Läufe, wie ihr Lebenszeichen sie nennt, und ob sie auf eine Freigabe oder Antwort wartet, aus ihren Lebenszeichen; dazu die Frage an dich und das Werkzeug für die Antwort |
| ein Prompt oder eine Zeile in deinem Namen | die Pause einer anderen Sitzung (wo du „alle pausieren“ geantwortet hast) oder ihr Shutdown erreicht eine arbeitende Sitzung | die Pause aus einer anderen Sitzung: fester Text aus [`hooks/sessions.ts`](hooks/sessions.ts), mit dem Ordner jener Sitzung und ob die Läufe enden oder zu Ende laufen; jetzt nichts fragen |
| ein Werkzeug für Claude, `pause_sessions` | Claude gibt deine Antwort zu den anderen Sitzungen weiter | mit fester Beschreibung gelistet; ein Aufruf schreibt die Antwort in `request.json`, weist Fragedialoge bis zum Ende der Pause ab und startet, ist diese Sitzung schon pausiert, das Warten des Shutdowns auf die anderen |
| ein abgewiesener Dialog | ein Fragedialog, sobald die Frage der Pause beantwortet ist, oder in einer Sitzung, die eine andere pausiert hat | abgelehnt mit festem Text: die Frage für „weitermachen“ aufheben |
| eine abgewiesene Freigabe | ein Schritt, der deine Freigabe bräuchte, auch der eines Subagenten, vom Druck auf **Pause**, oder sobald ein Shutdown feststeht, bis zum Ende der Pause (oder in einer Sitzung, die eine andere pausiert hat) | abgelehnt mit festem Text aus [`hooks/sessions.ts`](hooks/sessions.ts): nicht ausführen, im Pausenstand notieren und nach „weitermachen“ wiederholen |
| ein Werkzeug für Claude, `pause_state` | Claude hat die Sitzung pausiert oder nimmt die pausierte Arbeit wieder auf | für Claude mit fester Beschreibung gelistet (in [`hooks/pause.ts`](hooks/pause.ts)); ein Aufruf setzt den Pause-Zustand der Leiste, die Zustandsdatei und `request.json`, der Mod beantwortet ihn selbst; `paused` startet Warten und Countdown eines angeforderten Shutdowns, `running` sagt ihn ab und lässt die Sitzungen weitermachen, die diese Pause mitgenommen hat |
| ein Prompt in deinem Namen | du drückst **Shutdown** | die Frage, wann: fester Text aus [`hooks/sessions.ts`](hooks/sessions.ts) |
| ein Prompt in deinem Namen | du drückst das **!** in einer Lauf-Zeile | die Frage, wo eine Zeile für Schätzungen hin soll: fester Text aus [`hooks/sessions.ts`](hooks/sessions.ts) mit der Zeile, erst fragen, nichts committen |
| ein Werkzeug für Claude, `schedule_shutdown` | du hast gesagt, wann, oder in Worten um Herunterfahren, Standby oder Ruhezustand gebeten | mit fester Beschreibung gelistet (in [`hooks/sessions.ts`](hooks/sessions.ts)); jetzt: Pause und Shutdown wie oben; zu einem Zeitpunkt: ein Plan in der Zustandsdatei, die Antwort fester Text |
| ein Hinweis an eine arbeitende Sitzung, ein Hinweis an deinem Prompt | ein Shutdown ist geplant | fester Text: die Uhrzeit, nur beginnen, was vorher fertig wird, nichts fragen, Stand sichern; eine halbe Stunde vorher eine Erinnerung; zum Zeitpunkt die Pause |
| ein Hinweis an eine arbeitende Sitzung, ein Hinweis an deinem Prompt | ein geplanter Shutdown ist abgebrochen | fester Text aus [`hooks/sessions.ts`](hooks/sessions.ts): Fragen und Freigaben gehen wieder, normal weiterarbeiten |
| eine abgewiesene Frage oder Freigabe | vom Plan bis zu seiner Zeit, in jeder Sitzung | abgelehnt mit festem Text: für nach dem Neustart aufheben und notieren |
| ein abgewiesener Shell-Befehl | Claude startet einen Befehl, der den Rechner ausschaltet, in den Standby oder Ruhezustand schickt | abgelehnt mit festem Text: `schedule_shutdown` nehmen |
| eine Frage neben der Unterhaltung | **Keep-warm** ist gesetzt und der Cache läuft gleich ab | eine Modell-Anfrage über die Unterhaltung, so wie ihre letzte Anfrage sie geschickt hat, über den eigenen Client der Sitzung: fester Text, der um „OK“ bittet, keine Werkzeuge; die Antwort wird verworfen und bleibt außerhalb der Unterhaltung |

In diese Texte gelangt kein Dateiinhalt und kein Transkript-Text, und von deinen Einstellungen nur der Wert von
`askAboveMinutes`; `language` und `shutdownMode` wählen unter den festen Texten. Die Texte über andere Sitzungen nennen
ihre Ordner (der Hinweis zu einem Plan den der planenden Sitzung) und ihre Hintergrund-Läufe, wie ihre Lebenszeichen
sie nennen ([Andere Sitzungen](#andere-sitzungen)). Die Anfrage von Keep-warm trägt
die Unterhaltung, die die Sitzung mit jeder Anfrage ohnehin schickt, an dieselbe API.

**Dateien.** Der Mod schreibt zwei Dateien, `~/.claude/pulse-and-pause/state.json` und, für eine Pause
oder einen Shutdown über Sitzungen, `request.json` daneben (unten), und keine andere: keine Einstellungen, Anweisungen,
Hooks oder Build-Dateien. Außerdem gibt er Claude Code die Fassung, die er ausführt, zum Aufbewahren
(`$.store.set`) und ab 1.0.0 die Zahl der Compacts mit Zeit und Token-Zahlen des letzten, die Claude Code im
Transkript der Sitzung aufbewahrt, damit sie beim Fortsetzen zurückkommt (`lasts: "transcript"`; Claude kann sie dort
mit seinen Datei-Werkzeugen lesen). Er liest diese Dateien, das Transkript der Sitzung, wenn es höchstens 3,5 MiB groß ist (für
Cache-Laufzeit und Zeitpunkt der letzten Antwort), und die Dateinamen und -zeiten — nicht die Inhalte — in
`~/.claude/projects/*/`, um die Pausen gelöschter Sitzungen zu streichen und während eines Shutdowns die arbeitenden
Sitzungen ohne den Mod zu zählen. Er fragt, ob seine beiden Dateien da sind, und unter Linux und macOS, ob die
Programme unten unter ihren Pfaden liegen (`$.fs.exists`). Die Pfade beginnen mit deinem Benutzerordner, gelesen aus `USERPROFILE` oder `HOME`,
und sind deshalb im Code kein fester Text; der Rest jedes Pfads ist es.

**Programme.** Bei jedem Sitzungsstart, und wenn ein Shutdown angefordert wird und keine Antwort für den aktuellen
Modus vorliegt (wie unter **Was es braucht**), prüft er, ob der Shutdown-Knopf funktionieren kann, mit Befehlen, die
nur lesen: unter Windows `whoami /priv`, für Standby zusätzlich `powercfg /a`, für den Ruhezustand zusätzlich
`reg query HKLM\SYSTEM\CurrentControlSet\Control\Power /v HibernateEnabled`; sonst
`uname -s`, dann `loginctl can-power-off` (Linux) und `sudo -n -l shutdown`, das nach keinem Passwort fragt und nichts
ausführt, für Standby oder Ruhezustand `loginctl can-suspend` oder `can-hibernate` (Linux). Erst nachdem Claude
`schedule_shutdown` aufgerufen hat (auf deine Antwort auf die Frage des Knopfs oder auf deine eigenen Worte), wenn
dessen Zeit gekommen ist, die Sitzungen pausiert sind und der Countdown abgelaufen ist (5 Minuten, beim geplanten
Shutdown eine Minute), startet er den einen Befehl für dein System und die Option `shutdownMode`:

| System | `shutdown` | `sleep` | `hibernate` |
| --- | --- | --- | --- |
| Windows | `shutdown /s /f /t 10 /d p:0:0 /c "pulse-and-pause: the session is paused, shut down from the band"` | `powershell -NoProfile -NonInteractive -Command "Add-Type -AssemblyName System.Windows.Forms; [void][System.Windows.Forms.Application]::SetSuspendState('Suspend', $false, $false)"` | `shutdown /h` |
| Linux | `systemctl poweroff`, sonst `sudo -n shutdown -h now` | `systemctl suspend` | `systemctl hibernate` |
| macOS | `sudo -n shutdown -h now` | `pmset sleepnow` | (keiner) |

Andere Programme startet er nicht, und jedes über seinen vollen Pfad in den Ordnern des Systems
(`%SystemRoot%\System32` unter Windows, Windows PowerShell aus `WindowsPowerShell\v1.0` darin, gelesen aus der
Umgebungsvariable `SystemRoot`, daher ist dieser Pfad im Code kein fester Text; sonst `/usr/bin` oder `/bin`), unter
Windows mit dem eigenen Ordner des Programms als Arbeitsordner, sonst mit `/`: Ein gleichnamiges Programm im Ordner der Sitzung oder auf
deinem PATH läuft nicht an seiner Stelle. Nur `sudo` bekommt ein Programm beim Namen, `shutdown`, und findet es nach
seinen eigenen Regeln (`secure_path`, wo die sudoers-Datei einen setzt). **Nichts, was der Mod liest, geht an ein Programm:** Jedes Argument
ist der feste Text oben, geschrieben in [`hooks/shutdown.ts`](hooks/shutdown.ts) und
[`hooks/register.tsx`](hooks/register.tsx); kein Dateiinhalt, kein Transkript, kein Prompt und keine Einstellung
gelangt in eine Befehlszeile. Die Ausgabe eines Programms wird nur für seine Antwort gelesen (ob der Knopf
funktionieren kann), und die erste Zeile eines Fehlers erscheint in der Leiste und ihrem Log, sonst nirgends.

**Benachrichtigungen.** Startet der Shutdown-Countdown, schickt der Mod eine Benachrichtigung über Claude Codes eigenen
Weg, den deine Einstellung `preferredNotifChannel` nennt: „Shutdown in 5 min“ („in 1 min“ beim geplanten Shutdown) und den
Ordnernamen der Sitzung, sonst fester Text. Terminals, die Benachrichtigungen zeigen (iTerm2, kitty, Ghostty), zeigen sie; anderswo ist es höchstens
die Glocke. Die Desktop-App hat kein Terminal: Dort kommt nichts an, und die App meldet die Pause selbst, und mit ihr
startet der Countdown. Der Mod startet dafür kein Programm; die Option `notifications` schaltet sie ab.

**Umgebung und Einstellungen.** Er liest `USERPROFILE` / `HOME` (wo der Benutzerordner liegt), `LC_ALL` /
`LC_MESSAGES` / `LANG` (die Sprache), `OS` (ob er unter Windows läuft) und `SystemRoot` (wo Windows' eigene Programme
liegen). Er liest keine Einstellungen von Claude Code
und keine Zugangsdaten; die Nutzungsfenster kommen von Claude Code selbst, so wie seine Statuszeile sie zeigt, und in
der Desktop-App vom eigenen MCP-Server der App (1.1.0): Alle fünf Minuten und zu den Anlässen unter „Woher die Werte
kommen“ ruft der Mod dessen Werkzeug `get_usage` ohne Argumente auf (`$.mcp.connect('ccd_session_mgmt')`, dann
`$.mcp.call`). Das Werkzeug liest nur; der Mod behält von der Antwort Namen, Anteile und Rücksetzzeiten der Fenster, im
Zustand der Sitzung, und schickt nichts davon irgendwohin. Keine eigene Anfrage des Mods fragt die API danach. Beim
Start einer Sitzung (1.2.0) ruft er das Werkzeug `get_session` desselben Servers mit `{ session_id: 'self' }` auf, das
ebenfalls nur liest, und behält von der Antwort nur, ob sie eine geplante Aufgabe nennt, im Speicher des Moduls: Nichts
davon wird geschrieben oder verschickt.

**Hooks.** `session.start` liest die Sprache, übernimmt Pause, Keep-warm und die zuletzt gesehene Cache-Laufzeit aus
der Zustandsdatei, startet die Zeitgeber der Leiste und das Lebenszeichen, registriert die drei Werkzeuge des Mods,
vermerkt die Fassung, die er ausführt (`$.store.set` und die Zustandsdatei), startet die Prüfungen oben, misst den
Kontext, fragt die Desktop-App nach den Nutzungslimits (1.1.0) und danach, ob eine geplante Aufgabe die Sitzung
gestartet hat (1.2.0), und liest das Transkript. `classic.SessionStart`, das bei jedem neuen Start der Sitzung wiederkommt
(Fortsetzen, `/compact`, `/clear`), übernimmt Transkript-Pfad, Sitzungs-ID und -Titel und die Zeit seit der letzten
Antwort, holt Pause und Keep-warm dieser Sitzung aus der Zustandsdatei, fragt die Desktop-App nach einer geplanten
Aufgabe, wo `session.start` es nicht getan hat, startet die Zeitgeber, registriert die
Werkzeuge, startet die Prüfungen und streicht zehn Sekunden später, was die Zustandsdatei von gelöschten Sitzungen
hält. Die Hooks auf `prompt.submit` und `classic.Stop` handeln wie in der Tabelle,
`turn.start` übergibt den Hinweis, dass ein geplanter Shutdown abgebrochen ist, und `tool.call` beantwortet die
eigenen Werkzeuge des Mods, weist einen Fragedialog ab, wo die Tabelle es sagt, und weist einen Shell-Befehl ab, der
den Rechner ausschaltet; `classic.PermissionRequest` weist während einer Pause oder vor
einem geplanten Shutdown eine Berechtigungsabfrage ab, auch die eines Subagenten; er ändert keine andere Antwort und
erlaubt nichts. Jeder andere Hook liest nur
und reicht sein Ereignis unverändert weiter: `classic.UserPromptSubmit` (der Titel der Sitzung), `classic.Stop` (Transkript-Pfad, laufende Hintergrund-Tasks und welche davon Subagenten sind), `tool.call` auf die
Aufgaben-Werkzeuge (`TaskCreate`, `TaskUpdate`, `TaskList`, `TodoWrite`) und den Plan der Desktop-App
(`mcp__ccd_turn__update_plan`) für die Aufgaben-Zeile sowie auf Bash und PowerShell für die Lauf-Zeilen (die
Beschreibung, oder die erste Zeile des Befehls, wo es keine gibt, und ob das Ergebnis sagt, dass er im Hintergrund
läuft), auf `Agent` für die Lauf-Zeilen (1.0.0: Beschreibung und Typ, ob Claude auf den Subagenten wartet oder er
im Hintergrund läuft, und die ID des Subagenten, die die Antwort nennt; den Zustand der Subagenten liest der Mod mit
`$.agent.list()`), `prompt.submit` (die Meldung eines
Hintergrundlaufs, dass er endete, an ihrem Text), `classic.PostModelSwitch` (die
Cache-Laufzeit, und ob das Modell wechselte), `classic.Notification` (eine Berechtigungsfrage wartet auf dich),
`tool.call` sonst (wann ein Aufruf der Unterhaltung gelaufen ist, und wann eine Rückfrage an dich beantwortet ist),
`turn.step` (Token-Zahlen, das genannte Modell, und wann eine Anfrage den Cache liest; nach jeder
fragt der Mod `$.session.usage()` nach der Cache-Laufzeit, 1.2.2) und `session.measure` (Token-Zahlen, das Fenster, bei dem die Sitzung verdichtet, und die
Nutzungsfenster eines Abos),
`turn.complete`, `session.end`, `session.attach` (1.0.1: die Desktop-App oder ein Handy verbindet sich mit der Sitzung,
etwa beim Wechsel zu ihr; die Leiste zeigt dann ihre Version, vom Ereignis wird nichts gelesen) und `session.compact` (ob die Hauptunterhaltung verdichtet wurde, von selbst oder nicht,
und die Zahlen davor und danach, für die Statuszeile, die Zahl danach auch als Kontext bis zur ersten Antwort danach; nach einem Compact, den du gestartet hast, schreibt er die
Zusammenfassung als Log-Zeilen, die das Modell nicht liest). Der Hook auf `turn.step` läuft bei jeder Anfrage eines Zuges, auch der eines Subagenten, und
handelt nur bei denen der Hauptunterhaltung: Er merkt sich, wann die Anfrage hinausgeht, und liest dann die Token-Zahlen
und das Modell der Antwort und die Cache-Laufzeit. Er ändert nichts an der Anfrage oder an Claudes Antwort, reicht die Antwort Stück für Stück
weiter, wie sie eintrifft, fügt keinen Tool-Aufruf hinzu und ändert keinen und trifft keine Berechtigungsentscheidung.
Der Hook auf `ui.render` zeichnet die Leiste (in der Desktop-App erst, wenn die Unterhaltung begonnen hat, 1.2.2: Dafür
fragt der Mod `$.session.messages` nach der letzten Nachricht und sieht nur nach, ob es eine gibt) und die Sitzungsübersicht und stapelt die Leisten anderer Mods darunter; `ui.press`
öffnet die Übersicht, wenn du **Sitzungen** drückst.

### Selbst nachsehen

Was der Mod an Hooks und Aufrufen nutzt, kannst du selbst auflisten. Das Repository klonen und prüfen:

```
git clone https://github.com/DarthSonic/pulse-and-pause
claude plugin validate --strict pulse-and-pause
```

Der Bericht nennt die Hooks, die der Mod registriert, die Aufrufe der Mod-Schnittstelle von Claude Code (etwa
`$.process.run`, `$.fs.write`, `$.prompt.submit` und `$.model.fork`), die Umgebungsvariablen, die er liest, und den
Sitzungszustand, den er führt. Der Hinweis „Hosts not declared“ ist erwartet: Der Mod öffnet selbst keine Verbindung
und meldet keine Hosts an; die Auffrischungen von Keep-warm gehen über den eigenen Client der Sitzung
(`$.model.fork`). Die Tests: `claude plugin test pulse-and-pause`.

## Zustandsdatei

`~/.claude/pulse-and-pause/state.json` hält die pausierten Sitzungen und die Sitzungen, in denen du Keep-warm an-
oder abgeschaltet hast (je Sitzungs-ID), die zuletzt gesehene Cache-Laufzeit und die zuletzt geladene Fassung. Sie
behält von beidem höchstens die 200 jüngsten, und zehn Sekunden nach einem Sitzungsstart fällt heraus, was sie von
gelöschten Sitzungen hält (kein Transkript mehr unter `~/.claude/projects/`); im Zweifel bleibt alles stehen. Sie hält
außerdem je Arbeitsordner fest, wann dort die Frage des **!** gestellt wurde oder ein Lauf eine Schätzung trug
(`estimateRuleAsked`, `estimateSeen`), damit das **!** dort nicht wiederkommt; diese Einträge behält sie ohne solche
Grenze. Die Datei liest nur der Mod. Ganz sieht das Modell sie nie; was davon zu Claude gelangt, nennt die Tabelle
oben.

Sie hält auch das Lebenszeichen jeder Sitzung (`liveSessions`, siehe [Andere Sitzungen](#andere-sitzungen)): alle 15
Sekunden geschrieben, beim Ende der Sitzung entfernt, eine Stunde nach dem letzten vergessen; mit Ordner, Pause,
laufender Arbeit, Kontext, Cache, Modell und Titel (für die Übersicht und die anderen Sitzungen). Ein
geplanter Shutdown (`shutdownPlan`: Zeit, Modus, die planende Sitzung, ihr Ordner und Titel) steht darin, bis er ausgelöst,
abgebrochen oder verfallen ist, und ein **Abbrechen** in der Leiste einer anderen Sitzung vermerkt den Shutdown, den es
absagt (`shutdownCancel`). `request.json` daneben hält die letzte Pause oder den letzten Shutdown über Sitzungen;
schreiben darf sie nur die Sitzung, die sie angelegt hat.

Jede Sitzung schreibt die Datei, indem sie sie liest, ändert und ganz neu schreibt. Damit zwei, die im selben Moment
schreiben, nichts verlieren, wird ein Schreiben eine Viertelsekunde später noch einmal angesehen und wiederholt, wo das
Schreiben einer anderen Sitzung die Änderung zurückgenommen hat; eine gerade halb geschriebene Datei wird erneut
gelesen, alle 150 ms, etwa zehn Sekunden lang. Ist sie dann noch nicht lesbar, schreibt die Sitzung sie neu, aus dem,
was sie zuletzt darin gelesen hat, und ihrer Änderung; verloren ist nur, was andere Sitzungen seitdem eingetragen
haben. Beim Start liest eine Sitzung ihre Pause und ihren Keep-warm-Schalter ebenso nach, solange die Datei nicht
lesbar ist, und zeigt bis dahin, was die Option sagt; ein Klick in der Zwischenzeit gilt.

## Voraussetzungen

Der Mod funktioniert ohne, läuft aber im Berechtigungsmodus **Auto** deutlich störungsfreier: Während einer Pause und
vor einem geplanten Shutdown weist er jede Berechtigungsabfrage ab, und in Auto entscheidet die Prüfung von Claude Code
die meisten Schritte selbst, es warten also weniger.

Claude Code mit Mods (Plugins mit Funktions-Hooks), Early Access, geprüft mit **2.1.317** (Desktop-App) und **2.1.346** (CLI). Die
Mod-Schnittstelle ändert sich zwischen Releases; die CI prüft und testet gegen eine festgeschriebene Version
(**2.1.346**).

Wo eine Organisation Claude Code verwaltet, laufen die Hooks auf `classic.SessionStart`, `classic.Stop`,
`classic.Notification`, `classic.PostModelSwitch`, `classic.UserPromptSubmit`, `classic.PermissionRequest` und `session.compact` nur für Plugins, die die Organisation in den
verwalteten Einstellungen nennt. Eine selbst installierte Kopie sieht dann nie, dass Claude anhält: die Pause bleibt bei
„Pause wird vorbereitet …“, solange Claude sie nicht über `pause_state` meldet, die Cache-Laufzeit wird nicht aus dem Transkript gelesen, nach `/compact` erscheint keine
Zusammenfassung und in der Statuszeile kein Compact, Keep-warm zählt eine offene Berechtigungsfrage als Arbeit und frischt nach einem Compact oder
Modellwechsel weiter auf, bis eine Auffrischung den Cache kalt vorfindet, und eine Berechtigungsabfrage während einer
Pause oder vor einem geplanten Shutdown wird nicht abgewiesen.

**Projekte** (Beta, in der Desktop-App und unter claude.ai/code) starten ihre Threads standardmäßig als Cloud-Sitzungen,
und die laden keine Plugins, die auf deinem Rechner installiert sind
([Projects](https://code.claude.com/docs/en/claude-projects)): Dort gibt es keine Leiste, keine Pause und kein
Keep-warm, und ein Shutdown wartet weder auf sie noch pausiert er sie (sie laufen in der Cloud weiter). Ein Thread, den
Claude auf deinem Rechner ausführt (**Work locally**), nutzt, was dort installiert ist, und sollte den Mod laden; das ist
noch nicht getestet.

## Entwicklung

```
claude plugin validate --strict .
claude plugin test .
```

Die Tests (`tests/`) laufen im Test-Kit von Claude Code auf den Oberflächen Terminal und Desktop und legen die Sprache
fest oder nehmen beide an, damit sie nicht von der Locale des Rechners abhängen. Eine Änderung erreicht die eigenen Sitzungen nach einer
höheren Version in `.claude-plugin/plugin.json`, `claude plugin update pulse-and-pause@darthsonic` und einer neuen
Sitzung.

Wie du eine Änderung aus einem Klon ausprobierst und einen Pull Request öffnest: [CONTRIBUTING.md](CONTRIBUTING.md)
(auf Englisch).

## Hilfe

Fragen, Fehler und Ideen: [GitHub-Issues](https://github.com/DarthSonic/pulse-and-pause/issues). Der
Mod braucht kein Konto und keine Beispieldaten: installieren und eine Sitzung öffnen. Eine Sicherheitslücke bitte
nicht als Issue melden, sondern vertraulich, wie [SECURITY.md](SECURITY.md) (auf Englisch) beschreibt. Was als Nächstes kommt:
[ROADMAP.md](ROADMAP.md) (auf Englisch).

Spart dir die Leiste Zeit oder Cache, kannst du ihre Weiterentwicklung über
[GitHub Sponsors](https://github.com/sponsors/DarthSonic) oder ohne GitHub-Konto über
[Ko-fi](https://ko-fi.com/darthsonic) unterstützen.

## Danksagung

pulse-and-pause basiert auf einer Idee von Julian Ivanov ([KI-Automatisierungs-Community](https://ki-automatisierungs-community.de/)).
Einige Regeln von Keep-warm folgen [cachebeat](https://github.com/ARahim3/cachebeat) von ARahim3, das den Cache mit
einem Stop-Hook warm hält, der Claude weckt.

Geschrieben mit Claude Code (Claude Opus 5.5); geprüft, getestet und gepflegt von Sven Moderow.

## Lizenz

[MIT](LICENSE) © 2026 Sven Moderow
