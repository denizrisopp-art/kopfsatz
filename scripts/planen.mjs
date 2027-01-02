// Neuer Weg ohne n8n. Drei Befehle, aufgerufen von .github/workflows/reel-direkt.yml:
//   faellig            welcher Eintrag muss gebaut werden (heute oder morgen, nur ab betrieb.json direkt_ab)
//   reel <id> <url>    fertiges Reel in Buffer planen: Instagram und TikTok, 19:00 Berlin, danach Bank auf „eingeplant“
//   karussell          nächstes Sonntags-Karussell in Buffer planen, nur Instagram, 19:05
//   verbindung         nur lesen: sind beide Kanäle in Buffer verbunden, wie viele Plätze sind frei
// Verpasstes wird nie nachgepostet. Vor jedem Planen wird in Buffer geprüft, ob der Platz schon belegt ist.
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { berlinTag, berlinZeit, betrieb, direktFuer, plusTage } from './betrieb.mjs';

const ORG = '6b1c76d988fe7867abe6e6ef';
const TIKTOK = '6b1c77655ead0a865d9df8fe';
const GRENZE = 10; // Buffer Free: höchstens 10 geplante Posts je Kanal
const REEL_UHR = '19:00';
const KARUSSELL_UHR = '19:05';
const RAW = 'https://raw.githubusercontent.com/denizrisopp-art/kopfsatz';
const BANK = 'bank/zitate.json';
const lies = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const ausgabe = (o) => fs.appendFileSync(process.env.GITHUB_OUTPUT || '/dev/null', Object.entries(o).map(([k, v]) => `${k}=${v}\n`).join(''));

export function faelligerEintrag(bank, jetzt = new Date(), b = betrieb()) {
  const heute = berlinTag(jetzt);
  for (const tag of [heute, plusTage(heute, 1)]) {
    if (!direktFuer(tag, b)) continue;
    // Mindestens 45 Minuten Vorlauf für Rendern und Hochladen, sonst fällt der Tag aus
    if (Date.parse(berlinZeit(tag, REEL_UHR)) - jetzt.getTime() < 45 * 60000) continue;
    const amTag = bank.filter((e) => e.id.startsWith(tag));
    if (amTag.some((e) => e.status === 'eingeplant' || e.status === 'gepostet')) continue;
    const offen = amTag.filter((e) => e.status === 'geprueft');
    if (offen.length > 1) throw new Error(`${tag}: mehrere geprüfte Einträge (${offen.map((e) => e.id).join(', ')}), bitte nur einen lassen`);
    if (offen.length === 1) return { tag, id: offen[0].id };
    throw new Error(`${tag}: kein geprüfter Eintrag in der Bank`);
  }
  return null;
}

