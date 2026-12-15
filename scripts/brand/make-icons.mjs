// Redraws favicon.svg and the PNG app icons from the symbol chosen in src/config.ts (BRAND_SYMBOL).
// Needs Playwright with Chromium and the Inter font installed: node scripts/brand/make-icons.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const root = new URL('../../', import.meta.url).pathname;
const cfg = fs.readFileSync(root + 'src/config.ts', 'utf8');
const pick = (re, d) => (cfg.match(re) || [])[1] || d;
const key = pick(/BRAND_SYMBOL[^=]*=\s*'([\w-]+)'/, 'namaste');
const maker = pick(/MAKER_SHORT\s*=\s*'([^']+)'/, 'STS');
const inner = fs.readFileSync(`${root}src/brand/${key}.svg`, 'utf8').replace(/^<svg[^>]*>|<\/svg>\s*$/g, '');
const C500 = '#1f8a80', C800 = '#0f4a45';
const grad = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C500}"/><stop offset="1" stop-color="${C800}"/></linearGradient></defs>`;

// Browser tab icon: symbol only (the STS tag would be unreadable at 16px).
fs.writeFileSync(root + 'public/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${grad}<rect width="64" height="64" rx="14" fill="url(#g)"/>${inner}</svg>\n`);

// App icons (512 canvas): symbol on top, small maker tag at the bottom, inside the maskable safe zone.
const tag = (y) => `<g transform="translate(256 ${y})"><rect x="-62" y="-26" width="124" height="44" rx="22" fill="#fff" fill-opacity=".95"/><text x="0" y="8" text-anchor="middle" font-family="Inter" font-weight="800" font-size="27" letter-spacing="3" fill="${C800}">${maker}</text></g>`;
const icon = ({ rx, scale, top, tagY = 446 }) => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">${grad}<rect width="512" height="512" rx="${rx}" fill="url(#g)"/><g transform="translate(${256 - 32 * scale} ${top}) scale(${scale})">${inner}</g>${tag(tagY)}</svg>`;
const outs = [
  ['icon-512.png', 512, icon({ rx: 112, scale: 4.75, top: 70 })],
  ['icon-192.png', 192, icon({ rx: 112, scale: 4.75, top: 70 })],
  ['apple-touch-icon.png', 180, icon({ rx: 0, scale: 4.75, top: 70 })],
  ['icon-maskable-512.png', 512, icon({ rx: 0, scale: 3.6, top: 112, tagY: 404 })],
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
