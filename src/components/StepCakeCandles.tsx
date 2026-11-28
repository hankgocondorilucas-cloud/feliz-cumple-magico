import { useCallback, useEffect, useRef, useState } from 'react';
import { Flame, Mic, MicOff, Sparkles } from 'lucide-react';
import type { ThemeConfig } from '../utils/themes';
import { birthdayAudio } from '../utils/birthdayAudio';

interface StepCakeCandlesProps {
  theme: ThemeConfig;
  onAllExtinguished: () => void;
}

const CANDLE_COLORS = [
  'from-rose-400 to-pink-600',
  'from-amber-300 to-orange-500',
  'from-cyan-300 to-sky-500',
  'from-violet-400 to-purple-600',
  'from-emerald-300 to-teal-500',
];

type MicStatus = 'idle' | 'requesting' | 'listening' | 'fallback';

export function StepCakeCandles({ theme, onAllExtinguished }: StepCakeCandlesProps) {
  const [litCandles, setLitCandles] = useState<boolean[]>([true, true, true, true, true]);
  const [micStatus, setMicStatus] = useState<MicStatus>('idle');
  const [blowLevel, setBlowLevel] = useState(0);

  const streamRef = useRef<MediaStream | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastBlowTimeRef = useRef<number>(0);
  const completedRef = useRef(false);

  const remainingCount = litCandles.filter(Boolean).length;

  const stopMicrophone = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (micCtxRef.current) {
      void micCtxRef.current.close().catch(() => {});
      micCtxRef.current = null;
    }
  }, []);

  const extinguishCandle = useCallback((index: number) => {
    setLitCandles((prev) => {
      if (!prev[index]) return prev;
      const next = [...prev];
      next[index] = false;
      void birthdayAudio.playCandlePuff();
      return next;
    });
  }, []);

  const extinguishNextLit = useCallback(() => {
    setLitCandles((prev) => {
      const idx = prev.findIndex(Boolean);
      if (idx === -1) return prev;
      const next = [...prev];
      next[idx] = false;
      void birthdayAudio.playCandlePuff();
      return next;
    });
  }, []);

  // Trigger celebration slightly after the final candle smokes out
  useEffect(() => {
    if (remainingCount === 0 && !completedRef.current) {
      completedRef.current = true;
      stopMicrophone();
      const timer = window.setTimeout(() => {
        onAllExtinguished();
      }, 650);
      return () => window.clearTimeout(timer);
    }
  }, [remainingCount, onAllExtinguished, stopMicrophone]);

  // Attempt optional microphone blow detection with silent automatic fallback
  const startMicrophone = useCallback(async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setMicStatus('fallback');
      return;
    }

    setMicStatus('requesting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

      if (!AudioCtx) {
        stream.getTracks().forEach((t) => t.stop());
        setMicStatus('fallback');
        return;
      }

      const audioCtx = new AudioCtx();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);

      streamRef.current = stream;
      micCtxRef.current = audioCtx;
      setMicStatus('listening');

      const timeData = new Uint8Array(analyser.fftSize);
      const freqData = new Uint8Array(analyser.frequencyBinCount);

      const detectBlow = () => {
        if (completedRef.current) return;

        analyser.getByteTimeDomainData(timeData);
        analyser.getByteFrequencyData(freqData);

        // Calculate RMS energy from time-domain waveform
        let sumSquares = 0;
        for (let i = 0; i < timeData.length; i++) {
          const norm = (timeData[i] - 128) / 128;
          sumSquares += norm * norm;
        }
        const rms = Math.sqrt(sumSquares / timeData.length);

        // Low-frequency wind energy (bins 1..18)
        let lowBandSum = 0;
        for (let i = 1; i < Math.min(18, freqData.length); i++) {
          lowBandSum += freqData[i];
        }
        const lowBandAvg = lowBandSum / 17 / 255;

        const combinedStrength = Math.min(1, rms * 2.4 + lowBandAvg * 0.55);
        setBlowLevel(combinedStrength);

        const now = performance.now();
        if (rms > 0.14 && lowBandAvg > 0.25 && now - lastBlowTimeRef.current > 240) {
          lastBlowTimeRef.current = now;
          extinguishNextLit();
        }

        rafRef.current = requestAnimationFrame(detectBlow);
      };

      rafRef.current = requestAnimationFrame(detectBlow);
    } catch {
      // Automatic fallback if user denies mic permission or device has no mic
      setMicStatus('fallback');
    }
  }, [extinguishNextLit]);

  useEffect(() => {
    void startMicrophone();
    return () => {
      stopMicrophone();
    };
  }, [startMicrophone, stopMicrophone]);

  return (
    <div className="flex flex-col items-center justify-center text-center px-5 py-6 min-h-[80dvh] w-full max-w-md mx-auto">
      <div
        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold mb-4 ${theme.pillBadge}`}
      >
        <Flame className="w-3.5 h-3.5" />
        <span>
          {remainingCount > 0
            ? `${remainingCount} ${remainingCount === 1 ? 'vela encendida' : 'velas encendidas'}`
            : '¡Deseo pedido!'}
        </span>
      </div>

      <h2 className={`text-2xl sm:text-3xl leading-snug mb-2 ${theme.headingFont} ${theme.textPrimary}`}>
        Pide un deseo y toca las velas para apagarlas
      </h2>

      <p className={`text-sm mb-8 ${theme.textSecondary}`}>
        {micStatus === 'listening'
          ? 'Puedes soplar cerca del micrófono o tocar cada vela.'
          : 'Toca cada llamita para apagarla y descubrir tu tarjeta.'}
      </p>

      {/* Cake Illustration with Interactive Candles */}
      <div className="relative flex flex-col items-center justify-end pt-14 pb-4 select-none">
        {/* Glow from lit candles */}
        {remainingCount > 0 && (
          <div
            className="absolute top-4 w-56 h-24 rounded-full bg-amber-400/25 blur-2xl pointer-events-none transition-opacity duration-500"
            style={{ opacity: remainingCount / 5 }}
          />
        )}

        {/* Candles Row */}
        <div className="relative z-20 flex items-end justify-center gap-3.5 sm:gap-5 -mb-2">
          {litCandles.map((isLit, index) => (
            <button
              key={index}
              type="button"
              onClick={() => extinguishCandle(index)}
              aria-label={isLit ? `Apagar vela ${index + 1}` : `Vela ${index + 1} apagada`}
              className="group relative flex flex-col items-center px-1 pt-8 focus:outline-none cursor-pointer"
            >
              {/* Flame or Smoke */}
              {isLit ? (
                <div className="absolute top-0 left-1/2 animate-flame pointer-events-none">
                  <div className="w-4 h-7 sm:w-5 sm:h-8 rounded-full bg-gradient-to-t from-orange-500 via-amber-300 to-yellow-100 shadow-[0_0_16px_rgba(251,191,36,0.95)]" />
                  <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-2 h-3.5 rounded-full bg-white/90" />
                </div>
              ) : (
                <div className="absolute top-2 left-1/2 animate-smoke pointer-events-none">
                  <div className="w-3 h-3 rounded-full bg-slate-300/70 blur-[2px]" />
                </div>
              )}

              {/* Wick */}
              <div className="w-0.5 h-2.5 bg-stone-700 rounded-full" />

              {/* Candle Body */}
              <div
                className={`w-3.5 sm:w-4 h-14 sm:h-16 rounded-t-md bg-gradient-to-b ${
                  CANDLE_COLORS[index % CANDLE_COLORS.length]
                } shadow-md relative overflow-hidden transition-transform group-hover:scale-105 group-active:scale-95`}
              >
                <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.28)_0px,rgba(255,255,255,0.28)_4px,transparent_4px,transparent_10px)]" />
              </div>
            </button>
          ))}
        </div>

        {/* Cake Top Tier */}
        <div className="relative z-10 w-52 sm:w-60 h-14 rounded-t-2xl shadow-lg overflow-hidden" style={{ backgroundColor: theme.cakeBaseTop }}>
          {/* Frosting Drips */}
          <div
            className="absolute top-0 inset-x-0 h-5 rounded-t-2xl"
            style={{ backgroundColor: theme.cakeFrosting }}
          />
          <div className="absolute top-3 left-3 w-5 h-5 rounded-full" style={{ backgroundColor: theme.cakeFrosting }} />
          <div className="absolute top-3 left-11 w-6 h-7 rounded-full" style={{ backgroundColor: theme.cakeFrosting }} />
          <div className="absolute top-3 left-22 w-5 h-5 rounded-full" style={{ backgroundColor: theme.cakeFrosting }} />
          <div className="absolute top-3 right-12 w-6 h-6 rounded-full" style={{ backgroundColor: theme.cakeFrosting }} />
          <div className="absolute top-3 right-3 w-5 h-5 rounded-full" style={{ backgroundColor: theme.cakeFrosting }} />
          {/* Sprinkles */}
          <div className="absolute top-1.5 left-8 w-2 h-1 rounded-full bg-pink-400 rotate-12" />
          <div className="absolute top-2 left-24 w-2 h-1 rounded-full bg-cyan-400 -rotate-12" />
          <div className="absolute top-1.5 right-10 w-2 h-1 rounded-full bg-amber-400 rotate-45" />
        </div>

        {/* Cake Bottom Tier */}
        <div
          className="relative z-10 w-64 sm:w-72 h-18 rounded-b-2xl rounded-t-lg shadow-xl overflow-hidden"
          style={{ backgroundColor: theme.cakeBaseBottom }}
        >
          {/* Decorative cream band */}
          <div
            className="absolute top-0 inset-x-0 h-4 opacity-95"
            style={{ backgroundColor: theme.cakeFrosting }}
          />
          <div className="absolute top-2 left-5 w-5 h-4 rounded-full" style={{ backgroundColor: theme.cakeFrosting }} />
          <div className="absolute top-2 left-16 w-6 h-5 rounded-full" style={{ backgroundColor: theme.cakeFrosting }} />
          <div className="absolute top-2 left-32 w-5 h-4 rounded-full" style={{ backgroundColor: theme.cakeFrosting }} />
          <div className="absolute top-2 right-14 w-6 h-5 rounded-full" style={{ backgroundColor: theme.cakeFrosting }} />
          <div className="absolute top-2 right-4 w-5 h-4 rounded-full" style={{ backgroundColor: theme.cakeFrosting }} />

          <div className="absolute bottom-4 inset-x-6 flex justify-between opacity-45">
            <Sparkles className="w-4 h-4 text-white" />
            <Sparkles className="w-4 h-4 text-white" />
            <Sparkles className="w-4 h-4 text-white" />
          </div>
        </div>

        {/* Cake Plate */}
        <div
          className="w-72 sm:w-80 h-3.5 rounded-full shadow-lg mt-0.5 opacity-90"
          style={{ backgroundColor: theme.cakePlate }}
        />
        <div
          className="w-36 h-2 rounded-b-full opacity-60"
          style={{ backgroundColor: theme.cakePlate }}
        />
      </div>

      {/* Microphone status & blow indicator */}
      <div className="mt-6 flex flex-col items-center gap-2 min-h-[52px]">
        {micStatus === 'listening' && (
          <div className={`flex items-center gap-2.5 px-4 py-2 rounded-full text-xs font-medium ${theme.secondaryButton}`}>
            <Mic className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>Micrófono activo</span>
            <div className="w-16 h-1.5 rounded-full bg-black/25 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-amber-300 transition-all duration-75"
                style={{ width: `${Math.round(blowLevel * 100)}%` }}
              />
            </div>
          </div>
        )}

        {micStatus === 'fallback' && (
          <div className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs opacity-80 ${theme.secondaryButton}`}>
            <MicOff className="w-3.5 h-3.5" />
            <span>Modo táctil activo: toca las velas</span>
          </div>
        )}
      </div>
    </div>
  );
}
