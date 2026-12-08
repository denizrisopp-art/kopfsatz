// Karussell (seit 08.12., erster Post So 20.12.): eine Folie 1080 x 1350 (4:5) pro Standbild.
// Gleicher Grund, gleiche Schriften und Farben wie Reel und Titelbild, damit das Raster wie aus einem Guss wirkt.
// Folienarten: hook (Gedanke groß, darunter Titel und Frage), platz (Platz n, Sternzeichen, ein konkreter Satz), ende (Kommentar-Frage, Teilen, Follow-Grund).
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { SANS, SERIF } from './fonts';
import { C, Marke } from './Kopfsatz';

export const K_BREITE = 1080;
export const K_HOEHE = 1350;
const GOLD = C.teilweise;
const TEXTBREITE = 900;

export type Folie =
  | { art: 'hook'; gedanke: string; titel: string; frage: string }
  | { art: 'platz'; platz: number; zeichen: string; symbol?: string; satz: string }
  | { art: 'ende'; frage: string; teilen: string; naechstes?: string };

export interface KarussellProps {
  serie: string;
  folie: Folie;
  nummer: number;
  gesamt: number;
}

const STERNE = Array.from({ length: 60 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin(i * 23.17 + n * 51.3) * 43758.5453;
    return x - Math.floor(x);
  };
  return { x: r(1) * K_BREITE, y: r(2) * K_HOEHE, g: 1.5 + r(3) * 3.4, a: 0.25 + r(4) * 0.6 };
});

