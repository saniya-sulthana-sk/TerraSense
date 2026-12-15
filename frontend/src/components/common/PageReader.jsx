'use client';

import { useRef, useState } from 'react';
import { Volume2, X } from 'lucide-react';
import { useTranslate, useTTS } from '@/lib/api';
import { useLanguage } from '@/hooks/useLanguage';

const languageNames = { en: 'English', hi: 'Hindi', kn: 'Kannada', te: 'Telugu' };

export default function PageReader() {
  const { language, t } = useLanguage();
  const translate = useTranslate();
  const tts = useTTS();
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
  const stop = () => { audio.current?.pause(); audio.current = null; setPlaying(false); };
  const read = async () => {
    const source = document.querySelector('main')?.innerText?.replace(/\s+/g, ' ').trim().slice(0, 2000);
    if (!source) return;
    try {
      const text = language === 'en' ? source : (await translate.mutateAsync({ text: source, language: languageNames[language] })).translated_text;
      const response = await tts.mutateAsync({ text, language: languageNames[language] });
      stop();
      audio.current = new Audio(`data:${response.mime_type};base64,${response.audio_base64}`);
      audio.current.onended = () => setPlaying(false);
      await audio.current.play();
      setPlaying(true);
    } catch { setPlaying(false); }
  };
  return <button className="page-reader" type="button" onClick={playing ? stop : read} disabled={translate.isPending || tts.isPending} aria-label={playing ? t('actions.stopReading') : t('actions.readPage')} title={playing ? t('actions.stopReading') : t('actions.readPage')}>{playing ? <X size={18} /> : <Volume2 size={18} />}<span>{playing ? t('actions.stopReading') : t('actions.readPage')}</span></button>;
}
