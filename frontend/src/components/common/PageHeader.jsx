'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { useTranslate } from '@/lib/api';

const languageNames = { en: 'English', hi: 'Hindi', kn: 'Kannada', te: 'Telugu' };

export default function PageHeader({ eyebrow, title, description, action }) {
  const { language } = useLanguage();
  const translate = useTranslate();
  const [copy, setCopy] = useState({ eyebrow, title, description });

  useEffect(() => {
    let active = true;
    if (language === 'en') { setCopy({ eyebrow, title, description }); return () => { active = false; }; }
    Promise.all([eyebrow, title, description].map(async (text) => {
      if (!text || typeof text !== 'string') return text;
      try { return (await translate.mutateAsync({ text, language: languageNames[language] })).translated_text || text; } catch { return text; }
    })).then(([nextEyebrow, nextTitle, nextDescription]) => { if (active) setCopy({ eyebrow: nextEyebrow, title: nextTitle, description: nextDescription }); });
    return () => { active = false; };
  }, [eyebrow, title, description, language]);
  return (
    <div className="topbar">
      <div>
        {copy.eyebrow && <div className="eyebrow">{copy.eyebrow}</div>}
        <h1 className="page-title">{copy.title}</h1>
        {copy.description && <p className="page-subtitle">{copy.description}</p>}
      </div>
      {action}
    </div>
  );
}
