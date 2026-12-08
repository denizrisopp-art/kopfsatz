// Karussell: rendert die Folien aus karussell/<datum>.json nach karussell/<datum>/1.jpg, 2.jpg, ... (id = datum, ein Karussell pro Sonntag)
// Ohne KARUSSELL_ID: alle Einträge mit status "geprueft", deren Bilder noch fehlen.
// Posten macht n8n (Workflow „Kopfsatz – Karussell“) sonntags 19 Uhr, nur für den Eintrag mit datum = heute.
import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';

const ORDNER = 'karussell';
const wunsch = (process.env.KARUSSELL_ID || '').trim();
const eintraege = fs
  .readdirSync(ORDNER)
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(fs.readFileSync(path.join(ORDNER, f), 'utf8')))
  .filter((e) => (wunsch ? e.id === wunsch : e.status === 'geprueft' && !fs.existsSync(path.join(ORDNER, e.id, '1.jpg'))));
if (!eintraege.length) {
  console.log('KEIN_KARUSSELL');
  fs.appendFileSync(process.env.GITHUB_OUTPUT || '/dev/null', 'fertig=nein\n');
  process.exit(0);
}
const pruefe = (e) => {
  const f = e.folien || [];
  if (f.length < 3 || f.length > 10) throw new Error(e.id + ': 3 bis 10 Folien');
  if (f[0].art !== 'hook' || f[f.length - 1].art !== 'ende') throw new Error(e.id + ': erste Folie hook, letzte ende');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.datum || '') || e.id !== e.datum) throw new Error(e.id + ': id muss gleich datum (JJJJ-MM-TT) sein');
  if (!e.caption) throw new Error(e.id + ': caption fehlt');
};
eintraege.forEach(pruefe);

// Lokal ohne Netz zu remotion.media: vorhandenen Chrome nutzen (KARUSSELL_CHROME=/pfad)
const browserExecutable = process.env.KARUSSELL_CHROME || null;
const serveUrl = await bundle({ entryPoint: path.resolve('src/karussell-index.ts') });
for (const e of eintraege) {
  const ziel = path.join(ORDNER, e.id);
  fs.mkdirSync(ziel, { recursive: true });
  for (const [i, folie] of e.folien.entries()) {
    const props = { serie: e.serie || 'Sonntags-Ranking', folie, nummer: i + 1, gesamt: e.folien.length };
    const comp = await selectComposition({ serveUrl, id: 'Karussell', inputProps: props, browserExecutable });
    await renderStill({ composition: comp, serveUrl, output: path.join(ziel, `${i + 1}.jpg`), inputProps: props, imageFormat: 'jpeg', jpegQuality: 92, browserExecutable });
    console.log('Folie', e.id, i + 1);
  }
}
fs.appendFileSync(process.env.GITHUB_OUTPUT || '/dev/null', `fertig=ja\nids=${eintraege.map((e) => e.id).join(' ')}\n`);
