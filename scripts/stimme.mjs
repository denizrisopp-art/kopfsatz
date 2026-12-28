// Hilfen für fertige Stimmaufnahmen (seit 28.12.2026): Aufnahme lesen, Sprechpausen finden, Pausen kürzen, Zeitstempel je Zeichen schätzen.
import { execSync } from 'node:child_process';
import fs from 'node:fs';

const SR = 44100;
const F = SR / 100; // Fenster von 10 ms

export function lesePcm(datei) {
  const wav = `${datei}.tmp.wav`;
  execSync(`npx remotion ffmpeg -y -loglevel error -i "${datei}" -ac 1 -ar ${SR} -c:a pcm_s16le "${wav}"`, { stdio: 'inherit' });
  const b = fs.readFileSync(wav);
  fs.rmSync(wav);
  const kopf = b.indexOf('data') + 8;
  const ende = kopf + Math.floor((b.length - kopf) / 2) * 2;
  return new Int16Array(b.buffer.slice(b.byteOffset + kopf, b.byteOffset + ende));
}

export function schreibeMp3(pcm, datei) {
  const daten = Buffer.from(pcm.buffer, pcm.byteOffset, pcm.byteLength);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + daten.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28);
  h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(daten.length, 40);
  const wav = `${datei}.tmp.wav`;
  fs.writeFileSync(wav, Buffer.concat([h, daten]));
  execSync(`npx remotion ffmpeg -y -loglevel error -i "${wav}" -b:a 192k "${datei}"`, { stdio: 'inherit' });
  fs.rmSync(wav);
}

// Stille Stellen ab `min` Sekunden als [von, bis]; Stille am Anfang und Ende gehört dazu
export function findePausen(pcm, min) {
  const pegel = Array.from({ length: Math.floor(pcm.length / F) }, (_, i) => {
    let q = 0;
    for (let k = i * F; k < (i + 1) * F; k++) q += pcm[k] * pcm[k];
    return Math.sqrt(q / F);
  });
  const schwelle = pegel.reduce((a, b) => Math.max(a, b), 0) * 0.02; // rund 34 dB unter der lautesten Stelle
  const pausen = [];
  for (let i = 0; i < pegel.length; ) {
    if (pegel[i] > schwelle) { i++; continue; }
    let j = i;
    while (j < pegel.length && pegel[j] <= schwelle) j++;
    if ((j - i) / 100 >= min) pausen.push([i / 100, j / 100]);
    i = j;
  }
  return { pausen, dauer: pegel.length / 100 };
}

// Kürzt jede Pause auf `ziel` Sekunden. Rückgabe: neue Aufnahme und Umrechnung alter in neue Zeiten.
export function kuerzePausen(pcm, ziel) {
  const { pausen: alle, dauer } = findePausen(pcm, 0.05);
  const pausen = alle.filter(([von, bis]) => von === 0 || bis - von > ziel + 0.02);
  const schnitte = pausen.map(([von, bis]) => (von === 0 ? [0, bis - 0.04] : bis >= dauer ? [von + ziel, dauer] : [von + ziel / 2, bis - ziel / 2])).filter(([v, b]) => b > v);
  const stuecke = [];
  let ab = 0;
  for (const [von, bis] of schnitte) { stuecke.push(pcm.subarray(Math.round(ab * SR), Math.round(von * SR))); ab = bis; }
  stuecke.push(pcm.subarray(Math.round(ab * SR)));
  const neu = new Int16Array(stuecke.reduce((s, x) => s + x.length, 0));
  let o = 0;
  for (const x of stuecke) { neu.set(x, o); o += x.length; }
  const zeit = (t) => t - schnitte.reduce((s, [von, bis]) => s + Math.max(0, Math.min(t, bis) - von), 0);
  return { pcm: neu, zeit, gekuerzt: schnitte.reduce((s, [v, b]) => s + b - v, 0) };
}

// Zeitstempel je Zeichen ohne Angaben von ElevenLabs: Die längsten Pausen sind die Satzgrenzen, im Satz wird gleichmäßig verteilt.
export function schaetzeZeiten(pcm, text) {
  const saetze = text.split(/(?<=[.!?])\s+/);
  const { pausen, dauer } = findePausen(pcm, 0.1);
  const start = pausen[0]?.[0] === 0 ? pausen[0][1] : 0;
  const schluss = pausen.length && pausen[pausen.length - 1][1] >= dauer ? pausen[pausen.length - 1][0] : dauer;
  const innen = pausen.filter(([v, b]) => v > 0 && b < dauer).sort((a, b) => b[1] - b[0] - (a[1] - a[0]));
  if (innen.length < saetze.length - 1) throw new Error(`Aufnahme hat ${innen.length} Pausen, der Text braucht ${saetze.length - 1}`);
  const grenzen = innen.slice(0, saetze.length - 1).sort((a, b) => a[0] - b[0]);
  const zS = [], zE = [];
  saetze.forEach((s, i) => {
    const von = i ? grenzen[i - 1][1] : start;
    const bis = i < grenzen.length ? grenzen[i][0] : schluss;
    console.log(`  ${von.toFixed(2)} bis ${bis.toFixed(2)} s, ${(s.length / (bis - von)).toFixed(1)} Zeichen/s: ${s}`);
    for (let k = 0; k < s.length; k++) { zS.push(von + ((bis - von) * k) / s.length); zE.push(von + ((bis - von) * (k + 1)) / s.length); }
    if (i < saetze.length - 1) { zS.push(bis); zE.push(bis); }
  });
  return { character_start_times_seconds: zS, character_end_times_seconds: zE };
}
