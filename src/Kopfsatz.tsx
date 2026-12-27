import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SANS, SERIF } from './fonts';
import { HookMotiv, Leiste, PlatzSzene } from './Rangliste';

// ---------- Design-Token „Kopfsatz“ ----------
export const C = {
  grund: '#09090D',
  text: '#F5F1EA',
  leise: '#A9A3B8',
  akzent: '#A493FF', // Kopfsatz-Lila
  tief: '#4B32E8',
  koralle: '#FF7A5C',
  bestaetigt: '#5BE49B',
  teilweise: '#FFC857',
  widerlegt: '#FF6B6B',
};
// Sicherer Bereich 1080 × 1920: oben 220, unten 420, rechts 140 frei
// Seit 25.12.: 120 statt 90. TikTok schneidet auf hohen Handys links und rechts je rund 55 px ab (gemessen 25.12.).
const LINKS = 120;
const BREITE = 1080 - LINKS - 140; // 820

export type Urteil = 'bestaetigt' | 'teilweise' | 'widerlegt';
export interface KopfsatzProps {
  serie: string;
  hook: string;
  zitat: string;
  autor: string;
  jahr: string;
  werk: string;
  gemeint: string;
  fakt_zahl: number;
  fakt_einheit: string;
  fakt_text: string;
  fakt_quelle: string;
  aber: string;
  urteil: Urteil;
  tipp: string;
  ende: string;
  szenen?: number[]; // Bilder je Szene: Hook, Zitat, Gemeint, Forschung, Urteil, Tipp, Ende
  audio?: string; // Datei in public/, z. B. stimme.mp3
  ton?: { start: number; ende: number }[]; // Sekunden im Audio je Szene
  aberAb?: number; // Bild in Szene 4, ab dem das „Aber“ erscheint
  musik?: string; // optionales Musikbett in public/, z. B. musik/bett-1.m4a
  musikLautstaerke?: number; // Lautstärke des Musikbetts (Standard 0,11), reel.mjs gleicht die Betten an
  stempel?: string; // optionaler Stempel-Ton in public/, spielt zu Beginn der Urteil-Szene
  these?: boolean; // Serie 2: These in eigenen Worten statt wörtlichem Zitat (keine Anführungszeichen)
  modus?: 'sterne'; // seit 29.11.: Sterne-Format (Sternzeichen, Ranking, Mond) statt Studien-Check
  etiketten?: string[]; // Sterne: Etiketten für Szene 2, 3, 4, 6; Szene 2 leer = großes Anführungszeichen
  format?: 'ein-satz' | 'szenen'; // szenen: seit 14.12. wechselnde Szenen je Sprechteil, unter 15 s (szenenPlan aus reel.mjs)
  szenenPlan?: SzenenBild[]; // seit 11.12. (Deniz): genau ein Satz im Bild, ganze Länge, kein Etikett, kein Logo, Ziel unter 15 s
  wortZeiten?: ({ start: number; ende: number } | null)[]; // Ein-Satz: Sprechzeit je Wort des Satzes (Sekunden), aus reel.mjs
  satz?: string; // Ein-Satz-Format: der eine Satz im Bild (mit *Hervorhebung*); leer = hook
  karte?: { art: 'zeichen' | 'drei' | 'mond'; titel: string; unter?: string; zeilen?: string[]; phase?: number }; // Sterne: Szene 5
}

export const STANDARD_SZENEN = [75, 150, 105, 180, 90, 105, 90];
export const kopfsatzDauer = (p: KopfsatzProps) => (p.szenen ?? STANDARD_SZENEN).reduce((a, b) => a + b, 0);

const URTEIL_TEXT: Record<Urteil, string> = { bestaetigt: 'Bestätigt', teilweise: 'Teilweise', widerlegt: 'Widerlegt' };
const URTEIL_FARBE: Record<Urteil, string> = { bestaetigt: C.bestaetigt, teilweise: C.teilweise, widerlegt: C.widerlegt };

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// ---------- Text mit *Hervorhebung* ----------
type Wort = { w: string; hl: boolean };
const zerlege = (s: string): Wort[] =>
  s
    .split('*')
    .flatMap((teil, i) => teil.split(/\s+/).filter(Boolean).map((w) => ({ w, hl: i % 2 === 1 })))
    // Satzzeichen nach einer Hervorhebung hängen am Wort davor (vorher: „böse .“)
    .reduce<Wort[]>((acc, x) => {
      if (acc.length && /^[.,:;!?…]+$/.test(x.w)) acc[acc.length - 1] = { ...acc[acc.length - 1], w: acc[acc.length - 1].w + x.w };
      else acc.push(x);
      return acc;
    }, []);

const Woerter: React.FC<{
  text: string;
  start: number;
  stagger?: number;
  statisch?: boolean;
  hlStyle?: React.CSSProperties;
  style?: React.CSSProperties;
  dauer?: number;
}> = ({ text, start, stagger = 3, statisch, hlStyle, style, dauer = 16 }) => {
  const f = useCurrentFrame();
  const woerter = zerlege(text);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: '0.26em', ...style }}>
      {woerter.map((x, i) => {
        const p = statisch ? 1 : interpolate(f - start - i * stagger, [0, dauer], [0, 1], { ...clamp, easing: ease });
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: p,
              transform: `translateY(${(1 - p) * 46}px)`,
              filter: p < 1 ? `blur(${(1 - p) * 14}px)` : undefined,
              ...(x.hl ? { color: C.akzent, ...hlStyle } : {}),
            }}
          >
            {x.w}
          </span>
        );
      })}
    </div>
  );
};

