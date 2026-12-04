// Copies the on-device OCR engine and Marathi/Hindi/English language data into public/ocr,
// so text reading runs in the browser from our own domain (no third-party CDN, no AI cost).
import { cpSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const out = 'public/ocr';
mkdirSync(join(out, 'core'), { recursive: true });
mkdirSync(join(out, 'lang'), { recursive: true });
cpSync('node_modules/tesseract.js/dist/worker.min.js', join(out, 'worker.min.js'));
for (const v of ['', '-simd', '-relaxedsimd']) {
  for (const l of ['', '-lstm']) {
    const f = `tesseract-core${v}${l}.wasm.js`;
    cpSync(join('node_modules/tesseract.js-core', f), join(out, 'core', f));
  }
}
for (const lang of ['eng', 'mar', 'hin']) {
  const src = `node_modules/@tesseract.js-data/${lang}/4.0.0_best_int/${lang}.traineddata.gz`;
  if (!existsSync(src)) throw new Error('Missing OCR language data: ' + src);
  cpSync(src, join(out, 'lang', `${lang}.traineddata.gz`));
}
console.log('OCR assets ready in', out);
