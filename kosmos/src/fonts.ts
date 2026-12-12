import { continueRender, delayRender, staticFile } from 'remotion';

export const SERIF = 'KosmosSerif';

const handle = delayRender('Schrift laden');
const faces = [500, 600].flatMap((w) =>
  ['latin', 'latin-ext'].map(
    (sub) => new FontFace(SERIF, `url(${staticFile(`fonts/fraunces-${sub}-${w}-normal.woff2`)}) format('woff2')`, { weight: String(w) })
  )
);
Promise.all(faces.map((f) => f.load().then((ff) => (document as any).fonts.add(ff))))
  .then(() => continueRender(handle))
  .catch(() => continueRender(handle));