// ---------- Hintergrund: Aurora, Orb, Körnung ----------
const Aurora: React.FC = () => {
  const f = useCurrentFrame();
  const blob = (x: number, y: number, r: number, farbe: string, a: number, sx: number, sy: number, ph: number) => {
    const bx = x + Math.sin(f / sx + ph) * 120;
    const by = y + Math.cos(f / sy + ph) * 160;
    return (
      <div
        style={{
          position: 'absolute',
          left: bx - r,
          top: by - r,
          width: r * 2,
          height: r * 2,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${farbe} 0%, transparent 68%)`,
          opacity: a,
        }}
      />
    );
  };
  return (
    <AbsoluteFill style={{ backgroundColor: C.grund, overflow: 'hidden' }}>
      {blob(220, 380, 720, C.tief, 0.55, 70, 90, 0)}
      {blob(900, 1250, 760, '#2A1C8F', 0.6, 85, 60, 2)}
      {blob(760, 300, 520, C.koralle, 0.16, 55, 75, 4)}
      {blob(260, 1600, 600, '#1B2B7A', 0.5, 95, 80, 1)}
    </AbsoluteFill>
  );
};

const Koernung: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ mixBlendMode: 'overlay', opacity: 0.22, pointerEvents: 'none' }}>
      <svg width="1080" height="1920">
        <filter id="k">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 12} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#k)" />
      </svg>
    </AbsoluteFill>
  );
};

const Vignette: React.FC = () => (
  <AbsoluteFill style={{ background: 'radial-gradient(ellipse 120% 85% at 50% 45%, transparent 55%, rgba(0,0,0,0.65) 100%)' }} />
);

// Orb aus rotierenden Ringen, wandert zwischen den Szenen
const Orb: React.FC<{ grenzen: number[] }> = ({ grenzen }) => {
  const f = useCurrentFrame();
  // Position/Größe/Deckkraft je Szene
  const ziele = [
    [790, 560, 1.0, 0.9],
    [800, 430, 0.62, 0.7],
    [820, 1360, 0.75, 0.6],
    [540, 690, 1.05, 0.35],
    [540, 900, 1.5, 0.45],
    [810, 520, 0.7, 0.6],
    [540, 640, 0.9, 0.85],
  ];
  const keys = grenzen.slice(0, ziele.length);
  // Seit 14.12.: sehr kurze Szenen (z. B. „Widder.“ im Ranking, unter 18 Bildern) dürfen die Stützstellen nicht überkreuzen
  const stellen = keys.flatMap((g, i) => (i === 0 ? [g] : [g - 4, g + 14])).reduce<number[]>((acc, v) => [...acc, acc.length ? Math.max(v, acc[acc.length - 1] + 1) : v], []);
  const wert = (k: number) =>
    interpolate(
      f,
      stellen,
      ziele.flatMap((z, i) => (i === 0 ? [z[k]] : [ziele[i - 1][k], z[k]])),
      { ...clamp, easing: ease }
    );
  const x = wert(0), y = wert(1), s = wert(2), a = wert(3);
  const ringe = 11;
  return (
    <div style={{ position: 'absolute', left: x - 260, top: y - 260, width: 520, height: 520, perspective: 1400, opacity: a, transform: `scale(${s})` }}>
      <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateX(${62 + Math.sin(f / 40) * 10}deg) rotateZ(${f * 0.5}deg)` }}>
        {Array.from({ length: ringe }).map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              border: `2px solid rgba(164,147,255,${0.25 + (i % 3) * 0.12})`,
              transform: `rotateY(${(i * 180) / ringe + f * 0.35}deg)`,
              boxShadow: i % 4 === 0 ? `0 0 24px rgba(164,147,255,0.25)` : undefined,
            }}
          />
        ))}
        <div style={{ position: 'absolute', left: 230, top: 230, width: 60, height: 60, borderRadius: '50%', background: C.akzent, filter: 'blur(18px)', opacity: 0.8 }} />
      </div>
    </div>
  );
};

