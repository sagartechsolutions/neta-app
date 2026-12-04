// Offline and install pieces shown in the app shell. (Owned by the offline feature.)

/** Mounted once in App: offline banner, upload-on-reconnect, "new version" prompt. */
export function OfflineHost() { return null; }

/** Small chip for the top bar: shows "Offline" or "3 waiting to upload", opens the list. Renders nothing when all is well. */
export function SyncBadge() { return null; }

/** "Install app" for the account menu and the phone banner. Renders nothing when already installed or not possible. */
export function InstallButton(_p: { variant?: 'menu' | 'banner'; onDone?: () => void }) { return null; }

/** Card on Settings › This phone: install the app, see what is waiting to upload, and how offline use works. */
export function InstallCard() { return null; }
