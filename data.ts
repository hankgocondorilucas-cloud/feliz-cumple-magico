export type ThemeId = 'neon' | 'gold' | 'pastel';
export type MelodyId = 'suave' | 'caja' | 'none';

export interface CardData {
  to: string;
  from: string;
  msg: string;
  img: string;
  theme: ThemeId;
  melody: MelodyId;
}

export interface Theme {
  label: string;
  bg: string;
  text: string;
  accent: string;
  card: string;
  border: string;
  confetti: string[];
}

export const THEMES: Record<ThemeId, Theme> = {
  neon: {
    label: 'Fiesta Neón',
    bg: 'radial-gradient(circle at 20% 10%, #4c1d95 0%, #0f0720 60%)',
    text: '#ffffff',
    accent: '#f0abfc',
    card: 'rgba(255,255,255,0.08)',
    border: 'rgba(240,171,252,0.45)',
    confetti: ['#f0abfc', '#22d3ee', '#a3e635', '#fb7185', '#facc15'],
  },
  gold: {
    label: 'Dorado Elegante',
    bg: 'linear-gradient(160deg, #1a1409 0%, #2e2410 100%)',
    text: '#f8efd8',
    accent: '#e6c36a',
    card: 'rgba(230,195,106,0.08)',
    border: 'rgba(230,195,106,0.5)',
    confetti: ['#e6c36a', '#f8efd8', '#b8902f', '#fff3c4'],
  },
  pastel: {
    label: 'Pastel Festivo',
    bg: 'linear-gradient(160deg, #fdf2f8 0%, #e0f2fe 100%)',
    text: '#4a2c4a',
    accent: '#ec4899',
    card: 'rgba(255,255,255,0.75)',
    border: 'rgba(236,72,153,0.35)',
    confetti: ['#f9a8d4', '#93c5fd', '#fde68a', '#86efac', '#c4b5fd'],
  },
};

export const MELODIES: Record<MelodyId, string> = {
  suave: 'Cumpleaños Feliz (suave)',
  caja: 'Cumpleaños Feliz (caja musical)',
  none: 'Sin música',
};

export const MAX_MSG = 280;

export function encodeData(d: CardData): string {
  const bytes = new TextEncoder().encode(JSON.stringify(d));
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeData(raw: string): CardData | null {
  try {
    const b64 = raw.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const p = JSON.parse(new TextDecoder().decode(bytes)) as Partial<CardData>;
    if (!p || typeof p.to !== 'string' || !p.to.trim()) return null;
    return {
      to: p.to,
      from: typeof p.from === 'string' ? p.from : '',
      msg: typeof p.msg === 'string' ? p.msg : '',
      img: typeof p.img === 'string' && /^https?:\/\//i.test(p.img) ? p.img : '',
      theme: p.theme && p.theme in THEMES ? p.theme : 'neon',
      melody: p.melody && p.melody in MELODIES ? p.melody : 'suave',
    };
  } catch {
    return null;
  }
}

export function buildLink(d: CardData): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('data', encodeData(d));
  return url.toString();
}
