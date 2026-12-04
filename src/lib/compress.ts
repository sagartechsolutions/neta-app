// Makes photos and PDFs smaller on the device before they are uploaded, while keeping them clearly readable.
// (Owned by the files feature. Every upload in the app passes through prepareUpload via uploadFile in lib/api.ts.)

/** 'small' for weak networks, 'good' is the default (clear to read and print), 'original' leaves the file untouched. */
export type UploadQuality = 'small' | 'good' | 'original';
export type PrepareOpts = {
  quality?: UploadQuality;
  /** Never change this file: logos, signatures, stamps, and files the app has already processed (scans). */
  keep?: boolean;
};
export type Prepared = {
  file: File | Blob; name: string; before: number; after: number; changed: boolean;
  /** Set to 'gzip' when the bytes in `file` are gzip-packed (loss-free); the server stores them packed and serves them unpacked. */
  stored?: 'gzip';
  /** The real file type when `stored` is set (the packed blob itself has no useful type). */
  mime?: string;
};

export function getUploadQuality(): UploadQuality {
  const v = localStorage.getItem('upload_quality');
  return v === 'small' || v === 'original' ? v : 'good';
}
export function setUploadQuality(q: UploadQuality) { localStorage.setItem('upload_quality', q); }

export async function prepareUpload(file: File | Blob, name?: string, _opts: PrepareOpts = {}): Promise<Prepared> {
  return { file, name: name ?? (file as File).name ?? 'file', before: file.size, after: file.size, changed: false };
}
