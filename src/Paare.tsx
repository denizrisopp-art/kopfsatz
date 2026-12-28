// Kurzes Paare-Reel (seit 30.12.2026, Deniz' Ja vom 28.12.): 9 bis 12 Sekunden, Aufbau wie der Bildpost „Paare Teil 1“.
// Überschrift, erster Spruch und alle Namen stehen ab Bild 0. Die weiteren Sprüche kommen im Sprechtakt dazu, nichts wackelt.
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { SANS, SERIF } from './fonts';
import { SYMBOL } from './symbole';

const TEXT = '#F5F1EA';
const GOLD = '#FFC857';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export interface PaareDaten { titel: string; paare: { a: string; b: string; text: string }[]; teilen: string }

const Symbol: React.FC<{ name: string }> = ({ name }) => {
  const [box, d] = SYMBOL[name];
  return (
    <svg viewBox={box} width={52} height={52} style={{ flexShrink: 0 }}>
      <path d={d} transform="scale(1 -1)" fill={GOLD} stroke={GOLD} strokeWidth={26} />
    </svg>
  );
};

// Sichere Zone auf TikTok (gemessen auf Deniz' iPhone): x 120 bis 890, y 252 bis 1220
export const PaareSzene: React.FC<{ d: PaareDaten; starts: number[] }> = ({ d, starts }) => {
  const f = useCurrentFrame();
  const teilenAb = starts[d.paare.length - 1] ?? 0;
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 120, top: 262, width: 770, color: TEXT }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 82, lineHeight: 1.06, letterSpacing: '-0.035em', height: 206 }}>
          {d.titel.split('*').map((t, i) => (
            <span key={i} style={i % 2 ? { fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: 104, lineHeight: 0.8, letterSpacing: '-0.01em', color: '#A493FF' } : undefined}>{t}</span>
          ))}
        </div>
        {d.paare.map((p, i) => {
          const da = i === 0 ? 1 : interpolate(f, [starts[i] - 2, starts[i] + 5], [0, 1], clamp);
          return (
            <div key={i} style={{ height: 226, borderTop: '2px solid rgba(255,255,255,0.12)', paddingTop: 20, boxSizing: 'border-box' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, height: 56, fontFamily: SANS, fontWeight: 700, fontSize: 48, letterSpacing: '-0.02em', color: '#CDC2FF', opacity: 0.5 + 0.5 * da }}>
                <Symbol name={p.a} />{p.a}
                <span style={{ color: '#A9A3B8', fontWeight: 500, margin: '0 6px' }}>+</span>
                <Symbol name={p.b} />{p.b}
              </div>
              <div style={{ marginTop: 6, fontFamily: SANS, fontWeight: 500, fontSize: 50, lineHeight: 1.12, letterSpacing: '-0.03em', opacity: da }}>
                {p.text.split(/(?<=\.)\s+/).map((z, k) => <div key={k}>{z}</div>)}
              </div>
            </div>
          );
        })}
        <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 16, fontFamily: SANS, fontWeight: 800, fontSize: d.teilen.length > 28 ? 42 : 46, letterSpacing: '-0.03em', color: GOLD, whiteSpace: 'nowrap', opacity: interpolate(f, [teilenAb + 8, teilenAb + 16], [0, 1], clamp) }}>
          {d.teilen.replace(/\.$/, '')}
          {/* Teilen-Pfeil wie im Bildpost (Deniz, 27./28.12.) */}
          <svg viewBox="0 2 48 43" width={50} height={45} style={{ flexShrink: 0 }}>
            <path d="M20.5 15V5.2C20.5 3 22.7 2.3 24 3.6L45.2 22.4C46.3 23.4 46.3 24.6 45.2 25.6L24 43.9C22.7 45 20.5 44.3 20.5 42.3V32.6C13.2 32.9 8.2 35 4.7 38.3 3.3 39.6 1 39 1 36.8 1.4 24.5 9.5 15.6 20.5 15Z" fill={GOLD} />
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};
