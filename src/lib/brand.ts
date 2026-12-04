import { useMemo } from 'react';
import { useOffice } from './session';
import { fileUrl } from './api';
import { parseProfile } from './profile';

/** The office's letterhead profile and a resolver for its uploaded images. */
export function useBrand() {
  const { office, base } = useOffice();
  return useMemo(() => {
    const profile = parseProfile(office);
    const img = (key?: string) => (key ? fileUrl(base, key, true) : undefined);
    return { profile, img, office, base };
  }, [office, base]);
}
