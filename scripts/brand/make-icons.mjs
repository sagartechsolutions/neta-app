// Redraws favicon.svg and the PNG app icons from the symbol chosen in src/config.ts (BRAND_SYMBOL).
// Needs Playwright with Chromium and the Inter font installed: node scripts/brand/make-icons.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const root = new URL('../../', import.meta.url).pathname;
const cfg = fs.readFileSync(root + 'src/config.ts', 'utf8');
const pick = (re, d) => (cfg.match(re) || [])[1] || d;
const key = pick(/BRAND_SYMBOL[^=]*=\s*'([\w-]+)'/, 'neta-ji');
const maker = pick(/MAKER_SHORT\s*=\s*'([^']+)'/, 'STS');
const inner = fs.readFileSync(`${root}src/brand/${key}.svg`, 'utf8').replace(/^<svg[^>]*>|<\/svg>\s*$/g, '');
const C600 = '#17736b', C800 = '#0f4a45';

// Browser tab icon: symbol only (the STS tag would be unreadable at 16px).
fs.writeFileSync(root + 'public/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="${C600}"/>${inner}</svg>\n`);

// App icons (512 canvas): symbol on top, small maker tag at the bottom, inside the maskable safe zone.
const tag = (y) => `<g transform="translate(256 ${y})"><rect x="-62" y="-26" width="124" height="44" rx="22" fill="#fff" fill-opacity=".95"/><text x="0" y="8" text-anchor="middle" font-family="Inter" font-weight="800" font-size="27" letter-spacing="3" fill="${C800}">${maker}</text></g>`;
const icon = ({ rx, scale, top, tagY = 446 }) => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" rx="${rx}" fill="${C600}"/><g transform="translate(${256 - 256 * scale} ${top}) scale(${scale})">${inner}</g>${tag(tagY)}</svg>`;
const outs = [
  ['icon-512.png', 512, icon({ rx: 112, scale: 0.82, top: 28 })],
  ['icon-192.png', 192, icon({ rx: 112, scale: 0.82, top: 28 })],
  ['apple-touch-icon.png', 180, icon({ rx: 0, scale: 0.82, top: 28 })],
  ['icon-maskable-512.png', 512, icon({ rx: 0, scale: 0.66, top: 66, tagY: 404 })],
];
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 512, height: 512 } });
for (const [name, size, svg] of outs) {
  await p.setViewportSize({ width: size, height: size });
  await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('width="512" height="512"', `width="${size}" height="${size}"`)}</body></html>`);
  await p.screenshot({ path: root + 'public/' + name, omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
  console.log('wrote public/' + name);
}
await b.close();
