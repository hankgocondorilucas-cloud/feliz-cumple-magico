export type ThemeId = 'neon' | 'gold' | 'pastel';

export type MelodyId = 'musicbox' | 'piano' | 'synth' | 'none';

export interface BirthdayCardData {
  recipientName: string;
  senderName?: string;
  birthdayDate?: string;
  completedAge?: number;
  message: string;
  mediaUrl?: string;
  theme: ThemeId;
  melody: MelodyId;
}

export type GiftStep = 'box' | 'cake' | 'celebration';
