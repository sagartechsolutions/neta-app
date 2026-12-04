// Free, on-device text reading (OCR) for Marathi, Hindi and English, served from our own domain.
import type { Worker } from 'tesseract.js';

export type OcrLang = 'mar+eng' | 'hin+eng' | 'eng' | 'mar' | 'hin';
export const OCR_LANGS: { k: OcrLang; l: string }[] = [
  { k: 'mar+eng', l: 'मराठी + English' },
  { k: 'hin+eng', l: 'हिंदी + English' },
  { k: 'eng', l: 'English only' },
];

let cached: { lang: string; worker: Promise<Worker> } | null = null;
let onProgress: ((p: number, status: string) => void) | null = null;

async function getWorker(lang: OcrLang): Promise<Worker> {
  if (cached?.lang === lang) return cached.worker;
  if (cached) (await cached.worker).terminate().catch(() => {});
  const { createWorker } = await import('tesseract.js');
  const worker = createWorker(lang.split('+'), 1, {
    workerPath: '/ocr/worker.min.js',
    corePath: '/ocr/core',
    langPath: '/ocr/lang',
    gzip: true,
    cacheMethod: 'write',
    logger: (m) => onProgress?.(m.progress ?? 0, m.status ?? ''),
  });
  cached = { lang, worker };
  worker.catch(() => { cached = null; });
  return worker;
}

/** Read the text in an image. The first use downloads the language data once (2–5 MB), later uses work offline. */
export async function readText(image: HTMLCanvasElement | Blob, lang: OcrLang, progress?: (p: number, status: string) => void): Promise<string> {
  onProgress = progress ?? null;
  const w = await getWorker(lang);
  await w.setParameters({ preserve_interword_spaces: '1' });
  const { data } = await w.recognize(image as HTMLCanvasElement);
  onProgress = null;
  return tidy(data.text || '');
}

/** Basic clean-up of OCR output: trailing spaces and runs of blank lines. */
export function tidy(t: string): string {
  return t.replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').replace(/ {2,}/g, ' ').trim();
}

/** Join lines that were broken mid-sentence, keep blank lines between paragraphs. */
export function joinLines(t: string): string {
  return t.replace(/([^\n.।:?!,])\n(?=[^\n])/g, '$1 ').replace(/ {2,}/g, ' ');
}
