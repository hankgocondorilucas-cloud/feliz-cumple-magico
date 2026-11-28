import { useCallback, useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { PartyPopper, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { BirthdayCardData } from '../types/birthday';
import type { ThemeConfig } from '../utils/themes';

interface StepCelebrationProps {
  data: BirthdayCardData;
  theme: ThemeConfig;
  isMuted: boolean;
  onToggleMute: () => void;
}

export function StepCelebration({
  data,
  theme,
  isMuted,
  onToggleMute,
}: StepCelebrationProps) {
  const [imageError, setImageError] = useState(false);

  const fireSideCannons = useCallback(() => {
    const colors = theme.confettiColors;

    // Left cannon
    confetti({
      particleCount: 55,
      angle: 60,
      spread: 60,
      origin: { x: 0.04, y: 0.68 },
      colors,
      zIndex: 60,
    });

    // Right cannon
    confetti({
      particleCount: 55,
      angle: 120,
      spread: 60,
      origin: { x: 0.96, y: 0.68 },
      colors,
      zIndex: 60,
    });
  }, [theme.confettiColors]);

  useEffect(() => {
    fireSideCannons();
    const wave2 = window.setTimeout(() => fireSideCannons(), 350);
    const wave3 = window.setTimeout(() => {
      confetti({
        particleCount: 70,
        spread: 100,
        origin: { x: 0.5, y: 0.55 },
        colors: theme.confettiColors,
        zIndex: 60,
      });
    }, 700);

    return () => {
      window.clearTimeout(wave2);
      window.clearTimeout(wave3);
    };
  }, [fireSideCannons, theme.confettiColors]);

  return (
    <div className="relative w-full max-w-lg mx-auto px-4 pt-4 pb-10">
      {/* Floating Audio Mute/Unmute Button */}
      {data.melody !== 'none' && (
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Activar música' : 'Silenciar música'}
          className={`fixed bottom-5 right-4 z-40 inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full text-xs font-semibold shadow-lg transition-transform active:scale-95 cursor-pointer ${theme.secondaryButton}`}
        >
          {isMuted ? (
            <>
              <VolumeX className="w-4 h-4" />
              <span className="hidden sm:inline">Música silenciada</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 animate-pulse" />
              <span className="hidden sm:inline">Sonando</span>
            </>
          )}
        </button>
      )}

      {/* Main Celebration Card */}
      <div className={`animate-card-reveal rounded-3xl p-6 sm:p-8 text-center ${theme.surfaceCard}`}>
        <div
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold mb-5 ${theme.pillBadge}`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>¡Feliz Cumpleaños!</span>
        </div>

        <h1
          className={`text-3xl sm:text-4xl leading-tight mb-5 ${theme.headingFont} ${theme.textPrimary}`}
        >
          ¡Feliz Cumpleaños,{' '}
          <span className={theme.accentText}>{data.recipientName}</span>
          {data.completedAge ? `, ${data.completedAge} años!` : '!'}
        </h1>

        {data.completedAge && (
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mb-5 ${theme.pillBadge}`}>
            🎂 ¡{data.completedAge} años cumplidos!
          </div>
        )}

        {data.birthdayDate && (
          <p className={`text-sm sm:text-base mb-5 ${theme.textSecondary}`}>
            Celebrando el {new Date(`${data.birthdayDate}T12:00:00`).toLocaleDateString('es-ES', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        )}

        {data.mediaUrl && !imageError && (
          <div className="mb-6 rounded-2xl overflow-hidden border border-white/15 shadow-lg bg-black/15">
            <img
              src={data.mediaUrl}
              alt={`Imagen de cumpleaños para ${data.recipientName}`}
              onError={() => setImageError(true)}
              className="w-full max-h-72 object-cover mx-auto"
            />
          </div>
        )}

        <div
          className={`rounded-2xl p-5 mb-6 text-left sm:text-center border ${
            theme.isLight
              ? 'bg-rose-50/70 border-rose-200/70'
              : 'bg-white/5 border-white/10'
          }`}
        >
          <p
            className={`text-base sm:text-lg leading-relaxed whitespace-pre-line break-words ${theme.textPrimary}`}
          >
            {data.message ||
              '¡Que este nuevo año de vida esté lleno de salud, risas, sueños cumplidos y momentos inolvidables!'}
          </p>
        </div>

        {data.senderName && (
          <p className={`text-sm sm:text-base font-medium mb-7 ${theme.textSecondary}`}>
            Con mucho cariño,{' '}
            <span className={`font-bold ${theme.textPrimary}`}>{data.senderName}</span>
          </p>
        )}

        <button
          type="button"
          onClick={fireSideCannons}
          className={`w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl text-base font-bold transition-all duration-200 cursor-pointer ${theme.primaryButton}`}
        >
          <PartyPopper className="w-5 h-5" />
          <span>Lanzar más confeti</span>
        </button>
      </div>
    </div>
  );
}
