'use client';

import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Bot, FileText, Home, Leaf, LogOut, Menu, ScanLine, Settings, Sprout, UserRound, Wheat, X } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

const primaryItems = [['/', 'overview', Home], ['/fields', 'fields', Sprout], ['/analyze', 'analyze', ScanLine], ['/reports', 'reports', FileText], ['/profile', 'profile', UserRound]];
const menuItems = [['/', 'overview', Home], ['/analyze', 'analyze', ScanLine], ['/fields', 'fields', Sprout], ['/crops', 'crops', Wheat], ['/fertilizers', 'fertilizers', Leaf], ['/reports', 'reports', FileText], ['/assistant', 'assistant', Bot], ['/profile', 'profile', Settings]];

export default function BottomNav({ onLogout }) {
  const [location] = useLocation();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const active = (path) => path === '/' ? location === '/' : location.startsWith(path);
  return <>
    <button className="mobile-menu-toggle" type="button" aria-label="Open navigation menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={21} /> : <Menu size={22} />}</button>
    {open && <div className="mobile-menu-panel"><nav>{menuItems.map(([href, key, Icon]) => <Link key={href} href={href} onClick={() => setOpen(false)} className={`mobile-menu-link ${active(href) ? 'active' : ''}`}><Icon size={18} /><span>{t(`nav.${key}`)}</span></Link>)}<button type="button" className="mobile-menu-link logout" onClick={onLogout}><LogOut size={18} /><span>{t('nav.logout')}</span></button></nav></div>}
    <nav className="bottom-nav">{primaryItems.map(([href, key, Icon]) => <Link key={href} href={href} className={`bottom-link ${active(href) ? 'active' : ''}`}><Icon size={18} />{t(`nav.${key}`)}</Link>)}</nav>
  </>;
}
