// Ranglisten-Ablauf (seit 27.12.2026, Deniz: „Es muss ungefähr so ablaufen“): oben läuft die Rangliste mit und füllt sich,
// jeder Platz startet mit einer großen Zahl, hat eine eigene Farbe, ein Bildmotiv und eine steigende Anzeige,
// Platz 1 bleibt bis zur Auflösung geheim. Aktiv nur, wenn der Bank-Eintrag das Feld `rangliste` hat.
// Motive: Fluent Emoji (Microsoft, MIT), liegen als SVG in public/motive (Herkunft in QUELLE.md).
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SANS, SERIF } from './fonts';

const TEXT = '#F5F1EA';
const LINKS = 120;
const BREITE = 820;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

// Figur je Sternzeichen
export const FIGUR: Record<string, string> = {
  Widder: 'ram', Stier: 'ox', Zwillinge: 'performing-arts', Krebs: 'crab', Löwe: 'lion', Jungfrau: 'princess', Waage: 'balance-scale',
  Skorpion: 'scorpion', Schütze: 'bow-and-arrow', Steinbock: 'goat', Wassermann: 'alien', Fische: 'tropical-fish',
};
// Farbe je Platz (1 = Gold)
const FARBEN = ['#FFC857', '#FF7A5C', '#5BE49B', '#4FD1E0', '#FF7FB0', '#A493FF'];
export const platzFarbe = (nr = 1) => FARBEN[(nr - 1) % FARBEN.length];

export interface PlatzDaten {
  nr: number;
  titel: string;
  partner?: string;
  text: string;
  geheim?: boolean; // Name noch verdeckt
  motiv?: string[]; // Dateinamen aus public/motive ohne .svg
  pegel?: { name: string; von: number; bis: number };
  tafel?: number; // Unterkante der Namensliste (nur mit Überschrift), Bild und Text rücken darunter
  vorlauf?: number; // Anteil der Szene, bis der Text gesprochen wird (davor kommt der Name)
}

const Motiv: React.FC<{ name: string; groesse: number; style?: React.CSSProperties }> = ({ name, groesse, style }) => (
  <Img src={staticFile(`motive/${name}.svg`)} style={{ width: groesse, height: groesse, filter: 'drop-shadow(0 18px 30px rgba(0,0,0,0.45))', ...style }} />
);

// Leiste oben: ein Feld je Platz, von hinten nach vorn. `ab` = Bild, ab dem das Zeichen sichtbar ist, `an` = Beginn des Platzes.
export const Leiste: React.FC<{ felder: { nr: number; namen: string[]; an: number; ab: number }[] }> = ({ felder }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const luecke = 12;
  const b = (BREITE - luecke * (felder.length - 1)) / felder.length;
  const aktiv = felder.filter((x) => f >= x.an).pop();
  return (
    <div style={{ position: 'absolute', left: LINKS, top: 250, width: BREITE, display: 'flex', gap: luecke }}>
      {felder.map((x) => {
        const offen = f >= x.ab;
        const jetzt = aktiv?.nr === x.nr;
        const s = spring({ frame: f - x.ab, fps, config: { damping: 11, stiffness: 180 } });
        const farbe = platzFarbe(x.nr);
        return (
          <div key={x.nr} style={{ width: b, height: 92, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, background: jetzt ? `${farbe}38` : 'rgba(255,255,255,0.07)', border: `3px solid ${jetzt ? farbe : offen ? `${farbe}80` : 'rgba(255,255,255,0.18)'}` }}>
            <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: jetzt || offen ? farbe : 'rgba(245,241,234,0.6)' }}>{x.nr}</span>
            {offen ? (
              x.namen.map((n) => <Motiv key={n} name={FIGUR[n]} groesse={56} style={{ transform: `scale(${s})`, filter: undefined }} />)
            ) : (
              <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 42, width: 40, textAlign: 'center', color: 'rgba(245,241,234,0.45)' }}>?</span>
            )}
          </div>
        );
      })}
    </div>
  );
};

