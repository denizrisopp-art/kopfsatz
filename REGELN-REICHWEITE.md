# Reichweiten-Regeln für @kopfsatz (Deniz, CEO, ab 11. Dezember 2026)

Gelten zusätzlich zu `ANWEISUNGEN.md`. Grundlage: Instagram „ReelTalk“ (Dezember 2026) und die Zahlen der letzten 30 Tage:
1.855 von 1.856 Views von Nicht-Followern, aber nur 2 Shares, 6 Saves, 0 Kommentare, 11 Profilbesuche.
Instagram rankt Reels vor allem danach, ob sie geteilt und bis zum Ende geschaut werden.

Widerspricht `ANWEISUNGEN.md` diesen Regeln (Länge 15 bis 25 Sekunden, Teilen-Aufforderung erst am Ende, mehrere Texte im Bild),
gelten diese Regeln: Deniz entscheidet laut `ANWEISUNGEN.md` bei Richtungswechseln. Kommentar-Frage und Ankündigung des
nächsten Beitrags bleiben, aber in der Caption bzw. kurz gesprochen, nicht als zusätzlicher Text im Bild.

1. **Teilen ist das oberste Ziel.** Jeder Satz lässt beim Lesen sofort an eine konkrete Person denken, der man ihn schicken will.
   Der Share-Impuls steht in den ersten 2 Sekunden (im Satz bzw. im gesprochenen Anfang), nicht nur am Ende.
   Die Caption behält die Zeile „Schick das deinem [Sternzeichen].“
2. **Durchsehen sichern.** Hook ab Sekunde 0, der Satz kommt ohne Vorspann. **Länge seit 14.12.2026 strikt 15 bis 25 Sekunden** (Flocke, Montags-Check, von Deniz übernommen; ersetzt „unter 15 Sekunden“). Kein Intro,
   keine Leerlauf-Frames am Anfang oder Ende.
3. **Wechselnde Szenen (seit 14.12.2026, Deniz 13.12.: ersetzt „genau ein Satz im Bild“).** Jede Szene zeigt genau den
   Sprechteil, der gerade läuft, groß und lesbar: Hook (ab Bild 0 voll da), „Typisch <Zeichen>“, „Aber …“, Zeichen-Karte bzw.
   Platz 3/2/1 beim Ranking, „So klappt's“, Schluss „Schick das …“ mit Logo und Follow-Grund. Rund 1,2 bis 3 s pro Bild,
   jeder Schnitt bringt neue Information. Text nur in der sicheren Zone (oben 220, unten 420, rechts 140 px frei).
   Keine Ränder, volle Auflösung 1080 × 1920, kein Wasserzeichen. Die letzten 6 Bilder zeigen wieder den Hook (Loop).
4. **Ton.** Weiterhin Original-Audio (eigene Sprechspur, kein fremder Sound). KI-Kennzeichnung bleibt in der Bio.
5. **Auswertung.** Shares und Saves stehen in jeder Auswertung an erster Stelle, vor Views. Hat ein Reel nach
   48 Stunden 0 Shares, steht kurz in der Auswertung, warum der Satz nicht teilbar war, und die nächsten Sätze werden angepasst.

## Referenz-Basis seit 14.12.2026 (Deniz: „gefällt mir extrem gut, Basis für alle künftigen Optimierungen“)

