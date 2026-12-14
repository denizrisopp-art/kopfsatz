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

1. **Gleich bleibt:** dasselbe Video, seit 14.12. 15 bis 25 Sekunden (vorher unter 15 s), seit 14.12. wechselnde Szenen (Hook ab Bild 0), eigene KI-Stimme und eigenes
   Musikbett (Originalton), 19 Uhr, KI-Kennzeichnung (`isAiGenerated: true`) bleibt immer an.
2. **Loop statt Ende:** Im Format `szenen` blenden die letzten 6 Bilder zurück auf den Hook, das letzte Bild gleicht dem ersten
   (im Format `ein-satz` war es ohnehin derselbe Satz). Kein Abspann, kein Nachlauf über 0,6 s,
   damit das Video nahtlos neu startet (Rewatch). `pruefe-reel.mjs` prüft das schon.
3. **Person in Sekunde 1:** Sprechtext beginnt mit „Dein <Zeichen>:“ (Kopfsatz-Handbuch 6c). Das ist der Share-Grund und
   nennt den Suchbegriff gesprochen.
4. **TikTok-Caption (Feld `caption_tiktok`, optional):** Zeile 1 Suchbegriff plus Hook („Wassermann Sternzeichen: Ich meld mich.
   Irgendwann.“), Zeile 2 die Kommentar-Frage mit Ein-Wort-Antwort („Trifft das zu? Ja oder nein.“), Zeile 3
   „Schick das deinem <Zeichen>.“, dann 4 Hashtags wie auf Instagram (#sternzeichen, Zeichen, #astrologie, #horoskop),
   nie #fyp, #viral, #foryou. Höchstens 300 Zeichen. Fehlt das Feld, nimmt TikTok die Instagram-Caption.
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

## Experimente (je eins, frühestens nach dem Instagram-Experiment am 14.12.)

1. ~~TikTok-Caption gegen Instagram-Caption~~: seit 14.12. Standard für alle Einträge (Recherche und Flocke 13.12.), kein A/B mehr.
2. Sonntags-Karussell zusätzlich als TikTok-Fotobeitrag (mehr Posts, 0 €), wenn Buffer das kostenlos kann.
3. Postzeit TikTok 21 Uhr gegen 19 Uhr.
Urteil frühestens nach 5 Videos je Variante, relativ zum eigenen TikTok-Median.