async function buffer(query, variables) {
  const schluessel = process.env.BUFFER_API_KEY;
  if (!schluessel) throw new Error('BUFFER_API_KEY fehlt');
  const r = await fetch('https://api.buffer.com', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${schluessel}` },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.errors) throw new Error(`Buffer ${r.status}: ${JSON.stringify(j.errors || j).slice(0, 400)}`);
  return j.data;
}

async function kanaele() {
  const { channels } = await buffer(`query($o: OrganizationId!) { channels(input: { organizationId: $o }) { id name service } }`, { o: ORG });
  const tiktok = channels.find((c) => c.id === TIKTOK);
  const ig = channels.filter((c) => c.service === 'instagram' && c.name.toLowerCase() === 'kopfsatz');
  if (!tiktok) throw new Error('TikTok-Kanal fehlt in Buffer');
  if (ig.length !== 1) throw new Error('Instagram @kopfsatz ist in Buffer nicht verbunden');
  return { tiktok: tiktok.id, instagram: ig[0].id };
}

async function posts(kanal, status) {
  const { posts: p } = await buffer(
    `query($o: OrganizationId!, $k: [ChannelId!], $s: [PostStatus!]) {
      posts(first: 50, input: { organizationId: $o, filter: { channelIds: $k, status: $s }, sort: [{ field: dueAt, direction: desc }] }) { edges { node { id dueAt } } }
    }`,
    { o: ORG, k: [kanal], s: [status] },
  );
  return p.edges.map((e) => e.node);
}

async function plane(name, kanal, dueAt, text, assets, metadata) {
  const geplant = await posts(kanal, 'scheduled');
  const gleich = (p) => p.dueAt && Date.parse(p.dueAt) === Date.parse(dueAt);
  if ([...geplant, ...(await posts(kanal, 'sent'))].some(gleich)) {
    console.log(`${name}: ${dueAt} ist in Buffer schon belegt, nichts geplant`);
    return;
  }
  if (geplant.length >= GRENZE) throw new Error(`${name}: Buffer ist voll (${geplant.length} von ${GRENZE} Plätzen belegt)`);
  const { createPost: r } = await buffer(
    `mutation($i: CreatePostInput!) { createPost(input: $i) { ... on PostActionSuccess { post { id dueAt } } ... on MutationError { message } } }`,
    { i: { channelId: kanal, text, dueAt, mode: 'customScheduled', schedulingType: 'automatic', aiAssisted: true, assets, metadata } },
  );
  if (!r.post) throw new Error(`${name}: ${r.message || 'Buffer hat nicht geplant'}`);
  console.log(`${name}: geplant für ${r.post.dueAt} (${r.post.id})`);
}

const mitTags = (e) => `${e.caption}\n\n${e.hashtags || ''}`.trim().slice(0, 2150);

async function reel(id, url) {
  const bank = lies(BANK);
  const e = bank.find((x) => x.id === id);
  const tag = id.slice(0, 10);
  if (!e || e.status !== 'geprueft') throw new Error('Eintrag nicht geprüft: ' + id);
  if (!direktFuer(tag)) throw new Error(`${tag} gehört noch n8n (betrieb.json)`);
  if (!url.startsWith(RAW + '/')) throw new Error('Unerwartete Video-Adresse');
  const dueAt = berlinZeit(tag, REEL_UHR);
  if (Date.parse(dueAt) < Date.now() + 5 * 60000) throw new Error(`${tag}, ${REEL_UHR} Uhr ist zu knapp oder vorbei, wird nicht nachgepostet`);
  const k = await kanaele();
  const video = [{ video: { url } }];
  await plane('Instagram', k.instagram, dueAt, mitTags(e), video, { instagram: { type: 'reel', shouldShareToFeed: true } });
  await plane('TikTok', k.tiktok, dueAt, (e.caption_tiktok || mitTags(e)).trim(), video, { tiktok: { isAiGenerated: true } });
  e.status = 'eingeplant';
  e.eingeplant_am = tag;
  e.weg = 'buffer';
  fs.writeFileSync(BANK, JSON.stringify(bank, null, 1) + '\n');
}

async function karussell() {
  const heute = berlinTag();
  const tag = Array.from({ length: 4 }, (_, i) => plusTage(heute, i)).find((t) => fs.existsSync(`karussell/${t}.json`) && direktFuer(t));
  if (!tag) return console.log('Kein Karussell in den nächsten Tagen');
  const datei = `karussell/${tag}.json`;
  const e = lies(datei);
  const dueAt = berlinZeit(tag, KARUSSELL_UHR);
  if (e.status !== 'geprueft' || Date.parse(dueAt) < Date.now() + 5 * 60000) return console.log(`Karussell ${tag}: Status ${e.status}, nichts zu tun`);
  const sha = execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim();
  const bilder = e.folien.map((_, i) => `karussell/${tag}/${i + 1}.jpg`);
  const fehlt = bilder.find((f) => !fs.existsSync(f));
  if (fehlt) throw new Error('Karussell-Folie fehlt: ' + fehlt);
  const k = await kanaele();
  await plane('Karussell Instagram', k.instagram, dueAt, mitTags(e), bilder.map((f) => ({ image: { url: `${RAW}/${sha}/${f}` } })), { instagram: { type: 'post', shouldShareToFeed: true } });
  // Status weg von „geprueft“: das alte n8n-Karussell postet nur geprüfte, also kein zweiter Post
  e.status = 'eingeplant';
  fs.writeFileSync(datei, JSON.stringify(e, null, 1) + '\n');
}

async function verbindung() {
  const k = await kanaele();
  for (const [name, id] of Object.entries(k)) console.log(`${name}: verbunden, ${(await posts(id, 'scheduled')).length} von ${GRENZE} Plätzen belegt`);
}

const [, skript, befehl, ...rest] = process.argv;
if (skript?.endsWith('planen.mjs')) {
  if (befehl === 'faellig') {
    const f = faelligerEintrag(lies(BANK));
    console.log(f ? `Fällig: ${f.id}` : 'Nichts fällig');
    ausgabe({ id: f?.id || '' });
  } else if (befehl === 'reel') await reel(...rest);
  else if (befehl === 'karussell') await karussell();
  else if (befehl === 'verbindung') await verbindung();
  else throw new Error('Befehl fehlt: faellig, reel, karussell oder verbindung');
}
