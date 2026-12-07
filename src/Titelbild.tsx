// Titelbild (seit 05.12.): Standbild 1080 x 1920 für cover_url beim Hochladen.
// Alles Wichtige liegt im mittleren 3:4-Ausschnitt (y 240 bis 1680), den das Profilraster zeigt.
// Hook groß und mittig, darüber das Serien-Etikett, darunter die Marke. Gleicher Grund wie im Reel.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { SANS, SERIF } from './fonts';
import { C, Marke } from './Kopfsatz';

export interface TitelbildProps {
  serie: string;
  hook: string;
  karte?: { art: 'zeichen' | 'drei' | 'mond'; titel: string; unter?: string; zeilen?: string[]; phase?: number };
  // seit 08.12. (Meta-Analyse „Profil-Raster lesbar machen“): einheitlich großes Sternzeichen plus kurzer Hook
  gross?: string; // z. B. „Krebs“, „3 Sternzeichen“, „Neumond“
  kurz?: string; // kurzer Hook mit *Hervorhebung*, z. B. „„Mir geht's gut. Frag bitte *nochmal*.““
}

const GOLD = C.teilweise;
const BREITE = 920;

const STERNE = Array.from({ length: 80 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin(i * 17.31 + n * 61.7) * 43758.5453;
    return x - Math.floor(x);
  };
  return { x: r(1) * 1080, y: r(2) * 1920, g: 1.5 + r(3) * 3.4, a: 0.25 + r(4) * 0.6 };
});

const Grund: React.FC = () => {
  const blob = (x: number, y: number, r: number, farbe: string, a: number) => (
    <div
      style={{
        position: 'absolute',
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: '50%',
        background: `radial-gradient(circle, ${farbe} 0%, transparent 68%)`,
        opacity: a,
      }}
    />
  );
  return (
    <AbsoluteFill style={{ backgroundColor: C.grund, overflow: 'hidden' }}>
      {blob(240, 520, 720, C.tief, 0.55)}
      {blob(880, 1300, 760, '#2A1C8F', 0.6)}
      {blob(780, 420, 520, C.koralle, 0.14)}
      {blob(260, 1560, 600, '#1B2B7A', 0.5)}
      {STERNE.map((s, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: s.x,
            top: s.y,
            width: s.g,
            height: s.g,
            borderRadius: '50%',
            background: i % 5 === 0 ? GOLD : C.text,
            opacity: s.a,
            boxShadow: s.g > 3.8 ? `0 0 ${s.g * 3}px rgba(255,236,200,0.7)` : undefined,
          }}
        />
      ))}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 120% 85% at 50% 50%, transparent 55%, rgba(0,0,0,0.6) 100%)' }} />
    </AbsoluteFill>
  );
};

