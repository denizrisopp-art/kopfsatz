import React from 'react';
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { SERIF } from './fonts';

// Kosmos-Pilot: Nilo, ein kleines Sternenwesen, erklärt in unter 15 Sekunden genau einen Gedanken.
// Ein Satz steht vom ersten bis zum letzten Bild groß im Bild (Regel Deniz 11.12.). Alles ist Vektor, kein KI-Video.

export type KosmosProps = {
  id: string;
  thema: 'herz' | 'mond' | 'sternenstaub';
  satz: string;
  stimme: string;
  musik: string;
  pegel: number[]; // Lautstärke der Stimme je Bild, 0 bis 1 (für den Mund)
  saetze: number[]; // Startzeit jedes gesprochenen Satzes in Sekunden
};

const GOLD = '#F3C969';
const CREME = '#FFF6E6';
const NACHT = '#0A0F2E';

// fester Zufall, damit jedes Bild gleich rendert
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const Sterne: React.FC<{ frame: number }> = ({ frame }) => {
  const sterne = React.useMemo(
    () =>
      Array.from({ length: 170 }, (_, i) => ({
        x: rnd(i) * 1080,
        y: rnd(i + 500) * 1920,
        r: 0.8 + rnd(i + 900) * 2.6,
        gold: rnd(i + 1300) > 0.72,
        phase: rnd(i + 1700) * Math.PI * 2,
        tiefe: 0.2 + rnd(i + 2100) * 0.8,
      })),
    []
  );
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {sterne.map((s, i) => {
        const y = (s.y + frame * 0.35 * s.tiefe) % 1920;
        const o = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(frame / 14 + s.phase));
        return <circle key={i} cx={s.x} cy={y} r={s.r} fill={s.gold ? GOLD : '#E9ECFF'} opacity={o * (0.5 + s.tiefe / 2)} />;
      })}
      {[0, 1, 2, 3, 4].map((i) => {
        const x = 120 + rnd(i + 40) * 840;
        const y = 700 + rnd(i + 80) * 1100;
        const sc = 0.6 + 0.5 * Math.abs(Math.sin(frame / 22 + i * 1.7));
        return (
          <path
            key={'f' + i}
            d="M0,-14 Q2,-2 14,0 Q2,2 0,14 Q-2,2 -14,0 Q-2,-2 0,-14 Z"
            fill={GOLD}
            transform={`translate(${x},${y}) scale(${sc})`}
            opacity={0.85}
          />
        );
      })}
    </svg>
  );
};

const Himmel: React.FC<{ frame: number }> = ({ frame }) => {
  const d = frame * 0.6;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NACHT} 0%, #1A1550 48%, #2E1A5C 78%, #3A1F5E 100%)` }}>
      <div style={{ position: 'absolute', left: -200 + d * 0.3, top: 980, width: 900, height: 700, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(138,92,214,0.42), rgba(138,92,214,0))' }} />
      <div style={{ position: 'absolute', right: -260 - d * 0.2, top: 520, width: 860, height: 640, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(70,110,220,0.35), rgba(70,110,220,0))' }} />
      <div style={{ position: 'absolute', left: 260, top: 1500 - d * 0.15, width: 760, height: 520, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(243,201,105,0.16), rgba(243,201,105,0))' }} />
      <Sterne frame={frame} />
    </AbsoluteFill>
  );
};

// Pummeliger fünfzackiger Stern, Spitzen über dicke runde Kontur weich gemacht
const sternPunkte = (R: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? R : r;
    return `${(Math.cos(a) * rad).toFixed(1)},${(Math.sin(a) * rad).toFixed(1)}`;
  }).join(' ');

