import type { BirthdayCardData, MelodyId, ThemeId } from '../types/birthday';

interface CompactPayload {
  n: string;
  s?: string;
  d?: string;
  g?: number;
  m: string;
  i?: string;
  t: ThemeId;
  a: MelodyId;
}

const VALID_THEMES: ThemeId[] = ['neon', 'gold', 'pastel'];
const VALID_MELODIES: MelodyId[] = ['musicbox', 'piano', 'synth', 'none'];

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(base64Url: string): Uint8Array {
  const normalized = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padding = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  const binary = atob(normalized + padding);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function sanitizeMediaUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (/^data:image\/((jpeg)|(png)|(webp)|(gif));base64,[a-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function encodeBirthdayData(data: BirthdayCardData): string {
  const payload: CompactPayload = {
    n: data.recipientName.trim(),
    m: data.message.trim(),
    t: VALID_THEMES.includes(data.theme) ? data.theme : 'neon',
    a: VALID_MELODIES.includes(data.melody) ? data.melody : 'musicbox',
  };

  const trimmedSender = data.senderName?.trim();
  if (trimmedSender) payload.s = trimmedSender;

  if (data.birthdayDate && /^\d{4}-\d{2}-\d{2}$/.test(data.birthdayDate)) {
    payload.d = data.birthdayDate;
  }

  if (typeof data.completedAge === 'number' && data.completedAge >= 1 && data.completedAge <= 120) {
    payload.g = Math.floor(data.completedAge);
  }

  const safeMedia = sanitizeMediaUrl(data.mediaUrl);
  if (safeMedia) payload.i = safeMedia;

  const json = JSON.stringify(payload);
  const utf8Bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(utf8Bytes);
}

export function decodeBirthdayData(encoded: string): BirthdayCardData | null {
  try {
    if (!encoded.trim()) return null;
    const bytes = base64UrlToBytes(encoded.trim());
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<CompactPayload>;

    if (!parsed || typeof parsed.n !== 'string' || !parsed.n.trim()) return null;

    const theme: ThemeId = parsed.t && VALID_THEMES.includes(parsed.t) ? parsed.t : 'neon';
    const melody: MelodyId = parsed.a && VALID_MELODIES.includes(parsed.a) ? parsed.a : 'musicbox';

    return {
      recipientName: parsed.n.trim(),
      senderName: typeof parsed.s === 'string' && parsed.s.trim() ? parsed.s.trim() : undefined,
      birthdayDate: typeof parsed.d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.d) ? parsed.d : undefined,
      completedAge: typeof parsed.g === 'number' && parsed.g >= 1 && parsed.g <= 120 ? parsed.g : undefined,
      message: typeof parsed.m === 'string' ? parsed.m : '',
      mediaUrl: typeof parsed.i === 'string' ? sanitizeMediaUrl(parsed.i) : undefined,
      theme,
      melody,
    };
  } catch {
    return null;
  }
}

export function buildMagicUrl(data: BirthdayCardData): string {
  const encoded = encodeBirthdayData(data);
  const url = new URL(window.location.origin + window.location.pathname);
  url.searchParams.set('data', encoded);
  return url.toString();
}

export function readCardFromSearch(search: string): {
  hasParam: boolean;
  data: BirthdayCardData | null;
  isInvalid: boolean;
} {
  const params = new URLSearchParams(search);
  const rawData = params.get('data');

  if (rawData === null) {
    return { hasParam: false, data: null, isInvalid: false };
  }

  const decoded = decodeBirthdayData(rawData);
  if (!decoded) {
    return { hasParam: true, data: null, isInvalid: true };
  }

  return { hasParam: true, data: decoded, isInvalid: false };
}
