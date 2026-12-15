'use client';
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { useLogin } from '@/lib/api';
import Logo from '@/components/common/Logo';
import SoilArtwork from '@/components/common/SoilArtwork';
export default function Login() {
  const [, setLocation] = useLocation();
  const login = useLogin();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = (event) => {
    event.preventDefault();
    setError('');
    login.mutate({ owner_name: name.trim(), password }, {
      onSuccess: (data) => {
        localStorage.setItem('farm_id', String(data.farm_id));
        localStorage.setItem('owner_name', data.owner_name || name);
        setLocation('/');
      },
      onError: (err) => setError(err?.response?.data?.detail || 'Login failed. Please try again.'),
    });
  };

  return (
    <main className="auth-page auth-shell">
      <aside className="auth-story">
        <Link href="/" aria-label="TerraSense home"><Logo /></Link>
        <div className="auth-story-copy">
          <p className="landing-overline">WELCOME BACK TO YOUR FIELDS</p>
          <h2>Good soil holds<br />a thousand <em>stories.</em></h2>
          <p>Your field notes, soil insights and next growing decisions are waiting here.</p>
        </div>
        <SoilArtwork className="auth-artwork" />
        <span className="auth-story-foot">GROUNDED IN THE FIELD · GROWING WITH YOU</span>
      </aside>
      <section className="auth-panel">
        <Link href="/" className="auth-mobile-brand"><Logo /></Link>
        <div className="auth-card">
          <div className="auth-heading">
            <p className="landing-overline">YOUR FARM WORKSPACE</p>
            <h1 className="page-title">Welcome back.</h1>
            <p className="page-subtitle">Sign in to pick up where you left off.</p>
          </div>
          <form className="card form-card auth-form" onSubmit={submit}>
            <label className="field-label">
              Owner name
              <input
                className="input"
                type="text"
                name="owner_name"
                autoComplete="username"
                placeholder="Enter your owner name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </label>
            <label className="field-label">
              Password
              <input
                className="input"
                type="password"
                name="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>
            {error && <div className="error-state" role="alert">{error}</div>}
            <button className="btn btn-primary btn-wide" disabled={login.isPending}>
              {login.isPending ? 'Signing in...' : 'Sign in'}
              <ArrowRight size={16} />
            </button>
          </form>
          <p className="auth-footer">
            New to TerraSense? <Link href="/register" className="text-link">Create your farm account</Link>
          </p>
          <Link href="/" className="auth-home-link">Explore TerraSense</Link>
        </div>
      </section>
    </main>
  );
}
