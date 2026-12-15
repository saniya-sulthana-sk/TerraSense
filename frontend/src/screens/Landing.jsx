'use client';

import { useEffect } from 'react';
import { ArrowDown, ArrowRight, BarChart3, Bot, ScanLine, Sprout, Wheat } from 'lucide-react';
import { Link } from 'wouter';
import Logo from '@/components/common/Logo';
import SoilArtwork from '@/components/common/SoilArtwork';

const chapters = [
  {
    number: '01',
    icon: ScanLine,
    title: 'See what your soil is telling you.',
    body: 'Bring a clear field photo and optional lab values together in one assessment, made for the soil beneath your crops.',
    className: 'story-card story-card-image',
  },
  {
    number: '02',
    icon: BarChart3,
    title: 'Turn readings into a plan.',
    body: 'Explore soil-health indicators, nutrient context and historical changes in a report you can return to.',
    className: 'story-card story-card-sage',
  },
  {
    number: '03',
    icon: Wheat,
    title: 'Make the next season more informed.',
    body: 'Review crop and fertilizer guidance alongside your field conditions, with practical context in one place.',
    className: 'story-card story-card-cream',
  },
];

export default function Landing() {
  useEffect(() => {
    const elements = document.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <main className="landing-page">
      <header className="landing-nav">
        <Link href="/" aria-label="TerraSense home"><Logo /></Link>
        <nav aria-label="Main navigation">
          <a href="#approach">Our approach</a>
          <a href="#tools">The toolkit</a>
        </nav>
        <div className="landing-nav-actions">
          <Link href="/login" className="landing-login">Sign in</Link>
          <Link href="/register" className="btn btn-primary">Get started <ArrowRight size={16} /></Link>
        </div>
      </header>

      <section className="landing-hero">
        <div className="hero-grain" aria-hidden="true" />
        <div className="landing-copy">
          <div className="landing-overline"><span /> SOIL INTELLIGENCE, ROOTED IN THE FIELD</div>
          <h1>Better soil.<br />A <em>brighter</em> growing future.</h1>
          <p>Understand the ground beneath every harvest. TerraSense brings soil analysis, field insights and practical growing guidance together.</p>
          <div className="landing-cta">
            <Link href="/register" className="btn btn-primary btn-large">Start with your farm <ArrowRight size={17} /></Link>
            <a href="#approach" className="landing-discover"><span><ArrowDown size={16} /></span> Discover TerraSense</a>
          </div>
          <div className="landing-proof"><span className="proof-mark"><Sprout size={15} /></span><span>Grounded in your fields.<br /><strong>Designed for your next decision.</strong></span></div>
        </div>
        <div className="landing-visual">
          <div className="visual-halo" />
          <SoilArtwork />
          <div className="floating-note note-analysis"><span className="note-icon"><ScanLine size={16} /></span><span><small>FIELD INSIGHT</small><strong>Soil, in focus</strong></span><i /></div>
          <div className="floating-note note-guidance"><span className="note-icon"><Bot size={17} /></span><span><small>GROWING GUIDANCE</small><strong>Made for your field</strong></span></div>
          <span className="visual-caption">UNDER THE SURFACE, A WORLD OF SIGNALS</span>
        </div>
        <div className="hero-index">01 <span /> 03</div>
      </section>

      <section className="landing-intro" id="approach" data-reveal>
        <p className="landing-overline">A HEALTHIER STARTS BELOW</p>
        <h2>Every good growing decision<br /><em>begins beneath the surface.</em></h2>
        <p>Soil is more than a growing medium. It is the living foundation of every field. TerraSense helps make its signals easier to understand, so your next step feels a little clearer.</p>
      </section>

      <section className="landing-stories" id="tools">
        <div className="stories-heading" data-reveal>
          <div><p className="landing-overline">A FIELD-READY TOOLKIT</p><h2>From soil signals<br />to thoughtful action.</h2></div>
          <p>One connected workspace to explore your soil, organize your fields and learn what to consider next.</p>
        </div>
        <div className="story-grid">
          {chapters.map(({ number, icon: Icon, title, body, className }) => (
            <article className={className} key={number} data-reveal>
              <div className="story-topline"><span>{number} / 03</span><Icon size={20} /></div>
              <div className="story-art" aria-hidden="true">
                {number === '01' ? <div className="story-scan"><span /><i /><i /><i /></div> : number === '02' ? <div className="story-chart"><b /><b /><b /><b /><b /><span /></div> : <div className="story-leaf"><Sprout size={54} strokeWidth={1.2} /></div>}
              </div>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-closing" data-reveal>
        <div className="closing-art"><SoilArtwork /></div>
        <div className="closing-copy">
          <p className="landing-overline">YOUR FIELD, A LITTLE CLOSER</p>
          <h2>Start with the soil.<br /><em>Grow from there.</em></h2>
          <p>Set up your farm workspace and bring your fields into focus.</p>
          <Link href="/register" className="btn btn-light btn-large">Create your farm account <ArrowRight size={17} /></Link>
        </div>
      </section>

      <footer className="landing-footer">
        <Link href="/" aria-label="TerraSense home"><Logo /></Link>
        <span>Rooted in better understanding.</span>
        <Link href="/login" className="footer-signin">Sign in to your farm <ArrowRight size={14} /></Link>
      </footer>
    </main>
  );
}
