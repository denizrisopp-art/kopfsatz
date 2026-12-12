import React from 'react';
import { Composition } from 'remotion';
import { Kosmos, KosmosProps } from './Kosmos';

const beispiel: KosmosProps = {
  id: 'beispiel',
  thema: 'herz',
  satz: 'Wer spürt dein Herz, bevor du etwas sagst?',
  stimme: 'gen/01-herzfeld-stimme.wav',
  musik: 'gen/01-herzfeld-musik.wav',
  pegel: [],
  saetze: [0, 2.6, 7.5, 9.6],
};

export const Root: React.FC = () => (
  <Composition
    id="Kosmos"
    component={Kosmos as any}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={360}
    defaultProps={beispiel}
    calculateMetadata={({ props }: any) => ({ durationInFrames: props.dauer ?? 360 })}
  />
);
