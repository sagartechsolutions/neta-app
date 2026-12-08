import type { ReactElement } from 'react';

async function toDataUrl(url: string): Promise<string | undefined> {
  try {
    const r = await fetch(url, { credentials: 'same-origin' });
    if (!r.ok) return undefined;
    const b = await r.blob();
    return await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result)); fr.onerror = () => res(undefined); fr.readAsDataURL(b); });
  } catch { return undefined; }
}

/** Pre-fetch images as data URLs so the Word file carries them. */
export async function inlineImages(keys: (string | undefined)[], url: (k: string) => string) {
  const map: Record<string, string> = {};
  await Promise.all(keys.filter(Boolean).map(async (k) => { const d = await toDataUrl(url(k!)); if (d) map[k!] = d; }));
  return (k?: string) => (k ? map[k] : undefined);
}

/** Save a rendered page as a .doc file that opens in Microsoft Word, LibreOffice and WPS (fully editable). `bottomMm`: bottom margin of printed letterhead paper. */
export async function downloadWord(name: string, el: ReactElement, opts: { bottomMm?: number } = {}) {
  const { renderToStaticMarkup } = await import('react-dom/server');
  const html = renderToStaticMarkup(el);
  const doc = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${name}</title>
<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->
<style>@page Section1 { size: 21cm 29.7cm; margin: 1.4cm 1.6cm ${opts.bottomMm === undefined ? '1.4' : (opts.bottomMm / 10).toFixed(1)}cm 1.8cm; } div.Section1 { page: Section1; } body { font-family: 'Noto Serif Devanagari', Mangal, 'Times New Roman', serif; }</style>
</head><body><div class="Section1">${html}</div></body></html>`;
  const blob = new Blob(['﻿', doc], { type: 'application/msword' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name.replace(/[\\/:*?"<>|]+/g, ' ').slice(0, 80) + '.doc';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
