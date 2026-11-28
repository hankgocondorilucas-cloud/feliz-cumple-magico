import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Sparkles } from 'lucide-react';
import type { BirthdayCardData } from './types/birthday';
import { readCardFromSearch } from './utils/urlCodec';
import { CreatorMode } from './components/CreatorMode';
import { GiftMode } from './components/GiftMode';

const DRAFT_KEY = 'feliz-cumple-magico-draft';

const DEFAULT_FORM_DATA: BirthdayCardData = {
  recipientName: '',
  senderName: '',
  birthdayDate: '',
  completedAge: undefined,
  message:
    '¡Feliz cumpleaños! Que este nuevo año esté lleno de salud, alegrías, risas y sueños cumplidos. ¡Disfruta muchísimo tu día!',
  mediaUrl: '',
  theme: 'neon',
  melody: 'musicbox',
};

function loadDraft(): BirthdayCardData {
  try {
    const saved = localStorage.getItem(DRAFT_KEY);
    if (!saved) return DEFAULT_FORM_DATA;
    const parsed = JSON.parse(saved) as Partial<BirthdayCardData>;
    return { ...DEFAULT_FORM_DATA, ...parsed };
  } catch {
    return DEFAULT_FORM_DATA;
  }
}

export function App() {
  const [urlState, setUrlState] = useState(() =>
    readCardFromSearch(window.location.search)
  );
  const [formData, setFormData] = useState<BirthdayCardData>(loadDraft);
  const [previewData, setPreviewData] = useState<BirthdayCardData | null>(null);

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(formData));
  }, [formData]);

  useEffect(() => {
    const onPopState = () => {
      setUrlState(readCardFromSearch(window.location.search));
      setPreviewData(null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleGoToCreator = useCallback(() => {
    if (window.location.search) {
      window.history.pushState({}, '', window.location.pathname);
    }
    setUrlState({ hasParam: false, data: null, isInvalid: false });
    setPreviewData(null);
  }, []);

  // 1. URL has valid ?data=... -> Direct Gift Mode (hides creator form)
  if (urlState.hasParam && urlState.data) {
    return (
      <GiftMode
        data={urlState.data}
        onExitToCreator={handleGoToCreator}
      />
    );
  }

  // 2. URL has invalid/corrupted ?data=... -> Graceful fallback
  if (urlState.hasParam && urlState.isInvalid) {
    return (
      <div className="min-h-dvh w-full bg-gradient-to-br from-[#0e0722] via-[#170b33] to-[#0b132b] text-white flex items-center justify-center p-5">
        <div className="max-w-md w-full rounded-3xl bg-white/[0.06] backdrop-blur-xl border border-white/15 p-7 text-center shadow-2xl">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-amber-400/15 border border-amber-300/30 flex items-center justify-center text-amber-300">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Enlace incompleto o inválido</h1>
          <p className="text-sm text-indigo-200/85 mb-6">
            Parece que el enlace de cumpleaños se cortó al copiarse. Pide que te lo reenvíen completo o crea una nueva tarjeta ahora mismo.
          </p>
          <button
            type="button"
            onClick={handleGoToCreator}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold bg-gradient-to-r from-fuchsia-500 to-amber-400 text-white shadow-lg hover:brightness-110 transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Crear mi propia tarjeta</span>
          </button>
        </div>
      </div>
    );
  }

  // 3. Creator Preview Mode
  if (previewData) {
    return (
      <GiftMode
        data={previewData}
        isPreview
        onExitToCreator={() => setPreviewData(null)}
      />
    );
  }

  // 4. Default: Creator Mode
  return (
    <CreatorMode
      formData={formData}
      onChange={setFormData}
      onPreview={(data) => setPreviewData(data)}
    />
  );
}

export default App;
