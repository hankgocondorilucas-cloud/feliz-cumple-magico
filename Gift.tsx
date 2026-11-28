import { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Mic, PartyPopper, Volume2, VolumeX } from 'lucide-react';
import { THEMES, type CardData } from '../lib/data';
import { isMuted, listenForBlow, playMelody, setMuted, stopMelody, unlockAudio } from '../lib/audio';

interface Props {
  data: CardData;
  exitLabel: string;
  onExit: () => void;
}

const CANDLE_X = [90, 120, 150, 180, 210];

function fireConfetti(colors: string[]) {
  const end = Date.now() + 3500;
  confetti({ particleCount: 120, spread: 100, origin: { y: 0.6 }, colors });
  const frame = () => {
    confetti({ particleCount: 7, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors });
    confetti({ particleCount: 7, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
}

export default function Gift({ data, exitLabel, onExit }: Props) {
  const t = THEMES[data.theme];
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [opening, setOpening] = useState(false);
  const [lit, setLit] = useState<boolean[]>(CANDLE_X.map(() => true));
  const [mic, setMic] = useState<'off' | 'on' | 'error'>('off');
  const [muted, setMutedState] = useState(isMuted());
  const stopMic = useRef<(() => void) | null>(null);

  const open = () => {
    unlockAudio();
    setOpening(true);
    window.setTimeout(() => setStep(1), 800);
  };

  const blowAll = useCallback(() => setLit(CANDLE_X.map(() => false)), []);
  const toggleCandle = (i: number) => setLit((p) => p.map((v, k) => (k === i ? false : v)));

  const enableMic = async () => {
    try {
      stopMic.current = await listenForBlow(blowAll);
      setMic('on');
    } catch {
      setMic('error');
    }
  };

  // Todas las velas apagadas -> celebración
  useEffect(() => {
    if (step === 1 && lit.every((v) => !v)) {
      const id = window.setTimeout(() => setStep(2), 700);
      return () => window.clearTimeout(id);
    }
  }, [lit, step]);

  useEffect(() => {
    if (step === 2) {
      stopMic.current?.();
      stopMic.current = null;
      fireConfetti(t.confetti);
      playMelody(data.melody);
    }
  }, [step, t.confetti, data.melody]);

  useEffect(
    () => () => {
      stopMic.current?.();
      stopMelody();
    },
    [],
  );

  const toggleMute = () => {
    setMuted(!muted);
    setMutedState(!muted);
  };

  const btn = 'rounded-full px-7 py-3.5 text-lg font-semibold shadow-lg transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2';

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto" style={{ background: t.bg, color: t.text }}>
      <div className="mx-auto flex min-h-full max-w-md flex-col items-center justify-center px-5 py-10 text-center">
        {step === 0 && (
          <div className="fade-up flex flex-col items-center gap-8">
            <h1 className="font-display text-3xl font-bold leading-tight">
              ¡Hola {data.to}!
              <br />
              Alguien te envió una sorpresa
            </h1>
            <div className={`relative h-44 w-44 ${opening ? 'gift-shake' : 'gift-bounce'}`} aria-hidden="true">
              <div className="absolute inset-x-0 bottom-0 h-28 rounded-lg" style={{ background: t.accent }} />
              <div className="absolute -inset-x-2 bottom-28 h-12 rounded-lg" style={{ background: t.accent, filter: 'brightness(1.15)' }} />
              <div className="absolute bottom-0 left-1/2 h-40 w-9 -translate-x-1/2 bg-white/80" />
              <div className="absolute bottom-[10.2rem] left-1/2 -translate-x-1/2 text-5xl">🎀</div>
            </div>
            <button
              onClick={open}
              disabled={opening}
              className={btn}
              style={{ background: t.accent, color: data.theme === 'pastel' ? '#fff' : '#1a1020' }}
            >
              Abrir regalo
            </button>
          </div>
        )}

        {step === 1 && (
          <div className="fade-up flex flex-col items-center gap-5">
            <h2 className="font-display text-2xl font-bold">Pide un deseo y toca las velas para apagarlas</h2>
            <svg viewBox="0 0 300 280" className="w-full max-w-xs" role="group" aria-label="Pastel con velas">
              <ellipse cx="150" cy="262" rx="130" ry="12" fill="rgba(0,0,0,0.25)" />
              <rect x="30" y="170" width="240" height="85" rx="16" fill="#f472b6" />
              <path d="M30 190 q15 22 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 v-12 h-240z" fill="#fff7ed" />
              <rect x="60" y="120" width="180" height="55" rx="14" fill="#fb923c" />
              <path d="M60 138 q15 20 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 v-10 h-180z" fill="#fef3c7" />
              {CANDLE_X.map((x, i) => (
                <g
                  key={x}
                  onClick={() => toggleCandle(i)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Apagar vela ${i + 1}`}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && toggleCandle(i)}
                >
                  <rect x={x - 16} y="54" width="32" height="70" fill="transparent" />
                  <rect x={x - 4} y="88" width="8" height="34" rx="2" fill={i % 2 ? '#38bdf8' : '#facc15'} />
                  <g style={{ opacity: lit[i] ? 1 : 0, transition: 'opacity .35s' }}>
                    <ellipse className="flame" cx={x} cy="76" rx="7" ry="12" fill="#fbbf24" />
                    <ellipse className="flame" cx={x} cy="80" rx="3.5" ry="7" fill="#fff7ed" />
                  </g>
                </g>
              ))}
            </svg>
            <p className="text-sm opacity-80">Velas encendidas: {lit.filter(Boolean).length}</p>
            {mic === 'off' && (
              <button
                onClick={enableMic}
                className="flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium"
                style={{ borderColor: t.border, background: t.card }}
              >
                <Mic size={18} /> Soplar con el micrófono (opcional)
              </button>
            )}
            {mic === 'on' && <p className="text-sm">🎤 Escuchando… sopla fuerte hacia tu dispositivo o toca las velas.</p>}
            {mic === 'error' && <p className="text-sm opacity-80">No pudimos usar el micrófono. Toca las velas para apagarlas.</p>}
          </div>
        )}

        {step === 2 && (
          <article
            className="fade-up w-full rounded-3xl border p-6 shadow-2xl backdrop-blur"
            style={{ background: t.card, borderColor: t.border }}
          >
            <h1 className="font-display text-3xl font-bold leading-tight" style={{ color: t.accent }}>
              ¡Feliz Cumpleaños, {data.to}!
            </h1>
            {data.img && (
              <img
                src={data.img}
                alt="Imagen de la tarjeta"
                className="mx-auto mt-5 max-h-72 w-full rounded-2xl object-cover"
                onError={(e) => (e.currentTarget.style.display = 'none')}
              />
            )}
            {data.msg && <p className="mt-5 whitespace-pre-wrap break-words text-lg leading-relaxed">{data.msg}</p>}
            {data.from && (
              <p className="font-display mt-5 text-xl italic" style={{ color: t.accent }}>
                Con cariño, {data.from}
              </p>
            )}
            <button
              onClick={onExit}
              className="mt-7 text-sm underline underline-offset-4 opacity-70 hover:opacity-100"
            >
              {exitLabel}
            </button>
          </article>
        )}
      </div>

      {step === 2 && (
        <>
          <button
            onClick={toggleMute}
            aria-label={muted ? 'Activar sonido' : 'Silenciar'}
            className="fixed right-4 top-4 z-50 rounded-full p-3 shadow-lg"
            style={{ background: t.accent, color: data.theme === 'pastel' ? '#fff' : '#1a1020' }}
          >
            {muted ? <VolumeX size={22} /> : <Volume2 size={22} />}
          </button>
          <button
            onClick={() => fireConfetti(t.confetti)}
            className={`${btn} fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2`}
            style={{ background: t.accent, color: data.theme === 'pastel' ? '#fff' : '#1a1020' }}
          >
            <PartyPopper size={20} /> Lanzar más confeti
          </button>
        </>
      )}
    </div>
  );
}
