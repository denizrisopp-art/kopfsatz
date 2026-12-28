// Kurzes Paare-Reel (seit 28.12.2026, Deniz: „eher ein Paar-Reel“): 9 bis 12 Sekunden, je Paar ein eigenes, großes Bild.
// Der erste Spruch steht ab Bild 0 ganz da, die Überschrift läuft klein mit. Danach kommt der zweite Satz, sobald er gesprochen wird.
// Schrift steht still (Deniz, 27.12.), nur die Figuren bewegen sich.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SANS, SERIF } from './fonts';
import { FIGUR } from './Rangliste';
import { SYMBOL } from './symbole';

const TEXT = '#F5F1EA';
const GOLD = '#FFC857';
const FARBEN = ['#A493FF', '#FF7FB0', '#4FD1E0'];
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// satzAb: Bild (ab Szenenbeginn), ab dem der jeweilige Satz gesprochen wird
export interface PaareDaten { titel: string; paare: { a: string; b: string; text: string; satzAb?: number[]; aktion?: string }[]; teilen: string }

const Symbol: React.FC<{ name: string }> = ({ name }) => {
  const [box, d] = SYMBOL[name];
  return (
    <svg viewBox={box} width={58} height={58} style={{ flexShrink: 0 }}>
      <path d={d} transform="scale(1 -1)" fill={GOLD} stroke={GOLD} strokeWidth={26} />
    </svg>
  );
};

const Paar: React.FC<{ p: PaareDaten['paare'][number]; farbe: string; erstes: boolean; teilen?: string }> = ({ p, farbe, erstes, teilen }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const saetze = p.text.split(/(?<=\.)\s+/);
  const letzter = p.satzAb?.[saetze.length - 1] ?? 30;
  const fragt = erstes ? (p.satzAb?.[0] ?? 40) + 12 : letzter + 5; // beim ersten Paar früher, weil der Spruch schon steht
  const figur = (n: string, i: number) => {
    const s = erstes ? 1 : spring({ frame: f - i * 3, fps, config: { damping: 12, stiffness: 170 } });
    return <Img key={n} src={staticFile(`motive/${FIGUR[n]}.svg`)} style={{ width: 200, height: 200, filter: 'drop-shadow(0 18px 30px rgba(0,0,0,0.45))', transform: `scale(${s}) translateY(${Math.sin(f / 8 + i * 2.4) * 9}px) rotate(${Math.sin(f / 12 + i * 2) * 5}deg)` }} />;
  };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 45% at 50% 28%, ${farbe}4a 0%, ${farbe}10 60%, transparent 100%)` }} />
      <div style={{ position: 'absolute', left: 120, top: 358, width: 770, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 44 }}>
        {figur(p.a, 0)}
        {figur(p.b, 1)}
      </div>
      <div style={{ position: 'absolute', left: 120, top: 572, width: 780, display: 'flex', alignItems: 'center', gap: 12, fontFamily: SANS, fontWeight: 700, fontSize: 54, letterSpacing: '-0.025em', color: '#CDC2FF', whiteSpace: 'nowrap' }}>
        <Symbol name={p.a} />{p.a}
        <span style={{ color: '#A9A3B8', fontWeight: 500, margin: '0 6px' }}>+</span>
        <Symbol name={p.b} />{p.b}
      </div>
      <div style={{ position: 'absolute', left: 120, top: 656, width: 775, fontFamily: SANS, fontWeight: 800, fontSize: 88, lineHeight: 1.04, letterSpacing: '-0.04em', color: TEXT }}>
        {saetze.map((z, i) => {
          const ab = p.satzAb?.[i] ?? i * 30;
          const da = erstes ? 1 : interpolate(f, [ab - 3, ab + 3], [0, 1], clamp);
          return <div key={i} style={{ opacity: da, marginBottom: 10, textWrap: 'balance' } as React.CSSProperties}>{z}</div>;
        })}
        {/* Aufforderung je Paar (Deniz, 28.12.): nur Text, wird nicht gesprochen, bei jedem Paar eine andere */}
        {p.aktion ? (
          <div style={{ display: 'inline-block', marginTop: 14, padding: '13px 26px 15px', borderRadius: 40, border: '2px solid rgba(205,194,255,0.55)', background: 'rgba(164,147,255,0.16)', fontWeight: 600, fontSize: 42, lineHeight: 1, letterSpacing: '-0.02em', color: TEXT, whiteSpace: 'nowrap', opacity: interpolate(f, [fragt, fragt + 6], [0, 1], clamp) }}>
            {p.aktion}
          </div>
        ) : null}
      </div>
      {teilen ? (
        <div style={{ position: 'absolute', left: 120, top: 1084, display: 'flex', alignItems: 'center', gap: 18, fontFamily: SANS, fontWeight: 800, fontSize: teilen.length > 28 ? 45 : 54, letterSpacing: '-0.035em', color: GOLD, whiteSpace: 'nowrap', opacity: interpolate(f, [letzter + 14, letzter + 20], [0, 1], clamp) }}>
          {teilen.replace(/\.$/, '')}
          {/* Teilen-Pfeil wie im Bildpost (Deniz, 27./28.12.) */}
          <svg viewBox="0 2 48 43" width={58} height={52} style={{ flexShrink: 0 }}>
            <path d="M20.5 15V5.2C20.5 3 22.7 2.3 24 3.6L45.2 22.4C46.3 23.4 46.3 24.6 45.2 25.6L24 43.9C22.7 45 20.5 44.3 20.5 42.3V32.6C13.2 32.9 8.2 35 4.7 38.3 3.3 39.6 1 39 1 36.8 1.4 24.5 9.5 15.6 20.5 15Z" fill={GOLD} />
          </svg>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// Sichere Zone auf TikTok (gemessen auf Deniz' iPhone): x 120 bis 890, y 252 bis 1154. Seit 28.12.: Kommentare liegen auf dem iPhone schon ab y 1181
export const PaareSzene: React.FC<{ d: PaareDaten; starts: number[]; gesamt: number }> = ({ d, starts, gesamt }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {d.paare.map((p, i) => (
        <Sequence key={i} from={starts[i]} durationInFrames={(starts[i + 1] ?? gesamt) - starts[i]}>
          <Paar p={p} farbe={FARBEN[i % FARBEN.length]} erstes={i === 0} teilen={i === d.paare.length - 1 ? d.teilen : undefined} />
        </Sequence>
      ))}
      <div style={{ position: 'absolute', left: 120, top: 258, width: 775, fontFamily: SANS, fontWeight: 700, fontSize: 48, lineHeight: '58px', letterSpacing: '-0.03em', color: TEXT, whiteSpace: 'nowrap' }}>
        {d.titel.split('*').map((t, i) => (
          <span key={i} style={i % 2 ? { fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: 60, letterSpacing: '-0.01em', color: '#A493FF' } : undefined}>{t}</span>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 120, top: 334, width: 770, display: 'flex', gap: 10 }}>
        {d.paare.map((_, i) => (
          <div key={i} style={{ flex: 1, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.18)', overflow: 'hidden' }}>
            <div style={{ height: '100%', background: GOLD, width: `${interpolate(f, [starts[i], starts[i + 1] ?? gesamt], [0, 100], { ...clamp, easing: Easing.linear })}%` }} />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
