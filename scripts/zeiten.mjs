// Satzzeiten für längere Aufnahmen: wählt Satzgrenzen so, dass Satzlänge und Pausenlänge zusammen am besten passen.
import { findePausen } from './stimme.mjs';

const laenge = (s) => s.replace(/2027/g, 'zweitausendsiebenundzwanzig').replace(/[^\p{L}]/gu, '').length + 1.5;

export function findeSatzzeiten(pcm, text) {
  const saetze = text.split(/(?<=[.!?])\s+/);
  const { pausen: alle, dauer } = findePausen(pcm, 0.06);
  const anfang = alle[0]?.[0] === 0 ? alle[0][1] : 0;
  const letzte = alle.at(-1);
  const schluss = letzte && letzte[1] >= dauer - 0.02 ? letzte[0] : dauer;
  const g = alle.filter(([v, b]) => v > anfang && b < schluss);
  const L = saetze.map(laenge);
  const doppelpunkt = saetze.map((s) => s.includes(': '));
  const stille = (a, b) => g.reduce((s, [v, e]) => s + (v >= a && e <= b ? e - v : 0), 0);
  const punkte = [[anfang, anfang], ...g, [schluss, schluss]];
  const tempo = L.reduce((a, b) => a + b, 0) / (schluss - anfang - stille(anfang, schluss));
  const n = punkte.length;
  let best = Array(n).fill(Infinity); best[0] = 0;
  const weg = [];
  for (let k = 0; k < L.length; k++) {
    const neu = Array(n).fill(Infinity), von = Array(n).fill(-1);
    for (let j = 1; j < n; j++) {
      if ((k === L.length - 1) !== (j === n - 1)) continue;
      for (let i = 0; i < j; i++) {
        if (best[i] === Infinity) continue;
        const a = punkte[i][1], b = punkte[j][0], sp = b - a - stille(a, b);
        if (sp <= 0.05) continue;
        const soll = L[k] / tempo;
        // Abweichung von der erwarteten Dauer, lange Pausen sind bessere Grenzen, lange Pausen mitten im Satz kosten
        // Nach einem Doppelpunkt macht Mark immer eine Pause: fehlt sie im Abschnitt, stimmt die Zuordnung nicht (Zwillinge, 01.01.2027)
        const ohnePause = doppelpunkt[k] && !g.some(([v, e]) => v > a && e < b && e - v >= 0.25) ? 4 : 0;
        const kosten = 6 * Math.log(sp / soll) ** 2 + 4 * (sp - soll) ** 2 - 2.5 * Math.min(0.6, punkte[j][1] - punkte[j][0]) + ohnePause;
        if (best[i] + kosten < neu[j]) { neu[j] = best[i] + kosten; von[j] = i; }
      }
    }
    weg.push(von); best = neu;
  }
  const idx = [n - 1];
  for (let k = L.length - 1; k >= 0; k--) idx.unshift(weg[k][idx[0]]);
  return saetze.map((s, k) => ({ satz: s, von: punkte[idx[k]][1], bis: punkte[idx[k + 1]][0], tempo: L[k] / (punkte[idx[k + 1]][0] - punkte[idx[k]][1] - stille(punkte[idx[k]][1], punkte[idx[k + 1]][0])), pausenDrin: g.filter(([v, e]) => v >= punkte[idx[k]][1] && e <= punkte[idx[k + 1]][0]) }));
}
