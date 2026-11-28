import { useState } from 'react';
import { Check, Copy, Eye, Gift as GiftIcon, Music, Send, Sparkles, X } from 'lucide-react';
import Gift from './Gift';
import { buildLink, MAX_MSG, MELODIES, THEMES, type CardData, type MelodyId, type ThemeId } from '../lib/data';
import { playMelody, stopMelody, unlockAudio } from '../lib/audio';

const input =
  'w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder-white/40 outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-400/40';

export default function Creator({ invalidLink }: { invalidLink: boolean }) {
  const [form, setForm] = useState<CardData>({ to: '', from: '', msg: '', img: '', theme: 'neon', melody: 'suave' });
  const [error, setError] = useState('');
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [preview, setPreview] = useState(false);
  const [imgOk, setImgOk] = useState(true);
  const [listening, setListening] = useState(false);

  const set = <K extends keyof CardData>(k: K, v: CardData[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setLink('');
  };

  const validate = (): CardData | null => {
    const clean: CardData = { ...form, to: form.to.trim(), from: form.from.trim(), msg: form.msg.trim(), img: form.img.trim() };
    if (!clean.to) return setError('Escribe el nombre del cumpleañero o cumpleañera.'), null;
    if (clean.img && !/^https?:\/\//i.test(clean.img)) return setError('La imagen debe ser una URL que empiece con http:// o https://'), null;
    setError('');
    return clean;
  };

  const generate = () => {
    const d = validate();
    if (d) setLink(buildLink(d));
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = link;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const openPreview = () => {
    if (validate()) {
      stopMelody();
      setListening(false);
      setPreview(true);
    }
  };

  const toggleListen = () => {
    if (listening) {
      stopMelody();
      setListening(false);
    } else if (form.melody !== 'none') {
      unlockAudio();
      playMelody(form.melody);
      setListening(true);
    }
  };

  const wa = `https://wa.me/?text=${encodeURIComponent(`🎁 ¡${form.to.trim()}, tienes una sorpresa de cumpleaños! Ábrela aquí: ${link}`)}`;

  if (preview) {
    return (
      <>
        <button
          onClick={() => setPreview(false)}
          className="fixed left-4 top-4 z-[60] flex items-center gap-2 rounded-full bg-black/70 px-4 py-2 text-sm text-white shadow-lg"
        >
          <X size={16} /> Cerrar vista previa
        </button>
        <Gift data={{ ...form, to: form.to.trim() }} exitLabel="Volver al editor" onExit={() => setPreview(false)} />
      </>
    );
  }

  return (
    <main
      className="min-h-screen px-4 py-10 text-white"
      style={{ background: 'radial-gradient(circle at 20% 0%, #4c1d95 0%, #0f0720 55%)' }}
    >
      <div className="mx-auto max-w-lg">
        <header className="mb-8 text-center">
          <GiftIcon className="mx-auto mb-3 text-pink-300" size={40} />
          <h1 className="font-display text-3xl font-bold">Crea tu tarjeta de cumpleaños</h1>
          <p className="mt-2 text-white/70">Llena los datos, genera un enlace y compártelo por WhatsApp.</p>
        </header>

        {invalidLink && (
          <p className="mb-5 rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-sm text-amber-200">
            El enlace que abriste está incompleto o dañado. Puedes crear una tarjeta nueva aquí.
          </p>
        )}

        <section className="space-y-5 rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Nombre del cumpleañero/a *</span>
            <input className={input} value={form.to} maxLength={60} onChange={(e) => set('to', e.target.value)} placeholder="María" />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Tu nombre (opcional)</span>
            <input className={input} value={form.from} maxLength={60} onChange={(e) => set('from', e.target.value)} placeholder="Tu hermano Luis" />
          </label>

          <label className="block">
            <span className="mb-1.5 flex justify-between text-sm font-medium">
              Mensaje de felicitación
              <span className={form.msg.length >= MAX_MSG ? 'text-pink-300' : 'text-white/50'}>
                {form.msg.length}/{MAX_MSG}
              </span>
            </span>
            <textarea
              className={`${input} min-h-28 resize-y`}
              value={form.msg}
              maxLength={MAX_MSG}
              onChange={(e) => set('msg', e.target.value)}
              placeholder="Que este nuevo año te traiga muchas alegrías 🎉"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">URL de imagen o GIF (opcional)</span>
            <input
              className={input}
              value={form.img}
              onChange={(e) => {
                set('img', e.target.value);
                setImgOk(true);
              }}
              placeholder="https://…/foto.jpg"
              inputMode="url"
            />
            {/^https?:\/\//i.test(form.img.trim()) &&
              (imgOk ? (
                <img
                  src={form.img.trim()}
                  alt="Vista previa de la imagen"
                  className="mt-3 max-h-48 w-full rounded-xl object-cover"
                  onError={() => setImgOk(false)}
                />
              ) : (
                <p className="mt-2 text-sm text-amber-200">No pudimos cargar esa imagen. Revisa que el enlace sea público y directo.</p>
              ))}
          </label>

          <fieldset>
            <legend className="mb-2 text-sm font-medium">Tema visual</legend>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(THEMES) as ThemeId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => set('theme', id)}
                  aria-pressed={form.theme === id}
                  className={`rounded-xl border p-2 text-xs font-medium transition ${form.theme === id ? 'border-pink-400 ring-2 ring-pink-400/50' : 'border-white/15'}`}
                >
                  <span className="mb-1.5 block h-10 rounded-lg" style={{ background: THEMES[id].bg }} />
                  {THEMES[id].label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-sm font-medium">Melodía de fondo</legend>
            <div className="flex gap-2">
              <select
                className={`${input} flex-1`}
                value={form.melody}
                onChange={(e) => {
                  stopMelody();
                  setListening(false);
                  set('melody', e.target.value as MelodyId);
                }}
              >
                {(Object.keys(MELODIES) as MelodyId[]).map((id) => (
                  <option key={id} value={id} className="text-black">
                    {MELODIES[id]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={toggleListen}
                disabled={form.melody === 'none'}
                className="flex items-center gap-2 rounded-xl border border-white/15 px-4 disabled:opacity-40"
              >
                <Music size={18} /> {listening ? 'Parar' : 'Escuchar'}
              </button>
            </div>
          </fieldset>

          {error && (
            <p role="alert" className="text-sm text-pink-300">
              {error}
            </p>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              onClick={generate}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500 px-6 py-3.5 font-semibold shadow-lg transition active:scale-95"
            >
              <Sparkles size={20} /> Generar enlace mágico
            </button>
            <button
              onClick={openPreview}
              className="flex items-center justify-center gap-2 rounded-full border border-white/25 px-6 py-3.5 font-semibold transition active:scale-95"
            >
              <Eye size={20} /> Vista previa
            </button>
          </div>
        </section>

        {link && (
          <section className="fade-up mt-6 space-y-3 rounded-3xl border border-pink-400/40 bg-white/5 p-5">
            <h2 className="font-semibold">Tu enlace está listo</h2>
            <input readOnly value={link} onFocus={(e) => e.currentTarget.select()} className={`${input} text-sm`} aria-label="Enlace generado" />
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                onClick={copy}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-white px-5 py-3 font-semibold text-purple-900 transition active:scale-95"
              >
                {copied ? <Check size={18} /> : <Copy size={18} />} {copied ? '¡Copiado!' : 'Copiar enlace'}
              </button>
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-green-500 px-5 py-3 font-semibold text-white transition active:scale-95"
              >
                <Send size={18} /> Compartir en WhatsApp
              </a>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
