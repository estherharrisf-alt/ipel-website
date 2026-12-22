// Branded share images (1200 x 630 PNG): the title on royal blue with a gold
// rule and the official logo in a white circle. Rendered at build time; no photos.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const font = (file: string) => readFileSync(require.resolve(`@fontsource/${file}`));

const fonts = [
  { name: 'Lora', data: font('lora/files/lora-latin-500-normal.woff'), weight: 500 as const, style: 'normal' as const },
  {
    name: 'DM Sans',
    data: font('dm-sans/files/dm-sans-latin-600-normal.woff'),
    weight: 600 as const,
    style: 'normal' as const,
  },
];

type Node = { type: string; props: { style?: Record<string, unknown>; children?: unknown; [key: string]: unknown } };

// The crest named in content/site.json, shrunk once for every share image.
let logo: Promise<string> | null = null;
function logoDataUri(): Promise<string> {
  const crest = (
    JSON.parse(readFileSync(join(process.cwd(), 'content/site.json'), 'utf8')) as { crest: { file: string } }
  ).crest.file;
  logo ??= sharp(join(process.cwd(), 'src/assets/brand', crest))
    .resize(260, 260, { fit: 'contain', background: '#ffffff' })
    .png()
    .toBuffer()
    .then((b) => `data:image/png;base64,${b.toString('base64')}`);
  return logo;
}
const el = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({
  type,
  props: { style, children },
});

export interface ShareImage {
  eyebrow: string;
  title: string;
  footer: string;
}

export async function renderShareImage({ eyebrow, title, footer }: ShareImage): Promise<Buffer> {
  const size = title.length > 48 ? 60 : title.length > 28 ? 72 : 84;
  const logoSrc = await logoDataUri();
  const tree = el(
    'div',
    {
      width: 1200,
      height: 630,
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      paddingTop: 72,
      paddingLeft: 80,
      paddingRight: 80,
      background: '#103780',
      color: '#ffffff',
      fontFamily: 'DM Sans',
    },
    [
      el('div', { display: 'flex', flexDirection: 'column', gap: 28 }, [
        el('div', { width: 72, height: 5, background: '#BD8B28' }),
        el('div', { fontSize: 30, fontWeight: 600, color: '#DCE4F3' }, eyebrow),
        el(
          'div',
          { fontFamily: 'Lora', fontWeight: 500, fontSize: size, lineHeight: 1.1, letterSpacing: -1, maxWidth: 820 },
          title,
        ),
      ]),
      el(
        'div',
        {
          position: 'absolute',
          top: 64,
          left: 960, // satori ignores right/bottom offsets

          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 168,
          height: 168,
          borderRadius: 84,
          background: '#ffffff',
          border: '4px solid #BD8B28',
        },
        [{ type: 'img', props: { src: logoSrc, width: 116, height: 116, style: { width: 116, height: 116 } } }],
      ),
      el(
        'div',
        {
          position: 'absolute',
          left: 80,
          top: 510,
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          fontSize: 28,
          color: '#DCE4F3',
        },
        [
          el('div', { fontFamily: 'Lora', fontWeight: 500, fontSize: 40, color: '#ffffff' }, 'IPEL'),
          el('div', { width: 2, height: 36, background: '#8FA5D1' }),
          el('div', {}, footer),
        ],
      ),
    ],
  );
  const svg = await satori(tree as Parameters<typeof satori>[0], { width: 1200, height: 630, fonts });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}