// Grund wie Titelbild; Farbflecken je Folie leicht verschoben, damit beim Wischen Bewegung entsteht
const Grund: React.FC<{ n: number }> = ({ n }) => {
  const dx = (n - 1) * 90;
  const blob = (x: number, y: number, r: number, farbe: string, a: number) => (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, ${farbe} 0%, transparent 68%)`, opacity: a }} />
  );
  return (
    <AbsoluteFill style={{ backgroundColor: C.grund, overflow: 'hidden' }}>
      {blob(240 - dx, 380, 640, C.tief, 0.55)}
      {blob(880 - dx / 2, 960, 680, '#2A1C8F', 0.6)}
      {blob(760 + dx / 3, 260, 460, C.koralle, 0.14)}
      {blob(220 + dx / 2, 1200, 520, '#1B2B7A', 0.5)}
      {STERNE.map((s, i) => (
        <div key={i} style={{ position: 'absolute', left: (s.x - dx * 0.4 + K_BREITE) % K_BREITE, top: s.y, width: s.g, height: s.g, borderRadius: '50%', background: i % 5 === 0 ? GOLD : C.text, opacity: s.a, boxShadow: s.g > 3.8 ? `0 0 ${s.g * 3}px rgba(255,236,200,0.7)` : undefined }} />
      ))}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 120% 85% at 50% 50%, transparent 55%, rgba(0,0,0,0.6) 100%)' }} />
    </AbsoluteFill>
  );
};

// Text mit *Hervorhebung* (wie Titelbild)
const zerlege = (s: string) =>
  s
    .split('*')
    .flatMap((teil, i) => teil.split(/\s+/).filter(Boolean).map((w) => ({ w, hl: i % 2 === 1 })))
    .reduce<{ w: string; hl: boolean }[]>((acc, x) => {
      if (acc.length && /^[.,:;!?…]+$/.test(x.w)) acc[acc.length - 1] = { ...acc[acc.length - 1], w: acc[acc.length - 1].w + x.w };
      else acc.push(x);
      return acc;
    }, []);

const groesse = (text: string, max: number, hoehe: number) => {
  const rein = text.replace(/\*/g, '');
  const laengstes = Math.max(...rein.split(/\s+/).map((w) => w.length));
  let fs = Math.min(max, Math.floor(TEXTBREITE / (laengstes * 0.64)));
  while (fs > 56 && Math.ceil((rein.length * 0.6 * fs) / TEXTBREITE) * fs * 1.08 > hoehe) fs -= 4;
  return fs;
};

const Gross: React.FC<{ text: string; max: number; hoehe: number }> = ({ text, max, hoehe }) => {
  const fs = groesse(text, max, hoehe);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: '0.24em', width: TEXTBREITE, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: fs, lineHeight: 1.06, letterSpacing: '-0.035em', color: C.text, textShadow: '0 6px 40px rgba(0,0,0,0.45)' }}>
      {zerlege(text).map((x, i) => (
        <span key={i} style={x.hl ? { color: C.akzent, fontFamily: SERIF, fontWeight: 400, fontStyle: 'italic', letterSpacing: '-0.01em', fontSize: fs * 1.12 } : undefined}>
          {x.w}
        </span>
      ))}
    </div>
  );
};

const Etikett: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 16, padding: '14px 28px', borderRadius: 999, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,200,87,0.45)', fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.text }}>
    <span style={{ width: 14, height: 14, borderRadius: 7, background: GOLD, boxShadow: `0 0 18px ${GOLD}` }} />
    {text}
  </div>
);

const Linie = () => <div style={{ height: 8, width: 260, borderRadius: 4, background: `linear-gradient(90deg, ${C.akzent}, ${C.koralle})` }} />;

const Leise: React.FC<{ text: string; gross?: number; farbe?: string }> = ({ text, gross = 44, farbe = C.leise }) => (
  <div style={{ width: TEXTBREITE, textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: gross, lineHeight: 1.25, letterSpacing: '-0.01em', color: farbe }}>{text}</div>
);

// Fußzeile: Marke links, Seitenzähler und Wisch-Hinweis rechts
const Fuss: React.FC<{ nummer: number; gesamt: number }> = ({ nummer, gesamt }) => (
  <div style={{ position: 'absolute', left: 80, right: 80, bottom: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
    <Marke gross={44} />
    <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: '0.1em', color: C.leise }}>
      <div style={{ display: 'flex', gap: 10 }}>
        {Array.from({ length: gesamt }, (_, i) => (
          <span key={i} style={{ width: i + 1 === nummer ? 34 : 12, height: 12, borderRadius: 6, background: i + 1 === nummer ? GOLD : 'rgba(245,241,234,0.3)' }} />
        ))}
      </div>
      {nummer < gesamt ? <span style={{ color: C.text }}>→</span> : null}
    </div>
  </div>
);

export const Karussell: React.FC<KarussellProps> = ({ serie, folie, nummer, gesamt }) => (
  <AbsoluteFill>
    <Grund n={nummer} />
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', padding: '120px 90px 200px', gap: 48 }}>
      {folie.art === 'hook' ? (
        <>
          <Etikett text={serie} />
          <Gross text={folie.gedanke} max={120} hoehe={560} />
          <Linie />
          <Leise text={folie.titel} gross={50} farbe={C.text} />
          <Leise text={folie.frage} gross={42} farbe={GOLD} />
        </>
      ) : folie.art === 'platz' ? (
        <>
          <Etikett text={`Platz ${folie.platz}`} />
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 24, fontFamily: SERIF, fontStyle: 'italic', fontSize: 150, lineHeight: 1, color: C.akzent, textShadow: '0 6px 40px rgba(0,0,0,0.45)' }}>
            {folie.symbol ? <span style={{ fontFamily: SANS, fontStyle: 'normal', fontSize: 110, color: GOLD }}>{folie.symbol}</span> : null}
            {folie.zeichen}
          </div>
          <Linie />
          <Gross text={folie.satz} max={88} hoehe={460} />
        </>
      ) : (
        <>
          <Etikett text="Und du?" />
          <Gross text={folie.frage} max={100} hoehe={440} />
          <Linie />
          <Leise text={folie.teilen} gross={48} farbe={C.text} />
          {folie.naechstes ? <Leise text={folie.naechstes} gross={36} farbe={GOLD} /> : null}
        </>
      )}
    </AbsoluteFill>
    <Fuss nummer={nummer} gesamt={gesamt} />
  </AbsoluteFill>
);
