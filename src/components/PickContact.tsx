import { Contact } from 'lucide-react';
import { canPickContact, pickContact } from '../lib/phone';
import { toast } from './ui';
import { T, type Lang } from '../../shared/library/types';

const PX = {
  pick: T("Choose from the phone's contacts", 'फोनमधील संपर्कांतून निवडा', 'फ़ोन के संपर्कों से चुनें'),
  none: T('This contact has no mobile number.', 'या संपर्कात मोबाईल नंबर नाही.', 'इस संपर्क में मोबाइल नंबर नहीं है।'),
};

/** Button at the end of a mobile number box. Shown only where the phone lets an app ask for one contact. */
export function PickContact({ L, onPick }: { L: Lang; onPick: (c: { name: string; phone: string }) => void }) {
  if (!canPickContact()) return null;
  return (
    <button type="button" className="flex min-h-10 w-10 shrink-0 items-center justify-center rounded-lg text-brand-700 hover:bg-brand-50" aria-label={PX.pick[L]} title={PX.pick[L]}
      onClick={async () => { const c = await pickContact(); if (c?.phone) onPick(c); else if (c) toast(PX.none[L], 'error'); }}>
      <Contact size={18} />
    </button>
  );
}
