# TikTok-Regeln für @kopfsatz (Reel-Team · TikTok, ab 12. Dezember 2026)

Gelten zusätzlich zu `ANWEISUNGEN.md` und `REGELN-REICHWEITE.md`, nur für TikTok. Am Video selbst ändern sie nichts:
TikTok bekommt dasselbe Video wie Instagram (eine Stimme, ein Render, 0 €). Gepostet wird über Buffer Free,
ausgelöst vom n8n-Ablauf nach dem Instagram-Post (19 Uhr Berlin).

## Was der TikTok-Algorithmus laut belegten Quellen gewichtet (Stand Dezember 2026)

| Signal | Stand | Quelle |
|---|---|---|
| Geschaut, zu Ende geschaut, übersprungen, geteilt, geliked, kommentiert, favorisiert (gespeichert), gefolgt | belegt, TikTok nennt sie selbst; Gewichte nennt TikTok nicht | TikTok Transparency Center, Recommendation System |
| Followerzahl | belegt kein eigener Faktor, neue Konten können groß ausgespielt werden | TikTok Transparency Center; Buffer, Algorithmus-Guide 12/2025 |
| Videoinfos: Caption, Hashtags, Sound, Länge, Postzeit, Sprache | belegt als Eingangsdaten, Gewicht unklar | TikTok Transparency Center |
| Gleicher Sound bei vielen Videos im Feed | belegt: zu ähnliche Videos werden ersetzt (Vielfalt) | TikTok Transparency Center |
| Unoriginal, nur kopiert, Interaktions-Tricks („kommentier 1“) | belegt: nicht für die Für-dich-Seite zugelassen | TikTok Community Guidelines, Integrity and Authenticity |
| KI-Kennzeichnung | Pflicht bei KI-Stimme; TikTok: Label „beeinflusst die Verbreitung nicht“ | TikTok Support, AI-generated content |
| Nutzer können weniger KI-Inhalte wählen („Manage Topics“) | belegt als Test seit 07/2026, Wirkung auf uns unklar | TikTok Newsroom 10.07.2026 |
| Mehr Posts pro Woche, mehr Views pro Post | teilweise belegt (Korrelation, 11 Mio. Videos) | Buffer, Algorithmus-Guide 12/2025 |
| Beste Uhrzeit abends 18 bis 23 Uhr, Effekt klein | teilweise belegt (7,1 Mio. Posts, Median) | Buffer, beste Zeit TikTok, 03/2026 |
| Gesprochene Wörter und Text im Bild zählen für die Suche | unklar (nur Agenturen, kein offizieller Beleg) | diverse SEO-Guides |
| Douyin „Traffic-Pools“ in Stufen | unklar (Branchenwissen); Douyin selbst nennt nur Likes, Follows, Shares, Wiedergabedauer | SCMP 2025, Douyin-Erklärseite |

## Was für TikTok gilt

1. **Gleich bleibt:** um 19 Uhr dasselbe Video wie auf Instagram, eigene KI-Stimme und eigenes Musikbett (Originalton),
   KI-Kennzeichnung (`isAiGenerated: true`) bleibt immer an. Länge, Format und Stimme stehen nur noch in `REGELN-REICHWEITE.md`
   (15 bis 25 s, Paare-Reels 30.12. bis 03.01. 12 bis 13 s, Skorpion-Video 29.12. 70 s). Um 12 Uhr laufen die Paare-Bildposts nur auf TikTok.
2. **Loop statt Ende:** Im Format `szenen` blenden die letzten 6 Bilder zurück auf den Hook, das letzte Bild gleicht dem ersten
   (im Format `ein-satz` war es ohnehin derselbe Satz). Kein Abspann, kein Nachlauf über 0,6 s,
   damit das Video nahtlos neu startet (Rewatch). `pruefe-reel.mjs` prüft das schon.
3. **Person in Sekunde 1:** Zeichen oder Paar steht ab Bild 0 lesbar im Video und ist der erste gesprochene Name.
   „Dein <Zeichen>:“ gilt nur für Folgen zu einem einzelnen Zeichen.