const Nilo: React.FC<{ frame: number; mund: number; blick?: number; laterneHoch?: number }> = ({ frame, mund, blick = 0, laterneHoch = 0 }) => {
  // Blinzeln alle ~3,3 s für 5 Bilder
  const b = frame % 100;
  const lid = b >= 60 && b < 66 ? Math.abs(b - 63) / 3 : 1;
  const welle = Math.sin(frame / 9);
  const schwing = Math.sin(frame / 16) * 9 - laterneHoch * 35;
  const mx = blick * 7;
  return (
    <svg width={420} height={460} viewBox="-210 -210 420 460" style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id="koerper" cx="45%" cy="38%" r="70%">
          <stop offset="0%" stopColor="#FFFDF7" />
          <stop offset="65%" stopColor={CREME} />
          <stop offset="100%" stopColor="#F2D9A8" />
        </radialGradient>
        <radialGradient id="schein">
          <stop offset="0%" stopColor="rgba(255,226,150,0.55)" />
          <stop offset="100%" stopColor="rgba(255,226,150,0)" />
        </radialGradient>
        <radialGradient id="licht">
          <stop offset="0%" stopColor="rgba(255,210,110,0.9)" />
          <stop offset="100%" stopColor="rgba(255,210,110,0)" />
        </radialGradient>
      </defs>
      <circle r={205} fill="url(#schein)" />
      {/* Umhang */}
      <path
        d={`M-78,10 C-104,70 ${-128 + welle * 8},130 ${-120 + welle * 10},176 Q-60,${160 + welle * 8} 0,${178 - welle * 6} Q60,${160 - welle * 8} ${120 - welle * 10},176 C${128 - welle * 8},130 104,70 78,10 Z`}
        fill="#1C2B74"
      />
      {[[-80, 120], [-30, 150], [40, 140], [88, 110], [-6, 100], [60, 170]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y + welle * 3} r={3.2} fill={GOLD} opacity={0.6 + 0.4 * Math.sin(frame / 8 + i)} />
      ))}
      {/* Körper */}
      <polygon points={sternPunkte(126, 80)} fill="url(#koerper)" stroke="url(#koerper)" strokeWidth={46} strokeLinejoin="round" />
      {/* Wangen */}
      <ellipse cx={-58} cy={26} rx={17} ry={10} fill="#F4A6A0" opacity={0.5} />
      <ellipse cx={58} cy={26} rx={17} ry={10} fill="#F4A6A0" opacity={0.5} />
      {/* Augen */}
      {[-34, 34].map((x) => (
        <g key={x} transform={`translate(${x + mx},-6) scale(1,${lid})`}>
          <ellipse rx={15} ry={21} fill="#1E1638" />
          <circle cx={4} cy={-8} r={5.5} fill="#fff" />
          <circle cx={-5} cy={7} r={2.4} fill="#fff" opacity={0.8} />
        </g>
      ))}
      {/* Mund: kleines Lächeln, öffnet sich mit der Stimme */}
      {mund > 0.08 ? (
        <ellipse cx={mx * 0.6} cy={30} rx={9 + mund * 4} ry={3 + mund * 10} fill="#5A2A3A" />
      ) : (
        <path d={`M${-10 + mx * 0.6},26 Q${mx * 0.6},36 ${10 + mx * 0.6},26`} stroke="#5A2A3A" strokeWidth={4} fill="none" strokeLinecap="round" />
      )}
      {/* Laterne an der rechten Spitze */}
      <g transform={`translate(128,-30) rotate(${schwing})`}>
        <circle cx={0} cy={66} r={70} fill="url(#licht)" opacity={0.75 + 0.25 * Math.sin(frame / 5)} />
        <line x1={0} y1={0} x2={0} y2={34} stroke="#B98A2E" strokeWidth={4} strokeLinecap="round" />
        <path d="M-10,34 Q0,24 10,34" stroke="#B98A2E" strokeWidth={4} fill="none" />
        <rect x={-17} y={36} width={34} height={44} rx={10} fill={GOLD} stroke="#B98A2E" strokeWidth={4} />
        <rect x={-9} y={44} width={18} height={28} rx={6} fill="#FFF1C2" />
        <rect x={-13} y={78} width={26} height={7} rx={3} fill="#B98A2E" />
      </g>
    </svg>
  );
};

const herzPfad = 'M0,30 C-40,0 -60,-22 -40,-44 C-24,-60 -6,-52 0,-38 C6,-52 24,-60 40,-44 C60,-22 40,0 0,30 Z';

const Herz: React.FC<{ frame: number; ein: number }> = ({ frame, ein }) => {
  const takt = (frame % 26) / 26;
  const puls = 1 + 0.12 * Math.exp(-takt * 9) + 0.06 * Math.exp(-Math.max(0, takt - 0.22) * 12) * (takt > 0.22 ? 1 : 0);
  return (
    <svg width={1080} height={1000} viewBox="-540 -500 1080 1000" style={{ position: 'absolute', left: 0, top: 820, opacity: ein }}>
      <defs>
        <radialGradient id="herzglut">
          <stop offset="0%" stopColor="rgba(255,120,140,0.6)" />
          <stop offset="100%" stopColor="rgba(255,120,140,0)" />
        </radialGradient>
        <linearGradient id="herzfarbe" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF9AA8" />
          <stop offset="100%" stopColor="#E0456A" />
        </linearGradient>
      </defs>
      {/* Feldlinien wie bei einem Magneten, wandern langsam */}
      {[1, 2, 3, 4].map((k) => (
        <g key={k} opacity={0.55 - k * 0.09}>
          {[-1, 1].map((s) => (
            <ellipse
              key={s}
              cx={s * 70 * k}
              cy={0}
              rx={70 * k}
              ry={110 * k * 0.8}
              fill="none"
              stroke={GOLD}
              strokeWidth={3}
              strokeDasharray="14 18"
              strokeDashoffset={-frame * 1.6 * s}
            />
          ))}
        </g>
      ))}
      {/* Wellen, die mit jedem Schlag nach außen laufen */}
      {[0, 1, 2].map((i) => {
        const t = ((frame + i * 26) % 78) / 78;
        return <circle key={i} r={60 + t * 380} fill="none" stroke="rgba(255,170,180,0.9)" strokeWidth={4 - t * 3} opacity={(1 - t) * 0.6} />;
      })}
      <circle r={170} fill="url(#herzglut)" />
      <path d={herzPfad} fill="url(#herzfarbe)" transform={`scale(${3.1 * puls}) translate(0,8)`} />
      <path d="M-22,-36 Q-34,-30 -32,-18" stroke="rgba(255,255,255,0.7)" strokeWidth={4} fill="none" strokeLinecap="round" transform={`scale(${3.1 * puls}) translate(0,8)`} />
    </svg>
  );
};

