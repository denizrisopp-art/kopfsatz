// Kopfsatz: Morgen-Vorschau-Kette neu setzen (seit 08.12.2026, Meta-Analyse „Follow-Grund sichtbar machen“).
// Für jeden geprüften Eintrag in id-Reihenfolge (so postet die Maschine):
//   morgen        = vorschau des nächsten geprüften Eintrags (leer, wenn keiner folgt)
//   sprechtext[6] = frage + ende_sprech + „Morgen: <vorschau ohne Sternchen>“
// Danach Längen prüfen (Sprechtext gesamt höchstens 350 Zeichen).
// Aufruf nach jeder Änderung am Vorrat (neu, umsortiert, verworfen):  node scripts/kette.mjs
// Nur prüfen, nichts schreiben:                                         node scripts/kette.mjs --pruefen
import fs from 'node:fs';

const DATEI = 'bank/zitate.json';
const MAX = 350;
const bank = JSON.parse(fs.readFileSync(DATEI, 'utf8'));
const ohneSterne = (t) => String(t || '').replace(/\*/g, '');
const reihe = bank.filter((e) => e.status === 'geprueft').sort((a, b) => a.id.localeCompare(b.id));
let probleme = 0;
reihe.forEach((e, i) => {
  const n = reihe[i + 1];
  if (!e.frage || !e.ende_sprech) {
    console.log('  alt ', e.id, '(ohne frage/ende_sprech, bleibt unverändert)');
    return;
  }
  if (!e.vorschau) {
    console.log('FEHLER', e.id, 'hat keine vorschau');
    probleme++;
  }
  e.morgen = n && n.vorschau ? n.vorschau : '';
  e.sprechtext[6] = [e.frage, e.ende_sprech, e.morgen ? 'Morgen: ' + ohneSterne(e.morgen) : ''].filter(Boolean).join(' ');
  const zeichen = e.sprechtext.map((t) => String(t).replace(/\s+/g, ' ').trim()).join(' ').length;
  if (zeichen > MAX) {
    console.log('FEHLER', e.id, 'Sprechtext', zeichen, 'Zeichen, erlaubt', MAX);
    probleme++;
  }
  console.log(String(zeichen).padStart(5), e.id, '->', e.morgen ? 'Morgen: ' + ohneSterne(e.morgen) : '(keine Vorschau, letzter Eintrag)');
});
if (!process.argv.includes('--pruefen')) {
  fs.writeFileSync(DATEI, JSON.stringify(bank, null, 1) + '\n');
  console.log('Kette geschrieben:', DATEI);
}
if (probleme) {
  console.log(probleme, 'Problem(e), bitte beheben');
  process.exitCode = 1;
}