4. **TikTok-Caption (Feld `caption_tiktok`, optional):** Zeile 1 Suchbegriff plus Hook („Wassermann Sternzeichen: Ich meld mich.
   Irgendwann.“), Zeile 2 die Kommentar-Frage mit Ein-Wort-Antwort („Trifft das zu? Ja oder nein.“), Zeile 3
   „Schick das deinem <Zeichen>.“, dann 4 Hashtags wie auf Instagram (#sternzeichen, Zeichen, #astrologie, #horoskop),
   nie #fyp, #viral, #foryou. Höchstens 300 Zeichen. Fehlt das Feld, nimmt TikTok die Instagram-Caption.
   **Paare-Posts und Paare-Reels (Deniz, 28.12.):** Zeile 1 ist die Frage zum Ertappt-Fühlen, Zeile 2 „Sternzeichen Paare: <Thema>“,
   Zeile 3 „Schick’s …“, dann 4 Hashtags. `JA oder ÜBERTRIEBEN` wird nicht mehr verwendet.
5. **Erster Kommentar (Flocke 13.12.):** eine echte Frage als erster eigener Kommentar zieht auf TikTok eher Antworten.
   Buffer kann das nicht automatisch; die Rolle TikTok setzt ihn bei ihren Läufen per Hand nach, wo es noch geht.
6. **Kommentare:** echte Frage, nie „Kommentier 1, wenn …“ oder „Like, wenn …“ (Interaktions-Trick, verliert die Für-dich-Seite).
7. **Nichts löschen, nichts doppelt hochladen.** Ein schwaches Video bleibt online; dasselbe Video nie zweimal posten.
8. **Kein fremder Trend-Sound** über Buffer: geht über die API nicht, Lizenz unklar, und gleiche Sounds werden im Feed
   ausgedünnt. Trends nur als Thema oder Satzmuster, nie als kopierter Inhalt.

## Auswertung (Reel-Team · TikTok, Di und Sa)

Reihenfolge wie bei Instagram: **Shares, Favoriten (Saves)**, dann durchschnittliche Wiedergabedauer und „vollständig angesehen“,
Kommentare, Profilaufrufe, Follower, zuletzt Views. Shares, Favoriten, Kommentare und Views stehen öffentlich auf
tiktok.com/@kopfsatz; Wiedergabedauer und Traffic-Quellen (Für dich, Suche, Profil) nur in TikTok Studio mit Login.
0 Shares nach 48 Stunden: zwei bis drei Sätze, warum der Satz nicht teilbar war, als Hinweis an Kopfsatz · Redaktion.
Unter 1.000 Views pro Video zählen Shares und Saves als Beobachtung, nicht als Beweis.
**Kommentare ohne eigene Antworten zählen** (seit 29.12.): die öffentliche Zahl enthält unsere Antworten. Beispiel Paare Teil 1:
57 Kommentare, davon 13 Erstkommentare von 13 fremden Personen.
**Paare-Bildposts und 19-Uhr-Reels nie in einen Median werfen**, die Aufrufe liegen rund um das Neunzigfache auseinander.

### Vergleichswert für die kurzen Paare-Reels (gemessen 29.12.2026, 05:20)

Zehn Reels um 19 Uhr vom 15. bis 27.12. (16., 17. und 18.12. fehlen auf TikTok, der 28.12. war schon ein Paare-Reel). Shares und Saves zuerst:

| Wert | 10 Reels, 19 Uhr | 4 Paare-Bildposts, 26. bis 28.12. |
|---|---|---|
| Shares | 1 (0,3 je 1.000 Aufrufe) | 31 (0,2 je 1.000) |
| Saves | 19 (5,5 je 1.000) | 62 (0,5 je 1.000) |
| Wiedergabe, Median | 4,3 s | 8,3 s |
| Ganz angesehen, Median | 4,9 % | 36,0 % |
| Neue Follower laut Studio | 10 | 33 |
| Aufrufe, Median | 311 | 28.650 |

- Die Reels sind 1 bis 14 Tage alt, die Bildposts 1 bis 3. Am 03.01. sind nur die Reels vom 30.12. bis 01.01., 19 Uhr, 48 Stunden
  oder älter (das vom 01.01. gerade so). Die vom 02. und 03.01. als „noch offen“ führen, Nachtrag im Wochenlauf am 05.01.
- Der 29.12. (Skorpion, 70 s) zählt nicht mit. Am 30.12. und 01.01. läuft ein dritter Post um 15:30 Uhr, das kann Aufrufe kosten.
- Der erste Vorläufer (Eifersucht, 28.12., 12 s) lag nach 10 Stunden bei 0 Shares, 0 Saves, 192 Aufrufen, 3,6 s und 6,5 % ganz angesehen: noch kein Urteil.

## Experimente (je eins, frühestens nach dem Instagram-Experiment am 14.12.)

1. ~~TikTok-Caption gegen Instagram-Caption~~: seit 14.12. Standard für alle Einträge (Recherche und Flocke 13.12.), kein A/B mehr.
2. Sonntags-Karussell zusätzlich als TikTok-Fotobeitrag (mehr Posts, 0 €), wenn Buffer das kostenlos kann.
   Eingebaut seit 15.12., aber noch nie gelaufen: Die Karussells vom 20. und 27.12. kamen nicht auf TikTok an. Ursache unklar (n8n abgemeldet).
3. Postzeit TikTok 21 Uhr gegen 19 Uhr. Erst nach dem Paare-Vergleich (frühestens 05.01.), sonst laufen zwei Tests gleichzeitig.
Urteil frühestens nach 5 Videos je Variante, relativ zum eigenen TikTok-Median.
