import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { openShortcut, registerServiceWorker } from './lib/offline'
import { AppGuard } from './components/Offline'
import { watchTextSize } from './lib/textSize'

// The person's text size, before the first screen shows (and again whenever it changes).
watchTextSize()
// Home-screen shortcuts (public/manifest.webmanifest) open /?go=...: send them to the right screen first.
openShortcut()
// Keeps the app on the phone so it opens and works without network (public/sw.js). Built app only, never in `vite dev`.
if (import.meta.env.PROD) registerServiceWorker()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* A screen that fails to load (e.g. never opened, now without network) shows a kind message, never a blank page. */}
    <AppGuard>
      <App />
    </AppGuard>
  </StrictMode>,
)
