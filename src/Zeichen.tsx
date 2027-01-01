// Zeichen-Video (Entwurf, 28.12.2026): rund 70 Sekunden über ein einziges Sternzeichen. Schrift steht still, nur Figuren bewegen sich.
// Text nur in der sicheren Zone: x 120 bis 890, y 252 bis 1154.
import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SANS, SERIF } from './fonts';

const TEXT = '#F5F1EA';
const GOLD = '#FFC857';
const LILA = '#A493FF';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

// ab/bis: Bild ab Szenenbeginn, in dem die Zeile gesprochen wird
export interface Zeile { text: string; ab: number; bis: number; art?: 'zitat' | 'gross' | 'gold' | 'klein'; motiv?: string }
export interface Szene { von: number; dauer: number; motiv?: string[]; farbe: string; nr?: number; zeilen: Zeile[]; teilen?: boolean }
export interface ZeichenProps { titel: string; audio: string; musik: string; szenen: Szene[]; dauer: number }

const Motiv: React.FC<{ name: string; i: number; groesse: number; start?: boolean }> = ({ name, i, groesse, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = start ? 1 : spring({ frame: f - i * 4, fps, config: { damping: 12, stiffness: 160 } });
  return <Img src={staticFile(`motive/${name}.svg`)} style={{ width: groesse, height: groesse, filter: 'drop-shadow(0 18px 30px rgba(0,0,0,0.45))', transform: `scale(${s}) translateY(${Math.sin(f / 11 + i * 2) * 9}px) rotate(${Math.sin(f / 16 + i * 2) * 5}deg)` }} />;
};

const Pfeil = () => (
  <svg viewBox="0 2 48 43" width={64} height={58} style={{ flexShrink: 0 }}>
    <path d="M20.5 15V5.2C20.5 3 22.7 2.3 24 3.6L45.2 22.4C46.3 23.4 46.3 24.6 45.2 25.6L24 43.9C22.7 45 20.5 44.3 20.5 42.3V32.6C13.2 32.9 8.2 35 4.7 38.3 3.3 39.6 1 39 1 36.8 1.4 24.5 9.5 15.6 20.5 15Z" fill={GOLD} />
  </svg>
);

const Bild: React.FC<{ s: Szene; erste: boolean }> = ({ s, erste }) => {
  const f = useCurrentFrame();
  const strichAb = s.zeilen[1]?.ab ?? 9999; // Satz wird durchgestrichen, sobald die Antwort kommt
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 95% 48% at 50% 27%, ${s.farbe}4d 0%, ${s.farbe}12 60%, transparent 100%)` }} />
      <div style={{ position: 'absolute', left: 120, top: 352, width: 770, height: 230, display: 'flex', alignItems: 'center', gap: 34 }}>
        {s.nr ? <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 250, lineHeight: 1, letterSpacing: '-0.06em', color: s.farbe, width: 190 }}>{s.nr}</div> : null}
        {(s.motiv ?? []).map((m, i) => <Motiv key={m} name={m} i={i} groesse={210} start={erste} />)}
      </div>
      <div style={{ position: 'absolute', left: 120, top: 612, width: 775 }}>
        {s.zeilen.map((z, i) => {
          if (!z.text) return null;
          const da = erste && i === 0 ? 1 : interpolate(f, [z.ab - 3, z.ab + 4], [0, 1], clamp);
          const gross = z.art === 'gross', zitat = z.art === 'zitat', gold = z.art === 'gold';
          const stil: React.CSSProperties = zitat
            ? { fontFamily: SERIF, fontStyle: 'italic', fontSize: 112, lineHeight: 1.02, letterSpacing: '-0.02em', color: TEXT }
            : { fontFamily: SANS, fontWeight: 800, fontSize: gross ? 88 : z.art === 'klein' ? 56 : 68, lineHeight: 1.08, letterSpacing: '-0.035em', color: gold ? GOLD : TEXT };
          return (
            <div key={i} style={{ ...stil, opacity: da, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 22, textWrap: 'balance' } as React.CSSProperties}>
              {z.motiv ? <Img src={staticFile(`motive/${z.motiv}.svg`)} style={{ width: 92, height: 92, flexShrink: 0 }} /> : null}
              {zitat && s.nr ? (
                <div><span style={{ boxDecorationBreak: 'slice', backgroundImage: `linear-gradient(${GOLD},${GOLD})`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 58%', backgroundSize: `${interpolate(f, [strichAb, strichAb + 12], [0, 100], { ...clamp, easing: ease })}% 9px`, color: f > strichAb + 6 ? '#A9A3B8' : TEXT }}>{z.text}</span></div>
              ) : <span>{z.text}</span>}
              {gold && s.teilen ? <Pfeil /> : null}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Zeichen: React.FC<ZeichenProps> = ({ titel, audio, musik, szenen, dauer }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg,#181330 0%,#0c0a17 62%)' }}>
      {szenen.map((s, i) => <Sequence key={i} from={s.von} durationInFrames={s.dauer}><Bild s={s} erste={i === 0} /></Sequence>)}
      <div style={{ position: 'absolute', left: 120, top: 254, fontFamily: SANS, fontWeight: 700, fontSize: 48, lineHeight: '58px', letterSpacing: '-0.03em', color: TEXT, whiteSpace: 'nowrap' }}>
        {titel.split('*').map((t, i) => <span key={i} style={i % 2 ? { fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: 60, letterSpacing: '-0.01em', color: LILA } : undefined}>{t}</span>)}
      </div>
      <div style={{ position: 'absolute', left: 120, top: 330, width: 770, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.18)', overflow: 'hidden' }}>
        <div style={{ height: '100%', background: GOLD, width: `${(f / dauer) * 100}%` }} />
      </div>
      {audio ? <Audio src={staticFile(audio)} /> : null}
      <Audio loop src={staticFile(musik)} volume={(x) => interpolate(x, [0, 15, dauer - 30, dauer], [0, 0.11, 0.11, 0], clamp)} />
    </AbsoluteFill>
  );
};