// Text mit *Hervorhebung*, Satzzeichen danach hängen am Wort
const zerlege = (s: string) =>
  s
    .split('*')
    .flatMap((teil, i) => teil.split(/\s+/).filter(Boolean).map((w) => ({ w, hl: i % 2 === 1 })))
    .reduce<{ w: string; hl: boolean }[]>((acc, x) => {
      if (acc.length && /^[.,:;!?…“”"«»]+$/.test(x.w)) acc[acc.length - 1] = { ...acc[acc.length - 1], w: acc[acc.length - 1].w + x.w };
      else acc.push(x);
      return acc;
    }, []);

// Schriftgröße grob nach längstem Wort und Gesamtlänge (Geist 800: etwa 0,6 em je Zeichen)
const groesse = (hook: string) => {
  const rein = hook.replace(/\*/g, '');
  const laengstes = Math.max(...rein.split(/\s+/).map((w) => w.length));
  let fs = Math.min(150, Math.floor(BREITE / (laengstes * 0.64)));
  while (fs > 80 && Math.ceil((rein.length * 0.6 * fs) / BREITE) * fs * 1.06 > 820) fs -= 4;
  return fs;
};

const Mondscheibe: React.FC<{ phase: number }> = ({ phase }) => {
  const d = 150;
  const ver = d * Math.min(1, Math.max(0, phase * 2));
  return (
    <div style={{ position: 'relative', width: d, height: d, borderRadius: '50%', overflow: 'hidden', background: '#F4E9C8', boxShadow: '0 0 60px rgba(255,214,140,0.35)' }}>
      <div style={{ position: 'absolute', top: 0, left: ver, width: d, height: d, borderRadius: '50%', background: '#15132A', boxShadow: 'inset 0 0 0 3px rgba(255,236,200,0.35)' }} />
    </div>
  );
};

// Großes Wort: Serif kursiv, so groß wie die Breite erlaubt (Instrument Serif: etwa 0,46 em je Zeichen)
const grossSchrift = (t: string) => Math.max(120, Math.min(250, Math.floor(BREITE / (t.length * 0.47))));
// Kurzer Hook: höchstens 3 Zeilen in 920 px
const kurzSchrift = (t: string) => {
  const rein = t.replace(/\*/g, '');
  const laengstes = Math.max(...rein.split(/\s+/).map((w) => w.length));
  let fs = Math.min(92, Math.floor(BREITE / (laengstes * 0.62)));
  while (fs > 56 && Math.ceil((rein.length * 0.58 * fs) / BREITE) > 3) fs -= 4;
  return fs;
};

// Einheitliches Titelbild im Serien-Look: Etikett, großes Zeichen, kurzer Hook, Marke. Alles im mittleren 3:4-Ausschnitt.
const TitelbildSerie: React.FC<TitelbildProps> = ({ serie, karte, gross, kurz }) => {
  const g = gross || '';
  const k = kurz || '';
  const fsG = grossSchrift(g);
  const fsK = kurzSchrift(k);
  const unter = karte?.art === 'zeichen' ? karte.unter : karte?.art === 'mond' ? karte.unter : '';
  // „Der Kopfsatz von Krebs“ + großes „Krebs“ liest sich als „Der Kopfsatz von / Krebs“
  const etikett = g && serie.endsWith(' ' + g) ? serie.slice(0, -g.length).trim() : serie;
  return (
    <AbsoluteFill>
      <Grund />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', padding: '300px 80px 380px', gap: 40 }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 18,
            padding: '16px 30px',
            borderRadius: 999,
            background: 'rgba(255,255,255,0.07)',
            border: `1px solid rgba(255,200,87,0.45)`,
            fontFamily: SANS,
            fontWeight: 600,
            fontSize: serie.length > 24 ? 30 : 34,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: C.text,
          }}
        >
          <span style={{ width: 16, height: 16, borderRadius: 8, background: GOLD, boxShadow: `0 0 18px ${GOLD}` }} />
          {etikett}
        </div>
        {karte?.art === 'mond' ? <Mondscheibe phase={karte.phase ?? 0} /> : null}
        <div
          style={{
            width: BREITE,
            textAlign: 'center',
            fontFamily: SERIF,
            fontStyle: 'italic',
            fontSize: fsG,
            lineHeight: 0.95,
            letterSpacing: '-0.02em',
            color: GOLD,
            textShadow: `0 0 60px ${GOLD}40, 0 8px 40px rgba(0,0,0,0.5)`,
          }}
        >
          {g}
        </div>
        {unter ? (
          <div style={{ marginTop: -8, fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: '0.08em', color: C.leise, textTransform: 'uppercase' }}>{unter}</div>
        ) : null}
        <div style={{ height: 8, width: 260, borderRadius: 4, background: `linear-gradient(90deg, ${C.akzent}, ${C.koralle})` }} />
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            columnGap: '0.24em',
            width: BREITE,
            textAlign: 'center',
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: fsK,
            lineHeight: 1.06,
            letterSpacing: '-0.03em',
            color: C.text,
            textShadow: '0 6px 40px rgba(0,0,0,0.45)',
          }}
        >
          {zerlege(k).map((x, i) => (
            <span
              key={i}
              style={x.hl ? { color: C.akzent, fontFamily: SERIF, fontWeight: 400, fontStyle: 'italic', letterSpacing: '-0.01em', fontSize: fsK * 1.12 } : undefined}
            >
              {x.w}
            </span>
          ))}
        </div>
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1560, display: 'flex', justifyContent: 'center' }}>
        <Marke gross={52} />
      </div>
    </AbsoluteFill>
  );
};

export const Titelbild: React.FC<TitelbildProps> = (props) => {
  if (props.gross) return <TitelbildSerie {...props} />;
  const { serie, hook, karte } = props;
  const fs = groesse(hook);
  const unter = karte?.art === 'zeichen' ? karte.unter : '';
  return (
    <AbsoluteFill>
      <Grund />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', padding: '300px 80px', gap: 56 }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 18,
            padding: '16px 30px',
            borderRadius: 999,
            background: 'rgba(255,255,255,0.07)',
            border: `1px solid rgba(255,200,87,0.45)`,
            fontFamily: SANS,
            fontWeight: 600,
            fontSize: serie.length > 24 ? 30 : 34,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: C.text,
          }}
        >
          <span style={{ width: 16, height: 16, borderRadius: 8, background: GOLD, boxShadow: `0 0 18px ${GOLD}` }} />
          {serie}
        </div>
        {karte?.art === 'mond' ? <Mondscheibe phase={karte.phase ?? 0} /> : null}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            columnGap: '0.24em',
            width: BREITE,
            textAlign: 'center',
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: fs,
            lineHeight: 1.04,
            letterSpacing: '-0.035em',
            color: C.text,
            textShadow: '0 6px 40px rgba(0,0,0,0.45)',
          }}
        >
          {zerlege(hook).map((x, i) => (
            <span
              key={i}
              style={x.hl ? { color: C.akzent, fontFamily: SERIF, fontWeight: 400, fontStyle: 'italic', letterSpacing: '-0.01em', fontSize: fs * 1.12 } : undefined}
            >
              {x.w}
            </span>
          ))}
        </div>
        <div style={{ height: 8, width: 300, borderRadius: 4, background: `linear-gradient(90deg, ${C.akzent}, ${C.koralle})` }} />
        {unter ? (
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 32, letterSpacing: '0.08em', color: GOLD, textTransform: 'uppercase' }}>{unter}</div>
        ) : null}
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1500, display: 'flex', justifyContent: 'center' }}>
        <Marke gross={56} />
      </div>
    </AbsoluteFill>
  );
};
