import React from 'react';
import { Composition, registerRoot } from 'remotion';
import './fonts';
import { Zeichen, ZeichenProps } from './Zeichen';

const leer: ZeichenProps = { titel: '', audio: '', musik: 'musik/bett-1.m4a', szenen: [], dauer: 30 };
registerRoot(() => (
  <Composition id="Zeichen" component={Zeichen as any} width={1080} height={1920} fps={30} durationInFrames={30} defaultProps={leer}
    calculateMetadata={({ props }) => ({ durationInFrames: (props as unknown as ZeichenProps).dauer })} />
));
