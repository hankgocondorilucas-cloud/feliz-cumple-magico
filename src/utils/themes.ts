import type { ThemeId } from '../types/birthday';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  tagline: string;
  isLight: boolean;
  pageBg: string;
  ambientGlowA: string;
  ambientGlowB: string;
  surfaceCard: string;
  textPrimary: string;
  textSecondary: string;
  accentText: string;
  headingFont: string;
  primaryButton: string;
  secondaryButton: string;
  pillBadge: string;
  giftBoxBody: string;
  giftBoxLid: string;
  giftRibbon: string;
  cakeBaseTop: string;
  cakeBaseBottom: string;
  cakeFrosting: string;
  cakePlate: string;
  confettiColors: string[];
  swatchGradient: string;
}

export const THEMES: Record<ThemeId, ThemeConfig> = {
  neon: {
    id: 'neon',
    name: 'Fiesta Neón',
    tagline: 'Energía nocturna, brillos cian y fucsia',
    isLight: false,
    pageBg: 'bg-gradient-to-br from-[#0b041c] via-[#170936] to-[#081229]',
    ambientGlowA: 'bg-fuchsia-500/25',
    ambientGlowB: 'bg-cyan-400/25',
    surfaceCard:
      'bg-[#130a2a]/80 backdrop-blur-xl border border-fuchsia-400/30 shadow-[0_0_50px_-12px_rgba(232,121,249,0.45)]',
    textPrimary: 'text-white',
    textSecondary: 'text-indigo-200',
    accentText:
      'bg-gradient-to-r from-cyan-300 via-fuchsia-300 to-amber-300 bg-clip-text text-transparent',
    headingFont: 'font-extrabold tracking-tight',
    primaryButton:
      'bg-gradient-to-r from-fuchsia-500 via-purple-500 to-cyan-500 text-white shadow-[0_0_25px_rgba(217,70,239,0.55)] hover:brightness-110 active:scale-[0.98]',
    secondaryButton:
      'bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-md',
    pillBadge: 'bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-400/30',
    giftBoxBody: 'from-fuchsia-600 to-purple-800 border-fuchsia-400/40',
    giftBoxLid: 'from-fuchsia-500 to-purple-700 border-fuchsia-300/50',
    giftRibbon: 'from-cyan-300 via-cyan-400 to-teal-300',
    cakeBaseTop: '#4c1d95',
    cakeBaseBottom: '#3b0764',
    cakeFrosting: '#f0abfc',
    cakePlate: '#22d3ee',
    confettiColors: ['#f472b6', '#22d3ee', '#a855f7', '#facc15', '#34d399'],
    swatchGradient: 'from-fuchsia-500 via-purple-600 to-cyan-400',
  },
  gold: {
    id: 'gold',
    name: 'Dorado Elegante',
    tagline: 'Sofisticado, cálido y atemporal',
    isLight: false,
    pageBg: 'bg-gradient-to-br from-[#0e0c0a] via-[#1c1610] to-[#0b0907]',
    ambientGlowA: 'bg-amber-400/20',
    ambientGlowB: 'bg-yellow-600/15',
    surfaceCard:
      'bg-[#19140e]/85 backdrop-blur-xl border border-amber-300/35 shadow-[0_0_55px_-12px_rgba(251,191,36,0.35)]',
    textPrimary: 'text-amber-50',
    textSecondary: 'text-amber-200/80',
    accentText:
      'bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-100 bg-clip-text text-transparent',
    headingFont: 'font-serif font-bold tracking-normal',
    primaryButton:
      'bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-600 text-stone-950 font-bold shadow-[0_8px_28px_rgba(245,158,11,0.4)] hover:brightness-105 active:scale-[0.98]',
    secondaryButton:
      'bg-amber-200/10 hover:bg-amber-200/20 text-amber-100 border border-amber-300/30 backdrop-blur-md',
    pillBadge: 'bg-amber-400/15 text-amber-200 border border-amber-300/30',
    giftBoxBody: 'from-stone-800 to-stone-950 border-amber-400/45',
    giftBoxLid: 'from-stone-700 to-stone-900 border-amber-300/55',
    giftRibbon: 'from-amber-200 via-yellow-400 to-amber-500',
    cakeBaseTop: '#44403c',
    cakeBaseBottom: '#292524',
    cakeFrosting: '#fcd34d',
    cakePlate: '#d97706',
    confettiColors: ['#fde68a', '#f59e0b', '#fbbf24', '#fffbeb', '#d97706'],
    swatchGradient: 'from-stone-900 via-amber-500 to-amber-200',
  },
  pastel: {
    id: 'pastel',
    name: 'Pastel Festivo',
    tagline: 'Dulce, luminoso y lleno de alegría',
    isLight: true,
    pageBg: 'bg-gradient-to-br from-[#fff1f5] via-[#f5f3ff] to-[#ecfeff]',
    ambientGlowA: 'bg-rose-300/45',
    ambientGlowB: 'bg-sky-300/40',
    surfaceCard:
      'bg-white/80 backdrop-blur-xl border border-rose-200/80 shadow-[0_20px_50px_-15px_rgba(244,114,182,0.28)]',
    textPrimary: 'text-slate-800',
    textSecondary: 'text-slate-600',
    accentText:
      'bg-gradient-to-r from-rose-500 via-fuchsia-500 to-violet-500 bg-clip-text text-transparent',
    headingFont: 'font-extrabold tracking-tight',
    primaryButton:
      'bg-gradient-to-r from-rose-400 via-pink-500 to-violet-500 text-white shadow-[0_10px_25px_rgba(244,114,182,0.45)] hover:brightness-105 active:scale-[0.98]',
    secondaryButton:
      'bg-white/80 hover:bg-white text-slate-700 border border-rose-200 shadow-sm backdrop-blur-md',
    pillBadge: 'bg-rose-100 text-rose-700 border border-rose-200',
    giftBoxBody: 'from-rose-300 to-pink-400 border-white/60',
    giftBoxLid: 'from-rose-200 to-pink-300 border-white/80',
    giftRibbon: 'from-amber-200 via-yellow-300 to-amber-200',
    cakeBaseTop: '#fbcfe8',
    cakeBaseBottom: '#f9a8d4',
    cakeFrosting: '#fffdf7',
    cakePlate: '#c4b5fd',
    confettiColors: ['#fb7185', '#c084fc', '#67e8f9', '#fde047', '#86efac'],
    swatchGradient: 'from-rose-300 via-pink-300 to-sky-300',
  },
};

export const THEME_LIST: ThemeConfig[] = [THEMES.neon, THEMES.gold, THEMES.pastel];
