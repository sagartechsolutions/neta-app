// Upload helpers shared by the files list and the photo places (owned by the files feature).
import { ApiError, fileUrl, uploadFile, type Row } from './api';
import { MAX_UPLOAD, fmtSize, getUploadQuality, mimeOf, prepareUpload } from './compress';
import { T, type Lang } from '../../shared/library/types';
import type { ViewItem } from '../components/Viewer';

export const uiL = (lang: string): Lang => (lang === 'mr' || lang === 'hi' ? lang : 'en');

export const FX = {
  takePhoto: T('Take photo', 'फोटो काढा', 'फोटो लें'),
  choosePhotos: T('Choose photos', 'फोटो निवडा', 'फोटो चुनें'),
  fromGallery: T('Choose from gallery', 'गॅलरीतून निवडा', 'गैलरी से चुनें'),
  addFile: T('Add file', 'फाईल जोडा', 'फ़ाइल जोड़ें'),
  scan: T('Scan', 'स्कॅन', 'स्कैन'),
  remove: T('Remove', 'काढून टाका', 'हटाएँ'),
  download: T('Download', 'डाउनलोड', 'डाउनलोड'),
  loading: T('Loading…', 'उघडत आहे…', 'खुल रहा है…'),
  shrinking: T('Making smaller…', 'लहान करत आहे…', 'छोटा कर रहे हैं…'),
  uploading: T('Uploading…', 'अपलोड होत आहे…', 'अपलोड हो रहा है…'),
  waiting: T('Waiting', 'वाट पाहत आहे', 'इंतज़ार में'),
  removeOne: T('Remove this file?', 'ही फाईल काढून टाकायची?', 'यह फ़ाइल हटाएँ?'),
  removePhoto: T('Remove this photo?', 'हा फोटो काढून टाकायचा?', 'यह फोटो हटाएँ?'),
  removed: T('Removed', 'काढून टाकले', 'हटा दिया'),
  added: T('Added', 'जोडले', 'जोड़ा गया'),
  offline: T('Could not upload. Check the internet and try again.', 'अपलोड झाले नाही. इंटरनेट तपासून पुन्हा प्रयत्न करा.', 'अपलोड नहीं हुआ. इंटरनेट जाँचकर फिर कोशिश करें.'),
  copyText: T('Copy text read from the scan', 'स्कॅनमधील मजकूर कॉपी करा', 'स्कैन से पढ़ा गया टेक्स्ट कॉपी करें'),
  copied: T('Scan text copied', 'स्कॅनमधील मजकूर कॉपी केला', 'स्कैन का टेक्स्ट कॉपी हुआ'),
  more: T('More', 'आणखी', 'और'),
};

/** "Made smaller: 4.2 MB → 480 KB" (only when it made a real difference). */
export function smallerNote(before: number, after: number, n: number, L: Lang) {
  if (before - after < 50 * 1024) return null;
  const sizes = `${fmtSize(before)} → ${fmtSize(after)}`;
  if (n > 1) return T(`${n} files made smaller: ${sizes}`, `${n} फाईल लहान केल्या: ${sizes}`, `${n} फ़ाइलें छोटी की गईं: ${sizes}`)[L];
  return T(`Made smaller: ${sizes}`, `लहान केली: ${sizes}`, `छोटा किया: ${sizes}`)[L];
}

/** Plain words for a failed upload. */
export function uploadError(e: unknown, L: Lang, name?: string): string {
  if (e instanceof ApiError) {
    if (e.code === 'photo_limit') {
      const n = /(\d+)/.exec(e.message)?.[1] ?? '3';
      return T(`Only ${n} photos fit here. Remove one to add another.`, `इथे फक्त ${n} फोटो ठेवता येतात. दुसरा जोडण्यासाठी एक काढून टाका.`, `यहाँ केवल ${n} फोटो रखे जा सकते हैं. दूसरा जोड़ने के लिए एक हटाएँ.`)[L];
    }
    if (e.status === 503) return T('File storage is not switched on yet.', 'फाईल ठेवण्याची सोय अजून सुरू झालेली नाही.', 'फ़ाइल रखने की सुविधा अभी शुरू नहीं हुई है.')[L];
    if (e.status === 403) return T('Your role cannot add or remove files here.', 'तुमच्या भूमिकेला इथे फाईल जोडता किंवा काढता येत नाही.', 'आपकी भूमिका यहाँ फ़ाइल जोड़ या हटा नहीं सकती.')[L];
    if (e.status === 400 && /15 MB/.test(e.message)) return tooBig(name ?? '', L);
    return e.message;
  }
  if ((e as Error)?.name === 'TooBig') return (e as Error).message;
  return FX.offline[L];
}
const tooBig = (name: string, L: Lang, shrunk = true) => (getUploadQuality() === 'original' ? T(
  `${name} is larger than 15 MB. Upload size is set to "Original" on this phone: choose "Good" in Settings, or choose a smaller file.`,
  `${name} 15 MB पेक्षा मोठी आहे. या फोनवर अपलोड आकार "मूळ" ठेवला आहे: सेटिंग्जमध्ये "चांगले" निवडा, किंवा लहान फाईल निवडा.`,
  `${name} 15 MB से बड़ी है. इस फोन पर अपलोड का आकार "मूल" रखा है: सेटिंग्स में "अच्छा" चुनें, या छोटी फ़ाइल चुनें.`,
) : shrunk ? T(
  `${name} is larger than 15 MB even after making it smaller. Please choose a smaller file.`,
  `${name} लहान केल्यानंतरही 15 MB पेक्षा मोठी आहे. कृपया लहान फाईल निवडा.`,
  `${name} छोटा करने के बाद भी 15 MB से बड़ी है. कृपया छोटी फ़ाइल चुनें.`,
) : T(
  `${name} is larger than 15 MB, and this kind of file cannot be made smaller. Please choose a smaller file.`,
  `${name} 15 MB पेक्षा मोठी आहे, आणि अशी फाईल लहान करता येत नाही. कृपया लहान फाईल निवडा.`,
  `${name} 15 MB से बड़ी है, और ऐसी फ़ाइल छोटी नहीं की जा सकती. कृपया छोटी फ़ाइल चुनें.`,
))[L];

/** Make the file smaller, check it fits, upload it. The 15 MB check is on the smaller file, so a big phone photo goes through. */
export async function sendFile(base: string, f: File, L: Lang, onStep?: (s: 'shrink' | 'send') => void) {
  onStep?.('shrink');
  const p = await prepareUpload(f);
  if (p.after > MAX_UPLOAD) { const e = new Error(tooBig(f.name, L, p.after < p.before)); e.name = 'TooBig'; throw e; }
  onStep?.('send');
  const up = await uploadFile(base, f); // the work done above is reused, not repeated
  return { ...up, before: p.before, after: p.after, mime: p.mime ?? mimeOf(p.file, p.name) };
}

export const isImage = (r: Row) => String(r.mime ?? '').startsWith('image/') || /\.(jpe?g|png|webp|gif)$/i.test(String(r.file_name ?? ''));
export const isViewable = (r: Row) => isImage(r) || r.mime === 'application/pdf' || /\.pdf$/i.test(String(r.file_name ?? ''));
export const viewItem = (base: string, r: Row): ViewItem => ({ url: fileUrl(base, r.file_key, true), name: String(r.file_name ?? ''), mime: r.mime ? String(r.mime) : undefined });