// Tafel (seit 28.12.2026, zweites TikTok-Vorbild von Deniz): Thema als feste Überschrift, darunter die Liste mit Namen.
// Sie steht von Platz 5 bis zum Schluss an derselben Stelle und füllt sich von unten nach oben.
const ZEILE = 82;
const ABSTAND = 12;
const TAFEL_AB = 346;
export const tafelEnde = (n: number) => TAFEL_AB + n * (ZEILE + ABSTAND);
export const Tafel: React.FC<{ thema: string; felder: { nr: number; namen: string[]; an: number; ab: number }[]; ab: number }> = ({ thema, felder, ab }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < ab) return null;
  const aktiv = felder.filter((x) => f >= x.an).pop();
  const laenge = thema.replace(/\*/g, '').length;
  return (
    <div style={{ position: 'absolute', left: LINKS, top: 250, width: BREITE }}>
      <div style={{ height: TAFEL_AB - 250, fontFamily: SANS, fontWeight: 800, fontSize: laenge > 21 ? 60 : 68, lineHeight: 1.1, letterSpacing: '-0.035em', color: TEXT, whiteSpace: 'nowrap' }}>
        {thema.split('*').map((t, i) => <span key={i} style={i % 2 ? { color: '#FF7A5C' } : undefined}>{t}</span>)}
      </div>
      {[...felder].sort((a, b) => a.nr - b.nr).map((x) => {
        const offen = f >= x.ab;
        const jetzt = aktiv?.nr === x.nr;
        const farbe = platzFarbe(x.nr);
        const s = spring({ frame: f - x.ab, fps, config: { damping: 14, stiffness: 180 } });
        return (
          <div key={x.nr} style={{ height: ZEILE, marginBottom: ABSTAND, display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ width: ZEILE, height: ZEILE, flexShrink: 0, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 50, background: jetzt || offen ? farbe : 'rgba(255,255,255,0.14)', color: jetzt || offen ? '#09090D' : 'rgba(245,241,234,0.7)' }}>{x.nr}</span>
            {offen ? (
              <span style={{ height: ZEILE, boxSizing: 'border-box', borderRadius: 20, padding: '0 26px 0 24px', display: 'flex', alignItems: 'center', gap: 16, fontFamily: SANS, fontWeight: 800, fontSize: x.namen.length > 1 ? 46 : 54, letterSpacing: '-0.03em', whiteSpace: 'nowrap', color: jetzt ? farbe : TEXT, background: jetzt ? `${farbe}30` : 'rgba(255,255,255,0.08)', opacity: Math.min(1, s * 1.6) }}>
                {x.namen.join(' & ')}
                {x.namen.map((n) => <Motiv key={n} name={FIGUR[n]} groesse={54} style={{ transform: `scale(${s})`, filter: undefined }} />)}
              </span>
            ) : jetzt || x.nr === 1 ? (
              <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 54, color: jetzt ? farbe : 'rgba(245,241,234,0.4)' }}>???</span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

// Text im Sprechtakt: Wörter erscheinen nacheinander, das aktuelle leuchtet in der Platzfarbe
const TaktText: React.FC<{ text: string; ab: number; bis: number; farbe: string; groesse: number; kursiv?: boolean }> = ({ text, ab, bis, farbe, groesse, kursiv }) => {
  const f = useCurrentFrame();
  const woerter = text.split(/\s+/);
  const summe = text.length + 1;
  let davor = 0;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: '0.25em', fontFamily: kursiv ? SERIF : SANS, fontStyle: kursiv ? 'italic' : undefined, fontWeight: kursiv ? 400 : 800, fontSize: groesse, lineHeight: 1.06, letterSpacing: kursiv ? '-0.01em' : '-0.035em' }}>
      {woerter.map((w, i) => {
        const start = ab + (davor / summe) * (bis - ab);
        davor += w.length + 1;
        const ende = ab + (davor / summe) * (bis - ab);
        const k = interpolate(f, [start - 3, start + 4], [0, 1], { ...clamp, easing: ease });
        const an = f >= start - 1 && f < ende - 1;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 26}px)`, color: kursiv || an ? farbe : TEXT }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Pegel: React.FC<{ pegel: NonNullable<PlatzDaten['pegel']>; farbe: string; geheim?: boolean }> = ({ pegel, farbe, geheim }) => {
  const f = useCurrentFrame();
  const wert = interpolate(f, [8, 34], [pegel.von, pegel.bis], { ...clamp, easing: ease });
  return (
    <div style={{ position: 'absolute', left: LINKS, top: 1396, width: BREITE }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: SANS, fontWeight: 700, fontSize: 38, color: TEXT, marginBottom: 14 }}>
        <span>{pegel.name}</span>
        <span style={{ color: farbe }}>{geheim ? '???' : Math.round(wert)} %</span>
      </div>
      <div style={{ height: 24, borderRadius: 12, background: 'rgba(255,255,255,0.13)', overflow: 'hidden' }}>
        <div style={{ width: `${wert}%`, height: '100%', borderRadius: 12, background: farbe }} />
      </div>
    </div>
  );
};

// Bildmotiv unter dem Hook-Satz, steht ab Bild 0 (Titelbild, Loop)
export const HookMotiv: React.FC<{ namen: string[] }> = ({ namen }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: LINKS, top: 1190, width: BREITE, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
      {namen.map((n, i) => (
        <Motiv key={n} name={n} groesse={i ? 170 : 330} style={{ transform: `translateY(${Math.sin(f / 11 + i * 2) * (i ? 14 : 5)}px) rotate(${Math.sin(f / 17 + i) * (i ? 6 : 1.5)}deg)` }} />
      ))}
    </div>
  );
};

export const PlatzSzene: React.FC<{ b: PlatzDaten; dauer: number; aufloesung?: boolean }> = ({ b, dauer, aufloesung }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const farbe = platzFarbe(b.nr);
  const namen = b.partner ? [b.titel, b.partner] : [b.titel];
  const s = spring({ frame: f - (aufloesung ? 0 : 5), fps, config: { damping: 12, stiffness: 150 } });
  const textAb = Math.round(dauer * (b.vorlauf ?? 0.2));
  const requisit = spring({ frame: f - textAb - 4, fps, config: { damping: 10, stiffness: 150 } });
  const wippen = Math.sin(f / 9) * 9;
  const schwung = Math.sin(f / 13) * 4;
  const zahl = interpolate(f, [0, 8], [2.1, 1], { ...clamp, easing: ease });
  const zahlWeg = interpolate(f, [8, 14], [1, 0], clamp);
  const motive = b.motiv ?? [];
  const t = b.tafel; // gesetzt = Namensliste steht oben, darunter bleibt Platz bis zur Anzeige bei 1396
  const figur = (n: string, g: number) => <Motiv key={n} name={FIGUR[n]} groesse={g} style={{ transform: `scale(${s}) translateY(${wippen}px) rotate(${schwung}deg)` }} />;
  return (
    <>
      <AbsoluteFill style={{ inset: -80, width: 'auto', height: 'auto', background: `radial-gradient(ellipse 90% 60% at 50% 44%, ${farbe}${b.nr === 1 ? '30' : '52'} 0%, ${farbe}12 60%, transparent 100%)` }} />
      {aufloesung ? (
        <>
          <div style={{ position: 'absolute', left: LINKS, top: t ? t + 10 : 480, width: BREITE, height: t ? 300 : 500, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
            {namen.map((n) => figur(n, t ? 290 : namen.length > 1 ? 390 : 480))}
          </div>
          <div style={{ position: 'absolute', left: LINKS, top: t ? t + 325 : 1030, width: BREITE, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: namen.length > 1 ? (t ? 110 : 136) : t ? 170 : 200, lineHeight: 1.02, color: farbe, textShadow: `0 0 60px ${farbe}66`, transform: `scale(${1.25 - 0.25 * s})` }}>
            {namen.length > 1 ? <>{namen[0]}<br />&amp; {namen[1]}</> : namen[0]}
          </div>
        </>
      ) : (
        <>
          {t ? null : <div style={{ position: 'absolute', left: LINKS, top: 400, width: BREITE, display: 'flex', alignItems: 'center', gap: 30, opacity: Math.min(1, s * 1.4), transform: `translateX(${(1 - s) * -60}px)` }}>
            <span style={{ width: 132, height: 132, borderRadius: '50%', background: farbe, color: '#09090D', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 92, flexShrink: 0 }}>{b.nr}</span>
            <span style={{ fontFamily: SERIF, fontStyle: 'italic', color: TEXT, lineHeight: 1, fontSize: b.geheim ? 150 : namen.length > 1 ? 96 : 140 }}>
              {b.geheim ? '???' : namen.length > 1 ? <>{namen[0]}<br /><span style={{ color: farbe }}>&amp;</span> {namen[1]}</> : namen[0]}
            </span>
          </div>}
          <div style={{ position: 'absolute', left: LINKS, top: t ? t + 14 : 620, width: BREITE, height: t ? 1066 - t : 400, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
            {b.geheim ? (
              <div style={{ width: t ? 230 : 330, height: t ? 230 : 330, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: t ? 230 : 330, lineHeight: 1, color: farbe, transform: `scale(${s}) rotate(${schwung * 1.5}deg)`, textShadow: `0 0 70px ${farbe}88` }}>?</div>
            ) : (
              namen.map((n) => figur(n, namen.length > 1 ? (motive.length ? (t ? 215 : 270) : 370) : t ? 235 : 370))
            )}
            {motive.map((m, i) => (
              <Motiv key={m} name={m} groesse={t ? 175 : namen.length > 1 || motive.length > 1 ? 210 : 290} style={{ transform: `scale(${requisit}) translateY(${-wippen * (i ? 0.6 : 1)}px) rotate(${-schwung * 1.4}deg)` }} />
            ))}
          </div>
          <div style={{ position: 'absolute', left: LINKS, top: 1080, width: BREITE }}>
            <TaktText text={b.text} ab={textAb} bis={dauer - 5} farbe={farbe} groesse={b.text.length > 48 ? 78 : t ? 84 : 88} />
          </div>
          <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: t ? 0 : zahlWeg }}>
            <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 900, lineHeight: 1, letterSpacing: '-0.06em', color: farbe, transform: `translateY(-80px) scale(${zahl})` }}>{b.nr}</span>
          </AbsoluteFill>
        </>
      )}
      {b.pegel ? <Pegel pegel={b.pegel} farbe={farbe} geheim={b.geheim} /> : null}
    </>
  );
};
