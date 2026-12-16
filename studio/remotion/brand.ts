import { cancelRender, continueRender, delayRender, staticFile } from 'remotion';

export const C = {
  ink: '#181a1e',
  yellow: '#ffbf09',
  surface: '#f5f6f7',
  line: '#e1e3e5',
  band: '#17191d',
  muted: '#60646a',
  white: '#ffffff',
  mutedOnDark: '#a9adb3',
};

export const FONT = "'DM Sans', Arial, sans-serif";

let loaded = false;
/** Load DM Sans (with Portuguese accents) before any frame is captured. */
export function loadFont() {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const handle = delayRender('DM Sans');
  const face = new FontFace('DM Sans', `url('${staticFile('_shared/dmsans.woff2')}') format('woff2')`, {
    weight: '100 1000',
    style: 'normal',
  });
  face
    .load()
    .then(() => {
      document.fonts.add(face);
      return document.fonts.ready;
    })
    .then(() => continueRender(handle))
    .catch((e) => cancelRender(e));
}
