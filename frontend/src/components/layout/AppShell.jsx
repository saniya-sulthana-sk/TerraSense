'use client';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import PageReader from '@/components/common/PageReader';
export default function AppShell({ children, owner, onLogout }) { return <div className="app-shell"><Sidebar owner={owner} onLogout={onLogout} /><main className="main-column">{children}</main><PageReader /><BottomNav onLogout={onLogout} /></div>; }
