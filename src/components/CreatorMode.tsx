import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  Gift,
  Image as ImageIcon,
  MessageCircle,
  Music,
  Palette,
  Play,
  Share2,
  Sparkles,
  Square,
  User,
  Wand2,
  X,
  CalendarDays,
  Cake,
  Upload,
} from 'lucide-react';
import type { BirthdayCardData, MelodyId, ThemeId } from '../types/birthday';
import { THEME_LIST } from '../utils/themes';
import { MELODY_OPTIONS, birthdayAudio } from '../utils/birthdayAudio';
import { buildMagicUrl, sanitizeMediaUrl } from '../utils/urlCodec';

interface CreatorModeProps {
  formData: BirthdayCardData;
  onChange: (next: BirthdayCardData) => void;
  onPreview: (data: BirthdayCardData) => void;
}

const MAX_MESSAGE_LENGTH = 400;

export function CreatorMode({ formData, onChange, onPreview }: CreatorModeProps) {
  const [nameError, setNameError] = useState(false);
  const [mediaError, setMediaError] = useState(false);
  const [magicUrl, setMagicUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isTestingAudio, setIsTestingAudio] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    return () => {
      birthdayAudio.stopMelody();
    };
  }, []);

  const updateField = <K extends keyof BirthdayCardData>(
    key: K,
    value: BirthdayCardData[K]
  ) => {
    if (key === 'recipientName' && nameError) {
      setNameError(false);
    }
    if (key === 'mediaUrl') {
      setMediaError(false);
    }
    setMagicUrl(null);
    onChange({ ...formData, [key]: value });
  };

  const validate = (): boolean => {
    if (!formData.recipientName.trim()) {
      setNameError(true);
      return false;
    }
    if (formData.mediaUrl?.trim() && !sanitizeMediaUrl(formData.mediaUrl)) {
      setMediaError(true);
      return false;
    }
    return true;
  };

  const handleGenerateLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    birthdayAudio.stopMelody();
    setIsTestingAudio(false);
    const url = buildMagicUrl(formData);
    setMagicUrl(url);
    setCopied(false);
  };

  const handlePreviewClick = () => {
    if (!validate()) return;
    birthdayAudio.stopMelody();
    setIsTestingAudio(false);
    onPreview(formData);
  };

  const handleCopyLink = async () => {
    if (!magicUrl) return;
    try {
      await navigator.clipboard.writeText(magicUrl);
      setCopied(true);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = magicUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
    }
    window.setTimeout(() => setCopied(false), 2600);
  };

  const handleWhatsAppShare = () => {
    if (!magicUrl) return;
    const text = `🎁 ¡Hola! Preparé una sorpresa especial de cumpleaños para ${formData.recipientName.trim()}. ¡Ábrela y pide un deseo! 🎂✨\n\n${magicUrl}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleToggleAudioTest = async () => {
    if (isTestingAudio) {
      birthdayAudio.stopMelody();
      setIsTestingAudio(false);
      return;
    }
    if (formData.melody === 'none') return;
    setIsTestingAudio(true);
    await birthdayAudio.startMelody(formData.melody, false);
  };

  const handleMelodyChange = (melody: MelodyId) => {
    birthdayAudio.stopMelody();
    setIsTestingAudio(false);
    updateField('melody', melody);
  };

  const handleGalleryFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMediaError(true);
      return;
    }

    setIsUploading(true);
    setMediaError(false);

    try {
      const sourceUrl = URL.createObjectURL(file);
      const image = await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = sourceUrl;
      });

      const maxSide = 900;
      const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('No se pudo procesar la imagen');
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(sourceUrl);

      const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
      if (dataUrl.length > 700000) {
        setMediaError(true);
        setIsUploading(false);
        return;
      }

      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl }),
      });

      if (!uploadResponse.ok) {
        throw new Error('No se pudo subir la imagen');
      }

      const result = await uploadResponse.json() as { url?: string };
      if (!result.url) {
        throw new Error('Vercel no devolvió una URL de imagen');
      }

      updateField('mediaUrl', result.url);
    } catch {
      setMediaError(true);
    } finally {
      setIsUploading(false);
    }
  };

  const safePreviewMedia = sanitizeMediaUrl(formData.mediaUrl);

  return (
    <div className="min-h-dvh w-full bg-gradient-to-br from-[#0e0722] via-[#170b33] to-[#0b132b] text-white px-4 py-7 sm:py-10">
      {/* Background Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-28 left-1/4 w-80 h-80 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full bg-cyan-500/15 blur-3xl" />
      </div>

      <div className="relative z-10 max-w-xl mx-auto">
        {/* Header */}
        <header className="text-center mb-7">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-fuchsia-500/15 border border-fuchsia-400/30 text-fuchsia-200 text-xs font-semibold mb-3">
            <Gift className="w-3.5 h-3.5" />
            <span>Sin registros • 100% Enlace Mágico</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">
            Crea una{' '}
            <span className="bg-gradient-to-r from-fuchsia-300 via-pink-300 to-amber-200 bg-clip-text text-transparent">
              Sorpresa de Cumpleaños
            </span>
          </h1>
          <p className="text-sm sm:text-base text-indigo-200/85 max-w-md mx-auto">
            Personaliza la tarjeta, elige el tema y envía un enlace interactivo con velas, confeti y música por WhatsApp.
          </p>
        </header>

        <div className="mb-5 rounded-2xl bg-white/[0.05] border border-white/10 px-4 py-3">
          <div className="flex items-center justify-between mb-2 text-xs">
            <span className="font-semibold text-indigo-100">Progreso de tu tarjeta</span>
            <span className="text-fuchsia-200">
              {Math.round(([
                formData.recipientName.trim(),
                formData.message.trim(),
                formData.theme,
                formData.melody,
                formData.senderName?.trim() || formData.birthdayDate || formData.completedAge,
              ].filter(Boolean).length / 5) * 100)}%
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-black/30">
            <div
              className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 via-pink-500 to-amber-400 transition-all duration-500"
              style={{
                width: `${Math.round(([
                  formData.recipientName.trim(),
                  formData.message.trim(),
                  formData.theme,
                  formData.melody,
                  formData.senderName?.trim() || formData.birthdayDate || formData.completedAge,
                ].filter(Boolean).length / 5) * 100)}%`,
              }}
            />
          </div>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleGenerateLink}
          className="rounded-3xl bg-white/[0.06] backdrop-blur-xl border border-white/15 p-5 sm:p-7 shadow-2xl space-y-5"
        >
          {/* Recipient Name */}
          <div>
            <label
              htmlFor="recipientName"
              className="flex items-center gap-2 text-sm font-semibold text-indigo-100 mb-2"
            >
              <User className="w-4 h-4 text-fuchsia-300" />
              <span>
                Nombre del cumpleañero/a <span className="text-pink-400">*</span>
              </span>
            </label>
            <input
              id="recipientName"
              type="text"
              maxLength={50}
              value={formData.recipientName}
              onChange={(e) => updateField('recipientName', e.target.value)}
              placeholder="Ej. Sofía, Carlos, Mamá..."
              className={`w-full rounded-xl bg-black/30 border px-4 py-3 text-base text-white placeholder:text-indigo-300/45 focus:outline-none focus:ring-2 transition ${
                nameError
                  ? 'border-rose-400 focus:ring-rose-400/40'
                  : 'border-white/15 focus:border-fuchsia-400 focus:ring-fuchsia-400/30'
              }`}
            />
            {nameError && (
              <p className="mt-1.5 text-xs font-medium text-rose-300">
                Por favor escribe el nombre de quien cumple años.
              </p>
            )}
          </div>

          {/* Sender Name */}
          <div>
            <label
              htmlFor="senderName"
              className="flex items-center gap-2 text-sm font-semibold text-indigo-100 mb-2"
            >
              <Sparkles className="w-4 h-4 text-cyan-300" />
              <span>
                Tu nombre <span className="text-xs font-normal text-indigo-300/70">(opcional)</span>
              </span>
            </label>
            <input
              id="senderName"
              type="text"
              maxLength={50}
              value={formData.senderName ?? ''}
              onChange={(e) => updateField('senderName', e.target.value)}
              placeholder="Ej. Tu mejor amiga, Familia Pérez..."
              className="w-full rounded-xl bg-black/30 border border-white/15 px-4 py-3 text-base text-white placeholder:text-indigo-300/45 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 transition"
            />
          </div>

          {/* Birthday Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="birthdayDate"
                className="flex items-center gap-2 text-sm font-semibold text-indigo-100 mb-2"
              >
                <CalendarDays className="w-4 h-4 text-cyan-300" />
                <span>
                  Fecha de cumpleaños{' '}
                  <span className="text-xs font-normal text-indigo-300/70">(opcional)</span>
                </span>
              </label>
              <input
                id="birthdayDate"
                type="date"
                value={formData.birthdayDate ?? ''}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(e) => {
                  const birthdayDate = e.target.value;
                  let completedAge = formData.completedAge;
                  if (birthdayDate) {
                    const birth = new Date(`${birthdayDate}T12:00:00`);
                    const today = new Date();
                    completedAge = today.getFullYear() - birth.getFullYear();
                    const birthdayPassed =
                      today.getMonth() > birth.getMonth() ||
                      (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate());
                    if (!birthdayPassed) completedAge -= 1;
                    completedAge = Math.max(0, completedAge);
                  }
                  setMagicUrl(null);
                  onChange({ ...formData, birthdayDate, completedAge: completedAge || undefined });
                }}
                className="w-full rounded-xl bg-black/30 border border-white/15 px-4 py-3 text-base text-white focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 transition [color-scheme:dark]"
              />
            </div>

            <div>
              <label
                htmlFor="completedAge"
                className="flex items-center gap-2 text-sm font-semibold text-indigo-100 mb-2"
              >
                <Cake className="w-4 h-4 text-pink-300" />
                <span>
                  Edad cumplida{' '}
                  <span className="text-xs font-normal text-indigo-300/70">(opcional)</span>
                </span>
              </label>
              <input
                id="completedAge"
                type="number"
                min="1"
                max="120"
                value={formData.completedAge ?? ''}
                onChange={(e) => {
                  const value = e.target.value;
                  updateField('completedAge', value ? Number(value) : undefined);
                }}
                placeholder="Ej. 30"
                className="w-full rounded-xl bg-black/30 border border-white/15 px-4 py-3 text-base text-white placeholder:text-indigo-300/45 focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-400/30 transition"
              />
            </div>
          </div>

          {/* Message */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="message"
                className="flex items-center gap-2 text-sm font-semibold text-indigo-100"
              >
                <MessageCircle className="w-4 h-4 text-amber-300" />
                <span>Mensaje de felicitación</span>
              </label>
              <span
                className={`text-xs font-medium ${
                  formData.message.length >= MAX_MESSAGE_LENGTH
                    ? 'text-amber-300'
                    : 'text-indigo-300/70'
                }`}
              >
                {formData.message.length} / {MAX_MESSAGE_LENGTH}
              </span>
            </div>
            <textarea
              id="message"
              rows={4}
              maxLength={MAX_MESSAGE_LENGTH}
              value={formData.message}
              onChange={(e) => updateField('message', e.target.value)}
              placeholder="¡Deseo que hoy sea un día mágico lleno de alegría, abrazos y momentos inolvidables! 🎂✨"
              className="w-full rounded-xl bg-black/30 border border-white/15 px-4 py-3 text-base text-white placeholder:text-indigo-300/45 focus:outline-none focus:border-amber-300 focus:ring-2 focus:ring-amber-300/30 transition resize-none"
            />
          </div>

          {/* Optional Image / GIF URL */}
          <div>
            <label
              htmlFor="mediaUrl"
              className="flex items-center gap-2 text-sm font-semibold text-indigo-100 mb-2"
            >
              <ImageIcon className="w-4 h-4 text-emerald-300" />
              <span>
                URL de imagen o GIF{' '}
                <span className="text-xs font-normal text-indigo-300/70">(opcional)</span>
              </span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-2 mb-3">
              <label
                htmlFor="galleryImage"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold bg-emerald-500/15 border border-emerald-300/30 text-emerald-200 hover:bg-emerald-500/25 transition cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>{isUploading ? 'Procesando...' : 'Elegir desde galería'}</span>
              </label>
              <input
                id="galleryImage"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleGalleryFile}
                disabled={isUploading}
                className="sr-only"
              />
              <p className="self-center text-xs text-indigo-200/70 px-1">
                La foto se optimiza automáticamente antes de mostrarla.
              </p>
            </div>

            <div className="relative">
              <input
                id="mediaUrl"
                type="url"
                value={formData.mediaUrl ?? ''}
                onChange={(e) => updateField('mediaUrl', e.target.value)}
                placeholder="https://media.giphy.com/..."
                className="w-full rounded-xl bg-black/30 border border-white/15 pl-4 pr-10 py-3 text-sm text-white placeholder:text-indigo-300/45 focus:outline-none focus:border-emerald-300 focus:ring-2 focus:ring-emerald-300/30 transition"
              />
              {formData.mediaUrl && (
                <button
                  type="button"
                  onClick={() => updateField('mediaUrl', '')}
                  aria-label="Limpiar imagen"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-indigo-200/70 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {formData.mediaUrl?.trim() && !safePreviewMedia && (
              <p className="mt-1.5 text-xs text-amber-300">
                Ingresa una URL válida que comience con https:// o http://
              </p>
            )}

            {safePreviewMedia && (
              <div className="mt-3 rounded-2xl overflow-hidden border border-white/15 bg-black/30 p-2">
                {!mediaError ? (
                  <img
                    src={safePreviewMedia}
                    alt="Vista previa de imagen o GIF"
                    onError={() => setMediaError(true)}
                    className="w-full max-h-48 object-cover rounded-xl"
                  />
                ) : (
                  <p className="py-4 text-center text-xs text-rose-300">
                    No se pudo cargar la imagen. Verifica que el enlace sea público y directo a una imagen o GIF.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Theme Selector */}
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-indigo-100 mb-2.5">
              <Palette className="w-4 h-4 text-pink-300" />
              <span>Tema visual</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {THEME_LIST.map((themeOption) => {
                const isSelected = formData.theme === themeOption.id;
                return (
                  <button
                    key={themeOption.id}
                    type="button"
                    onClick={() => updateField('theme', themeOption.id as ThemeId)}
                    className={`flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2 p-3 rounded-2xl border text-left transition cursor-pointer ${
                      isSelected
                        ? 'bg-white/15 border-fuchsia-400 shadow-[0_0_20px_rgba(232,121,249,0.28)]'
                        : 'bg-black/25 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 sm:w-full sm:h-6 rounded-xl bg-gradient-to-r shrink-0 ${themeOption.swatchGradient}`}
                    />
                    <div>
                      <div className="text-sm font-bold text-white leading-tight">
                        {themeOption.name}
                      </div>
                      <div className="text-[11px] text-indigo-200/75 leading-snug mt-0.5">
                        {themeOption.tagline}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Melody Selector */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <label
                htmlFor="melody"
                className="flex items-center gap-2 text-sm font-semibold text-indigo-100"
              >
                <Music className="w-4 h-4 text-violet-300" />
                <span>Melodía de fondo (Cumpleaños Feliz)</span>
              </label>

              {formData.melody !== 'none' && (
                <button
                  type="button"
                  onClick={handleToggleAudioTest}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/20 text-fuchsia-200 border border-white/15 transition cursor-pointer"
                >
                  {isTestingAudio ? (
                    <>
                      <Square className="w-3 h-3 fill-current" />
                      <span>Detener</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 fill-current" />
                      <span>Probar</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <select
              id="melody"
              value={formData.melody}
              onChange={(e) => handleMelodyChange(e.target.value as MelodyId)}
              className="w-full rounded-xl bg-black/40 border border-white/15 px-4 py-3 text-sm text-white focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/30 transition cursor-pointer"
            >
              {MELODY_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id} className="bg-[#160b2e] text-white">
                  {opt.name} — {opt.description}
                </option>
              ))}
            </select>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handlePreviewClick}
              className="sm:w-2/5 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>Vista previa</span>
            </button>

            <button
              type="submit"
              className="sm:w-3/5 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-base font-bold bg-gradient-to-r from-fuchsia-500 via-pink-500 to-amber-400 text-white shadow-[0_8px_30px_rgba(236,72,153,0.45)] hover:brightness-110 active:scale-[0.98] transition cursor-pointer"
            >
              <Wand2 className="w-5 h-5" />
              <span>Generar Enlace Mágico</span>
            </button>
          </div>
        </form>

        {/* Generated Magic Link Result */}
        {magicUrl && (
          <section className="mt-6 rounded-3xl bg-emerald-500/10 backdrop-blur-xl border border-emerald-400/35 p-5 sm:p-6 shadow-xl animate-card-reveal">
            <div className="flex items-center gap-2 text-emerald-300 text-sm font-bold mb-2">
              <Sparkles className="w-4 h-4" />
              <span>¡Tu Enlace Mágico está listo!</span>
            </div>
            <p className="text-xs text-emerald-100/80 mb-3">
              Toda la tarjeta va codificada dentro del enlace, sin necesidad de base de datos.
            </p>

            <div className="rounded-xl bg-black/40 border border-white/15 px-3.5 py-2.5 text-xs text-indigo-100 break-all max-h-24 overflow-y-auto mb-4 select-all">
              {magicUrl}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleCopyLink}
                className={`inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold transition cursor-pointer ${
                  copied
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-white/15 hover:bg-white/25 text-white border border-white/20'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>¡Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copiar enlace</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold bg-[#25D366] hover:bg-[#22c35e] text-slate-950 shadow-lg transition cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Compartir en WhatsApp</span>
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
