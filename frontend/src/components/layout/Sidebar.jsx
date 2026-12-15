'use client';
import { Link, useLocation } from 'wouter';
import { Bot, FileText, Home, Leaf, LogOut, ScanLine, Settings, Sprout, Wheat } from 'lucide-react';
import Logo from '@/components/common/Logo';
import { useLanguage } from '@/hooks/useLanguage';

const items = [['/', 'overview', Home], ['/analyze', 'analyze', ScanLine], ['/fields', 'fields', Sprout], ['/crops', 'crops', Wheat], ['/fertilizers', 'fertilizers', Leaf], ['/reports', 'reports', FileText], ['/assistant', 'assistant', Bot]];
export default function Sidebar({ owner, onLogout }) { const [location] = useLocation(); const { t } = useLanguage(); const active = (path) => path === '/' ? location === '/' : location.startsWith(path); return <aside className="desktop-rail"><div className="rail-brand"><Logo /></div><div className="rail-label">{t('nav.desk')}</div><nav className="rail-nav">{items.map(([href, key, Icon]) => <Link key={href} href={href} className={`rail-link ${active(href) ? 'active' : ''}`}><Icon size={18} /><span>{t(`nav.${key}`)}</span></Link>)}</nav><div className="rail-label">{t('nav.account')}</div><nav className="rail-nav"><Link href="/profile" className={`rail-link ${active('/profile') ? 'active' : ''}`}><Settings size={18} /><span>{t('nav.profile')}</span></Link><button type="button" className="rail-link rail-button" onClick={onLogout}><LogOut size={18} /><span>{t('nav.logout')}</span></button></nav><div className="rail-profile"><div className="avatar">{owner?.slice(0, 2).toUpperCase() || 'FA'}</div><div><p>{owner || 'Farmer'}</p><span>{t('nav.farmAccount')}</span></div></div></aside>; }
