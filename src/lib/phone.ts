// What the phone itself offers the app: choosing a person from the phone's contacts (Chrome on Android and the Android app),
// and the extras of the Android app (android/app/src/main/assets/bridge.js). Nothing here exists on computers and iPhones.
type Picked = { name?: string[]; tel?: string[] };
type ContactPicker = { select: (props: ('name' | 'tel')[], o?: { multiple?: boolean }) => Promise<Picked[]> };
export type AndroidApp = {
  version: string;
  /** Opens the app's own settings: reminders, app lock, widget. */
  settings: () => void;
  hasWhatsapp: boolean;
  /** Opens one WhatsApp chat with the file and message ready to send. */
  whatsapp: (o: { phone: string; text: string; file: File }) => Promise<void>;
};

/** Set when the website runs inside the Android app. */
export const androidApp = (): AndroidApp | undefined => (typeof window === 'undefined' ? undefined : (window as unknown as { NetaAndroid?: AndroidApp }).NetaAndroid);

const picker = (): ContactPicker | undefined => (typeof navigator === 'undefined' ? undefined : (navigator as unknown as { contacts?: ContactPicker }).contacts);
export const canPickContact = () => typeof picker()?.select === 'function';

/** One person from the phone's contacts (10-digit mobile), or null when none was chosen. The app never sees the other contacts. */
export async function pickContact(): Promise<{ name: string; phone: string } | null> {
  const [c] = (await picker()?.select(['name', 'tel'], { multiple: false }).catch(() => [])) ?? [];
  if (!c) return null;
  const numbers = (c.tel ?? []).map((t) => t.replace(/\D/g, '').slice(-10)).filter((t) => t.length === 10);
  return { name: c.name?.[0]?.trim() ?? '', phone: numbers.find((t) => /^[6-9]/.test(t)) ?? numbers[0] ?? '' };
}
