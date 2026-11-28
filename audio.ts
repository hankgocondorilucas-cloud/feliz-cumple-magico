import type { MelodyId } from './data';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let timer: number | undefined;
let muted = false;
const VOLUME = 0.22;

// Cumpleaños Feliz en Sol mayor: [frecuencia Hz, duración en pulsos]
const N = { G4: 392, A4: 440, B4: 494, C5: 523, D5: 587, E5: 659, F5: 698, G5: 784 };
const SONG: [number, number][] = [
  [N.G4, 0.75], [N.G4, 0.25], [N.A4, 1], [N.G4, 1], [N.C5, 1], [N.B4, 2],
  [N.G4, 0.75], [N.G4, 0.25], [N.A4, 1], [N.G4, 1], [N.D5, 1], [N.C5, 2],
  [N.G4, 0.75], [N.G4, 0.25], [N.G5, 1], [N.E5, 1], [N.C5, 1], [N.B4, 1], [N.A4, 2],
  [N.F5, 0.75], [N.F5, 0.25], [N.E5, 1], [N.C5, 1], [N.D5, 1], [N.C5, 2],
];
const BEAT = 0.5;
const SONG_SECONDS = SONG.reduce((s, [, d]) => s + d, 0) * BEAT;

export function unlockAudio(): void {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : VOLUME;
    master.connect(ctx.destination);
  }
  void ctx.resume();
}

function playOnce(kind: MelodyId): void {
  if (!ctx || !master) return;
  let t = ctx.currentTime + 0.05;
  for (const [freq, beats] of SONG) {
    const len = beats * BEAT;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = kind === 'caja' ? 'sine' : 'triangle';
    osc.frequency.value = kind === 'caja' ? freq * 2 : freq;
    const hold = kind === 'caja' ? len * 0.9 : len * 0.95;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(1, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + hold);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + len);
    t += len;
  }
}

export function playMelody(kind: MelodyId): void {
  stopMelody();
  if (kind === 'none') return;
  unlockAudio();
  const loop = () => {
    playOnce(kind);
    timer = window.setTimeout(loop, (SONG_SECONDS + 2.5) * 1000);
  };
  loop();
}

export function stopMelody(): void {
  window.clearTimeout(timer);
  timer = undefined;
}

export function setMuted(m: boolean): void {
  muted = m;
  if (ctx && master) master.gain.setTargetAtTime(m ? 0 : VOLUME, ctx.currentTime, 0.05);
}

export function isMuted(): boolean {
  return muted;
}

/** Detecta un soplido sostenido en el micrófono. Lanza error si se rechaza el permiso. */
export async function listenForBlow(onBlow: () => void): Promise<() => void> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const ac = new AudioContext();
  const src = ac.createMediaStreamSource(stream);
  const an = ac.createAnalyser();
  an.fftSize = 512;
  src.connect(an);
  const buf = new Uint8Array(an.fftSize);
  let loud = 0;
  let raf = 0;
  let done = false;
  const tick = () => {
    an.getByteTimeDomainData(buf);
    let sum = 0;
    for (const v of buf) {
      const x = (v - 128) / 128;
      sum += x * x;
    }
    const rms = Math.sqrt(sum / buf.length);
    loud = rms > 0.15 ? loud + 1 : Math.max(0, loud - 1);
    if (loud > 14 && !done) {
      done = true;
      onBlow();
    }
    raf = requestAnimationFrame(tick);
  };
  tick();
  return () => {
    cancelAnimationFrame(raf);
    stream.getTracks().forEach((t) => t.stop());
    void ac.close();
  };
}
