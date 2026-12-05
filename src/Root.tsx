import React from 'react';
import { Composition, Still } from 'remotion';
import './fonts';
import { Kopfsatz, KopfsatzProps, kopfsatzDauer } from './Kopfsatz';
import beispiel from './beispiel.json';
import { Titelbild, TitelbildProps } from './Titelbild';

export const Root: React.FC = () => (
  <>
  <Composition
    id="Kopfsatz"
    component={Kopfsatz as any}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={kopfsatzDauer(beispiel as KopfsatzProps)}
    defaultProps={beispiel as KopfsatzProps}
    calculateMetadata={({ props }) => ({ durationInFrames: kopfsatzDauer(props as KopfsatzProps) })}
  />
  {/* seit 05.12.: Titelbild für cover_url (Standbild, mittlerer 3:4-Ausschnitt) */}
  <Still id="Titelbild" component={Titelbild as any} width={1080} height={1920} defaultProps={{ serie: (beispiel as any).serie, hook: (beispiel as any).hook } as TitelbildProps} />
  </>
);