const Mond: React.FC<{ frame: number; ein: number; fortschritt: number }> = ({ frame, ein, fortschritt }) => {
  // von zunehmender Sichel zum Vollmond
  const versatz = interpolate(fortschritt, [0, 1], [110, 440], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const R = 190;
  return (
    <svg width={700} height={700} viewBox="-350 -350 700 700" style={{ position: 'absolute', left: 340, top: 640, opacity: ein }}>
      <defs>
        <radialGradient id="mondglut">
          <stop offset="40%" stopColor="rgba(255,236,190,0.45)" />
          <stop offset="100%" stopColor="rgba(255,236,190,0)" />
        </radialGradient>
        <radialGradient id="mondflaeche" cx="40%" cy="35%">
          <stop offset="0%" stopColor="#FFF8E4" />
          <stop offset="100%" stopColor="#EBD9AE" />
        </radialGradient>
        <mask id="phase">
          <rect x={-350} y={-350} width={700} height={700} fill="black" />
          <circle r={R} fill="white" />
          <circle r={R + 4} cx={-versatz} fill="black" />
        </mask>
      </defs>
      <circle r={R * (1.6 + 0.04 * Math.sin(frame / 12)) * (0.6 + 0.4 * fortschritt)} fill="url(#mondglut)" />
      <circle r={R} fill="rgba(255,240,210,0.07)" />
      <g mask="url(#phase)">
        <circle r={R} fill="url(#mondflaeche)" />
        <circle cx={-50} cy={-40} r={28} fill="#E2CC98" opacity={0.6} />
        <circle cx={60} cy={30} r={40} fill="#E2CC98" opacity={0.5} />
        <circle cx={-20} cy={90} r={18} fill="#E2CC98" opacity={0.6} />
        <circle cx={90} cy={-80} r={14} fill="#E2CC98" opacity={0.5} />
      </g>
    </svg>
  );
};

// kleine Wolke, über die Nilo nicht schlafen kann
const Wolke: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => (
  <svg width={360} height={160} viewBox="0 0 360 160" style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, opacity: o }}>
    <path d="M40,130 Q0,130 10,95 Q20,60 70,72 Q80,25 140,30 Q190,10 220,55 Q280,40 300,85 Q350,95 330,130 Z" fill="rgba(190,180,240,0.28)" />
  </svg>
);

const Sternenstaub: React.FC<{ frame: number; start: number; fps: number }> = ({ frame, start, fps }) => {
  // Ein Stern leuchtet auf, sein Staub fliegt herab und formt einen Menschen
  const t = (frame - start) / fps;
  const punkte = React.useMemo(() => {
    const p: { x: number; y: number }[] = [];
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      p.push({ x: Math.cos(a) * 95, y: -170 + Math.sin(a) * 110 });
    }
    for (let i = 0; i < 90; i++) {
      const a = Math.PI + (i / 89) * Math.PI;
      p.push({ x: Math.cos(a) * 260, y: 230 + Math.sin(a) * 200 });
    }
    for (let i = 0; i < 110; i++) {
      p.push({ x: (rnd(i + 3000) - 0.5) * 420, y: 70 + rnd(i + 3300) * 170 });
    }
    return p;
  }, []);
  const blitz = interpolate(t, [0, 0.35, 1.4], [0, 1, 0.25], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <svg width={1080} height={1100} viewBox="-540 -550 1080 1100" style={{ position: 'absolute', left: -150, top: 700 }}>
      <defs>
        <radialGradient id="nova">
          <stop offset="0%" stopColor="rgba(255,240,200,1)" />
          <stop offset="30%" stopColor="rgba(243,201,105,0.6)" />
          <stop offset="100%" stopColor="rgba(243,201,105,0)" />
        </radialGradient>
      </defs>
      <circle cx={0} cy={-420} r={60 + blitz * 170} fill="url(#nova)" opacity={blitz} />
      {punkte.map((p, i) => {
        const verz = rnd(i + 5000) * 0.9;
        const k = Easing.out(Easing.cubic)(Math.min(1, Math.max(0, (t - 0.25 - verz) / 1.6)));
        const sx = (rnd(i + 6000) - 0.5) * 60;
        const x = sx + (p.x - sx) * k + Math.sin(frame / 10 + i) * 2 * k;
        const y = -420 + (p.y + 420) * k;
        const o = t < 0.25 + verz ? 0 : 0.5 + 0.5 * Math.sin(frame / 7 + i);
        return <circle key={i} cx={x} cy={y} r={i % 7 === 0 ? 5 : 3.2} fill={i % 3 === 0 ? '#FFF1C2' : GOLD} opacity={o} />;
      })}
    </svg>
  );
};

