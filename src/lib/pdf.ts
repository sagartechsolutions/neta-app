import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';

/**
 * Turn an A4 sheet (a letter) into a PDF file in the browser, for sharing on WhatsApp or email.
 * The sheet is drawn off screen at full size, photographed page by page, and placed on A4 pages.
 * `bottomMm` (letters on printed letterhead paper): page 1 ends that far above the bottom edge, and later pages start 14 mm
 * down and end there too. Without it, pages are cut as before.
 */
export async function sheetToPdf(node: ReactNode, fileName: string, opts: { bottomMm?: number } = {}): Promise<File> {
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
    const fullH = Math.round(canvas.width * (pageH / pageW));
    const mm = canvas.width / 210;
    const bottom = opts.bottomMm;
    for (let y = 0, page = 0; y < canvas.height; page++) {
      const top = bottom === undefined || page === 0 ? 0 : Math.round(14 * mm);
      const sliceH = bottom === undefined ? fullH : Math.round((297 - bottom) * mm) - top;
      const h = Math.min(sliceH, canvas.height - y);
      if (y > 0 && h < 40) break; // ignore a hair-thin last slice
      const part = document.createElement('canvas');
      part.width = canvas.width; part.height = fullH;
      const ctx = part.getContext('2d')!;
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, part.width, part.height);
      ctx.drawImage(canvas, 0, y, canvas.width, h, 0, top, canvas.width, h);
      y += sliceH;
      // Printed letterhead paper: page 1 stops above the paper's bottom space, so on a one-page letter what is left is only the
      // sheet's blank bottom margin. No blank last page for it.
      if (bottom !== undefined && page > 0 && y >= canvas.height && blankRows(ctx, top, h, canvas.width)) break;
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

/** True when these rows of a page hold nothing but white. When the canvas cannot be read, false (the page is kept). */
function blankRows(ctx: CanvasRenderingContext2D, top: number, h: number, w: number): boolean {
  try {
    const px = ctx.getImageData(0, top, w, h).data;
    for (let i = 0; i < px.length; i += 4) if (px[i] < 245 || px[i + 1] < 245 || px[i + 2] < 245) return false;
    return true;
  } catch {
    return false;
  }
}

export const safeFileName = (s: string) => (s || 'letter').replace(/[\\/:*?"<>|\n\r]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
