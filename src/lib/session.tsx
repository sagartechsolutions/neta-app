import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, type Me, type OfficeRef, type Role } from './api';
import { t as translate } from './i18n';
import { checkStamps, meWasSaved, wipeOffice } from './offline';
import { loadAccountPrefs } from './prefs';
import type { ActionId, Op, Who } from '../../shared/access';

type Session = {
  me: Me | null;
  loading: boolean;
  refresh: () => Promise<void>;
  t: (s: string) => string;
  lang: string;
  setLang: (l: string) => void;
};

const Ctx = createContext<Session>(null as unknown as Session);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLangState] = useState(() => localStorage.getItem('lang') || 'en');

  const refresh = useCallback(async () => {
    try {
      const m = await api.get<Me>('/auth/me');
      loadAccountPrefs(m.user?.id ?? null, m.user?.prefs);
      // What this person may see in an office changed, or they were taken out of it: that office's saved screens go.
      if (m.user && !meWasSaved()) await checkStamps(m.offices ?? []);
      setMe(m);
      if (m.user?.lang && !localStorage.getItem('lang')) setLangState(m.user.lang);
    } catch {
      setMe({ user: null });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  // The server says this person is no longer in an office (lib/api.ts), or refused something the screen offered: load who they are again.
  useEffect(() => {
    let last = 0;
    const lost = (e: Event) => {
      const id = (e as CustomEvent<{ officeId?: string }>).detail?.officeId;
      (id ? wipeOffice(id) : Promise.resolve()).then(refresh);
    };
    const refused = () => { if (Date.now() - last > 30e3) { last = Date.now(); refresh(); } };
    window.addEventListener('neta:office-lost', lost);
    window.addEventListener('neta:refused', refused);
    return () => { window.removeEventListener('neta:office-lost', lost); window.removeEventListener('neta:refused', refused); };
  }, [refresh]);

  const setLang = (l: string) => {
    localStorage.setItem('lang', l);
    setLangState(l);
    if (me?.user) api.patch('/me', { lang: l }).catch(() => {});
  };

  return (
    <Ctx.Provider value={{ me, loading, refresh, lang, setLang, t: (s) => translate(lang, s) }}>
      {children}
    </Ctx.Provider>
  );
}

export const useSession = () => useContext(Ctx);

type OfficeCtx = {
  office: OfficeRef; role: Role; base: string;
  /** The person in this office, as shared/access.ts sees them. */
  who: Who;
  /** May this person read / write / remove this record type (`/r/<resource>`, a module id)? */
  mayRes: (resource: string, op: Op) => boolean;
  /** May this person do this action (ACTIONS in shared/access.ts)? */
  mayDo: (action: ActionId) => boolean;
  /** @deprecated old, role list only: use mayRes / mayDo. Kept for one round so parallel work still builds. */
  can: (roles: Role[]) => boolean;
};
export const OfficeContext = createContext<OfficeCtx>(null as unknown as OfficeCtx);
export const useOffice = () => useContext(OfficeContext);
