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
2. **Durchsehen sichern.** Hook ab Sekunde 0, der Satz kommt ohne Vorspann. Ziel unter 15 Sekunden. Kein Intro,
   keine Leerlauf-Frames am Anfang oder Ende.
3. **Text im Bild minimal.** Genau ein Satz, groß und gut lesbar. Kein zusätzlicher Text (kein Etikett, kein Logo),
   keine Ränder, volle Auflösung 1080 × 1920, kein Wasserzeichen.
4. **Ton.** Weiterhin Original-Audio (eigene Sprechspur, kein fremder Sound). KI-Kennzeichnung bleibt in der Bio.
5. **Auswertung.** Shares und Saves stehen in jeder Auswertung an erster Stelle, vor Views. Hat ein Reel nach
   48 Stunden 0 Shares, steht kurz in der Auswertung, warum der Satz nicht teilbar war, und die nächsten Sätze werden angepasst.

## Technische Umsetzung im Repo

- Bank-Eintrag mit `"format": "ein-satz"` und `"satz": "…"` (leer = `hook`): Vorlage zeigt ab Bild 0 bis zum letzten Bild
  nur diesen einen Satz, ohne Etikett, Logo, Stempel oder Einflug. Die Länge folgt nur der Stimme (keine Mindestlängen je Szene).
  `sprechtext` bleibt technisch bei 7 Teilen (n8n verlangt das); kurze Teile sind erlaubt. Richtwert: zusammen höchstens
  etwa 170 Zeichen, dann bleibt das Reel unter 15 Sekunden (gemessen 08.12.: 223 Zeichen = 18,3 s).
- `scripts/reel.mjs` warnt, wenn die geplante Länge 15 Sekunden erreicht, und prüft jedes fertige Reel mit
  `scripts/pruefe-reel.mjs` (Länge, 1080 × 1920, Ton, Schwarzbild oder Stille am Anfang und Ende, Stimme ab Sekunde 0,
  Nachlauf). Ergebnis im Actions-Protokoll (Zeile `PRUEFUNG:`) und in der Zusammenfassung des Laufs.
- Einzelprüfung: `node scripts/pruefe-reel.mjs videos/<datei>.mp4`.