export const Kosmos: React.FC<KosmosProps> = ({ thema, satz, stimme, musik, pegel, saetze }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const mund = Math.min(1, (pegel[frame] ?? 0) * 1.0);
  const s2 = Math.round((saetze[1] ?? 2.5) * fps);
  const letzter = Math.round((saetze[saetze.length - 1] ?? 9) * fps);

  // Szene 1: Nilo fliegt aus der Tiefe auf die Kamera zu (ab Bild 0 sichtbar)
  const anflug = Easing.out(Easing.cubic)(Math.min(1, frame / Math.max(30, s2 - 6)));
  // Szene 2: Nilo rückt zur Seite und zeigt das Thema; zum letzten Satz kommt er wieder näher
  const zurSeite = spring({ frame: frame - s2, fps, config: { damping: 16, mass: 0.9 } });
  const zurueck = spring({ frame: frame - letzter, fps, config: { damping: 18 } });
  const seitlich = thema === 'mond' ? -230 : thema === 'herz' ? -250 : 270;
  const zielY = thema === 'herz' ? 880 : thema === 'mond' ? 1240 : 1480;
  const x = 540 + interpolate(anflug, [0, 1], [180, 0]) + seitlich * zurSeite * (1 - (thema === 'sternenstaub' ? 0 : 0.35) * zurueck);
  const y = interpolate(anflug, [0, 1], [760, 1180]) + (zielY - 1180) * zurSeite + Math.sin(frame / 18) * 14;
  const groesse = interpolate(anflug, [0, 1], [0.28, 1.25]) * (1 - 0.22 * zurSeite + 0.1 * zurueck);
  const neigung = interpolate(anflug, [0, 1], [-14, 0]) + Math.sin(frame / 22) * 4;
  const blick = thema === 'sternenstaub' ? -1 : 1;
  const themaEin = interpolate(frame, [s2 - 4, s2 + 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const mondFortschritt = interpolate(frame, [s2, durationInFrames - 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const kamera = 1 + frame / durationInFrames * 0.05;
  const musikLaut = (f: number) => interpolate(f, [0, durationInFrames - 15, durationInFrames], [0.13, 0.13, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: NACHT, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${kamera})` }}>
        <Himmel frame={frame} />
        {thema === 'mond' && (
          <>
            <Mond frame={frame} ein={themaEin} fortschritt={mondFortschritt} />
            <Wolke x={80 + frame * 0.5} y={1560} s={1.2} o={themaEin} />
            <Wolke x={620 - frame * 0.4} y={1460} s={0.9} o={themaEin * 0.8} />
          </>
        )}
        {frame >= s2 - 4 && thema === 'herz' && <Herz frame={frame} ein={themaEin} />}
        {frame >= s2 && thema === 'sternenstaub' && <Sternenstaub frame={frame} start={s2} fps={fps} />}
        <div
          style={{
            position: 'absolute',
            left: x - 210 * groesse,
            top: y - 210 * groesse,
            width: 420,
            height: 460,
            transform: `scale(${groesse}) rotate(${neigung}deg)`,
            transformOrigin: '0 0',
          }}
        >
          <Nilo frame={frame} mund={mund} blick={blick * zurSeite} laterneHoch={thema === 'sternenstaub' ? zurSeite : 0} />
        </div>
      </AbsoluteFill>
      {/* Der eine Satz, groß, ab dem ersten Bild */}
      <div
        style={{
          position: 'absolute',
          top: 250,
          left: 70,
          right: 70,
          textAlign: 'center',
          fontFamily: SERIF,
          fontWeight: 600,
          fontSize: satz.length > 50 ? 84 : 96,
          lineHeight: 1.14,
          color: CREME,
          letterSpacing: -0.5,
          textShadow: '0 0 28px rgba(243,201,105,0.35), 0 4px 18px rgba(10,15,46,0.8)',
        }}
      >
        {satz}
      </div>
      <Audio src={staticFile(stimme)} />
      <Audio src={staticFile(musik)} volume={musikLaut} />
    </AbsoluteFill>
  );
};
