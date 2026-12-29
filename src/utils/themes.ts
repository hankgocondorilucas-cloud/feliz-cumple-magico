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
    name: 'Rosado clásico',
    tagline: 'Cálido, alegre y familiar',
    isLight: true,
    pageBg: 'bg-[#fff4f7]',
    ambientGlowA: 'hidden',
    ambientGlowB: 'hidden',
    surfaceCard:
      'bg-white border border-[#ead0d8] shadow-[0_16px_40px_-20px_rgba(136,19,55,0.20)]',
    textPrimary: 'text-[#34232a]',
    textSecondary: 'text-[#735a63]',
    accentText: 'text-[#be185d]',
    headingFont: 'font-bold tracking-tight',
    primaryButton:
      'bg-[#db2777] text-white shadow-sm hover:bg-[#be185d] active:bg-[#9d174d]',
    secondaryButton:
      'bg-white text-[#4a3a40] border border-[#d9c8ce] shadow-sm hover:bg-[#fff9fb]',
    pillBadge: 'bg-[#fce7f3] text-[#9d174d] border border-[#fbcfe8]',
    giftBoxBody: 'bg-[#db2777] border-[#be185d]',
    giftBoxLid: 'bg-[#ec4899] border-[#db2777]',
    giftRibbon: 'bg-[#facc15]',
    cakeBaseTop: '#db2777',
    cakeBaseBottom: '#9d174d',
    cakeFrosting: '#fff7cc',
    cakePlate: '#94a3b8',
    confettiColors: ['#db2777', '#ef4444', '#facc15', '#22c55e', '#f97316'],
    swatchGradient: 'bg-[#db2777]',
  },
  gold: {
    id: 'gold',
    name: 'Rojo cálido',
    tagline: 'Tradicional, cálido y familiar',
    isLight: true,
    pageBg: 'bg-[#fff6f2]',
    ambientGlowA: 'hidden',
    ambientGlowB: 'hidden',
    surfaceCard:
      'bg-white border border-[#ead8d0] shadow-[0_16px_40px_-20px_rgba(68,44,36,0.22)]',
    textPrimary: 'text-[#342521]',
    textSecondary: 'text-[#725d56]',
    accentText: 'text-[#b91c1c]',
    headingFont: 'font-bold tracking-tight',
    primaryButton:
      'bg-[#dc2626] text-white shadow-sm hover:bg-[#b91c1c] active:bg-[#991b1b]',
    secondaryButton:
      'bg-white text-[#57534e] border border-[#e7e5e4] shadow-sm hover:bg-[#fafaf9]',
    pillBadge: 'bg-[#fee2e2] text-[#991b1b] border border-[#fecaca]',
    giftBoxBody: 'bg-[#b91c1c] border-[#991b1b]',
    giftBoxLid: 'bg-[#dc2626] border-[#b91c1c]',
    giftRibbon: 'bg-[#facc15]',
    cakeBaseTop: '#dc2626',
    cakeBaseBottom: '#991b1b',
    cakeFrosting: '#fff7ed',
    cakePlate: '#78716c',
    confettiColors: ['#dc2626', '#ef4444', '#facc15', '#ffffff', '#22c55e'],
    swatchGradient: 'bg-[#dc2626]',
  },
  pastel: {
    id: 'pastel',
    name: 'Verde natural',
    tagline: 'Fresco, luminoso y sereno',
    isLight: true,
    pageBg: 'bg-[#f3f8f4]',
    ambientGlowA: 'hidden',
    ambientGlowB: 'hidden',
    surfaceCard:
      'bg-white border border-[#cddfd2] shadow-[0_16px_40px_-20px_rgba(37,74,52,0.22)]',
    textPrimary: 'text-[#1f2d24]',
    textSecondary: 'text-[#58705f]',
    accentText: 'text-[#15803d]',
    headingFont: 'font-bold tracking-tight',
    primaryButton:
      'bg-[#16a34a] text-white shadow-sm hover:bg-[#15803d] active:bg-[#166534]',
    secondaryButton:
      'bg-white text-[#475569] border border-[#d6ddd8] shadow-sm hover:bg-[#f8faf9]',
    pillBadge: 'bg-[#dcfce7] text-[#166534] border border-[#bbf7d0]',
    giftBoxBody: 'bg-[#16a34a] border-[#15803d]',
    giftBoxLid: 'bg-[#22c55e] border-[#16a34a]',
    giftRibbon: 'bg-[#facc15]',
    cakeBaseTop: '#16a34a',
    cakeBaseBottom: '#166534',
    cakeFrosting: '#fefce8',
    cakePlate: '#94a3b8',
    confettiColors: ['#16a34a', '#22c55e', '#facc15', '#ef4444', '#3b82f6'],
    swatchGradient: 'bg-[#16a34a]',
  },
};

export const THEME_LIST: ThemeConfig[] = [THEMES.neon, THEMES.gold, THEMES.pastel];
