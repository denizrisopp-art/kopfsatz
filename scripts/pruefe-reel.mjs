// Technische Prüfung eines fertigen Reels (seit 11.12.2026, Regeln von Deniz):
// seit 14.12. 15 bis 25 s (vorher unter 15 s), 1080 × 1920, Ton vorhanden, Stimme ab Sekunde 0 (kein Intro), kein Leerlauf am Ende,
// keine schwarzen oder stillen Bilder am Anfang oder Ende. Nutzt ffprobe/ffmpeg von Remotion (oder vom System).
// Einzeln: node scripts/pruefe-reel.mjs videos/<datei>.mp4
import { execSync } from 'node:child_process';

const werkzeug = (name) => {
  try { execSync(`${name} -version`, { stdio: 'ignore' }); return name; } catch { return `npx remotion ${name}`; }
};

export function pruefeReel(datei, { stimmeAb = null, stimmeBis = null, format = '' } = {}) {
  const probe = werkzeug('ffprobe');
  const mpeg = werkzeug('ffmpeg');
  const info = JSON.parse(execSync(`${probe} -v error -show_entries format=duration:stream=codec_type,width,height,r_frame_rate -of json "${datei}"`, { encoding: 'utf8' }));
  const dauer = Number(info.format.duration);
  const v = info.streams.find((s) => s.codec_type === 'video') || {};
  const a = info.streams.find((s) => s.codec_type === 'audio');
  const log = execSync(`${mpeg} -hide_banner -nostats -i "${datei}" -vf "blackdetect=d=0.1:pix_th=0.08" -af "silencedetect=n=-40dB:d=0.4" -f null - 2>&1 || true`, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
  const schwarz = [...log.matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  const still = [...log.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]));
  const r = {
    dauer_s: Number(dauer.toFixed(2)),
    laenge_15_25s: dauer >= 15 && dauer <= 25, // seit 14.12. (vorher unter 15 s)
    aufloesung: `${v.width}x${v.height}`,
    volle_aufloesung: v.width === 1080 && v.height === 1920,
    ton: Boolean(a),
    schwarz_anfang: schwarz.some(([s]) => s < 0.2),
    schwarz_ende: schwarz.some(([, e]) => e > dauer - 0.2),
    still_ende: still.some((s) => s < dauer - 0.1 && s > dauer - 1.5),
    stimme_ab_s: stimmeAb === null ? null : Number(stimmeAb.toFixed(2)),
    nachlauf_s: stimmeBis === null ? null : Number((dauer - stimmeBis).toFixed(2)),
    format,
  };
  const fehler = [];
  if (!r.laenge_15_25s) fehler.push('laenge');
  if (!r.volle_aufloesung) fehler.push('aufloesung');
  if (!r.ton) fehler.push('ton');
  if (r.schwarz_anfang || r.schwarz_ende) fehler.push('schwarzbild');
  if (r.still_ende) fehler.push('stille_ende');
  if (r.stimme_ab_s !== null && r.stimme_ab_s > 0.4) fehler.push('stimme_spaet');
  if (r.nachlauf_s !== null && r.nachlauf_s > 0.6) fehler.push('nachlauf');
  r.ok = fehler.length === 0;
  r.warnungen = fehler;
  return r;
}

if (process.argv[1] && process.argv[1].endsWith('pruefe-reel.mjs')) {
  for (const d of process.argv.slice(2)) console.log(d, JSON.stringify(pruefeReel(d)));
}