Maßstab ist das Reel Zwillinge vom 14.12.2026 (Eintrag `zwillinge-kopfsatz-2`, Video `videos/2026-12-14-zwillinge-kopfsatz-2-181947.mp4`,
Instagram Dg8F58GgdEs, Technik-Stand PR #7 / 922533b). Dieses Format ist gesetzt:

- `"format": "szenen"`, 23,4 s (Rahmen 15 bis 25 s), Sprechtext 7 Teile, rund 290 bis 340 Zeichen, Stimme Irene ab Sekunde 0.
- Szenenfolge: Hook mit Karaoke ab Bild 0 („Dein <Zeichen>: …“, konkrete widersprüchliche Pointe) → „Typisch <Zeichen>“ → „Aber …“
  → Zeichen-Karte → Auswahl-Frage „Trifft das zu? Schreib JA oder ÜBERTRIEBEN.“ mit zwei Knöpfen → „Schick das deinem <Zeichen>.“
  mit Logo und „Morgen: …“ → Loop zurück zum Hook.
- Bewegung, Schrift (Geist Sans + Instrument Serif), Farben, Musik, schnelle Schnitte mit Punch-in bleiben wie im Referenz-Reel.
- Caption Instagram und `caption_tiktok` wie im Referenz-Eintrag; TikTok bekommt dasselbe Video.

**Optimieren heißt ab jetzt: gezielt einen Punkt ändern, nicht neu erfinden.** Pro Änderung genau eine Stellschraube
(z. B. Hook-Satz, Länge eines Teils, Frage-Wortlaut, Farbe einer Szene), benennen, was gemessen wird, und mit dem Referenz-Reel
vergleichen. Format, Szenenfolge oder Look als Ganzes umbauen nur mit ausdrücklichem OK von Deniz.

## Kurze Paare-Reels ab 30.12.2026 (Deniz, 28.12.: Ja), Vergleich am 03.01.2027

Paare-Bildposts liefen auf TikTok mit bis zu 58.738 Aufrufen, Reels zuletzt mit 251 bis 291. Darum laufen um 19 Uhr vom 30.12. bis 03.01. kurze
Paare-Reels. Dieser Abschnitt geht der Länge 15 bis 25 s, der Themenliste und der Schlussfrage in `ANWEISUNGEN.md` vor.

- **29.12., 19 Uhr:** Skorpion-Video (70 s, `zeichen/skorpion-2027.mp4`) statt des Reels, Ausnahme von der Länge (Deniz, 29.12.). „loslassen“ rückt auf den 24.01.
- **28.12., 19 Uhr:** Paare-Bildpost „eifersüchtig“ statt des Reels (Deniz, 28.12.), Bank-Feld `fertig_video`.
- **Themen:** 30.12. nicht mehr reden, 31.12. Silvester, 01.01. Neujahr, 02.01. Schluss machen, 03.01. vermissen. Reihenfolge nicht umstellen.
- **Aufbau (`"format": "paare"`, `src/Paare.tsx`):** 9 bis 12 s, drei Paare, rund 150 bis 165 Zeichen. Überschrift, erster Spruch und alle Namen stehen ab
  Bild 0, die Überschrift wird nicht gesprochen. Je Paar zwei kurze Sätze, jeder in eigener Zeile. Schluss gelb „Schick’s …“. Nichts wackelt.
- **Vergleich 03.01. auf TikTok:** Aufrufe und Shares gegen die bisherigen Reels. Bleiben die kurzen Reels bei rund 300 Aufrufen, entscheidet Deniz über
  das Ende der 19-Uhr-Reels auf TikTok.

**Ergänzt am 28.12. (Deniz):**
- Stimme: Mark Albrecht (Männerstimme, ElevenLabs v4), nicht mehr Irene. Solange n8n noch Irene liefert, steht die fertige Aufnahme in `stimme/mark/<id>.mp3` und im Bank-Feld `stimme_datei`. Ohne Aufnahme spricht Irene, also vor jedem Reel prüfen.
- Je Paar ein eigenes großes Bild, der erste Spruch steht ab Bild 0 ganz da.
- Unter jedem Paar steht eine kurze Frage (Bank-Feld `aktionen`, drei Texte, bei jedem Paar eine andere, höchstens rund 26 Zeichen). Sie wird nicht gesprochen.
- Pausen der Stimme werden auf 0,2 s gekürzt. Ziel 12 bis 13 s.
- Aller Text endet spätestens bei y 1154, weil TikTok-Kommentare auf dem iPhone ab y 1181 liegen (gemessen am 28.12.).
- Jeder Spruch muss beim ersten Lesen sofort klar sein (Deniz, 28.12.: „Das muss noch viel klarer sein.“): Alltagswörter, ganze kurze Sätze,
  einfacher Gegensatz, keine Anspielung zum Nachdenken.

## Fünf Serien seit 27.12.2026 (Deniz, 27.12.; ersetzt Du-Szenen und Chat-Test)

Deniz hat am 27.12. entschieden: Die Du-Szenen wurden nicht geteilt (4 Reels ausgewertet, 0 Shares) und laufen nicht weiter. Dieser Abschnitt
geht den Abschnitten „Du-Szenen“ und „Chat im Hook“ und der Themenliste in `ANWEISUNGEN.md` vor. Reihenfolge nicht umstellen.

| Serie | Runde 1 | Runde 2 |
|---|---|---|
| Die 6 faulsten Sternzeichen (einzeln) | So 27.12. | |
| Welche Sternzeichen nach einer Trennung zurückkommen | Sa 23.01. (am 29.12. läuft das Paare-Reel „loslassen“, Deniz, 28.12.) | Mo 11.01. |
| Wer schreibt nach dem Kontaktabbruch zuerst? | Mo 04.01. | So 10.01. |
| Sternzeichen, die sich lieben, aber nicht miteinander können | Di 05.01. | Di 12.01. |
| Die gefährlichsten Kombinationen beim Dating | Mi 06.01. | Mi 13.01. |
| Sternzeichen, die sich gegenseitig emotional zerstören | Do 07.01. | Do 14.01. |
| Wer lügt am besten? (einzeln, zweites Vorbild) | Fr 08.01. | |
| Das eifersüchtigste Sternzeichen, alle 12 (einzeln, drittes Vorbild) | Sa 09.01. | |

- **Aufbau:** Hook, dann 5 Zeichen oder 4 Paare von unten nach oben, Platz 1 als große dunkle Pointe, Schluss „Schick das dem, …“.
  Kein „So klappt's“, keine Frage im Video. Look, Szenen und Stimme bleiben wie in der Referenz-Basis.
- **Ton:** Humor über Typen, nie bitter und keine Tatsachen-Behauptung. Das gilt besonders für „emotional zerstören“.
- **Länge:** höchstens rund 340 Zeichen. Gemessen am 27.12.: 349 Zeichen ergaben mit echter Stimme 25,9 s, das ist zu lang.
- **Paare:** Sprechteil „Name und Name. Text“ (ohne „Und“ davor), Text danach höchstens zwei kurze Sätze.
- **Sechs Plätze:** `sprechtext` bleibt bei 7 Teilen, `bildteile` schneidet denselben Text feiner.
- **Auswertung** nach Runde 1: zuerst Shares, dann Saves, dann Wiedergabezeit, je Serie. Die stärksten Serien laufen weiter, die schwächsten fallen weg.
- Die älteren Folgen laufen ab 15.01. weiter, bis neue Runden sie ersetzen. Du-Szenen haben den Status `ruht`.

### Ranglisten-Ablauf seit 27.12.2026 (Deniz, 27.12.: „Es muss ungefähr so ablaufen“, mit TikTok-Vorbild)

- **Ablauf:** Rangliste oben ab Bild 0 mit „?“, je Platz große Zahl, eigene Farbe, Figur plus Motiv, Text im Sprechtakt, steigende Anzeige.
  Platz 1 bleibt geheim und wird am Schluss aufgelöst. Look (dunkel, Schriften, Stimme) und 15 bis 25 s bleiben.
- **Bank-Feld `rangliste`:** `pegel` (Name der Anzeige), `werte` (Prozent je Platz), `motive` (je Platz höchstens zwei Dateien aus
  `public/motive`), `hook` (Motiv unter dem Hook). Ohne das Feld läuft der alte Aufbau.
- **Sprechteile Platz 1:** „Und Platz eins? <Text>“, danach als eigener Teil in `bildteile` „Der Stier.“ bzw. „Krebs und Skorpion.“.
- **Schrift steht still** (Deniz, 27.12.: „Die Schrift zittert zu sehr“): kein Schweben, Zoomen oder Kippen von Text, auch nicht im Hook.
  Bewegung nur bei Motiven, Farbe und beim kurzen Einblenden.
- **Namensliste seit 28.12.** (Deniz, 27.12., zweites TikTok-Vorbild: „das in die zukünftigen Folgen rein“): Nach dem Hook steht oben fest
  das Thema (`rangliste.titel`, höchstens 24 Zeichen, ein Wort in *Sternchen*) und darunter die Liste mit Namen. Sie füllt sich von unten nach
  oben, Platz 1 bleibt „???“ und die volle Liste bleibt bis zum Schluss stehen. Jede neue Ranglisten-Folge braucht `titel`.
- **Caption:** Platz 1 nicht verraten („1. siehst du im Video“).
- **Nichts übernehmen:** Texte, Bilder, Ton und Reihenfolge fremder Videos sind tabu, nur der Ablauf ist Vorbild.

## Du-Szenen seit 22.12.2026 (Deniz, 22.12.: „sofort ab heute“)

Test über 7 Reels vom 22. bis 28.12.2026. Für diese Reels ersetzt dieser Abschnitt Themen, Reihenfolge, Hook-Sätze und die
gesprochene Ankündigung aus `ANWEISUNGEN.md` (Stand 21.12.). Danach gilt wieder die Leitung aus `ANWEISUNGEN.md`,
falls Deniz nichts anderes entscheidet.

- **Reihenfolge (nicht tauschen):** 22. Löwe, 23. Fische, 24. Stier, 25. Skorpion („Du antwortest … nicht“), 26. Stier, Teil 2
  (vorher Wassermann, jetzt 05.01.), 27. Waage, 28. Zwillinge („Du streitest mit …“). Die acht vorher geplanten Folgen folgen unverändert ab 29.12.
- **Hook:** eine Szene zwischen dir und dem Zeichen, zwei kurze Sätze, mit hartem Wort (NIE, IMMER, GENAUSO).
- **Länge:** 15 bis 17 s, Sprechtext rund 217 bis 240 Zeichen (gemessen: 13,5 bis 14,8 Zeichen pro Sekunde).
- **„Morgen: …“** steht nur in der Caption, wird nicht gesprochen.
- **Schluss ab 23.12. (Deniz, 23.12.: Shares vor Kommentaren):** Die Kommentar-Frage wird nicht mehr gesprochen und nicht mehr gezeigt,
  sie steht nur noch in der Caption. Letzter Satz ist allein „Schick das deinem <Zeichen>.“ Die freie Zeit bekommt eine zweite
  Pointe: Hook (2 Teile), Typisch, Aber, zweite Pointe auf der Zeichen-Karte, „So klappt's“, Schick das. Gilt bis 28.12.
- **Unverändert:** Look, Stimme, „Schick das deinem <Zeichen>.“, Karussell am 27.12.
- **Messgröße:** mindestens 7 Shares über alle 7 Reels auf TikTok (je 48 h nach dem Post) und im Schnitt 8 s Wiedergabe.
  Das Kommentar-Experiment vom 21.12. endet damit vorzeitig am 22.12. Der Löwe vom 22.12. lief noch mit Frage im Video.

## Chat im Hook seit 29.12.2026 (Deniz, 23.12.: „Ja, ab 29.12.“)

Sieben Du-Szenen vom 29.12.2026 bis 04.01.2027 mit Chat-Karte unter dem Hook-Satz. Es gelten die Regeln der Du-Szenen oben
(Länge, Schluss ohne Kommentar-Frage im Video, „Morgen: …“ nur in der Caption). Neu ist nur der Hook:

- **Reihenfolge:** 29. Widder, 30. Krebs, 31. Jungfrau, 01. Schütze („Du sagst … ab“), 02. Steinbock, 03. Löwe, 04. Waage
  („Wir müssen reden“). Die acht älteren Folgen rücken auf 06. bis 13.01.
- **26.12. Stier, Teil 2** (Deniz, 25.12.: Momentum mitnehmen): „Du ertappst deinen Stier beim Warten. Er gibt es NIE zu.“
  Getauscht mit dem Wassermann, der am 05.01. ohne Chat läuft und nicht zum Chat-Vergleich zählt.
- **Bank-Feld `chat`:** Name, Status und Nachrichten (`von` du/er, `ab` = Anteil der Hook-Dauer). Erste Nachricht mit `ab: 0`,
  damit Bild 0 und der Loop nicht leer sind. Höchstens 4 kurze Nachrichten. Ohne das Feld bleibt der Hook reiner Text.
- **Neutral bleiben:** keine echte Chat-App nachbauen (Farben, Logos, Häkchen).
- **Vergleich:** gegen die sieben Du-Szenen ohne Chat vom 22. bis 28.12., zuerst Shares, dann Wiedergabezeit.

## Rand und Pointe seit 25.12.2026 (Deniz, 25.12.: „Beides sofort“)

Gilt ab dem Skorpion-Reel vom 25.12. für alle folgenden Reels.

- **Rand links 120 px (11 %) statt 90:** TikTok schneidet auf hohen Handys links und rechts je rund 55 px ab (gemessen am iPhone von Deniz).
- **Pointe in „So klappt's“:** der erste Satz klein, der Rest groß, kursiv und in Akzentfarbe. Steht dort nur ein Satz, ist er die Pointe.
  Der Hintergrund wird nur in dieser Szene dunkler, die Pointe kommt Wort für Wort im Sprechtakt (Deniz, 25.12.: „noch dramatischer“).
- **Auswertung:** Löwe, Fische und Stier (22. bis 24.12.) liefen noch im alten Look. Den Chat ab 29.12. deshalb zuerst mit den vier
  Reels vom 25. bis 28.12. vergleichen, die denselben Look ohne Chat haben.
  Am 26.12. lief statt des Wassermanns der zweite Stier. Er knüpft an ein starkes Reel an, darum den Vergleich auch ohne ihn rechnen.

## Ergänzung 14.12.2026 (Leitung Flocke, von Deniz übernommen, gilt bis zum Check 17.12.)

- Länge 15 bis 25 s, Sprechtext rund 290 bis 340 Zeichen (gemessen: 16 Zeichen pro Sekunde).
- Vorletzter Sprechteil ist die Auswahl-Frage „Trifft das zu? Schreib JA oder ÜBERTRIEBEN.“: eigene Szene mit zwei Antwort-Knöpfen.
- Letzter Sprechteil: „Schick das deinem <Zeichen>. Morgen: …“; die Ankündigung steht im Bild unter dem Satz.
- Experiment 15. bis 21.12.: nur diese Frage im Reel ist neu, Messgröße Comments pro Reel.

## Ergänzung 13.12.2026 (Recherche und Flocke)

- **Sends vor allem anderen.** Instagram nennt für Reels Wiedergabezeit, Likes pro Reichweite und Sends pro Reichweite
  (Mosseri, laut Flocke; Saves sind nicht in den Top 3). Darum: Zeichen bzw. Person in Sekunde 1, Neugier in der Behauptung,
  nicht im Zeichen („Dein Stier würde nie zugeben, dass …“ statt „Dieses Sternzeichen …“).
- **Twist früh.** Das „Aber …“ steht spätestens bei Sekunde 8.
- **Follow-Grund im Bild** (Schluss-Szene, nicht gesprochen): an geraden Tagen „Morgen: <nächstes Zeichen>“, sonst
  „Folgen: jeden Tag ein Zeichen“. Kommentar-Frage bleibt in der Caption.
- **Caption:** erste Zeile Suchtext „<Zeichen> Sternzeichen: <Hook>“, dann 3 bis 5 konkrete Hashtags.
- **Trial Reels:** über die API möglich (`trial_params`), Instagram schaltet sie aber erst ab etwa 1.000 Followern frei;
  bei uns kommen ohnehin über 99 % der Views von Nicht-Followern. Ab 1.000 Followern neu prüfen.

## Technische Umsetzung im Repo

- **Seit 14.12.:** Bank-Eintrag mit `"format": "szenen"`: `reel.mjs` baut daraus den Szenenplan (`szenenPlan` in den Props),
  die Vorlage zeigt je Sprechteil eine eigene Szene. Ohne Änderung an n8n und an der Bank-Struktur (7 Sprechteile).
  `"ein-satz"` bleibt als Rückfall möglich.

- Bank-Eintrag mit `"format": "ein-satz"` und `"satz": "…"` (leer = `hook`): Vorlage zeigt ab Bild 0 bis zum letzten Bild
  nur diesen einen Satz, ohne Etikett, Logo, Stempel oder Einflug. Die Länge folgt nur der Stimme (keine Mindestlängen je Szene).
  `sprechtext` bleibt technisch bei 7 Teilen (n8n verlangt das); kurze Teile sind erlaubt. Richtwert: zusammen höchstens
  etwa 170 Zeichen, dann bleibt das Reel unter 15 Sekunden (gemessen 08.12.: 223 Zeichen = 18,3 s).
- `scripts/reel.mjs` warnt, wenn die geplante Länge 15 Sekunden erreicht, und prüft jedes fertige Reel mit
  `scripts/pruefe-reel.mjs` (Länge, 1080 × 1920, Ton, Schwarzbild oder Stille am Anfang und Ende, Stimme ab Sekunde 0,
  Nachlauf). Ergebnis im Actions-Protokoll (Zeile `PRUEFUNG:`) und in der Zusammenfassung des Laufs.
- Einzelprüfung: `node scripts/pruefe-reel.mjs videos/<datei>.mp4`.
