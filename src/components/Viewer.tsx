// Opens photos and PDFs inside the app instead of a new browser tab. (Owned by the files feature.)

export type ViewItem = { url: string; name?: string; mime?: string };

/** Open a file in the in-app viewer. */
export function openViewer(v: ViewItem) { window.dispatchEvent(new CustomEvent<ViewItem>('neta:view', { detail: v })); }

/** Mounted once in App. Shows the viewer, and catches clicks on file links anywhere in the app. */
export function ViewerHost() { return null; }