// ---------- Szenen-Hülle mit Übergang ----------
const Szene: React.FC<{ dauer: number; sofort?: boolean; children: React.ReactNode }> = ({ dauer, sofort, children }) => {
  const f = useCurrentFrame();
  const rein = sofort ? 1 : interpolate(f, [0, 12], [0, 1], { ...clamp, easing: ease });
  const raus = interpolate(f, [dauer - 8, dauer], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const zoom = interpolate(f, [0, dauer], [1, 1.035]);
  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(rein, 1 - raus),
        transform: `scale(${zoom + raus * 0.04}) translateY(${(1 - rein) * 30}px)`,
        filter: raus > 0 ? `blur(${raus * 14}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const Etikett: React.FC<{ text: string; start?: number; farbe?: string; statisch?: boolean }> = ({ text, start = 0, farbe = C.akzent, statisch }) => {
  const f = useCurrentFrame();
  const p = statisch ? 1 : interpolate(f - start, [0, 14], [0, 1], { ...clamp, easing: ease });
  const lang = text.length > 30;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 16,
        padding: '14px 26px',
        borderRadius: 999,
        background: 'rgba(255,255,255,0.06)',
        border: '1px solid rgba(255,255,255,0.14)',
        backdropFilter: 'blur(10px)',
        fontFamily: SANS,
        fontWeight: 600,
        fontSize: lang ? 24 : 30,
        letterSpacing: lang ? '0.08em' : '0.14em',
        lineHeight: 1.25,
        maxWidth: BREITE,
        whiteSpace: 'normal',
        textTransform: 'uppercase',
        color: C.text,
        opacity: p,
        transform: `translateX(${(1 - p) * -30}px)`,
      }}
    >
      <span style={{ flex: '0 0 auto', width: 14, height: 14, borderRadius: 7, background: farbe, boxShadow: `0 0 16px ${farbe}` }} />
      {text}
    </div>
  );
};

const Block: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => (
  <div style={{ position: 'absolute', left: LINKS, top, width: BREITE }}>{children}</div>
);

// ---------- Szenen ----------
const Hook: React.FC<{ p: KopfsatzProps }> = ({ p }) => {
  const f = useCurrentFrame();
  // Lange Wörter (z. B. „Sternzeichen,“) passen bei 118 px nicht mit dem Wort davor in eine Zeile
  const lang = Math.max(...p.hook.replace(/\*/g, '').split(/\s+/).map((w) => w.length)) > 11;
  const strich = interpolate(f, [26, 50], [0, 1], { ...clamp, easing: ease });
  return (
    <>
      <Block top={290}>
        <Etikett text={p.serie} statisch />
      </Block>
      <Block top={760}>
        <Woerter
          text={p.hook}
          start={0}
          statisch
          style={{ fontFamily: SANS, fontWeight: 800, fontSize: lang ? 98 : 118, lineHeight: 1.02, letterSpacing: '-0.035em', color: C.text }}
          hlStyle={{ fontFamily: SERIF, fontWeight: 400, fontStyle: 'italic', letterSpacing: '-0.01em', fontSize: lang ? 110 : 132 }}
        />
        <div style={{ marginTop: 34, height: 8, width: 380 * strich, borderRadius: 4, background: `linear-gradient(90deg, ${C.akzent}, ${C.koralle})` }} />
      </Block>
    </>
  );
};

const Zitat: React.FC<{ p: KopfsatzProps }> = ({ p }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const q = spring({ frame: f, fps, config: { damping: 14, stiffness: 120 } });
  const { durationInFrames } = useVideoConfig();
  const laenge = p.zitat.replace(/\*/g, '').length;
  const groesse = laenge > 58 ? Math.max(78, Math.round(108 * Math.sqrt(58 / laenge))) : 108;
  const autorAb = Math.min(80, Math.max(40, (p.szenen?.[1] ?? 150) - 50));
  const autor = interpolate(f, [autorAb, autorAb + 18], [0, 1], { ...clamp, easing: ease });
  return (
    <>
      {p.these || p.etiketten?.[0] ? (
        <Block top={560}>
          <Etikett text={p.etiketten?.[0] || 'Die Idee, in eigenen Worten'} farbe={p.modus === 'sterne' ? C.teilweise : C.akzent} />
        </Block>
      ) : (
      <div
        style={{
          position: 'absolute',
          left: LINKS - 10,
          top: 300,
          fontFamily: SERIF,
          fontSize: 400,
          lineHeight: 1,
          color: C.akzent,
          opacity: 0.9 * q,
          transform: `scale(${0.5 + q * 0.5}) rotate(${(1 - q) * -20}deg)`,
          transformOrigin: 'left top',
        }}
      >
        “
      </div>
      )}
      <Block top={700}>
        <Woerter
          text={p.zitat}
          start={8}
          stagger={4}
          style={{ fontFamily: SERIF, fontSize: groesse, lineHeight: 1.06, letterSpacing: '-0.01em', color: C.text }}
          hlStyle={{ fontStyle: 'italic' }}
        />
        <div style={{ marginTop: 56, opacity: autor, transform: `translateY(${(1 - autor) * 24}px)` }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 42, color: C.text, letterSpacing: '-0.01em' }}>
            {p.modus === 'sterne' ? '' : '— '}{p.autor}{p.jahr ? ', ' + p.jahr : ''}
          </div>
          {p.werk ? <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 38, color: C.leise, marginTop: 8 }}>{p.werk}</div> : null}
        </div>
      </Block>
    </>
  );
};

const TextSzene: React.FC<{ etikett: string; text: string; farbe?: string }> = ({ etikett, text, farbe }) => (
  <>
    <Block top={560}>
      <Etikett text={etikett} farbe={farbe} />
    </Block>
    <Block top={700}>
      <Woerter
        text={text}
        start={8}
        stagger={3}
        style={{ fontFamily: SANS, fontWeight: 700, fontSize: 80, lineHeight: 1.08, letterSpacing: '-0.03em', color: C.text }}
        hlStyle={{ fontFamily: SERIF, fontWeight: 400, fontStyle: 'italic', fontSize: 92, letterSpacing: '-0.01em' }}
      />
    </Block>
  </>
);

const Forschung: React.FC<{ p: KopfsatzProps }> = ({ p }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [10, 62], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const r = 170;
  const umfang = 2 * Math.PI * r;
  const aberAb = p.aberAb ?? 112;
  const quelle = interpolate(f, [Math.min(92, aberAb - 16), Math.min(108, aberAb)], [0, 1], { ...clamp, easing: ease });
  const prozent = p.fakt_einheit.trim() === '%';
  return (
    <>
      <Block top={290}>
        <Etikett text="Was die Forschung sagt" />
      </Block>
      <div style={{ position: 'absolute', left: LINKS, top: 400, width: 400, height: 400 }}>
        <svg width="400" height="400" style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}>
          <circle cx="200" cy="200" r={r} stroke="rgba(255,255,255,0.10)" strokeWidth="22" fill="none" />
          <circle
            cx="200"
            cy="200"
            r={r}
            stroke="url(#g)"
            strokeWidth="22"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={umfang}
            strokeDashoffset={prozent ? umfang * (1 - (z * Math.min(100, p.fakt_zahl)) / 100) : umfang}
          />
          <defs>
            <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={C.akzent} />
              <stop offset="100%" stopColor={C.koralle} />
            </linearGradient>
          </defs>
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 120,
            letterSpacing: '-0.05em',
            color: C.text,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {Math.round(z * p.fakt_zahl).toLocaleString('de-DE')}
          <span style={{ fontSize: 64, marginLeft: 6, color: C.akzent }}>{p.fakt_einheit}</span>
        </div>
      </div>
      <Block top={850}>
        <Woerter
          text={p.fakt_text}
          start={46}
          stagger={2}
          style={{ fontFamily: SANS, fontWeight: 600, fontSize: 58, lineHeight: 1.12, letterSpacing: '-0.02em', color: C.text }}
        />
        <div style={{ marginTop: 22, fontFamily: SANS, fontWeight: 500, fontSize: 30, color: C.leise, opacity: quelle }}>Studie: {p.fakt_quelle}</div>
        <div style={{ marginTop: 52 }}>
          <Woerter
            text={p.aber}
            start={aberAb}
            stagger={2}
            style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 62, lineHeight: 1.1, color: C.text }}
            hlStyle={{ color: C.teilweise }}
          />
        </div>
      </Block>
    </>
  );
};

const UrteilSzene: React.FC<{ p: KopfsatzProps }> = ({ p }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 10, fps, config: { damping: 11, stiffness: 140 } });
  const farbe = URTEIL_FARBE[p.urteil];
  const stufen: Urteil[] = ['bestaetigt', 'teilweise', 'widerlegt'];
  const idx = stufen.indexOf(p.urteil);
  const lauf = interpolate(f, [0, 22], [0, idx], { ...clamp, easing: ease });
  return (
    <>
      <Block top={560}>
        <Etikett text={p.serie} farbe={farbe} />
      </Block>
      <Block top={720}>
        <div style={{ position: 'relative', display: 'flex', gap: 0, width: BREITE, height: 84, borderRadius: 42, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}>
          <div style={{ position: 'absolute', top: 6, left: 6 + lauf * ((BREITE - 12) / 3), width: (BREITE - 12) / 3, height: 72, borderRadius: 36, background: farbe, opacity: 0.95 }} />
          {stufen.map((st, i) => (
            <div key={st} style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 32, color: i === idx && f > 18 ? C.grund : C.leise }}>
              {URTEIL_TEXT[st]}
            </div>
          ))}
        </div>
        <div
          style={{
            marginTop: 90,
            display: 'inline-block',
            padding: '18px 44px 26px',
            border: `8px solid ${farbe}`,
            borderRadius: 28,
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 150,
            letterSpacing: '-0.04em',
            color: farbe,
            opacity: Math.min(1, s * 1.5),
            transform: `scale(${2 - s}) rotate(${-4 - (1 - s) * 10}deg)`,
            transformOrigin: 'left center',
            textShadow: `0 0 40px ${farbe}55`,
          }}
        >
          {URTEIL_TEXT[p.urteil]}
        </div>
      </Block>
    </>
  );
};

const Ende: React.FC<{ p: KopfsatzProps }> = ({ p }) => {
  const f = useCurrentFrame();
  const logo = interpolate(f, [30, 48], [0, 1], { ...clamp, easing: ease });
  return (
    <>
      <Block top={940}>
        <Woerter text={p.ende} start={4} stagger={2} style={{ fontFamily: SERIF, fontSize: 84, lineHeight: 1.08, color: C.text }} hlStyle={{ fontStyle: 'italic' }} />
      </Block>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1340, display: 'flex', justifyContent: 'center', opacity: logo, transform: `translateY(${(1 - logo) * 20}px)` }}>
        <Marke />
      </div>
    </>
  );
};

export const Marke: React.FC<{ gross?: number }> = ({ gross = 64 }) => (
  <div style={{ fontSize: gross, color: C.text, letterSpacing: '-0.03em', display: 'flex', alignItems: 'baseline' }}>
    <span style={{ fontFamily: SANS, fontWeight: 800 }}>Kopf</span>
    <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: gross * 1.12, color: C.akzent }}>satz</span>
  </div>
);

// ---------- Sterne-Format (seit 29.11.) ----------
const STERNE = Array.from({ length: 70 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return { x: r(1) * 1080, y: r(2) * 1920, g: 1.5 + r(3) * 3.2, ph: r(4) * 6.28, sp: 14 + r(5) * 26 };
});
const Sternenfeld: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {STERNE.map((s, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: s.x,
            top: s.y - f * 0.05 * s.g,
            width: s.g,
            height: s.g,
            borderRadius: '50%',
            background: i % 5 === 0 ? C.teilweise : C.text,
            opacity: 0.2 + 0.6 * (0.5 + 0.5 * Math.sin(f / s.sp + s.ph)),
            boxShadow: s.g > 3.6 ? `0 0 ${s.g * 3}px rgba(255,236,200,0.7)` : undefined,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

// Mondscheibe: phase 0 = Neumond, 0,5 = Vollmond
const Mond: React.FC<{ phase: number }> = ({ phase }) => {
  const d = 190;
  const ver = d * Math.min(1, Math.max(0, phase * 2));
  return (
    <div style={{ position: 'relative', width: d, height: d, borderRadius: '50%', overflow: 'hidden', marginBottom: 44, background: '#F4E9C8', boxShadow: '0 0 60px rgba(255,214,140,0.35)' }}>
      <div style={{ position: 'absolute', top: 0, left: ver, width: d, height: d, borderRadius: '50%', background: '#15132A', boxShadow: 'inset 0 0 0 3px rgba(255,236,200,0.35)' }} />
    </div>
  );
};

const Karte: React.FC<{ p: KopfsatzProps }> = ({ p }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 10, fps, config: { damping: 12, stiffness: 140 } });
  const k = p.karte!;
  const gold = C.teilweise;
  const zeilen = k.zeilen ?? [];
  return (
    <>
      <Block top={560}>
        <Etikett text={p.serie} farbe={gold} />
      </Block>
      <div
        style={{
          position: 'absolute',
          left: LINKS,
          top: 700,
          width: BREITE,
          boxSizing: 'border-box',
          padding: '60px 56px 66px',
          borderRadius: 44,
          background: 'rgba(255,255,255,0.07)',
          border: '1px solid rgba(255,255,255,0.16)',
          boxShadow: `0 30px 120px rgba(0,0,0,0.45), inset 0 0 90px ${gold}18`,
          opacity: Math.min(1, s * 1.4),
          transform: `scale(${1.22 - 0.22 * s}) rotate(${(1 - s) * -6}deg)`,
        }}
      >
        {k.art === 'mond' ? <Mond phase={k.phase ?? 0} /> : null}
        <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: k.titel.length > 10 ? 118 : 148, lineHeight: 1, letterSpacing: '-0.02em', color: C.text }}>{k.titel}</div>
        {k.unter ? <div style={{ marginTop: 26, fontFamily: SANS, fontWeight: 600, fontSize: 38, lineHeight: 1.25, color: gold }}>{k.unter}</div> : null}
        {zeilen.map((z, i) => {
          const a = interpolate(f - 14 - i * 6, [0, 14], [0, 1], { ...clamp, easing: ease });
          return (
            <div key={i} style={{ marginTop: i === 0 ? 40 : 18, display: 'flex', alignItems: 'baseline', gap: 26, opacity: a, transform: `translateX(${(1 - a) * -30}px)` }}>
              <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: gold, width: 40 }}>{zeilen.length - i}</span>
              <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 64, letterSpacing: '-0.02em', color: C.text }}>{z}</span>
            </div>
          );
        })}
      </div>
    </>
  );
};

// ---------- Ein-Satz-Format (seit 11.12., Regeln von Deniz) ----------
// Genau ein Satz, groß, ab Bild 0 voll sichtbar (kein Einflug, kein Intro), steht bis zum letzten Bild.
// Kein Etikett, kein Logo, kein weiterer Text. Hintergrund wie bisher (Aurora, Sterne, Orb).
const SatzSzene: React.FC<{ satz: string; grenzen: number[]; gesamt: number; zeiten?: ({ start: number; ende: number } | null)[]; chat?: ChatDaten }> = ({ satz, grenzen, gesamt, zeiten, chat }) => {
  // Seit 13.12.: belebt wie die alten Szenen, ohne zweiten Text. Der Satz steht ab Bild 0 voll da (Hook, Titelbild),
  // dann: Akzentlinie zieht ein, das gerade gesprochene Wort hebt sich (Karaoke), langsamer Push-in mit Drift,
  // an jedem Sprechteil ein kleiner Impuls (Satz federt, Linie läuft neu), der Orb wandert wie bisher mit.
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rein = satz.replace(/\*/g, '');
  const lang = Math.max(...rein.split(/\s+/).map((w) => w.length)) > 11;
  const g = rein.length > 70 ? 92 : rein.length > 60 ? 100 : rein.length > 48 ? 106 : 124;
  const groesse = Math.min(lang ? Math.min(g, 100) : g, chat ? 100 : 999);
  const woerter = zerlege(satz);
  const t = f / fps;
  const stoss = grenzen.slice(1).reduce((m, gr) => {
    const d = f - gr;
    return d < 0 || d > 24 ? m : Math.max(m, Math.sin((d / 24) * Math.PI) * (1 - d / 24));
  }, 0);
  const zoom = interpolate(f, [0, gesamt], [1, 1.06]) + stoss * 0.025;
  const driftX = Math.sin(f / 55) * 10;
  const driftY = interpolate(f, [0, gesamt], [0, chat ? -8 : -36]) + Math.cos(f / 47) * 6;
  const kipp = Math.sin(f / 70) * 1.6;
  const strich = interpolate(f, [4, 30], [0, 1], { ...clamp, easing: ease });
  const letzte = [0, ...grenzen.slice(1)].filter((gr) => f >= gr).pop() ?? 0;
  const lauf = interpolate(f - letzte, [0, 22], [0, 1], { ...clamp, easing: ease });
  const glanz = interpolate(f - letzte, [0, 26], [-30, 130], clamp);
  return (
    <>
    <AbsoluteFill style={{ background: `radial-gradient(circle at 40% 42%, rgba(164,147,255,${0.22 * stoss}) 0%, transparent 55%)` }} />
    <div style={{ position: 'absolute', left: LINKS, width: BREITE, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingBottom: chat ? 880 : 200, perspective: 1600 }}>
      <div style={{ transform: `translate(${driftX}px, ${driftY}px) scale(${zoom}) rotateY(${kipp}deg)`, transformOrigin: '30% 50%' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: '0.26em', fontFamily: SANS, fontWeight: 800, fontSize: groesse, lineHeight: 1.04, letterSpacing: '-0.035em', color: C.text }}>
          {woerter.map((w, i) => {
            const z = zeiten?.[i];
            const an = z ? interpolate(t, [z.start - 0.05, z.start + 0.08, Math.max(z.start + 0.09, z.ende + 0.05), Math.max(z.start + 0.09, z.ende + 0.05) + 0.25], [0, 1, 1, 0], clamp) : 0;
            const hlPuls = w.hl ? 0.5 + 0.5 * Math.sin(f / 9) : 0;
            // Welle durch den Satz an jedem Sprechteil ab Teil 3 (dann ist der Satz gesprochen)
            const welle = grenzen.slice(2).reduce((m, gr) => {
              const d = f - gr - i * 2;
              return d < 0 || d > 16 ? m : Math.max(m, Math.sin((d / 16) * Math.PI));
            }, 0);
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  transform: `translateY(${-an * 12 - welle * 22}px) scale(${1 + an * 0.08 + welle * 0.04})`,
                  opacity: 1 - welle * 0.3,
                  filter: welle > 0.05 ? `blur(${welle * 3}px)` : undefined,
                  ...(an > 0.05 && !w.hl ? { color: `rgba(${Math.round(245 - an * 81)},${Math.round(241 - an * 94)},${Math.round(234 + an * 21)},1)` } : {}),
                  textShadow: an > 0 ? `0 0 ${28 * an}px rgba(164,147,255,${0.55 * an})` : w.hl ? `0 0 ${18 + hlPuls * 18}px rgba(164,147,255,${0.25 + hlPuls * 0.2})` : undefined,
                  ...(w.hl ? { color: C.akzent, fontFamily: SERIF, fontWeight: 400, fontStyle: 'italic', letterSpacing: '-0.01em', fontSize: Math.round(groesse * 1.12) } : {}),
                }}
              >
                {w.w}
              </span>
            );
          })}
        </div>
        <div style={{ marginTop: 36, height: 8, width: 420 * strich * (0.55 + 0.45 * lauf), borderRadius: 4, overflow: 'hidden', background: `linear-gradient(90deg, ${C.akzent}, ${C.koralle})`, position: 'relative' }}>
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${glanz}%`, width: '28%', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.85), transparent)' }} />
        </div>
      </div>
    </div>
    {chat ? <ChatKarte chat={chat} dauer={gesamt} /> : null}
    </>
  );
};

