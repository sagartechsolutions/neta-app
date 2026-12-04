// Office colour themes. Leaders often want their own colour (party or personal); this keeps it to one setting.
export type Palette = { name: string; c: Record<'50' | '100' | '200' | '500' | '600' | '700' | '800' | '900', string>; accent: string; hint?: string };

export const PALETTES: Record<string, Palette> = {
  teal: { name: 'Teal', c: { 50: '#eef7f6', 100: '#d5ecea', 200: '#acd9d4', 500: '#1f8a80', 600: '#17736b', 700: '#135d57', 800: '#0f4a45', 900: '#0b3532' }, accent: '#0ea5e9', hint: 'Calm and trustworthy' },
  saffron: { name: 'Saffron', c: { 50: '#fff6ed', 100: '#ffead4', 200: '#ffd1a8', 500: '#f07a12', 600: '#d9630a', 700: '#b34c0b', 800: '#8f3d10', 900: '#743410' }, accent: '#e11d48', hint: 'Warm and energetic' },
  green: { name: 'Green', c: { 50: '#effaf3', 100: '#d8f3e1', 200: '#b3e6c6', 500: '#22a05a', 600: '#178547', 700: '#156a3b', 800: '#155432', 900: '#12452b' }, accent: '#0d9488', hint: 'Growth and nature' },
  blue: { name: 'Blue', c: { 50: '#eff6ff', 100: '#dbeafe', 200: '#bfdbfe', 500: '#2f74e0', 600: '#1f5fcc', 700: '#1b4da6', 800: '#1c4386', 900: '#1c3a6e' }, accent: '#7c3aed', hint: 'Clear and modern' },
  navy: { name: 'Navy', c: { 50: '#eef2fb', 100: '#d9e1f5', 200: '#b6c5ea', 500: '#3e5aa8', 600: '#2f4891', 700: '#273b77', 800: '#22325f', 900: '#1d2a4d' }, accent: '#0891b2', hint: 'Formal and serious' },
  indigo: { name: 'Indigo', c: { 50: '#eef2ff', 100: '#e0e7ff', 200: '#c7d2fe', 500: '#6366f1', 600: '#4f46e5', 700: '#4338ca', 800: '#3730a3', 900: '#312e81' }, accent: '#db2777', hint: 'Bold and creative' },
  maroon: { name: 'Maroon', c: { 50: '#fcf1f2', 100: '#f8dfe2', 200: '#f0c0c6', 500: '#b8404f', 600: '#9b2c3d', 700: '#812434', 800: '#6b2130', 900: '#5a1f2c' }, accent: '#d97706', hint: 'Traditional and rich' },
  purple: { name: 'Purple', c: { 50: '#f7f2fd', 100: '#ede3fb', 200: '#dcc8f6', 500: '#9256d9', 600: '#7b3fc0', 700: '#67339f', 800: '#552c82', 900: '#47286a' }, accent: '#db2777', hint: 'Royal and vibrant' },
  sky: { name: 'Sky blue', c: { 50: '#effaff', 100: '#dbf3fe', 200: '#b9e8fd', 500: '#0ea5e9', 600: '#0284c7', 700: '#0369a1', 800: '#075985', 900: '#0c4a6e' }, accent: '#6366f1', hint: 'Fresh and light' },
  slate: { name: 'Graphite', c: { 50: '#f4f6f8', 100: '#e5e9ee', 200: '#cdd4dd', 500: '#5c6b80', 600: '#475569', 700: '#3a4657', 800: '#2f3947', 900: '#252d38' }, accent: '#0ea5e9', hint: 'Neutral and quiet' },
};

export function applyTheme(key?: string | null) {
  const p = PALETTES[key || 'teal'] ?? PALETTES.teal;
  const root = document.documentElement.style;
  for (const [k, v] of Object.entries(p.c)) root.setProperty(`--color-brand-${k}`, v);
  root.setProperty('--color-accent', p.accent);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', p.c[600]);
}

export const brandHex = (key?: string | null, shade: keyof Palette['c'] = '600') => (PALETTES[key || 'teal'] ?? PALETTES.teal).c[shade];
