import { useState } from 'react';
import { Gift, Sparkles } from 'lucide-react';
import type { ThemeConfig } from '../utils/themes';
import { birthdayAudio } from '../utils/birthdayAudio';

interface StepGiftBoxProps {
  recipientName: string;
  theme: ThemeConfig;
  onOpen: () => void;
}

export function StepGiftBox({ recipientName, theme, onOpen }: StepGiftBoxProps) {
  const [isOpening, setIsOpening] = useState(false);

  const handleOpenClick = async () => {
    if (isOpening) return;
    setIsOpening(true);
    await birthdayAudio.unlock();
    void birthdayAudio.playUnwrapChime();

    window.setTimeout(() => {
      onOpen();
    }, 520);
  };

  return (
    <div className="flex flex-col items-center justify-center text-center px-5 py-8 min-h-[78dvh] w-full max-w-md mx-auto">
      <div
        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold mb-6 ${theme.pillBadge}`}
      >
        <Sparkles className="w-3.5 h-3.5" />
        <span>Tienes una sorpresa especial</span>
      </div>

      <h1
        className={`text-3xl sm:text-4xl leading-tight mb-3 ${theme.headingFont} ${theme.textPrimary}`}
      >
        ¡Hola{' '}
        <span className={theme.accentText}>{recipientName}</span>!
      </h1>

      <p className={`text-base sm:text-lg mb-12 max-w-xs ${theme.textSecondary}`}>
        Alguien te envió una sorpresa
      </p>

      {/* Animated CSS Gift Box */}
      <button
        type="button"
        onClick={handleOpenClick}
        aria-label="Abrir caja de regalo"
        className="group relative mb-12 focus:outline-none cursor-pointer"
      >
        {/* Ambient halo behind box */}
        <div
          className={`absolute -inset-6 rounded-full blur-2xl opacity-70 transition-opacity duration-500 group-hover:opacity-100 ${theme.ambientGlowA}`}
        />

        <div className={`relative w-40 h-40 sm:w-44 sm:h-44 ${isOpening ? '' : 'animate-gift-idle'}`}>
          {/* Gift Lid + Bow */}
          <div
            className={`relative z-20 mx-auto w-44 sm:w-48 h-11 rounded-xl bg-gradient-to-br border shadow-lg transition-transform ${
              theme.giftBoxLid
            } ${isOpening ? 'animate-lid-pop' : 'group-hover:-translate-y-1'}`}
          >
            {/* Bow Loops */}
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 flex items-end justify-center gap-1">
              <div
                className={`w-7 h-7 rounded-full rounded-br-none bg-gradient-to-tr ${theme.giftRibbon} -rotate-12 shadow-md`}
              />
              <div
                className={`w-4 h-4 rounded-full bg-gradient-to-b ${theme.giftRibbon} z-10 shadow`}
              />
              <div
                className={`w-7 h-7 rounded-full rounded-bl-none bg-gradient-to-tl ${theme.giftRibbon} rotate-12 shadow-md`}
              />
            </div>

            {/* Lid Ribbon */}
            <div
              className={`absolute inset-y-0 left-1/2 -translate-x-1/2 w-7 bg-gradient-to-b ${theme.giftRibbon} shadow-inner`}
            />
          </div>

          {/* Gift Box Body */}
          <div
            className={`relative z-10 mx-auto -mt-1 w-36 sm:w-40 h-28 sm:h-32 rounded-b-2xl bg-gradient-to-b border-x border-b shadow-2xl overflow-hidden ${theme.giftBoxBody}`}
          >
            {/* Vertical Ribbon */}
            <div
              className={`absolute inset-y-0 left-1/2 -translate-x-1/2 w-7 bg-gradient-to-b ${theme.giftRibbon} shadow-md`}
            />
            {/* Horizontal Ribbon */}
            <div
              className={`absolute inset-x-0 top-1/2 -translate-y-1/2 h-6 bg-gradient-to-r ${theme.giftRibbon} opacity-95 shadow-sm`}
            />
            {/* Gloss reflection */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/20 pointer-events-none" />
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={handleOpenClick}
        disabled={isOpening}
        className={`inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl text-base sm:text-lg font-bold transition-all duration-200 cursor-pointer disabled:opacity-75 ${theme.primaryButton}`}
      >
        <Gift className="w-5 h-5" />
        <span>{isOpening ? 'Abriendo...' : 'Abrir regalo'}</span>
      </button>
    </div>
  );
}
