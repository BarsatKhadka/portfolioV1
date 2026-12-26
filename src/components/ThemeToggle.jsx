/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';

const UI = "'Archivo', ui-sans-serif, system-ui, sans-serif";

// Paper or night paper. The initial value is resolved in index.html before
// first paint; this only flips it and remembers the choice.
export default function ThemeToggle({ className = '' }) {
  const [dark, setDark] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'dark'
  );

  // The theme can change from outside this component — another toggle on the
  // page, or the snippet in index.html on a fresh load.
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setDark(root.getAttribute('data-theme') === 'dark');
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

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
      aria-label={dark ? 'Perhaps you prefer light mode?' : 'Perhaps you prefer dark mode?'}
      className={`theme-toggle inline-flex items-center gap-2 text-[12px] ${className}`}
      style={{ fontFamily: UI, color: 'var(--muted)' }}
    >
      <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
        {dark ? (
          <>
            <circle cx="8" cy="8" r="3.1" fill="currentColor" />
            <g stroke="currentColor" strokeWidth="1.1" strokeLinecap="round">
              <path d="M8 1.2v1.6M8 13.2v1.6M14.8 8h-1.6M2.8 8H1.2M12.8 3.2l-1.1 1.1M4.3 11.7l-1.1 1.1M12.8 12.8l-1.1-1.1M4.3 4.3 3.2 3.2" />
            </g>
          </>
        ) : (
          <path d="M13.5 9.6A5.8 5.8 0 0 1 6.4 2.5 5.8 5.8 0 1 0 13.5 9.6Z" fill="currentColor" />
        )}
      </svg>
      <span className="link-slide">{dark ? 'Perhaps you prefer light mode?' : 'Perhaps you prefer dark mode?'}</span>
    </button>
  );
}

