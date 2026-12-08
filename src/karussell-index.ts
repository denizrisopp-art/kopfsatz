// Eigener Einstieg für das Karussell, damit der Reel-Ablauf (src/index.ts, Root.tsx) unberührt bleibt.
import React from 'react';
import { registerRoot, Still } from 'remotion';
import './fonts';
import { Karussell, KarussellProps, K_BREITE, K_HOEHE } from './Karussell';

const beispiel: KarussellProps = {
  serie: 'Sonntags-Ranking',
  nummer: 1,
  gesamt: 5,
  folie: { art: 'hook', gedanke: 'Beispiel *Gedanke*.', titel: 'Titel', frage: 'Frage?' },
};

const KarussellRoot: React.FC = () =>
  React.createElement(Still, { id: 'Karussell', component: Karussell as any, width: K_BREITE, height: K_HOEHE, defaultProps: beispiel });

registerRoot(KarussellRoot);
