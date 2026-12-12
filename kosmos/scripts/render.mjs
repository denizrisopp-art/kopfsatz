// Kosmos-Pilot: rendert alle Folgen aus folgen.json nach out/<id>.mp4 (+ Titelbild .jpg).
// Stimme: vorerst Piper (Open Source, Stimme „thorsten“, CC0) als kostenloser Platzhalter, Satz für Satz erzeugt,
// damit die Szenenwechsel auf die Satzanfänge fallen. Später ersetzbar durch ElevenLabs (gleiche Dateinamen).
// Musik: eigenes Ambient-Bett, mit ffmpeg aus Sinustönen erzeugt (keine fremde Musik, keine Lizenzfrage).
// Aufruf: node scripts/render.mjs [id]   Umgebung: PIPER_MODELL=/pfad/de-thorsten-low.onnx  CHROME=/pfad/chrome
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';

const FPS = 30;
const PAUSE = 0.24; // Sekunden zwischen zwei Sätzen
const TEMPO = Number(process.env.TEMPO || 1.08); // Piper length_scale: >1 = ruhiger
const MODELL = process.env.PIPER_MODELL || '/tmp/voices/de-thorsten-low.onnx';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const gen = path.join(root, 'public', 'gen');
const out = path.join(root, 'out');
fs.mkdirSync(gen, { recursive: true });
fs.mkdirSync(out, { recursive: true });
const ff = (args) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args]);
const dauerVon = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

const folgen = JSON.parse(fs.readFileSync(path.join(root, 'folgen.json'), 'utf8')).filter((f) => !process.argv[2] || f.id === process.argv[2]);

// Akkorde je Thema (Hz), ruhig und warm
const AKKORDE = {
  herz: [146.83, 220.0, 277.18, 369.99, 554.37], // D-Dur add9
  mond: [130.81, 196.0, 246.94, 329.63, 493.88], // C maj7
  sternenstaub: [164.81, 246.94, 311.13, 415.3, 622.25], // E maj7
};

function stimme(f) {
  const saetze = f.sprechtext.split(/(?<=[.?!])\s+/).map((s) => s.trim()).filter(Boolean);
  const teile = [];
  const starts = [];
  let t = 0;
  saetze.forEach((s, i) => {
    const wav = path.join(gen, `${f.id}-satz${i}.wav`);
    execFileSync('python3', ['-m', 'piper', '-m', MODELL, '-f', wav, '--length-scale', String(TEMPO)], { input: s });
    // Stille am Anfang und Ende des Satzes abschneiden, damit die Stimme ab Bild 0 beginnt
    const sauber = wav.replace('.wav', '-s.wav');
    ff(['-i', wav, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse', '-ar', '44100', '-ac', '1', sauber]);
    starts.push(t);
    t += dauerVon(sauber) + (i < saetze.length - 1 ? PAUSE : 0);
    teile.push(sauber);
  });
  const liste = path.join(gen, `${f.id}-liste.txt`);
  const stille = path.join(gen, 'pause.wav');
  ff(['-f', 'lavfi', '-i', `anullsrc=r=44100:cl=mono`, '-t', String(PAUSE), stille]);
  fs.writeFileSync(liste, teile.flatMap((p, i) => (i < teile.length - 1 ? [p, stille] : [p])).map((p) => `file '${p}'`).join('\n'));
  const roh = path.join(gen, `${f.id}-stimme-roh.wav`);
  ff(['-f', 'concat', '-safe', '0', '-i', liste, '-c', 'copy', roh]);
  // Klang: Brummen weg, etwas Wärme, ganz leichter Raum, Lautheit angleichen
  const ziel = path.join(gen, `${f.id}-stimme.wav`);
  ff(['-i', roh, '-af', 'highpass=f=75,equalizer=f=220:t=q:w=1:g=2.5,equalizer=f=3200:t=q:w=1.2:g=-2,aecho=0.85:0.6:35|60:0.12|0.07,loudnorm=I=-16:TP=-1.5:LRA=7', '-ar', '44100', '-ac', '1', ziel]);
  // Pegel je Bild für den Mund
  const pcm = execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', ziel, '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], { maxBuffer: 64 * 1024 * 1024 });
  const proBild = 16000 / FPS;
  const n = Math.floor(pcm.length / 2);
  const pegel = [];
  for (let b = 0; b * proBild < n; b++) {
    let s = 0, c = 0;
    for (let k = Math.floor(b * proBild); k < Math.min(n, Math.floor((b + 1) * proBild)); k++) { const v = pcm.readInt16LE(k * 2) / 32768; s += v * v; c++; }
    pegel.push(Math.sqrt(s / Math.max(1, c)));
  }
  const max = Math.max(...pegel) || 1;
  return { datei: `gen/${f.id}-stimme.wav`, dauer: dauerVon(ziel), saetze: starts, pegel: pegel.map((p) => Number(Math.min(1, (p / max) * 1.6).toFixed(3))) };
}

function musik(f, sek) {
  const tiefe = AKKORDE[f.thema] || AKKORDE.herz;
  const stimmen = tiefe.map((hz, i) => `${(0.16 - i * 0.022).toFixed(3)}*sin(2*PI*${hz}*t)*(0.65+0.35*sin(2*PI*${(0.07 + i * 0.031).toFixed(3)}*t+${i}))`).join('+');
  // leises Funkeln: hoher Ton, der langsam auf- und abschwillt
  const funkeln = `0.025*sin(2*PI*${(tiefe[4] * 2).toFixed(2)}*t)*pow(0.5+0.5*sin(2*PI*0.23*t),6)`;
  const ziel = path.join(gen, `${f.id}-musik.wav`);
  ff(['-f', 'lavfi', '-i', `aevalsrc='${stimmen}+${funkeln}':s=44100:d=${(sek + 2).toFixed(2)}`, '-af', 'lowpass=f=2400,aecho=0.8:0.85:120|260|480:0.35|0.25|0.15,afade=t=in:d=0.4,loudnorm=I=-20:TP=-2', '-ac', '2', ziel]);
  return `gen/${f.id}-musik.wav`;
}

const plan = folgen.map((f) => {
  const s = stimme(f);
  const m = musik(f, s.dauer);
  const dauer = Math.ceil((s.dauer + 0.35) * FPS);
  console.log(`${f.id}: Stimme ${s.dauer.toFixed(2)} s, Video ${(dauer / FPS).toFixed(2)} s, Satzanfänge ${s.saetze.map((x) => x.toFixed(2)).join(' / ')}`);
  return { f, props: { id: f.id, thema: f.thema, satz: f.satz, stimme: s.datei, musik: m, pegel: s.pegel, saetze: s.saetze, dauer } };
});

const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public') });
const browserExecutable = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
for (const { f, props } of plan) {
  const comp = await selectComposition({ serveUrl, id: 'Kosmos', inputProps: props, browserExecutable });
  const datei = path.join(out, `${f.id}.mp4`);
  await renderMedia({ composition: comp, serveUrl, codec: 'h264', crf: 18, outputLocation: datei, inputProps: props, browserExecutable, audioBitrate: '192k', pixelFormat: 'yuv420p', concurrency: Number(process.env.PARALLEL || 1), chromiumOptions: { gl: 'swangle' } });
  await renderStill({ composition: comp, serveUrl, output: path.join(out, `${f.id}.jpg`), frame: Math.round((props.saetze[1] ?? 3) * FPS) + 40, inputProps: props, browserExecutable, imageFormat: 'jpeg' });
  console.log('fertig:', datei);
}
