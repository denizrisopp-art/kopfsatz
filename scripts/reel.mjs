// Kopfsatz: baut das Reel des Tages.
// Ablauf: nächsten geprüften Eintrag aus bank/zitate.json nehmen -> Stimme über n8n (ElevenLabs) -> Szenen nach Stimme timen -> Remotion -> out/reel.mp4
import { kuerzePausen, lesePcm, schaetzeZeiten, schreibeMp3 } from './stimme.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { berlinTag, betrieb, direktFuer } from './betrieb.mjs';

const FPS = 30;
const MIN = [45, 110, 60, 150, 54, 66, 66]; // Mindestlänge je Szene in Bildern
const MIN_STERNE = [45, 72, 45, 45, 54, 45, 60]; // seit 29.11.: kurzes Sterne-Format
const MIN_SATZ = [1, 1, 1, 1, 1, 1, 1]; // seit 11.12.: Ein-Satz-Format, Länge folgt nur der Stimme (kein Leerlauf)
let ZIEL_MIN = 15, ZIEL_MAX = 25; // seit 14.12. (Flocke, von Deniz übernommen): strikt 15 bis 25 Sekunden
const bank = JSON.parse(fs.readFileSync('bank/zitate.json', 'utf8'));
const wunsch = (process.env.EINTRAG_ID || '').trim();
// Seit 28.12.: Schalter betrieb.json. Gehört der heutige Tag dem neuen Weg (reel-direkt.yml), gibt der alte nichts mehr an n8n.
const DIREKT = process.env.WEG === 'direkt';
if (!DIREKT && process.env.TESTLAUF !== 'true' && direktFuer(berlinTag())) {
  console.log('NEUER_WEG: dieser Tag läuft über reel-direkt.yml');
  fs.appendFileSync(process.env.GITHUB_OUTPUT || '/dev/null', 'fertig=nein\n');
  process.exit(0);
}
// Seit 08.12.: drei Zeitpläne am Tag, weil GitHub geplante Läufe oft 9 bis 13 Stunden zu spät startet (07.12.: 20:54 Berlin).
// Ein geplanter Lauf rendert nur, wenn heute (UTC-Datum, wie eingeplant_am geschrieben wird) noch kein Reel eingeplant ist.
// Geprüft am neuesten Stand von main, nicht am Checkout, damit zwei kurz nacheinander gestartete Läufe nicht doppelt rendern.
if (process.env.GITHUB_EVENT_NAME === 'schedule' && !wunsch) {
  let aktuell = bank;
  try {
    execSync('git fetch -q --depth=1 origin main', { stdio: 'ignore' });
    aktuell = JSON.parse(execSync('git show FETCH_HEAD:bank/zitate.json', { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }));
  } catch (f) {
    console.log('Hinweis: neuester Stand von main nicht lesbar, prüfe den Checkout');
  }
  const heute = new Date().toISOString().slice(0, 10);
  const schon = aktuell.find((e) => e.eingeplant_am === heute);
  if (schon) {
    console.log('HEUTE_SCHON:', schon.id);
    fs.appendFileSync(process.env.GITHUB_OUTPUT || '/dev/null', 'fertig=nein\n');
    process.exit(0);
  }
}
const eintrag = wunsch
  ? bank.find((e) => e.id === wunsch)
  : bank.filter((e) => e.status === 'geprueft').sort((a, b) => a.id.localeCompare(b.id))[0];
if (!eintrag) {
  console.log('KEIN_EINTRAG');
  fs.appendFileSync(process.env.GITHUB_OUTPUT || '/dev/null', 'fertig=nein\n');
  process.exit(0);
}
// Seit 28.12.: Bank-Feld `fertig_video` (Pfad im Repo): fertiger Post, z. B. Paare-Bild als Video. Nichts wird gerendert, die Datei
// geht unverändert über den normalen 19-Uhr-Weg an Instagram und TikTok. Fehlt sie noch, endet der Lauf ohne Post, der nächste versucht es wieder.
if (eintrag.fertig_video) {
  const da = fs.existsSync(eintrag.fertig_video);
  console.log(da ? 'Fertiges Video:' : 'FERTIGES_VIDEO_FEHLT:', eintrag.fertig_video);
  if (da) {
    fs.mkdirSync('out', { recursive: true });
    fs.copyFileSync(eintrag.fertig_video, 'out/reel.mp4');
    const bild = eintrag.fertig_video.replace(/\.mp4$/, '.jpg');
    if (fs.existsSync(bild)) fs.copyFileSync(bild, 'out/titel.jpg');
  }
  fs.appendFileSync(process.env.GITHUB_OUTPUT || '/dev/null', da ? `fertig=ja\nid=${eintrag.id}\n` : 'fertig=nein\n');
  process.exit(0);
}
if (!Array.isArray(eintrag.sprechtext) || eintrag.sprechtext.length !== 7) throw new Error('sprechtext muss 7 Teile haben: ' + eintrag.id);
console.log('Eintrag:', eintrag.id);

