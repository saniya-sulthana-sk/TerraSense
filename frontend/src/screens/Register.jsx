'use client';
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { useRegister } from '@/lib/api';
import Logo from '@/components/common/Logo';
import SoilArtwork from '@/components/common/SoilArtwork';
export default function Register() {
  const [, setLocation] = useLocation();
  const register = useRegister();
  const [form, setForm] = useState({
    name: '',
    owner_name: '',
    owner_password: '',
    location: '',
    area_acres: '',
  });
  const [error, setError] = useState('');
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = (event) => {
    event.preventDefault();
    setError('');
    register.mutate({
      ...form,
      area_acres: form.area_acres ? Number(form.area_acres) : undefined,
    }, {
      onSuccess: (data) => {
        localStorage.setItem('farm_id', String(data.id));
        localStorage.setItem('owner_name', data.owner_name || form.owner_name);
        setLocation('/');
      },
      onError: (err) => setError(err?.response?.data?.detail || 'Registration failed. Please try again.'),
    });
  };

  const fields = [
    { key: 'name', label: 'Farm name', type: 'text', placeholder: 'Enter your farm name', autoComplete: 'organization' },
    { key: 'owner_name', label: 'Your name', type: 'text', placeholder: 'Enter your name', autoComplete: 'name' },
    { key: 'owner_password', label: 'Password', type: 'password', placeholder: 'At least 8 characters', autoComplete: 'new-password' },
    { key: 'location', label: 'Location', type: 'text', placeholder: 'Village, town, or district', autoComplete: 'address-level2' },
    { key: 'area_acres', label: 'Area in acres', type: 'number', placeholder: 'e.g. 2.5' },
  ];

  return (
    <main className="auth-page auth-shell">
      <aside className="auth-story">
        <Link href="/" aria-label="TerraSense home"><Logo /></Link>
        <div className="auth-story-copy">
          <p className="landing-overline">A NEW SEASON STARTS HERE</p>
          <h2>Know your land.<br />Grow with <em>purpose.</em></h2>
          <p>Bring your fields together with soil insights and thoughtful growing guidance.</p>
        </div>
        <SoilArtwork className="auth-artwork" />
        <span className="auth-story-foot">GROUNDED IN THE FIELD · GROWING WITH YOU</span>
      </aside>
      <section className="auth-panel">
        <Link href="/" className="auth-mobile-brand"><Logo /></Link>
        <div className="auth-card auth-card-register">
          <div className="auth-heading">
            <p className="landing-overline">MAKE ROOM TO GROW</p>
            <h1 className="page-title">Set up your farm.</h1>
            <p className="page-subtitle">Create your workspace for field-specific soil advice.</p>
          </div>
          <form className="card form-card auth-form" onSubmit={submit}>
            {fields.map(({ key, label, type, placeholder, autoComplete }) => (
              <label className="field-label" key={key}>
                {label}
                <input
                  className="input"
                  type={type}
                  name={key}
                  autoComplete={autoComplete}
                  placeholder={placeholder}
                  value={form[key]}
                  onChange={(event) => update(key, event.target.value)}
                  required={['name', 'owner_name', 'owner_password'].includes(key)}
                  min={type === 'number' ? '0.01' : undefined}
                  step={type === 'number' ? 'any' : undefined}
                  minLength={key === 'owner_password' ? 8 : undefined}
                />
              </label>
            ))}
            {error && <div className="error-state" role="alert">{error}</div>}
            <button className="btn btn-primary btn-wide" disabled={register.isPending}>
              {register.isPending ? 'Creating account...' : 'Create account'}
              <ArrowRight size={16} />
            </button>
          </form>
          <p className="auth-footer">
            Already have an account? <Link href="/login" className="text-link">Sign in</Link>
          </p>
          <Link href="/" className="auth-home-link">Explore TerraSense</Link>
        </div>
      </section>
    </main>
  );
}
