// Schalter zwischen altem Weg (n8n) und neuem Weg (GitHub -> ElevenLabs/Buffer).
// betrieb.json, Feld direkt_ab: null = alles läuft über n8n. Ein Datum (JJJJ-MM-TT) = ab diesem Posttag
// plant nur noch reel-direkt.yml, der alte Ablauf beendet sich. So kann kein Tag doppelt gepostet werden.
import fs from 'node:fs';

export const betrieb = () => JSON.parse(fs.readFileSync('betrieb.json', 'utf8'));
export const berlinTag = (d = new Date()) => d.toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' });
export const plusTage = (tag, n) => new Date(Date.parse(tag + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const direktFuer = (tag, b = betrieb()) => {
  if (!b.direkt_ab) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.direkt_ab)) throw new Error('betrieb.json: direkt_ab muss JJJJ-MM-TT oder null sein');
  return tag >= b.direkt_ab;
};
// 19:00 Berliner Zeit als UTC-Zeitpunkt, Sommer- und Winterzeit inklusive
export function berlinZeit(tag, uhr) {
  for (const versatz of ['+01:00', '+02:00']) {
    const d = new Date(`${tag}T${uhr}:00${versatz}`);
    if (d.toLocaleString('sv-SE', { timeZone: 'Europe/Berlin' }).slice(0, 16) === `${tag} ${uhr}`) return d.toISOString();
  }
  throw new Error('Ungültige Zeit: ' + tag + ' ' + uhr);
}