// 1) Stimme mit Zeitstempeln: alter Weg über n8n, neuer Weg (WEG=direkt) direkt bei ElevenLabs
const glatt = (l) => l.map((t) => String(t).replace(/\s+/g, ' ').trim());
const volltext = glatt(eintrag.sprechtext).join(' ');
// Seit 27.12. (Ranking mit 6 Plätzen): n8n verlangt 7 Sprechteile, das Bild darf feiner schneiden.
// Bank-Feld `bildteile` = derselbe Text in mehr Teilen, je Teil eine Szene. Fehlt es, gelten die 7 Sprechteile.
const teile = eintrag.bildteile ? glatt(eintrag.bildteile) : glatt(eintrag.sprechtext);
if (teile.join(' ') !== volltext) throw new Error('bildteile und sprechtext haben nicht denselben Text: ' + eintrag.id);
// Seit 28.12.: Bank-Feld `stimme_datei` (Pfad im Repo) = fertige Aufnahme, z. B. Mark Albrecht aus ElevenLabs. Dann wird n8n nicht gefragt.
let tts;
if (eintrag.stimme_datei) {
  tts = { audio_base64: fs.readFileSync(eintrag.stimme_datei).toString('base64'), alignment: schaetzeZeiten(lesePcm(eintrag.stimme_datei), volltext), modell: eintrag.stimme_datei };
} else {
  const antwort = DIREKT ? await stimmeDirekt(volltext) : await fetch(process.env.N8N_STIMME_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id: eintrag.id }),
  });
  tts = await antwort.json().catch(() => ({}));
}
// Neuer Weg: ElevenLabs direkt, Schlüssel nur als GitHub-Secret, Stimme und Modell aus betrieb.json
function stimmeDirekt(text) {
  const { stimme_id, modell } = betrieb();
  if (!stimme_id) throw new Error('betrieb.json: stimme_id fehlt');
  if (!process.env.ELEVENLABS_API_KEY) throw new Error('ELEVENLABS_API_KEY fehlt');
  return fetch(`https://api.elevenlabs.io/v1/text-to-speech/${stimme_id}/with-timestamps?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'xi-api-key': process.env.ELEVENLABS_API_KEY },
    body: JSON.stringify({ text, model_id: modell, language_code: 'de', voice_settings: { stability: 0.5, similarity_boost: 0.75 } }),
  });
}
if (!tts.audio_base64 || !tts.alignment) throw new Error('Stimme fehlt: ' + JSON.stringify(tts).slice(0, 300));
if (tts.text && tts.text !== volltext) console.log('Hinweis: Text aus n8n weicht ab');
const pub = path.resolve('public');
fs.mkdirSync(pub, { recursive: true });
// Tempo: seit 27.11. abends 1,0 = Stimme unverändert (natürliches Sprechtempo der Stimme, keine Nachbeschleunigung,
// die klang maschinell). Nur zum Testen per Umgebungsvariable TEMPO änderbar; Zeitstempel werden dann umgerechnet.
const TEMPO = Number(process.env.TEMPO || 1.0);
fs.writeFileSync(path.join(pub, 'stimme-roh.mp3'), Buffer.from(tts.audio_base64, 'base64'));
if (TEMPO !== 1) {
  execSync(`npx remotion ffmpeg -y -loglevel error -i "${path.join(pub, 'stimme-roh.mp3')}" -filter:a "atempo=${TEMPO}" -b:a 192k "${path.join(pub, 'stimme.mp3')}"`, { stdio: 'inherit' });
} else {
  fs.copyFileSync(path.join(pub, 'stimme-roh.mp3'), path.join(pub, 'stimme.mp3'));
}
console.log('Stimme:', tts.modell || 'unbekannt', '| Tempo', TEMPO);
const al = tts.alignment;
let zS = al.character_start_times_seconds.map((x) => x / TEMPO);
let zE = al.character_end_times_seconds.map((x) => x / TEMPO);
// Seit 28.12.: Die Stimme macht nach jedem kurzen Satz eine lange Pause, das erste Paare-Reel wurde so 14,1 s lang.
// Nur bei „paare“ werden Pausen auf 0,2 s gekürzt. Das Sprechtempo selbst bleibt unverändert.
if (eintrag.format === 'paare') {
  const mp3 = path.join(pub, 'stimme.mp3');
  const kurz = kuerzePausen(lesePcm(mp3), 0.2);
  schreibeMp3(kurz.pcm, mp3);
  zS = zS.map(kurz.zeit);
  zE = zE.map(kurz.zeit);
  console.log(`Pausen gekürzt um ${kurz.gekuerzt.toFixed(2)} s`);
}
const ende = zE[zE.length - 1];

// 2) Szenen nach der Stimme timen
const pos = [];
let p = 0;
teile.forEach((t) => { pos.push(p); p += t.length + 1; });
const zeit = (i) => zS[Math.min(i, zS.length - 1)];
// Seit 27.11. abends: Jede Szene spielt nur ihren Satz plus eine kurze natürliche Atempause.
// Vorher lief die ganze Pause der Stimme plus 0,2 s Polster mit: an jedem Schnitt fast 1 s Stille, das klang maschinell.
const NACH = 0.16; // Sekunden nach dem letzten Laut der Szene
const VOR = 0.05; // Sekunden vor dem ersten Laut der Szene
const sprechEnde = (i) => {
  let m = 0;
  for (let k = pos[i]; k < Math.min(pos[i] + teile[i].length, zE.length); k++) m = Math.max(m, zE[k]);
  return m;
};
const ton = teile.map((t, i) => {
  const start = i === 0 ? 0 : Math.max(0, zeit(pos[i]) - VOR);
  const naechster = i + 1 < teile.length ? Math.max(0, zeit(pos[i + 1]) - VOR) : ende + 0.25;
  return { start, ende: Math.min(naechster, sprechEnde(i) + NACH) };
});
// Seit 14.12. (Deniz 13.12.): Format „szenen“ = wechselnde Szenen je Sprechteil, gleiche Längenregeln wie ein-satz.
// Seit 30.12. (Deniz' Ja vom 28.12.): Format „paare“ = kurzes Paare-Reel, 9 bis 12 s, je Bildteil ein Paar.
const istPaare = eintrag.format === 'paare';
const einSatz = eintrag.format === 'ein-satz' || eintrag.format === 'szenen' || istPaare;
const mins = einSatz ? MIN_SATZ : eintrag.modus === 'sterne' ? MIN_STERNE : MIN;
// „paare“: beim ersten und zweiten Paar 8 Bilder länger, damit die Aufforderung unter dem Spruch lesbar ist (28.12.)
const szenen = ton.map((t, i) => Math.max(mins[i] ?? 1, Math.ceil((t.ende - t.start) * FPS) + (istPaare ? (i < ton.length - 1 ? 8 : 0) : einSatz ? 0 : 2)));
// Ab wann das „Aber/Nur“ in Szene 4 gesprochen wird
const s4 = teile[3] || '';
const m = s4.search(/\b(Aber|Doch)\b|\bNur\b/); // seit 27.11.: gesprochen ohne Doppelpunkt („Aber nur …“)
const aberAb = m > 0 ? Math.max(40, Math.round((zeit(pos[3] + m) - ton[3].start) * FPS) - 4) : 112;

const ZEICHEN = ['Widder', 'Stier', 'Zwillinge', 'Zwilling', 'Krebs', 'Löwe', 'Löwen', 'Jungfrau', 'Waage', 'Skorpion', 'Schütze', 'Schützen', 'Steinbock', 'Wassermann', 'Fische', 'Fisch'];
const ZEICHEN_RE = new RegExp(`(?<![*\\p{L}])(${ZEICHEN.join('|')})(?![*\\p{L}])`, 'gu');
const hebeZeichen = (t) => String(t).replace(ZEICHEN_RE, '*$1*');
// Follow-Grund im Bild (Flocke 13.12.: gehört ins Video, nicht nur in die Caption), nicht gesprochen.
// Wechselt nach Tag: gerade = „Morgen: …“ (nächster geprüfter Eintrag), ungerade = Serien-Versprechen.
function folgeGrund(e) {
  const tag = Number(String(e.id).slice(8, 10)) || 0;
  const naechster = bank.filter((x) => x.status === 'geprueft' && x.id > e.id).sort((a, b) => a.id.localeCompare(b.id))[0];
  if (tag % 2 === 0 && naechster) {
    if (naechster.karte?.art === 'zeichen') return `Morgen: ${naechster.karte.titel}`;
    if (naechster.karte?.art === 'drei') return 'Morgen: neues Ranking';
  }
  return 'Folgen: jeden Tag ein Zeichen';
}
// Schluss: „Schick das …“ groß, eine gesprochene Ankündigung „Morgen: …“ steht als Etikett darunter
// (dann kein zusätzlicher Follow-Grund); fehlt sie, kommt der Follow-Grund aus folgeGrund().
function endeText(t, e) {
  const m = t.match(/^(.*?)\s*(Morgen:.*)$/u);
  if (m) return { text: hebeZeichen(m[1]), etikett: m[2].replace(/\.$/, ''), rest: hebeZeichen(m[1]) };
  return { text: hebeZeichen(t), etikett: folgeGrund(e), rest: hebeZeichen(t) };
}
function szenenPlan(e, teile) {
  const norm = (x) => String(x).toLowerCase().replace(/\*/g, '').replace(/[^a-zäöüß0-9]/g, '');
  const satz = String(e.satz || e.hook);
  let h = 0, acc = '';
  while (h < teile.length - 2) { acc += norm(teile[h]); h++; if (acc.length >= norm(satz).length) break; }
  const plan = [{ art: 'hook', teile: h, text: satz }];
  if (e.chat) plan[0].chat = e.chat; // optional: Chat-Karte unter dem Hook-Satz (ChatDaten in Kopfsatz.tsx)
  const letzte = teile.length - 1;
  const zeilen = e.karte?.art === 'drei' ? e.karte.zeilen || [] : [];
  let platz = zeilen.length || 3;
  const reihe = ['typisch', 'karte', 'tipp'];
  const hl = (satz.match(/\*([^*]+)\*/) || [])[1];
  const zeichenName = hl && ZEICHEN.includes(hl) ? hl : e.karte?.art === 'zeichen' ? e.karte.titel : '';
  let r = 0, nachAber = false;
  for (let i = h; i < teile.length; i++) {
    const t = teile[i].trim();
    // Seit 15.12. (Flocke/Deniz 14.12.): Auswahl-Frage im Reel, z. B. „Trifft das zu? Schreib JA oder ÜBERTRIEBEN.“
    // Seit 22.12. (ANWEISUNGEN.md 21.12.): Kommentar-Frage „Welches Sternzeichen macht das bei dir? Schreib es in die Kommentare.“
    const kf = t.match(/^(Welche[sr]?\s+(?:Sternzeichen|Zeichen)\b[^?]*\?)\s*((?:Schreib|Sag|Verrat)[^.!]*[.!])?\s*(.*)$/u);
    if (kf) {
      const andere = ['Skorpion', 'Zwillinge', 'Widder', 'Krebs', 'Löwe', 'Jungfrau', 'Waage', 'Fische', 'Stier', 'Schütze', 'Steinbock', 'Wassermann']
        .filter((z) => z !== zeichenName && z + 'n' !== zeichenName);
      const b = { art: 'frage', teile: 1, kommentar: true, text: kf[1], aufruf: (kf[2] || 'Schreib es in die Kommentare.').trim(), antworten: andere.slice(0, 3) };
      if (kf[3]) { const en = endeText(kf[3], e); b.rest = en.rest; b.etikett = en.etikett; }
      plan.push(b); continue;
    }
    const fr = t.match(/^(Trifft das zu\?)\s*(.*?\.)\s*(.*)$/u);
    if (fr) {
      const antworten = (fr[2].match(/(?<!\p{L})\p{Lu}{2,}(?!\p{L})/gu) || []);
      const b = { art: 'frage', teile: 1, text: `${fr[1]} ${fr[2]}`, antworten };
      if (fr[3]) { const en = endeText(fr[3], e); b.rest = en.rest; b.etikett = en.etikett; }
      plan.push(b); continue;
    }
    if (i === letzte) { plan.push({ art: 'ende', teile: 1, ...endeText(t, e) }); continue; }
    // Seit 27.12.: Platz 1 bleibt geheim („Und Platz eins? …“), der nächste Teil löst auf („Der Stier.“ bzw. „Krebs und Skorpion.“)
    const geheim = zeilen.length && t.match(/^Und Platz eins\?\s*(.+)$/u);
    if (geheim) {
      const [titel, partner] = (teile[i + 1] || '').replace(/^(Der|Die|Das)\s+/, '').replace(/\.$/, '').split(' und ');
      if (!ZEICHEN.includes(titel) || (partner && !ZEICHEN.includes(partner))) throw new Error('Auflösung für Platz 1 fehlt: ' + e.id);
      plan.push({ art: 'platz', teile: 1, titel: '', geheim: true, nr: platz, text: geheim[1] }, { art: 'aufloesung', teile: 1, titel, partner, nr: platz, text: '' });
      i++;
      continue;
    }
    // Seit 27.12.: Platz mit einem Paar („Löwe und Skorpion. …“), beide Namen stehen auf der Karte
    const paar = t.match(/^(?:Und\s+)?(\p{L}+) und (\p{L}+)\.\s*(.+)$/u);
    if (zeilen.length && paar && ZEICHEN.includes(paar[1]) && ZEICHEN.includes(paar[2])) {
      plan.push({ art: 'platz', teile: 1, titel: paar[1], partner: paar[2], nr: platz--, text: paar[3] });
      continue;
    }
    const name = (t.match(/^(?:Und\s+)?([\p{L}]+)\./u) || [])[1];
    if (zeilen.length && name && ZEICHEN.includes(name)) {
      const rest = t.replace(/^(?:Und\s+)?[\p{L}]+\.\s*/u, '');
      if (!rest && i + 1 < letzte) { plan.push({ art: 'platz', teile: 2, titel: name, nr: platz--, text: teile[i + 1].trim() }); i++; }
      else plan.push({ art: 'platz', teile: 1, titel: name, nr: platz--, text: rest });
      continue;
    }
    if (/^(Aber|Doch)\b/.test(t)) { plan.push({ art: 'aber', teile: 1, text: hebeZeichen(t.replace(/^(Aber|Doch)\s+/, '')), etikett: t.split(/\s+/)[0] }); nachAber = true; continue; }
    let art = reihe[Math.min(r, reihe.length - 1)];
    if (nachAber && art === 'typisch') art = 'karte';
    r = reihe.indexOf(art) + 1;
    const b = { art, teile: 1, text: hebeZeichen(t) };
    if (art === 'typisch' && zeichenName) b.etikett = `Typisch ${zeichenName}`;
    if (art === 'karte') {
      if (e.karte?.art === 'zeichen') { b.titel = e.karte.titel; b.unter = e.karte.unter; }
      else b.art = 'tipp';
    }
    plan.push(b);
  }
  // Seit 27.12.: Bank-Feld `rangliste` { pegel, werte, motive } schaltet den Ranglisten-Ablauf ein (src/Rangliste.tsx)
  if (e.rangliste) {
    const { pegel, werte, motive = [], hook, titel } = e.rangliste;
    if (titel) plan[0].thema = titel; // Überschrift über der Namensliste (seit 28.12.)
    // Fehlt eine Motiv-Datei, läuft das Reel ohne dieses Motiv weiter
    const da = (l) => (l || []).filter((m) => fs.existsSync(`public/motive/${m}.svg`) || console.log('Hinweis: Motiv fehlt:', m));
    if (hook) plan[0].motiv = da(hook);
    const plaetze = plan.filter((b) => b.art === 'platz');
    plaetze.forEach((b, k) => {
      const ganz = teile[plan.slice(0, plan.indexOf(b)).reduce((a, x) => a + x.teile, 0)];
      b.rang = true;
      b.motiv = da(motive[k]);
      b.vorlauf = Math.max(0.1, (ganz.length - b.text.length) / ganz.length);
      b.pegel = { name: pegel, von: k ? werte[k - 1] : 0, bis: werte[k] };
    });
    plan.filter((b) => b.art === 'aufloesung').forEach((b) => { b.rang = true; b.pegel = { name: pegel, von: werte.at(-1), bis: 100 }; });
  }
  // Seit 27.12.: Ranking ohne „So klappt's“: Platz 1 ist die Pointe und bekommt die dunkle Szene
  if (!plan.some((b) => b.art === 'tipp')) plan.filter((b) => b.art === 'platz' && b.nr === 1).forEach((b) => { b.dunkel = true; });
  return plan;
}
const props = {
  serie: eintrag.serie, hook: eintrag.hook, zitat: eintrag.zitat, autor: eintrag.autor, jahr: String(eintrag.jahr ?? ''), werk: eintrag.werk || '',
  gemeint: eintrag.gemeint, fakt_zahl: Number(eintrag.fakt_zahl), fakt_einheit: eintrag.fakt_einheit, fakt_text: eintrag.fakt_text,
  fakt_quelle: eintrag.fakt_quelle, aber: eintrag.aber, urteil: eintrag.urteil, tipp: eintrag.tipp, ende: eintrag.ende,
  szenen, audio: 'stimme.mp3', ton, aberAb, these: eintrag.these === true,
  modus: eintrag.modus, etiketten: eintrag.etiketten, karte: eintrag.karte,
  format: eintrag.format, satz: eintrag.satz,
};
// Seit 13.12.: Sprechzeit je Wort des Ein-Satz-Satzes, damit das gerade gesprochene Wort sich hebt (Karaoke).
// Wörter werden der Reihe nach im gesprochenen Text gesucht; nicht gefunden = null (Wort bleibt ruhig).
if (einSatz) {
  const norm = (w) => w.toLowerCase().replace(/[^a-zäöüß0-9']/g, '');
  const satzWoerter = String(eintrag.satz || eintrag.hook).replace(/\*/g, ' ').split(/\s+/).filter(Boolean)
    .reduce((acc, w) => { if (acc.length && /^[.,:;!?…]+$/.test(w)) acc[acc.length - 1] += w; else acc.push(w); return acc; }, []);
  const sprech = [];
  volltext.replace(/\S+/g, (w, at) => { sprech.push({ w: norm(w), at, len: w.length }); return w; });
  let k = 0;
  props.wortZeiten = satzWoerter.map((w) => {
    const n = norm(w);
    for (let j = k; j < Math.min(sprech.length, k + 4); j++) {
      if (n && sprech[j].w === n) { k = j + 1; const a = sprech[j].at, e = a + sprech[j].len - 1; return { start: zS[a], ende: zE[Math.min(e, zE.length - 1)] }; }
    }
    return null;
  });
}
// Seit 14.12.: Szenenplan für das Format „szenen“. Jede Szene zeigt den gerade gesprochenen Teil.
// Hook = die ersten Sprechteile, die zusammen den Satz (satz bzw. hook) ergeben; er steht ab Bild 0 voll da.
if (eintrag.format === 'szenen') {
  props.szenenPlan = szenenPlan(eintrag, teile);
  // Die Auflösung von Platz 1 ist nur ein Wort: mindestens 34 Bilder, damit man sie sieht
  let k = 0;
  for (const b of props.szenenPlan) { if (b.art === 'aufloesung') szenen[k] = Math.max(34, szenen[k]); k += b.teile; }
}
if (istPaare) {
  ZIEL_MIN = 9; ZIEL_MAX = 13;
  const paare = teile.map((t, i) => {
    const x = t.match(/^(\p{L}+) und (\p{L}+)\.\s*(.+)$/u);
    if (!x || !ZEICHEN.includes(x[1]) || !ZEICHEN.includes(x[2])) throw new Error('Paar nicht erkannt: ' + t);
    // Bild, ab dem jeder Satz des Spruchs gesprochen wird
    let ab = t.length - x[3].length;
    const satzAb = x[3].split(/(?<=\.)\s+/).map((z) => { const b = Math.round((zeit(pos[i] + ab) - ton[i].start) * FPS); ab += z.length + 1; return b; });
    return { a: x[1], b: x[2], text: x[3], satzAb, aktion: eintrag.aktionen?.[i] };
  });
  props.paare = { titel: eintrag.hook, paare, teilen: eintrag.ende };
  szenen[szenen.length - 1] += 18; // kurz stehen lassen, damit man die ganze Liste sieht
}
// Musikbett und Stempel-Ton (seit 28.11.): einmal mit Eleven Music bzw. ElevenLabs Sound Effects aus Deniz' Plan erzeugt,
// liegen im Repo unter public/musik/ und public/ton/ (Herkunft in QUELLE.md). Das Bett wechselt nach der Position des
// Eintrags in der Bank. Die Lautstärke gleicht die Betten an: 0,11 bezogen auf ein Bett mit -18 LUFS (gemessen 28.11.).
// Fehlt eine Datei, läuft das Reel ohne sie weiter. MUSIK=aus schaltet das Bett zum Testen ab.
const BETTEN = [
  { datei: 'musik/bett-1.m4a', lufs: -19.7 },
  { datei: 'musik/bett-2.m4a', lufs: -22.8 },
  { datei: 'musik/bett-3.m4a', lufs: -16.2 },
  { datei: 'musik/bett-4.m4a', lufs: -14.7 },
].filter((b) => fs.existsSync(path.join(pub, b.datei)));
if (BETTEN.length && process.env.MUSIK !== 'aus') {
  const nr = Math.max(0, bank.findIndex((e) => e.id === eintrag.id));
  const bett = BETTEN[nr % BETTEN.length];
  props.musik = bett.datei;
  props.musikLautstaerke = Number((0.11 * 10 ** ((-18 - bett.lufs) / 20)).toFixed(3));
  console.log('Musikbett:', bett.datei, '| Lautstärke', props.musikLautstaerke);
}
if (fs.existsSync(path.join(pub, 'ton/stempel.ogg'))) props.stempel = 'ton/stempel.ogg';
fs.writeFileSync('props.json', JSON.stringify(props, null, 1));
console.log('Szenen (Bilder):', szenen.join(', '), '| Dauer:', (szenen.reduce((a, b) => a + b, 0) / FPS).toFixed(1), 's');

const dauerPlan = szenen.reduce((a, b) => a + b, 0) / FPS;
if (dauerPlan < ZIEL_MIN || dauerPlan > ZIEL_MAX) console.log(`WARNUNG: Reel ${dauerPlan.toFixed(1)} s, Vorgabe ${ZIEL_MIN} bis ${ZIEL_MAX} s (ANWEISUNGEN.md, 14.12.). Sprechtext anpassen.`);

// 3) Rendern
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const composition = await selectComposition({ serveUrl, id: 'Kopfsatz', inputProps: props });
await renderMedia({ composition, serveUrl, codec: 'h264', outputLocation: 'out/reel.mp4', inputProps: props, crf: 18, audioBitrate: '192k', concurrency: 2 });
// Titelbild (seit 05.12.): Hook groß mittig plus Serien-Etikett als JPEG für cover_url. Scheitert es, läuft das Reel ohne.
try {
  const titelProps = { serie: eintrag.serie, hook: eintrag.hook, karte: eintrag.karte };
  const titel = await selectComposition({ serveUrl, id: 'Titelbild', inputProps: titelProps });
  await renderStill({ composition: titel, serveUrl, output: 'out/titel.jpg', inputProps: titelProps, imageFormat: 'jpeg', jpegQuality: 90 });
  console.log('Titelbild: out/titel.jpg');
} catch (f) {
  console.log('Titelbild fehlt:', String(f).slice(0, 200));
}
// 4) Technische Prüfung (seit 11.12., Regeln von Deniz): Länge, volle Auflösung, Ton, Leerlauf am Anfang und Ende.
// Meldet nur (Telegram-Text über n8n sieht es nicht), bricht nie ab. Ergebnis in out/pruefung.json und im Actions-Protokoll.
try {
  const { pruefeReel } = await import('./pruefe-reel.mjs');
  const pr = pruefeReel('out/reel.mp4', { stimmeAb: zS[0] ?? 0, stimmeBis: ende, format: eintrag.format || eintrag.modus || 'standard' });
  pr.id = eintrag.id;
  fs.writeFileSync('out/pruefung.json', JSON.stringify(pr, null, 1));
  console.log('PRUEFUNG:', pr.ok ? 'ok' : 'WARNUNG', JSON.stringify(pr));
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Prüfung ${eintrag.id}\n\n\`\`\`\n${JSON.stringify(pr, null, 1)}\n\`\`\`\n`);
} catch (f) {
  console.log('Prüfung nicht gelaufen:', String(f).slice(0, 200));
}
fs.appendFileSync(process.env.GITHUB_OUTPUT || '/dev/null', `fertig=ja\nid=${eintrag.id}\n`);
console.log('Fertig:', eintrag.id);