// ---------- Szenen-Format (seit 14.12., Deniz 13.12.: wechselnde Szenen wie früher, Hook ab Bild 0, unter 15 s) ----------
// Jede Szene zeigt genau das, was gerade gesprochen wird (Bild und Ton laufen synchron, auch ohne Ton lesbar).
// Der Plan kommt aus reel.mjs (szenenPlan): Hook (Karaoke, ab Bild 0 voll da), dann je Sprechteil eine eigene Szene
// mit eigenem Aufbau: Typisch, Aber, Zeichen-Karte, Platz (Ranking), Tipp, Ende. Harte, schnelle Schnitte (Punch-in),
// letzte Bilder blenden zurück auf den Hook (Loop für TikTok/Rewatch).
// Chat im Hook: neutrale Karte im Kopfsatz-Look (keine echte App nachgebaut). ab = Anteil der Hook-Dauer (0 = ab Bild 0 da).
export interface ChatNachricht { von: 'du' | 'er'; text?: string; zeit?: string; ab: number; sprach?: string }
export interface ChatDaten { name: string; status: string; nachrichten: ChatNachricht[]; tipptAb?: number }
const ChatKarte: React.FC<{ chat: ChatDaten; dauer: number; still?: boolean }> = ({ chat, dauer, still }) => {
  const jetzt = useCurrentFrame();
  const f = still ? 0 : jetzt;
  const { fps } = useVideoConfig();
  const tippt = chat.tipptAb != null && f >= chat.tipptAb * dauer;
  return (
    <div style={{ position: 'absolute', left: LINKS, top: 850, width: BREITE, height: 640, boxSizing: 'border-box', padding: '34px 38px', borderRadius: 44, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.16)', boxShadow: `0 30px 120px rgba(0,0,0,0.45), inset 0 0 90px ${C.akzent}18`, fontFamily: SANS, color: C.text }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, paddingBottom: 26, borderBottom: '1px solid rgba(255,255,255,0.12)' }}>
        <div style={{ width: 84, height: 84, borderRadius: '50%', background: `linear-gradient(135deg, ${C.tief}, ${C.akzent})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 58, lineHeight: 1 }}>{chat.name.split(' ').pop()![0]}</div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 42, letterSpacing: '-0.02em' }}>{chat.name}</div>
          <div style={{ marginTop: 4, fontWeight: 500, fontSize: 30, color: tippt ? C.akzent : C.leise }}>{tippt ? 'schreibt …' : chat.status}</div>
        </div>
      </div>
      <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {chat.nachrichten.map((n, i) => {
          const start = Math.round(n.ab * dauer);
          if (f < start) return null;
          const a = n.ab === 0 ? 1 : spring({ frame: f - start, fps, config: { damping: 13, stiffness: 190 } });
          const du = n.von === 'du';
          return (
            <div key={i} style={{ alignSelf: du ? 'flex-end' : 'flex-start', display: 'flex', alignItems: 'flex-end', gap: 18, padding: '19px 30px', borderRadius: 38, borderBottomLeftRadius: du ? 38 : 10, borderBottomRightRadius: du ? 10 : 38, background: du ? C.akzent : 'rgba(255,255,255,0.13)', color: du ? C.grund : C.text, opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * 30}px) scale(${0.8 + 0.2 * a})`, transformOrigin: du ? '100% 100%' : '0% 100%' }}>
              {n.sprach ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 22, height: 53 }}>
                  <svg width={40} height={44} viewBox="0 0 20 22"><path d="M2 1.5v19L19 11z" fill={C.koralle} /></svg>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {Array.from({ length: 30 }, (_, k) => {
                      const h = 12 + 40 * Math.abs(Math.sin(k * 1.7) * Math.cos(k * 0.6));
                      return <div key={k} style={{ width: 7, height: h, borderRadius: 4, background: k < (f - start) / 3 ? C.koralle : 'rgba(245,241,234,0.45)' }} />;
                    })}
                  </div>
                  <span style={{ fontWeight: 700, fontSize: 38 }}>{n.sprach}</span>
                </div>
              ) : (
                <span style={{ fontWeight: 600, fontSize: 44, lineHeight: 1.2, letterSpacing: '-0.015em' }}>{n.text}</span>
              )}
              {n.zeit ? <span style={{ fontWeight: 500, fontSize: 26, opacity: 0.65, paddingBottom: 4 }}>{n.zeit}</span> : null}
            </div>
          );
        })}
        {tippt ? (
          <div style={{ alignSelf: 'flex-start', display: 'flex', gap: 12, padding: '24px 30px', borderRadius: 38, borderBottomLeftRadius: 10, background: 'rgba(255,255,255,0.13)' }}>
            {[0, 1, 2].map((k) => <div key={k} style={{ width: 16, height: 16, borderRadius: 8, background: C.text, opacity: 0.35 + 0.65 * Math.max(0, Math.sin(f / 4 - k * 0.9)) }} />)}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export type SzenenArt = 'hook' | 'typisch' | 'aber' | 'karte' | 'platz' | 'aufloesung' | 'tipp' | 'frage' | 'ende';
export interface SzenenBild { art: SzenenArt; teile: number; text: string; etikett?: string; titel?: string; unter?: string; nr?: number; partner?: string; dunkel?: boolean; rang?: boolean; geheim?: boolean; motiv?: string[]; pegel?: { name: string; von: number; bis: number }; vorlauf?: number; textAb?: number; antworten?: string[]; rest?: string; kommentar?: boolean; aufruf?: string; chat?: ChatDaten }

const SchnellSzene: React.FC<{ dauer: number; sofort?: boolean; children: React.ReactNode }> = ({ dauer, sofort, children }) => {
  const f = useCurrentFrame();
  const rein = sofort ? 1 : interpolate(f, [0, 5], [0, 1], { ...clamp, easing: ease });
  const raus = interpolate(f, [dauer - 3, dauer], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const punch = sofort ? 1 : interpolate(f, [0, 9], [1.09, 1], { ...clamp, easing: ease });
  const drift = interpolate(f, [0, dauer], [1, 1.03]);
  return (
    <AbsoluteFill style={{ opacity: Math.min(rein, 1 - raus), transform: `scale(${punch * drift + raus * 0.03})`, filter: raus > 0.05 ? `blur(${raus * 8}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

// Großer Zeichenname als ruhige Kulisse hinter dem Text (Bildwechsel ohne zusätzlichen Lesetext)
const Kulisse: React.FC<{ text: string; top?: number }> = ({ text, top = 1180 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: -40, right: -40, top, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: text.length > 8 ? 230 : 300, lineHeight: 1, color: 'transparent', WebkitTextStroke: '2px rgba(164,147,255,0.28)', transform: `translateX(${interpolate(f, [0, 60], [40, -20])}px)`, whiteSpace: 'nowrap' }}>
      {text}
    </div>
  );
};

const GrossText: React.FC<{ text: string; start?: number; groesse?: number; serif?: boolean; mitte?: boolean; hlFarbe?: string }> = ({ text, start = 0, groesse, serif, mitte, hlFarbe = C.akzent }) => {
  const n = text.replace(/\*/g, '').length;
  const g = groesse ?? (n > 40 ? 84 : n > 26 ? 96 : 112);
  return (
    <Woerter
      text={text}
      start={start}
      stagger={1}
      dauer={9}
      style={{
        fontFamily: serif ? SERIF : SANS,
        fontWeight: serif ? 400 : 800,
        fontSize: serif ? g * 1.08 : g,
        lineHeight: serif ? 1.04 : 1.05,
        letterSpacing: serif ? '-0.01em' : '-0.035em',
        color: C.text,
        justifyContent: mitte ? 'center' : undefined,
        textAlign: mitte ? 'center' : undefined,
      }}
      hlStyle={{ color: hlFarbe, fontFamily: SERIF, fontWeight: 400, fontStyle: 'italic', letterSpacing: '-0.01em', fontSize: Math.round((serif ? g * 1.08 : g) * 1.1) }}
    />
  );
};

// Seit 22.12. (ANWEISUNGEN.md 21.12.): Kommentar-Frage. Frage groß, darunter ein Kommentarfeld,
// in das nacheinander Sternzeichen getippt werden (Cursor blinkt), plus Sprechblasen-Symbol und Aufruf.
const KommentarFrage: React.FC<{ b: SzenenBild }> = ({ b }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const feld = spring({ frame: f - 8, fps, config: { damping: 13, stiffness: 160 } });
  const namen = b.antworten?.length ? b.antworten : ['Skorpion', 'Zwillinge', 'Widder'];
  // Tippen: je Name 3 Bilder pro Buchstabe, 10 Bilder stehen lassen, dann der nächste
  let t = Math.max(0, f - 14), idx = 0, getippt = '';
  for (;;) {
    const n = namen[idx % namen.length];
    const lang = n.length * 3 + 10;
    if (t < lang) { getippt = n.slice(0, Math.min(n.length, Math.floor(t / 3) + 1)); break; }
    t -= lang; idx++;
    if (idx > 40) break;
  }
  const cursor = Math.floor(f / 8) % 2 === 0 ? 1 : 0;
  const puls = 1 + 0.06 * Math.max(0, Math.sin((f - 14) / 6));
  return (
    <div style={{ position: 'absolute', left: LINKS, width: BREITE, top: 0, bottom: 300, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 52 }}>
      <GrossText text={b.text} start={0} mitte groesse={100} />
      <div style={{ opacity: Math.min(1, feld * 1.3), transform: `translateY(${(1 - feld) * 40}px) scale(${0.9 + 0.1 * feld})`, display: 'flex', alignItems: 'center', gap: 26, width: '92%', padding: '26px 34px', borderRadius: 999, background: '#ffffff12', border: `3px solid ${C.akzent}88`, boxShadow: `0 0 50px ${C.akzent}44` }}>
        <svg width={64} height={64} viewBox="0 0 24 24" style={{ flex: 'none', transform: `scale(${puls})` }}>
          <path d="M12 3C6.5 3 2 6.8 2 11.5c0 2.3 1.1 4.4 2.9 6L4 21.5l4.6-2.2c1.1.3 2.2.5 3.4.5 5.5 0 10-3.8 10-8.3S17.5 3 12 3z" fill={C.akzent} />
        </svg>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 64, color: C.text, whiteSpace: 'nowrap' }}>
          {getippt}
          <span style={{ opacity: cursor, color: C.akzent, marginLeft: 4 }}>|</span>
        </div>
      </div>
      {b.aufruf ? <Etikett text={b.aufruf.replace(/[.!]$/, '')} start={12} farbe={C.koralle} /> : null}
      {b.rest ? (
        <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
          <GrossText text={b.rest} start={14} serif mitte groesse={70} />
          {b.etikett ? <Etikett text={b.etikett} farbe={C.akzent} statisch /> : null}
        </div>
      ) : null}
    </div>
  );
};

// Seit 25.12. (Deniz: „noch dramatischer“): Pointe Wort für Wort im Sprechtakt, jedes Wort kommt groß nach vorn und setzt sich,
// dazu zieht der ganze Satz langsam heran.
const PointeText: React.FC<{ text: string; ab: number; dauer: number; groesse: number }> = ({ text, ab, dauer, groesse }) => {
  const f = useCurrentFrame();
  const woerter = zerlege(text);
  const zeichen = woerter.reduce((a, w) => a + w.w.length + 1, 0);
  const zoom = interpolate(f, [ab, dauer], [1, 1.05], clamp);
  let davor = 0;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: '0.24em', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: groesse * 1.08, lineHeight: 1.04, letterSpacing: '-0.01em', color: C.akzent, transform: `scale(${zoom})`, transformOrigin: '0% 30%' }}>
      {woerter.map((w, i) => {
        const start = ab + (davor / zeichen) * (dauer - ab) * 0.85;
        davor += w.w.length + 1;
        const k = interpolate(f - start, [0, 8], [0, 1], { ...clamp, easing: ease });
        const glut = interpolate(f - start, [0, 5, 24], [0, 1, 0.35], clamp);
        return (
          <span key={i} style={{ display: 'inline-block', opacity: Math.min(1, k * 1.6), transform: `scale(${1.35 - 0.35 * k})`, transformOrigin: '20% 60%', filter: k < 0.98 ? `blur(${(1 - k) * 10}px)` : undefined, textShadow: `0 0 ${50 * glut}px rgba(164,147,255,${0.6 * glut})` }}>
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

// Hintergrund dunkelt nur in der Pointe-Szene ab, spätestens wenn die Pointe kommt (Bild `ab`)
const Dunkel: React.FC<{ ab: number }> = ({ ab }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ inset: -80, width: 'auto', height: 'auto', opacity: interpolate(f, [0, ab], [0.35, 1], clamp), background: 'radial-gradient(ellipse 75% 42% at 42% 46%, rgba(6,5,14,0.42) 0%, rgba(4,3,10,0.93) 100%)' }} />;
};

const BildSzene: React.FC<{ b: SzenenBild; dauer: number; zeichen: string }> = ({ b, dauer, zeichen }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 2, fps, config: { damping: 13, stiffness: 150 } });
  if (b.art === 'typisch')
    return (
      <>
        <Kulisse text={zeichen} />
        <Block top={600}>
          <Etikett text={b.etikett || `Typisch ${zeichen}`} farbe={C.teilweise} />
        </Block>
        <Block top={730}>
          <GrossText text={b.text} start={1} />
        </Block>
      </>
    );
  if (b.art === 'aber') {
    const blitz = interpolate(f, [0, 3, 14], [0, 0.5, 0], clamp);
    return (
      <>
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, rgba(255,122,92,${blitz}) 0%, transparent 60%)` }} />
        <div style={{ position: 'absolute', left: LINKS, width: BREITE, top: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 50 }}>
          <Etikett text={b.etikett || 'Aber'} farbe={C.koralle} />
          <GrossText text={b.text} start={2} serif mitte hlFarbe={C.koralle} />
        </div>
      </>
    );
  }
  if (b.rang) return <PlatzSzene b={{ ...b, nr: b.nr ?? 1, titel: b.titel ?? '' }} dauer={dauer} aufloesung={b.art === 'aufloesung'} />;
  if (b.art === 'karte' || b.art === 'platz') {
    const gold = C.teilweise;
    const textStart = b.textAb ?? 4;
    return (
      <>
        {b.dunkel ? <Dunkel ab={10} /> : null}
        <div
          style={{
            position: 'absolute', left: LINKS, top: 520, width: BREITE, boxSizing: 'border-box', padding: '52px 56px 58px', borderRadius: 44,
            background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.16)',
            boxShadow: `0 30px 120px rgba(0,0,0,0.45), inset 0 0 90px ${gold}18`,
            opacity: Math.min(1, s * 1.4), transform: `scale(${1.2 - 0.2 * s}) rotate(${(1 - s) * -5}deg)`,
          }}
        >
          {b.art === 'platz' ? (
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 30 }}>
              <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 150, lineHeight: 1, color: gold, letterSpacing: '-0.05em' }}>{b.nr}</span>
              {b.partner ? (
                <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 104, lineHeight: 1.02, color: C.text }}>
                  {b.titel}
                  <br />
                  <span style={{ color: gold }}>&amp;</span> {b.partner}
                </span>
              ) : (
                <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: (b.titel || '').length > 9 ? 112 : 136, lineHeight: 1, color: C.text }}>{b.titel}</span>
              )}
            </div>
          ) : (
            <>
              <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: (b.titel || '').length > 10 ? 118 : 148, lineHeight: 1, letterSpacing: '-0.02em', color: C.text }}>{b.titel}</div>
              {b.unter ? <div style={{ marginTop: 22, fontFamily: SANS, fontWeight: 600, fontSize: 36, lineHeight: 1.25, color: gold }}>{b.unter}</div> : null}
            </>
          )}
        </div>
        {b.text ? (
          <Block top={b.partner ? 950 : b.art === 'platz' ? 860 : 930}>
            {b.dunkel ? <PointeText text={b.text} ab={Math.min(18, dauer / 3)} dauer={dauer} groesse={b.text.length > 26 ? 124 : 152} /> : <GrossText text={b.text} start={textStart} groesse={88} />}
          </Block>
        ) : null}
      </>
    );
  }
  if (b.art === 'tipp') {
    // Seit 25.12.: Der erste Satz steht klein, der Rest ist die Pointe: groß, kursiv, in Akzentfarbe, erscheint mit der Stimme.
    // Nur ein Satz: er ist selbst die Pointe.
    const [, vor, pointe] = b.text.match(/^(.+?[.!?])\s+(.+)$/) ?? [undefined, '', b.text];
    const n = pointe.replace(/\*/g, '').length;
    const pointeAb = vor ? Math.round((dauer * vor.length) / b.text.length) : 1;
    return (
      <>
        <Dunkel ab={Math.max(8, pointeAb)} />
        <Block top={600}>
          <Etikett text={b.etikett || "So klappt's"} farbe={C.bestaetigt} />
        </Block>
        <Block top={730}>
          {vor ? (
            <>
              <GrossText text={vor} start={1} groesse={76} />
              <div style={{ height: 34 }} />
            </>
          ) : null}
          <PointeText text={pointe} ab={pointeAb} dauer={dauer} groesse={n > 44 ? 112 : n > 26 ? 124 : 152} />
        </Block>
      </>
    );
  }
  if (b.art === 'frage' && b.kommentar) return <KommentarFrage b={b} />;
  if (b.art === 'frage') {
    // Seit 15.12. (Flocke/Deniz 14.12.): Auswahl-Frage im Bild, zwei Antwortwörter als Knöpfe
    const ant = b.antworten ?? [];
    const farben = [C.bestaetigt, C.koralle];
    const restAb = 14;
    return (
      <div style={{ position: 'absolute', left: LINKS, width: BREITE, top: 0, bottom: 300, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 44 }}>
        <GrossText text={b.text} start={0} mitte groesse={104} />
        <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap', justifyContent: 'center' }}>
          {ant.map((a, i) => {
            const k = spring({ frame: f - 6 - i * 4, fps, config: { damping: 11, stiffness: 170 } });
            return (
              <div key={i} style={{ padding: '22px 46px', borderRadius: 999, border: `4px solid ${farben[i % 2]}`, background: `${farben[i % 2]}22`, fontFamily: SANS, fontWeight: 800, fontSize: 66, letterSpacing: '0.02em', color: C.text, opacity: Math.min(1, k * 1.4), transform: `scale(${0.6 + 0.4 * k})`, boxShadow: `0 0 40px ${farben[i % 2]}55` }}>
                {a}
              </div>
            );
          })}
        </div>
        {b.rest ? (
          <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
            <GrossText text={b.rest} start={restAb} serif mitte groesse={70} />
            {b.etikett ? <Etikett text={b.etikett} farbe={C.akzent} statisch /> : null}
          </div>
        ) : null}
      </div>
    );
  }
  // ende
  const logo = interpolate(f, [8, 20], [0, 1], { ...clamp, easing: ease });
  return (
    <>
      <div style={{ position: 'absolute', left: LINKS, width: BREITE, top: 0, bottom: 260, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 70 }}>
        <GrossText text={b.text} start={0} serif mitte groesse={100} />
        <div style={{ opacity: logo, transform: `translateY(${(1 - logo) * 16}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
          {b.etikett ? <Etikett text={b.etikett} farbe={C.akzent} statisch /> : null}
          <Marke />
        </div>
      </div>
    </>
  );
};

const SzenenFolge: React.FC<{ p: KopfsatzProps; starts: number[]; d: number[]; gesamt: number }> = ({ p, starts, d, gesamt }) => {
  const plan = p.szenenPlan ?? [];
  const zeichen = p.karte?.art === 'zeichen' ? p.karte.titel : '';
  let k = 0;
  const gruppen = plan.map((b) => {
    const von = k;
    k += Math.max(1, b.teile);
    const bis = Math.min(k, d.length);
    const from = starts[von] ?? 0;
    const dauer = (bis < d.length ? starts[bis] : gesamt) - from;
    return { b, von, from, dauer };
  });
  const hook = gruppen[0];
  // Seit 27.12.: Rangliste oben (Bank-Feld `rangliste`), Platz 1 wird erst mit der Auflösung aufgedeckt
  const felder = gruppen
    .filter((g) => g.b.rang && g.b.art === 'platz')
    .map((g) => {
      const auf = g.b.geheim ? gruppen.find((x) => x.b.art === 'aufloesung') ?? g : g;
      return { nr: g.b.nr ?? 1, namen: [auf.b.titel, auf.b.partner].filter(Boolean) as string[], an: g.from, ab: auf.from };
    });
  const LOOP = 6; // letzte Bilder: zurück auf den Hook (nahtloser Neustart)
  const loop = interpolate(useCurrentFrame(), [gesamt - LOOP, gesamt - 2], [0, 1], clamp);
  return (
    <>
      {gruppen.map((g, i) =>
        g.b.art === 'hook' ? (
          <Sequence key={i} from={g.from} durationInFrames={g.dauer}>
            <SchnellSzene dauer={g.dauer} sofort>
              <SatzSzene satz={g.b.text} grenzen={starts.slice(g.von, g.von + g.b.teile).map((x) => x - g.from)} gesamt={g.dauer} zeiten={p.wortZeiten} chat={g.b.chat} />
              {g.b.motiv ? <HookMotiv namen={g.b.motiv} /> : null}
            </SchnellSzene>
          </Sequence>
        ) : (
          <Sequence key={i} from={g.from} durationInFrames={g.dauer}>
            <SchnellSzene dauer={i === gruppen.length - 1 ? g.dauer - LOOP : g.dauer}>
              <BildSzene b={g.b.art === 'platz' && g.b.teile > 1 ? { ...g.b, textAb: (starts[g.von + 1] ?? g.from) - g.from + 2 } : g.b} dauer={g.dauer} zeichen={zeichen} />
            </SchnellSzene>
          </Sequence>
        )
      )}
      {felder.length ? <Leiste felder={felder} /> : null}
      {hook && hook.b.art === 'hook' && loop > 0 ? (
        <AbsoluteFill style={{ opacity: loop }}>
          <SatzStandbild satz={hook.b.text} chat={hook.b.chat} />
          {hook.b.motiv ? <HookMotiv namen={hook.b.motiv} /> : null}
        </AbsoluteFill>
      ) : null}
    </>
  );
};

// Hook wie in Bild 0 (für den Loop am Ende): gleicher Satz, gleiche Größe, ohne Bewegung
const SatzStandbild: React.FC<{ satz: string; chat?: ChatDaten }> = ({ satz, chat }) => {
  const rein = satz.replace(/\*/g, '');
  const lang = Math.max(...rein.split(/\s+/).map((w) => w.length)) > 11;
  const g = rein.length > 70 ? 92 : rein.length > 60 ? 100 : rein.length > 48 ? 106 : 124;
  const groesse = Math.min(lang ? Math.min(g, 100) : g, chat ? 100 : 999);
  return (
    <>
    <div style={{ position: 'absolute', left: LINKS, width: BREITE, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingBottom: chat ? 880 : 200 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: '0.26em', fontFamily: SANS, fontWeight: 800, fontSize: groesse, lineHeight: 1.04, letterSpacing: '-0.035em', color: C.text }}>
        {zerlege(satz).map((w, i) => (
          <span key={i} style={{ display: 'inline-block', ...(w.hl ? { color: C.akzent, fontFamily: SERIF, fontWeight: 400, fontStyle: 'italic', letterSpacing: '-0.01em', fontSize: Math.round(groesse * 1.12) } : {}) }}>
            {w.w}
          </span>
        ))}
      </div>
      <div style={{ marginTop: 36, height: 8, width: 420 * 0.55, borderRadius: 4, background: `linear-gradient(90deg, ${C.akzent}, ${C.koralle})` }} />
    </div>
    {chat ? <ChatKarte chat={chat} dauer={1} still /> : null}
    </>
  );
};

// ---------- Komposition ----------
// Der Stempel-Ton schlägt etwa 0,25 s nach seinem Start an; mit 8 Bildern Versatz fällt der Anschlag
// auf Bild 16 der Urteil-Szene, wo der Stempel im Bild aufsetzt (spring ab Bild 10 erreicht dort 1).
const STEMPEL_AB = 8;
export const Kopfsatz: React.FC<KopfsatzProps> = (p) => {
  const d = p.szenen ?? STANDARD_SZENEN;
  const starts = d.reduce<number[]>((acc, x, i) => [...acc, i === 0 ? 0 : acc[i - 1] + d[i - 1]], []);
  const gesamt = d.reduce((a, b) => a + b, 0);
  const szenenFormat = p.format === 'szenen' && !!p.szenenPlan?.length;
  const einSatz = p.format === 'ein-satz' || szenenFormat; // gleiche Ton- und Längenregeln (kein Vorlauf, kein Stempel)
  const teile: React.ReactNode[] = einSatz ? [] : [
    <Hook p={p} />,
    <Zitat p={p} />,
    <TextSzene etikett={p.etiketten?.[1] || 'Was das heißt'} text={p.gemeint} farbe={p.modus === 'sterne' ? C.teilweise : undefined} />,
    p.modus === 'sterne' ? <TextSzene etikett={p.etiketten?.[2] || 'Aber'} text={p.aber} farbe={C.koralle} /> : <Forschung p={p} />,
    p.modus === 'sterne' && p.karte ? <Karte p={p} /> : <UrteilSzene p={p} />,
    <TextSzene etikett={p.etiketten?.[3] || 'Was du damit machst'} text={p.tipp} farbe={C.bestaetigt} />,
    <Ende p={p} />,
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: C.grund }}>
      <Aurora />
      {p.modus === 'sterne' ? <Sternenfeld /> : null}
      <Orb grenzen={starts} />
      {p.musik ? (
        <Audio
          src={staticFile(p.musik)}
          volume={(f) => (p.musikLautstaerke ?? 0.11) * (einSatz ? interpolate(f, [gesamt - 9, gesamt], [1, 0], clamp) : interpolate(f, [0, 12, gesamt - 24, gesamt], [0, 1, 1, 0], clamp))}
        />
      ) : null}
      {p.stempel && !einSatz ? (
        <Sequence from={starts[4] + STEMPEL_AB} durationInFrames={45}>
          <Audio src={staticFile(p.stempel)} volume={0.35} />
        </Sequence>
      ) : null}
      {p.audio && p.ton
        ? p.ton.map((t, i) => (
            <Sequence key={'ton' + i} from={starts[i]} durationInFrames={d[i]}>
              <Audio src={staticFile(p.audio!)} startFrom={Math.round(t.start * 30)} endAt={Math.max(Math.round(t.start * 30) + 1, Math.round(t.ende * 30))} />
            </Sequence>
          ))
        : null}
      {einSatz && !szenenFormat ? <SatzSzene satz={p.satz || p.hook} grenzen={starts} gesamt={gesamt} zeiten={p.wortZeiten} /> : null}
      {szenenFormat ? <SzenenFolge p={p} starts={starts} d={d} gesamt={gesamt} /> : null}
      {teile.map((t, i) => (
        <Sequence key={i} from={starts[i]} durationInFrames={d[i]}>
          <Szene dauer={d[i]} sofort={i === 0}>
            {t}
          </Szene>
        </Sequence>
      ))}
      <Vignette />
      <Koernung />
    </AbsoluteFill>
  );
};
