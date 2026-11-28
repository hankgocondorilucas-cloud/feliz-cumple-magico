import type { MelodyId } from '../types/birthday';

export interface MelodyOption {
  id: MelodyId;
  name: string;
  description: string;
}

export const MELODY_OPTIONS: MelodyOption[] = [
  {
    id: 'musicbox',
    name: 'Caja de Música (Suave)',
    description: 'Notas cristalinas y delicadas',
  },
  {
    id: 'piano',
    name: 'Piano Festivo',
    description: 'Tono cálido con armonía suave',
  },
  {
    id: 'synth',
    name: 'Sintetizador Retro',
    description: 'Alegre estilo arcade festivo',
  },
  {
    id: 'none',
    name: 'Sin música',
    description: 'Solo efectos visuales y confeti',
  },
];

interface MelodyNote {
  freq: number;
  bassFreq?: number;
  beats: number;
}

// "Cumpleaños Feliz" (Happy Birthday) in F Major — comfortable warm register
const HAPPY_BIRTHDAY_NOTES: MelodyNote[] = [
  // "¡Cum-ple-a-ños fe-liz!"
  { freq: 261.63, beats: 0.75 }, // C4
  { freq: 261.63, beats: 0.25 }, // C4
  { freq: 293.66, bassFreq: 174.61, beats: 1.0 }, // D4 (F3 bass)
  { freq: 261.63, beats: 1.0 }, // C4
  { freq: 349.23, beats: 1.0 }, // F4
  { freq: 329.63, bassFreq: 130.81, beats: 2.0 }, // E4 (C3 bass)

  // "¡Cum-ple-a-ños fe-liz!"
  { freq: 261.63, beats: 0.75 }, // C4
  { freq: 261.63, beats: 0.25 }, // C4
  { freq: 293.66, bassFreq: 130.81, beats: 1.0 }, // D4 (C3 bass)
  { freq: 261.63, beats: 1.0 }, // C4
  { freq: 392.0, beats: 1.0 }, // G4
  { freq: 349.23, bassFreq: 174.61, beats: 2.0 }, // F4 (F3 bass)

  // "¡Que los cum-plas fe-liz..."
  { freq: 261.63, beats: 0.75 }, // C4
  { freq: 261.63, beats: 0.25 }, // C4
  { freq: 523.25, bassFreq: 174.61, beats: 1.0 }, // C5 (F3 bass)
  { freq: 440.0, beats: 1.0 }, // A4
  { freq: 349.23, bassFreq: 116.54, beats: 1.0 }, // F4 (Bb2 bass)
  { freq: 329.63, beats: 1.0 }, // E4
  { freq: 293.66, beats: 1.75 }, // D4

  // "...cum-ple-a-ños fe-liz!"
  { freq: 466.16, beats: 0.75 }, // Bb4
  { freq: 466.16, beats: 0.25 }, // Bb4
  { freq: 440.0, bassFreq: 174.61, beats: 1.0 }, // A4 (F3 bass)
  { freq: 349.23, beats: 1.0 }, // F4
  { freq: 392.0, bassFreq: 130.81, beats: 1.0 }, // G4 (C3 bass)
  { freq: 349.23, bassFreq: 174.61, beats: 2.5 }, // F4 (F3 bass)
];

class BirthdayAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private loopTimer: number | null = null;
  private activeNodes: Set<AudioNode> = new Set();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.65;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public async unlock(): Promise<void> {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Ignore resume errors when called outside gesture
      }
    }
  }

  private scheduleTone(
    freq: number,
    startTime: number,
    duration: number,
    melody: Exclude<MelodyId, 'none'>,
    isBass = false
  ): void {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (isBass) {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(0.11, startTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.95);
      osc.connect(gain);
      gain.connect(this.masterGain);
    } else if (melody === 'musicbox') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 2, startTime); // Delicate higher music box register

      // Add subtle bell harmonic
      const overtone = ctx.createOscillator();
      const overtoneGain = ctx.createGain();
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 4, startTime);
      overtoneGain.gain.setValueAtTime(0.0001, startTime);
      overtoneGain.gain.linearRampToValueAtTime(0.045, startTime + 0.008);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.min(duration * 0.6, 0.45));
      overtone.connect(overtoneGain);
      overtoneGain.connect(this.masterGain);
      overtone.start(startTime);
      overtone.stop(startTime + duration + 0.05);
      this.trackNode(overtone);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(0.22, startTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(duration * 1.15, 0.45));
      osc.connect(gain);
      gain.connect(this.masterGain);
    } else if (melody === 'piano') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, startTime);
      filter.frequency.exponentialRampToValueAtTime(650, startTime + duration);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(0.26, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.98);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
    } else {
      // 'synth'
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, startTime);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, startTime);
      filter.Q.value = 2.5;

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(0.14, startTime + 0.02);
      gain.gain.setValueAtTime(0.11, startTime + duration * 0.65);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.92);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
    }

    osc.start(startTime);
    osc.stop(startTime + duration + 0.15);
    this.trackNode(osc);
  }

  private trackNode(node: AudioNode): void {
    this.activeNodes.add(node);
    if ('onended' in node) {
      (node as OscillatorNode).onended = () => {
        this.activeNodes.delete(node);
      };
    }
  }

  public async startMelody(melody: MelodyId, loop = true): Promise<void> {
    this.stopMelody();
    if (melody === 'none') return;

    await this.unlock();
    if (!this.ctx) return;

    this.isPlaying = true;
    const beatSeconds = 0.44; // ~136 BPM waltz feel

    const playSequence = () => {
      if (!this.isPlaying || !this.ctx) return;

      let cursor = this.ctx.currentTime + 0.08;
      for (const note of HAPPY_BIRTHDAY_NOTES) {
        const duration = note.beats * beatSeconds;
        this.scheduleTone(note.freq, cursor, duration, melody, false);
        if (note.bassFreq && melody !== 'musicbox') {
          this.scheduleTone(note.bassFreq, cursor, duration * 1.4, melody, true);
        }
        cursor += duration;
      }

      if (loop && this.isPlaying) {
        const totalMs = (cursor - this.ctx.currentTime + 1.2) * 1000;
        this.loopTimer = window.setTimeout(playSequence, totalMs);
      } else if (!loop) {
        const totalMs = (cursor - this.ctx.currentTime) * 1000;
        this.loopTimer = window.setTimeout(() => {
          this.isPlaying = false;
        }, totalMs);
      }
    };

    playSequence();
  }

  public stopMelody(): void {
    this.isPlaying = false;
    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }

    this.activeNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Node may already be stopped
      }
    });
    this.activeNodes.clear();
  }

  public async playUnwrapChime(): Promise<void> {
    await this.unlock();
    if (!this.ctx || !this.masterGain) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const now = this.ctx.currentTime;

    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.5);
    });
  }

  public async playCandlePuff(): Promise<void> {
    await this.unlock();
    if (!this.ctx || !this.masterGain) return;

    const bufferSize = Math.floor(this.ctx.sampleRate * 0.16);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 900;
    filter.Q.value = 1.2;

    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
  }
}

export const birthdayAudio = new BirthdayAudioEngine();
