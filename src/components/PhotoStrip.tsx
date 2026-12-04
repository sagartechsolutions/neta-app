// A small row of photos for one purpose on a record, e.g. up to 3 completion photos of a work. (Owned by the files feature.)

export function PhotoStrip(_p: {
  resource: string;
  recordId: string;
  /** What the photos are of: 'status', 'completion', 'inauguration', 'event'. Stored on the attachment. */
  tag: string;
  label: string;
  /** Most photos allowed for this purpose. */
  max?: number;
  canWrite?: boolean;
  hint?: string;
}) { return null; }
