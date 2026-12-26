/* eslint-disable react/prop-types */
import { useState } from 'react';

const UI = "'Archivo', ui-sans-serif, system-ui, sans-serif";

// Paper or night paper. The initial value is resolved in index.html before
// first paint; this only flips it and remembers the choice.
export default function ThemeToggle({ className = '' }) {
  const [dark, setDark] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'dark'
  );

  const flip = () => {
    const next = dark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch { /* private window */ }
    setDark(!dark);
  };

  return (
    <button
      type="button"
      onClick={flip}
      aria-pressed={dark}
      aria-label={dark ? 'Dark theme. Switch to light.' : 'Light theme. Switch to dark.'}
      className={`inline-flex items-center gap-2 text-[12px] ${className}`}
      style={{ fontFamily: UI, color: 'var(--muted)' }}
    >
      <span aria-hidden="true" style={{ fontSize: 13, lineHeight: 1 }}>{dark ? '☾' : '☀'}</span>
      <span className="link-slide">{dark ? 'Dark' : 'Light'}</span>
    </button>
  );
}

