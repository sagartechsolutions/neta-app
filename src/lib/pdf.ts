import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';

/**
 * Turn an A4 sheet (a letter) into a PDF file in the browser, for sharing on WhatsApp or email.
 * The sheet is drawn off screen at full size, photographed page by page, and placed on A4 pages.
 */
export async function sheetToPdf(node: ReactNode, fileName: string): Promise<File> {
  const [{ toCanvas }, { PDFDocument }] = await Promise.all([import('html-to-image'), import('pdf-lib')]);
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-12000px;top:0;width:210mm;background:#fff;z-index:-1;';
  document.body.appendChild(host);
  const root = createRoot(host);
  try {
    flushSync(() => root.render(node));
    const imgs = Array.from(host.querySelectorAll('img'));
    await Promise.all(imgs.map((i) => (i.complete ? null : new Promise((r) => { i.onload = r; i.onerror = r; }))));
    await document.fonts?.ready;
    const el = (host.querySelector('.sheet') as HTMLElement) ?? host;
    const canvas = await toCanvas(el, { pixelRatio: 2, backgroundColor: '#ffffff', cacheBust: false });
    const pdf = await PDFDocument.create();
    const pageW = 595.28, pageH = 841.89;
    const sliceH = Math.round(canvas.width * (pageH / pageW));
    for (let y = 0; y < canvas.height; y += sliceH) {
      const h = Math.min(sliceH, canvas.height - y);
      if (y > 0 && h < 40) break; // ignore a hair-thin last slice
      const part = document.createElement('canvas');
      part.width = canvas.width; part.height = sliceH;
      const ctx = part.getContext('2d')!;
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, part.width, part.height);
      ctx.drawImage(canvas, 0, y, canvas.width, h, 0, 0, canvas.width, h);
      const jpg = await new Promise<Blob>((res, rej) => part.toBlob((b) => (b ? res(b) : rej(new Error('Could not make the PDF'))), 'image/jpeg', 0.9));
      const image = await pdf.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
      pdf.addPage([pageW, pageH]).drawImage(image, { x: 0, y: 0, width: pageW, height: pageH });
    }
    pdf.setTitle(fileName.replace(/\.pdf$/i, ''));
    const bytes = await pdf.save();
    return new File([bytes as BlobPart], fileName.endsWith('.pdf') ? fileName : fileName + '.pdf', { type: 'application/pdf' });
  } finally {
    root.unmount();
    host.remove();
  }
}

export const safeFileName = (s: string) => (s || 'letter').replace(/[\\/:*?"<>|\n\r]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
