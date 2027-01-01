// Zeichen-Video bauen: node scripts/zeichen.mjs <plan.json> <aufnahme.mp3 | -> <ausgabe.mp4> [--bilder]
// Ohne Aufnahme (-) werden die Zeiten geschätzt, nur zum Prüfen des Layouts.
import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { findeSatzzeiten } from './zeiten.mjs';
import { lesePcm, schreibeMp3 } from './stimme.mjs';

const [plan, aufnahme, ausgabe, nurBilder] = process.argv.slice(2);
const FPS = 30;
const d = JSON.parse(fs.readFileSync(plan, 'utf8'));
const alle = d.szenen.flatMap((s) => s.zeilen);
const text = alle.map((z) => z.s).join(' ');
let zS, zE, audio = '';
if (aufnahme === '-') {
  zS = [...text].map((_, i) => i / 14.5); zE = zS.map((x) => x + 1 / 14.5);
} else {
  const pcm = lesePcm(aufnahme);
  zS = []; zE = [];
  // d.zeiten: von Hand geprüfte Zeiten je Satz [von, bis, Pausen...], falls die Zuordnung nach Sprechpausen daneben liegt
  for (const x of findeSatzzeiten(pcm, text)) {
    const fest = d.zeiten?.[x.satz];
    if (fest) { x.von = fest[0]; x.bis = fest[1]; x.pausenDrin = fest[2] ? [fest[2]] : []; }
    const n = x.satz.length;
    for (let k = 0; k <= n; k++) { zS.push(Math.min(x.bis, x.von + ((x.bis - x.von) * k) / n)); zE.push(Math.min(x.bis, x.von + ((x.bis - x.von) * (k + 1)) / n)); }
    // Nach einem Doppelpunkt liegt eine Sprechpause: dort beginnt der zweite Teil
    const dp = x.satz.indexOf(': ');
    if (dp > 0 && x.pausenDrin.length) {
      const o = zS.length - n - 1, pa = x.pausenDrin.reduce((m, q) => (q[1] - q[0] > m[1] - m[0] ? q : m));
      zE[o + dp] = pa[0]; zS[o + dp + 2] = pa[1];
    }
  }
  // Zwischen zwei Szenen kommt Stille dazu (LUFT Sekunden), mitten in der vorhandenen Pause. Das Sprechtempo bleibt.
  const SR = 44100, LUFT = 0.45, schnitte = [];
  let q = 0;
  d.szenen.forEach((sz, i) => { if (i) schnitte.push((zE[q - 2] + zS[q]) / 2); for (const z of sz.zeilen) q += z.s.length + 1; });
  const stille = Math.round(LUFT * SR), grenzen = [0, ...schnitte.map((t) => Math.round(t * SR)), pcm.length];
  const neu = new Int16Array(pcm.length + stille * schnitte.length);
  for (let i = 0; i + 1 < grenzen.length; i++) neu.set(pcm.subarray(grenzen[i], grenzen[i + 1]), grenzen[i] + i * stille);
  const um = (t) => t + LUFT * schnitte.filter((x) => x <= t).length;
  zS = zS.map(um); zE = zE.map(um);
  audio = `stimme-zeichen-${path.basename(plan, '.json')}.mp3`;
  schreibeMp3(neu, path.join('public', audio));
}
let p = 0;
for (const z of alle) { z.start = zS[p]; z.ende = zE[p + z.s.length - 1]; p += z.s.length + 1; }
const szVon = d.szenen.map((s, i) => (i ? Math.round((s.zeilen[0].start - 0.08) * FPS) : 0));
const dauer = Math.ceil((alle.at(-1).ende + 0.7) * FPS);
const szenen = d.szenen.map((s, i) => ({ ...s, von: szVon[i], dauer: (szVon[i + 1] ?? dauer) - szVon[i],
  zeilen: s.zeilen.map((z) => ({ text: z.text, art: z.art, motiv: z.motiv, ab: Math.round(z.start * FPS) - szVon[i], bis: Math.round(z.ende * FPS) - szVon[i] })) }));
const props = { titel: d.titel, musik: d.musik, audio, szenen, dauer };
console.log('Dauer', (dauer / FPS).toFixed(1), 's');
const serveUrl = await bundle({ entryPoint: path.resolve('src/zeichen-index.tsx') });
const browserExecutable = process.env.BROWSER_PFAD || undefined;
const composition = await selectComposition({ browserExecutable, serveUrl, id: 'Zeichen', inputProps: props });
if (nurBilder) for (const [i, s] of szenen.entries()) await renderStill({ browserExecutable, composition, serveUrl, frame: s.von + s.dauer - 3, output: `${ausgabe}-${i + 1}.png`, inputProps: props, scale: 0.4 });
else await renderMedia({ browserExecutable, composition, serveUrl, codec: 'h264', outputLocation: ausgabe, inputProps: props, crf: 20, audioBitrate: '192k', concurrency: Number(process.env.KERNE || 4) });
