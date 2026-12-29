import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import type { BirthdayCardData, GiftStep } from '../types/birthday';
import { THEMES } from '../utils/themes';
import { birthdayAudio } from '../utils/birthdayAudio';
import { StepGiftBox } from './StepGiftBox';
import { StepCakeCandles } from './StepCakeCandles';
import { StepCelebration } from './StepCelebration';

interface GiftModeProps {
  data: BirthdayCardData;
  isPreview?: boolean;
  onExitToCreator: () => void;
}

export function GiftMode({ data, isPreview = false, onExitToCreator }: GiftModeProps) {
  const [step, setStep] = useState<GiftStep>('box');
  const [isMuted, setIsMuted] = useState(false);

  const theme = THEMES[data.theme] ?? THEMES.neon;

  useEffect(() => {
    return () => {
      birthdayAudio.stopMelody();
    };
  }, []);

  const handleCandlesExtinguished = useCallback(() => {
    setStep('celebration');
    if (data.melody !== 'none' && !isMuted) {
      void birthdayAudio.startMelody(data.melody, true);
    }
  }, [data.melody, isMuted]);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const nextMuted = !prev;
      if (nextMuted) {
        birthdayAudio.stopMelody();
      } else if (data.melody !== 'none') {
        void birthdayAudio.startMelody(data.melody, true);
      }
      return nextMuted;
    });
  }, [data.melody]);

  const handleExit = () => {
    birthdayAudio.stopMelody();
    onExitToCreator();
  };

  return (
    <div
      className={`relative min-h-dvh w-full overflow-x-hidden flex flex-col justify-between transition-colors duration-500 ${theme.pageBg}`}
    >
      {/* Decorative Ambient Background Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className={`absolute -top-24 -left-24 w-72 h-72 rounded-full blur-3xl ${theme.ambientGlowA}`}
        />
        <div
          className={`absolute -bottom-24 -right-24 w-80 h-80 rounded-full blur-3xl ${theme.ambientGlowB}`}
        />
      </div>

      {/* Preview Mode Top Bar */}
      {isPreview && (
        <div className="sticky top-0 z-50 w-full px-4 pt-3">
          <div className="max-w-lg mx-auto flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-white text-[#334155] border border-[#d6dee8] shadow-md">
            <span className="text-xs font-semibold tracking-wide uppercase text-[#2563eb]">
              Modo Vista Previa
            </span>
            <button
              type="button"
              onClick={handleExit}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#eef4fb] hover:bg-[#dbeafe] text-[#334155] border border-[#d6dee8] transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Volver a editar</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Step Stage */}
      <main className="relative z-10 flex-1 flex items-center justify-center py-4">
        {step === 'box' && (
          <StepGiftBox
            recipientName={data.recipientName}
            theme={theme}
            onOpen={() => setStep('cake')}
          />
        )}

        {step === 'cake' && (
          <StepCakeCandles
            theme={theme}
            onAllExtinguished={handleCandlesExtinguished}
          />
        )}

        {step === 'celebration' && (
          <StepCelebration
            data={data}
            theme={theme}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
          />
        )}
      </main>

      {/* Discreet Footer CTA */}
      <footer className="relative z-10 pb-6 pt-2 text-center px-4">
        {!isPreview && (
          <button
            type="button"
            onClick={handleExit}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium opacity-75 hover:opacity-100 transition cursor-pointer ${theme.secondaryButton}`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Crear mi propia tarjeta</span>
          </button>
        )}
      </footer>
    </div>
  );
}
