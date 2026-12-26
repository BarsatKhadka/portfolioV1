/* eslint-disable react/prop-types */
import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import projectImage from '../assets/image.png';
import canvasImage from './canvas.png';
import myImage from './MyImage.webp';
import plateImage from './image.webp';
import plateImage2 from './image2.webp';
import heroSplash from './heroSplash.webp';
import personal1 from './personal1.webp';
import figMechRL from './fig-mechrl.webp';
import figSwiftCTS from './fig-swiftcts.webp';

// --- Data ---

const ongoingProjects = [
  {
    title: 'Vinaya Journal',
    description: 'Offline-first AI journaling app with a private local LLM and mood analysis.',
    link: 'https://vinaya-journal.vercel.app/',
    github: 'https://github.com/BarsatKhadka/Vinaya-Journal',
    status: 'ongoing',
    year: '2025'
  }
];

const previousProjects = [
  {
    title: 'Wordbuddy.ai',
    description: 'Voice-driven, gamified learning for kids, with dyslexia support.',
    github: 'https://github.com/BarsatKhadka/WordBuddy.ai',
    status: '2024',
    year: '2024'
  },
  {
    title: 'EasyRepo',
    description: 'GitHub repository management system with OAuth and interactive commit graphs.',
    github: 'https://github.com/BarsatKhadka/Easy-Repo',
    status: '2024',
    year: '2024'
  },
  {
    title: 'PrepAI',
    description: 'Turns PDFs into quizzes, flashcards, and study plans. 1st runner-up, VOXO Hackathon.',
    github: 'https://github.com/BarsatKhadka/PrepAI',
    status: '2024',
    year: '2024'
  }
];

// Research — accepted first, then preprints under review.
const research = [
  {
    title: 'CTS-Bench: Benchmarking Graph Coarsening Trade-offs for GNNs in Clock Tree Synthesis',
    authors: 'Barsat Khadka, Dr. Kawsher Roxy, Dr. Md Rubel Ahmed',
    venue: 'MLBench @ ASPLOS 2026',
    status: 'accepted',
    link: 'https://arxiv.org/abs/2602.19330',
    links: [
      { label: 'arXiv', href: 'https://arxiv.org/abs/2602.19330' },
      { label: 'PDF', href: 'https://arxiv.org/pdf/2602.19330' }
    ]
  },
  {
    title: 'SwiftCTS: Fast Cross-Design Prediction and Pareto Optimization of Clock Tree Metrics via Few-Shot Calibration',
    figure: figSwiftCTS,
    figureCaption: 'High-level overview of the SwiftCTS framework. The pipeline begins with feature extraction from placement data, followed by a lightweight surrogate model for rapid CTS metric prediction. A K-shot calibration module aligns predictions to new designs, and an NSGA-II optimizer explores the configuration space to generate Pareto-optimal solutions.',
    authors: 'Barsat Khadka, Dr. Kawsher Roxy, Dr. Md Rubel Ahmed',
    venue: 'ICCAD 2026',
    status: 'under review',
    link: 'https://arxiv.org/abs/2606.11348',
    links: [
      { label: 'arXiv', href: 'https://arxiv.org/abs/2606.11348' },
      { label: 'PDF', href: 'https://arxiv.org/pdf/2606.11348' }
    ]
  },
  {
    title: 'MechRL: Reinforcement Learning Agents Perform Circuit Discovery for Mechanistic Interpretability',
    figure: figMechRL,
    figureCaption: 'Overview of MechRL. A single pruning policy \u03c0\u03b8 repeatedly removes edges from a prefiltered GPT-2 small computation graph, guided by a faithfulness reward computed through causal patching. Trained jointly across twelve behaviours spanning three families, the same frozen policy recovers a faithful circuit for each and transfers to held-out behaviours never seen during training.',
    authors: 'Barsat Khadka',
    venue: 'Interp4Discovery Workshop @ NeurIPS 2026',
    status: 'accepted',
    link: 'https://arxiv.org/abs/2605.26343',
    links: [
      { label: 'arXiv', href: 'https://arxiv.org/abs/2605.26343' },
      { label: 'PDF', href: 'https://arxiv.org/pdf/2605.26343' }
    ]
  },
  {
    title: 'Filter then Verify: Multiphase Social Engineering Attack Detection using GNN and BERT',
    authors: 'Barsat Khadka, Prasant Koirala, Kshitiz Neupane, Dr. Nick Rahimi',
    venue: 'Springer',
    status: 'under review',
    link: 'https://arxiv.org/abs/2605.17201',
    links: [
      { label: 'arXiv', href: 'https://arxiv.org/abs/2605.17201' },
      { label: 'PDF', href: 'https://arxiv.org/pdf/2605.17201' }
    ]
  },
];

const publications = [
  {
    title: 'Reverse-Engineering an ASIC From Its Layout',
    description: 'Recovering a gate-level netlist from a raw GDS, verifying it against known-good references, and solving the Star Battle puzzle hidden in the silicon.',
    type: 'Technical',
    year: 'Aug 2026',
    slug: 'reverse-engineering-an-asic-from-its-layout'
  },
  {
    title: 'Why Traditional Reinforcement Learning Will Not Yield AGI',
    description: 'An argument for why narrow reward optimization and stationary environments are fundamentally insufficient for general intelligence.',
    type: 'Essay',
    year: 'Apr 2026',
    slug: 'why-traditional-rl-will-not-yield-agi'
  },
  {
    title: 'Converting Netlist to VCD and VCD to SAIF: An Open Source Flow',
    description: 'An open-source toolchain for gate-level power analysis in OpenLane 2 EDA workflows.',
    type: 'Technical',
    year: 'Jan 2026',
    slug: 'converting-netlist-to-vcd-and-vcd-to-saif'
  }
];

// Technical reports — open where they're published.
const technicalReports = [
  {
    title: 'POLYRHYTHM: A Timing-Certified Programmable I/O Architecture for Concurrent Protocol Emulation',
    href: '/POLYRHYTHM-paper.pdf',
    venue: 'Jane Street "Can you design a chip?" challenge · Tiny Tapeout IHP 130 nm CMOS5L',
    year: 'Dec 2026',
    image: '/polyrhythm_architecture.webp'
  },
  {
    title: 'CHIA-OpenROAD: An Agentic RTL-to-GDS Loop with a Replaceable Surrogate Evaluator',
    href: 'https://openreview.net/forum?id=iFzJJksIU2',
    venue: 'In proceedings of A3 Workshop at MICRO (short paper)',
    year: 'Sep 2026'
  }
];

// A few notes I keep — kept short on purpose.
const philosophyNotes = [
  'We do not observe nature as it really is, but nature exposed to our methods of perception.'
];

// Hero news — newest first.
const news = [
  {
    date: 'Now',
    text: 'Currently working on world model for chip design.'
  },
  {
    date: 'Dec 24',
    text: 'POLYRHYTHM released — a timing-certified programmable I/O architecture, built for the Jane Street chip challenge.',
    href: '/POLYRHYTHM-paper.pdf'
  },
  {
    date: 'Sep 29',
    text: 'MechRL accepted to the Interp4Discovery workshop at NeurIPS 2026.',
    href: 'https://arxiv.org/abs/2605.26343'
  },
  {
    date: 'Sep 28',
    text: 'CHIA-OpenROAD accepted to the A3 Workshop at MICRO (short paper).',
    href: 'https://openreview.net/forum?id=iFzJJksIU2'
  },
  {
    date: 'Aug 2',
    text: 'Completed Machine Learning Foundations, Break Through Tech.',
    href: '/Barsat-Khadka-eCornell-ML-Foundations.pdf'
  },
  {
    date: 'Jun 30',
    text: 'Updated MechRL — full version now on arXiv.',
    href: 'https://arxiv.org/abs/2605.26343'
  },
  {
    date: 'Jun 23 – 26',
    text: 'SDSC CIML Summer Institute, UC San Diego.',
    href: '/Barsat-Khadka-COA.pdf'
  },
  {
    date: 'May – Jul',
    text: 'Enrolled in the UR2PhD program (CRA).',
    href: 'https://cra.org/ur2phd/'
  },
  {
    date: 'Apr',
    text: 'Joined Open Source Club, USM as Secretary.',
    href: 'https://www.instagram.com/oscusm/'
  }
];

const researchInterests = [
  'Machine Learning for Chip Design / Electronic Design Automation (EDA)',
  'Computer Architecture and Memory Systems',
  'Reinforcement Learning',
  'Mechanistic Interpretability'
];

const education = {
  school: 'The University of Southern Mississippi',
  degree: 'B.S., Computer Engineering',
  year: '2024 – Present · GPA 3.92'
};

const formerRoles = [
  { role: 'AI/ML Fellow', org: 'Break Through Tech AI', detail: 'Summer 2026 · Machine Learning Foundations' },
  { role: 'Software Engineering Intern', org: 'Sports Media (Dakdan Worldwide)' },
  { role: 'Web / App Developer Intern', org: 'Crystal ERP' },
  { role: 'Computer Hardware Intern', org: 'Namo Buddha Service Center' },
];

const contacts = [
  { label: 'GitHub', href: 'https://github.com/BarsatKhadka' },
  { label: 'Scholar', href: 'https://scholar.google.com/citations?user=S0sDm5IAAAAJ&hl=en' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/barsat-khadka' },
  { label: 'CV', href: '/Barsat-Khadka-CV.pdf' },
];

const honors = [
  { title: 'Honors Scholar' },
  { title: 'Academic Excellence Scholarship', detail: 'full tuition' },
  { title: "President's List", detail: 'Spring 2025' },
];

// A personal snapshot, kept small, off to the side.
const SERIF = "'Source Serif 4', 'Iowan Old Style', Georgia, serif";
const DISPLAY = SERIF;
const NAME = SERIF;
const UI = "'Archivo', ui-sans-serif, system-ui, sans-serif";
const DEVANAGARI = "'Noto Serif Devanagari', 'Tiro Devanagari Sanskrit', 'Mukta', 'Kohinoor Devanagari', serif";
const VERMILLION = 'var(--accent-2)';

// Status stamps — quiet outlines; accepted gets a small mark.
const STATUS_META = {
  accepted: { label: 'Accepted', seal: true, fg: VERMILLION },
  'under review': { label: 'Under review', seal: false, fg: 'var(--faint)', bg: 'transparent', bd: 'var(--hairline)' },
};

// Paper or night paper. The initial value is resolved in index.html before
// first paint; this only flips it and remembers the choice.
function ThemeToggle({ className = '' }) {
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
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={`inline-flex items-center gap-2 text-[12px] ${className}`}
      style={{ fontFamily: UI, color: 'var(--muted)' }}
    >
      <span aria-hidden="true" style={{ fontSize: 13, lineHeight: 1 }}>{dark ? '☾' : '☀'}</span>
      <span className="link-slide">{dark ? 'Dark' : 'Light'}</span>
    </button>
  );
}

// The sidebar's kicker — the same small serif label the page uses elsewhere
function SideLabel({ children, tone = 'var(--muted)', mark = false }) {
  return (
    <p className="m-0 mb-3 text-[11px] leading-[1.5] tracking-[0.06em]" style={{ color: tone, fontFamily: SERIF }}>
      {mark && <span aria-hidden="true" style={{ color: VERMILLION, fontStyle: 'italic', marginRight: 6 }}>✶</span>}
      {children}
    </p>
  );
}

function Head({ children, kicker }) {
  return (
    <div className="mb-6 lg:mb-8">
      {kicker && (
        <p className="relative mb-4 text-[12px] leading-5 tracking-[0.08em]" style={{ color: VERMILLION, fontFamily: SERIF }}>
          <span
            aria-hidden="true"
            className="hidden lg:block absolute -left-20 w-14 top-[9px]"
            style={{ height: 1, background: VERMILLION }}
          />
          {kicker}
        </p>
      )}
      <h2
        className="text-[40px] lg:text-[54px] leading-[0.98]"
        style={{
          fontFamily: DISPLAY,
          fontWeight: 600,
          letterSpacing: '-0.022em',
          color: 'var(--text)',
        }}
      >
        {children}
      </h2>
    </div>
  );
}

function Rule() {
  return (
    <div className="flex items-center gap-3 mb-12 lg:mb-[72px]" aria-hidden="true">
      <span className="h-px flex-1" style={{ background: 'var(--border)' }} />
      <span style={{ width: 4, height: 4, background: VERMILLION, borderRadius: '50%' }} />
      <span className="h-px flex-1" style={{ background: 'var(--border)' }} />
    </div>
  );
}

// An index row: title, a dotted leader out to the year, then a line of detail.
// Writing and Technical Reports are the same object with different sources.
function IndexEntry({ to, href, title, year, children, marker, image, imageAlt }) {
  const Inner = (
    <>
      <div className="flex flex-col sm:flex-row sm:items-baseline gap-2">
        <h3
          className="min-w-0"
          style={{ fontSize: 18, fontWeight: 500, letterSpacing: '-0.015em', lineHeight: 1.45, color: 'var(--accent)' }}
        >
          <span className="link-slide">{title}</span>
        </h3>
        <span
          aria-hidden="true"
          className="flex-1 mx-1 mb-1 hidden md:block"
          style={{ borderBottom: '1px dotted var(--border)', minWidth: 16 }}
        />
        <span className="nums shrink-0 text-[14px] whitespace-nowrap" style={{ color: 'var(--muted)' }}>
          {year}
        </span>
      </div>
      {children && (
        <p className="m-0 mt-2.5 text-[15px] leading-[1.6] max-w-[480px]" style={{ color: 'var(--muted)' }}>
          {children}
        </p>
      )}
      {image && (
        <img
          src={image}
          alt={imageAlt || ''}
          width="1800"
          height="897"
          loading="lazy"
          decoding="async"
          className="mt-6 w-full rounded-sm"
          style={{ border: '1px solid var(--border)' }}
        />
      )}
    </>
  );

  return (
    <li className="relative">
      {marker && (
        <span
          className="absolute -left-20 w-14 text-right top-[3px] hidden lg:block select-none"
          style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 13, color: 'var(--faint)' }}
        >
          {marker}
        </span>
      )}
      {to ? (
        <Link to={to} className="group block">{Inner}</Link>
      ) : (
        <a href={href} target="_blank" rel="noopener noreferrer" className="group block">{Inner}</a>
      )}
    </li>
  );
}

// Sends straight to Web3Forms — no backend of our own to run.
const WEB3FORMS_ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;

function CollaborateForm() {
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [values, setValues] = useState({ name: '', email: '', message: '' });

  const inputStyle = {
    fontFamily: UI,
    color: 'var(--text)',
    background: 'transparent',
    border: '1px solid var(--hairline)',
    outline: 'none',
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!WEB3FORMS_ACCESS_KEY) {
      setStatus('error');
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `Collaboration note from ${values.name} — barsatkhadka.com`,
          from_name: values.name,
          ...values,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatus('sent');
        setValues({ name: '', email: '', message: '' });
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <p className="text-[15px] leading-[1.7]" style={{ color: 'var(--text)' }}>
        Thanks — that landed in my inbox. I&apos;ll get back to you.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-[480px]">
      {/* Honeypot — hidden from people, tempting to bots */}
      <input type="checkbox" name="botcheck" tabIndex="-1" autoComplete="off" style={{ display: 'none' }} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
        <input
          type="text"
          name="name"
          required
          placeholder="Name"
          value={values.name}
          onChange={handleChange}
          className="w-full px-3 py-2.5 text-[14px]"
          style={inputStyle}
        />
        <input
          type="email"
          name="email"
          required
          placeholder="Email"
          value={values.email}
          onChange={handleChange}
          className="w-full px-3 py-2.5 text-[14px]"
          style={inputStyle}
        />
      </div>
      <textarea
        name="message"
        required
        placeholder="What are you working on?"
        value={values.message}
        onChange={handleChange}
        rows={3}
        className="w-full px-3 py-2.5 mb-4 text-[14px] resize-y"
        style={inputStyle}
      />
      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={status === 'sending'}
          className="px-5 py-2.5 text-[12.5px] tracking-[0.06em] transition-opacity"
          style={{
            fontFamily: SERIF,
            background: VERMILLION,
            color: 'var(--bg)',
            opacity: status === 'sending' ? 0.6 : 1,
          }}
        >
          {status === 'sending' ? 'Sending…' : 'Send'}
        </button>
        {status === 'error' && (
          <span className="text-[12.5px]" style={{ color: VERMILLION }}>
            Something went wrong — try emailing me directly instead.
          </span>
        )}
      </div>
    </form>
  );
}

export default function Home() {
  const [activeProjectType, setActiveProjectType] = useState('ongoing');
  const [repoStats, setRepoStats] = useState({ stars: 0, forks: 0 });
  const [activeSection, setActiveSection] = useState('about');
  const [showCollab, setShowCollab] = useState(false);
  const sectionsRef = useRef({});
  const heroSplashRef = useRef(null);

  useEffect(() => {
    const fetchRepoStats = async () => {
      try {
        const response = await fetch('https://api.github.com/repos/BarsatKhadka/Vinaya-Journal');
        const data = await response.json();
        setRepoStats({
          stars: data.stargazers_count || 0,
          forks: data.forks_count || 0
        });
      } catch (error) {
        console.error('Failed to fetch repo stats:', error);
      }
    };
    fetchRepoStats();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const sectionId = entry.target.id;
            if (sectionId) setActiveSection(sectionId);
          }
        });
      },
      { threshold: 0.3, rootMargin: '-100px 0px' }
    );
    Object.values(sectionsRef.current).forEach((section) => {
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  // Splash art fades to nothing as you scroll past the hero — fixed in place,
  // opacity driven directly off scrollY so it never lags a frame behind.
  useEffect(() => {
    const FADE_DISTANCE = 420;
    // On wide screens the art fills the empty middle column and can read at
    // full presence; on a phone it sits behind the name, so it steps back.
    const CEILING = window.matchMedia('(min-width: 1024px)').matches ? 0.72 : 0.5;
    let ticking = false;
    const update = () => {
      ticking = false;
      const el = heroSplashRef.current;
      if (!el) return;
      const opacity = CEILING * Math.max(0, 1 - window.scrollY / FADE_DISTANCE);
      el.style.opacity = opacity;
      el.style.visibility = opacity <= 0.01 ? 'hidden' : 'visible';
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Gentle reveal-on-scroll — only arms when motion is welcome
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const root = document.documentElement;
    root.classList.add('reveal-ready');
    const targets = Array.from(document.querySelectorAll('[data-reveal]'));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );
    targets.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      root.classList.remove('reveal-ready');
    };
  }, []);

  const scrollToSection = (sectionId) => {
    const element = sectionsRef.current[sectionId];
    if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}>
      <a href="#main-content" className="skip-link">Skip to content</a>

      {/* ░░ Hero — a clean typographic masthead ░░ */}
      <header className="hero relative w-full min-h-[78svh] flex flex-col justify-between gap-10 overflow-hidden px-5 sm:px-8 lg:px-10 pt-9 lg:pt-12 pb-7 lg:pb-9">
        <div aria-hidden="true" className="hero-aura" />

        {/* Splash art — pinned to the viewport, dissolves into the paper as you scroll past.
            One layer, one continuous falloff — no plateau-then-drop that reads as a ring,
            just a slow fade to zero long before the image's own edge. */}
        <div
          ref={heroSplashRef}
          aria-hidden="true"
          className="hero-splash"
          style={{ willChange: 'opacity' }}
        >
          <img
            src={heroSplash}
            alt=""
            className="w-full h-auto block"
            style={{
              opacity: 0.55,
              filter: 'saturate(0.85) contrast(1.05) brightness(1.08) blur(0.5px)',
              mixBlendMode: 'multiply',
              maskImage: 'radial-gradient(ellipse 50% 74% at 45% 44%, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 20%, rgba(0,0,0,0.45) 40%, rgba(0,0,0,0.15) 55%, rgba(0,0,0,0.03) 70%, rgba(0,0,0,0.005) 85%, transparent 100%)',
              WebkitMaskImage: 'radial-gradient(ellipse 50% 74% at 45% 44%, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 20%, rgba(0,0,0,0.45) 40%, rgba(0,0,0,0.15) 55%, rgba(0,0,0,0.03) 70%, rgba(0,0,0,0.005) 85%, transparent 100%)',
            }}
          />
          {/* Softens just the left side, over the name — a self-contained patch that fades
              to zero well inside the box on every side, so it can't create its own edge */}
          <img
            src={heroSplash}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-auto block"
            style={{
              filter: 'saturate(1.05) contrast(1.12) brightness(1.08) blur(3px)',
              mixBlendMode: 'multiply',
              maskImage: 'radial-gradient(ellipse 18% 30% at 22% 44%, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.3) 40%, rgba(0,0,0,0.08) 70%, transparent 100%)',
              WebkitMaskImage: 'radial-gradient(ellipse 18% 30% at 22% 44%, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.3) 40%, rgba(0,0,0,0.08) 70%, transparent 100%)',
            }}
          />
        </div>

        {/* Top line */}
        <div className="hero-fade relative z-10 flex items-center" style={{ animationDelay: '0.15s' }}>
          <span className="text-[11px] sm:text-[11px] tracking-[0.06em]" style={{ color: 'var(--muted)', fontFamily: SERIF }}>
            बर्सत खड्का
          </span>
        </div>

        {/* Middle — name + intro on the left, plates in the center, news on the right */}
        <div className="relative z-10 flex flex-col min-[1120px]:flex-row min-[1120px]:items-start min-[1120px]:justify-between gap-10">
          <div className="min-w-0 lg:flex-1">
            <h1
              className="hero-name"
              style={{
                fontFamily: NAME,
                lineHeight: 0.94,
                letterSpacing: '-0.03em',
                fontWeight: 600,
                fontSize: 'clamp(54px, 8.2vw, 124px)',
              }}
            >
              <span className="hero-line"><span className="hero-line-inner" style={{ animationDelay: '0.25s' }}>Barsat</span></span>
              <span className="hero-line"><span className="hero-line-inner" style={{ fontWeight: 400, color: 'var(--muted)' }}>Khadka</span></span>
            </h1>

            <p
              className="hero-fade mt-7 lg:mt-9 text-[17px] lg:text-[20px] leading-[1.6]"
              style={{ animationDelay: '0.78s', fontFamily: SERIF, color: 'var(--text)', maxWidth: '46ch' }}
            >
              I like and enjoy research. I also love to read philosophy.
            </p>

            <div className="hero-fade mt-4" style={{ animationDelay: '0.82s' }}>
              <button
                type="button"
                onClick={() => setShowCollab((v) => !v)}
                aria-expanded={showCollab}
                className="inline-flex items-baseline gap-2 text-[13px] tracking-wide"
                style={{ fontFamily: UI, color: 'var(--muted)' }}
              >
                <span style={{ color: VERMILLION }}>{showCollab ? '−' : '+'}</span>
                <span style={{ textDecoration: 'underline', textUnderlineOffset: 3, textDecorationColor: 'var(--faint)' }}>
                  Interested in collaborating?
                </span>
              </button>
              {showCollab && (
                <div className="mt-4 max-w-[46ch]">
                  <CollaborateForm />
                </div>
              )}
            </div>
          </div>

          {/* News */}
          <aside
            aria-label="News"
            className="hero-fade w-full min-w-0 min-[1120px]:w-[380px] xl:w-[440px] min-[1120px]:flex-shrink-0 border-t min-[1120px]:border-t-0 pt-7 min-[1120px]:pt-1"
            style={{ borderColor: 'var(--hairline)', animationDelay: '0.9s' }}
          >
            <p className="mb-6 flex items-center gap-3 text-[12.5px] tracking-[0.06em]" style={{ color: VERMILLION, fontFamily: SERIF }}>
              <span aria-hidden="true" style={{ width: 28, height: 1, background: VERMILLION, display: 'inline-block' }} />
              News
            </p>
            <ol
              aria-label="Latest news"
              tabIndex={0}
              className="news-list list-none p-0 m-0 space-y-6 max-h-[300px] lg:max-h-[332px] overflow-y-auto py-5 pr-3 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--accent)]"
              style={{ scrollbarWidth: 'thin', scrollbarColor: 'var(--faint) transparent' }}
            >
              {news.map((item, i) => (
                <li key={i} className="news-entry relative flex flex-col pl-4">
                  <span className="text-[11.5px] mb-1" style={{ color: 'var(--faint)', fontFamily: UI }}>
                    {item.date}
                  </span>
                  <span className="text-[15px] leading-[1.55]" style={{ color: 'var(--text)', fontFamily: UI }}>
                    {item.href ? (
                      <a href={item.href} target="_blank" rel="noopener noreferrer" className="link-slide" style={{ color: 'var(--accent)' }}>
                        {item.text}
                      </a>
                    ) : (
                      item.text
                    )}
                  </span>
                </li>
              ))}
            </ol>
          </aside>
        </div>

        {/* Bottom — contents index */}
        <div className="hero-fade relative z-10 flex flex-wrap items-end justify-between gap-y-4 gap-x-8 border-t pt-5" style={{ borderColor: 'var(--hairline)', animationDelay: '1s' }}>
          <nav aria-label="Sections" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {[
              { id: 'about', label: 'Currently' },
              { id: 'research', label: 'Research' },
              { id: 'projects', label: 'Projects' },
              { id: 'publications', label: 'Writing' },
              { id: 'philosophy', label: 'Philosophy' },
            ].map((s) => {
              const active = activeSection === s.id;
              return (
              <button
                key={s.id}
                type="button"
                onClick={() => scrollToSection(s.id)}
                aria-current={active ? 'true' : undefined}
                className="hero-nav-link group inline-flex items-baseline gap-2 py-2 text-[12.5px] sm:text-[13px] tracking-[0.04em]"
                style={{ color: 'var(--muted)', fontFamily: UI }}
              >
                <span className="link-slide" style={{ color: 'var(--text)' }}>{s.label}</span>
              </button>
              );
            })}
          </nav>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row">

        {/* Left Sidebar */}
        <aside className="sidebar w-full lg:w-[400px] xl:w-[432px] 2xl:w-[464px] flex-shrink-0 lg:border-r border-[color:var(--hairline)]">
          <div className="sidebar-inner px-5 sm:px-8 lg:px-10 pt-10 lg:pt-14 pb-12">

            {/* Masthead band — the portrait and the identity as two boxes of one height.
                It pins; the dossier below it scrolls away with the page. */}
            <div className="pb-6" style={{ borderBottom: '1px solid var(--hairline)' }}>
              <div className="flex items-start gap-5">
                <img
                  src={myImage}
                  alt="Barsat Khadka"
                  width="120"
                  height="160"
                  fetchPriority="high"
                  decoding="async"
                  className="shrink-0 object-cover"
                  style={{
                    width: 120,
                    height: 160,
                    objectPosition: 'center 28%',
                    filter: 'grayscale(0.15) contrast(1.02)',
                    boxShadow: 'var(--plate-shadow)',
                  }}
                />

                {/* -5px lifts the cap of the B flush with the top edge of the photo */}
                <div className="min-w-0 flex flex-col" style={{ minHeight: 160, marginTop: -5 }}>
                  <p
                    className="m-0"
                    style={{ fontFamily: NAME, fontSize: 22, fontWeight: 600, lineHeight: 1.15, letterSpacing: '-0.02em', color: 'var(--text)' }}
                  >
                    Barsat Khadka
                  </p>
                  <p
                    className="m-0 mt-[3px]"
                    lang="ne"
                    style={{ fontFamily: DEVANAGARI, fontSize: 14, lineHeight: 1.5, color: VERMILLION }}
                  >
                    बर्सत खड्का
                  </p>

                  <span aria-hidden="true" className="block my-2.5" style={{ width: 28, height: 1, background: 'var(--hairline)' }} />

                  <p className="m-0" style={{ fontFamily: SERIF, fontSize: 12, lineHeight: 1.5, color: 'var(--muted)' }}>
                    Computer Engineer · Researcher
                    <br />
                    Hattiesburg, Mississippi
                  </p>

                  {/* mt-auto drops the last baseline onto the photo's bottom edge */}
                  <address className="not-italic m-0 mt-auto pt-3" style={{ fontFamily: UI, fontSize: 12, lineHeight: 1.6 }}>
                    <a
                      href="mailto:khadkabarsat598@gmail.com"
                      className="link-slide block"
                      style={{ color: 'var(--accent)', overflowWrap: 'anywhere' }}
                    >
                      khadkabarsat598@gmail.com
                    </a>
                    <span className="block mt-1" style={{ color: 'var(--faint)' }}>
                      {contacts.map((c, i) => (
                        <React.Fragment key={c.label}>
                          {i > 0 && <span className="mx-[5px] opacity-60">·</span>}
                          <a href={c.href} target="_blank" rel="noopener noreferrer" className="link-slide" style={{ color: 'var(--text)' }}>
                            {c.label}
                          </a>
                        </React.Fragment>
                      ))}
                    </span>
                  </address>
                </div>
              </div>

              {/* The hero's nav scrolls away; this one is the reason the band pins */}
              <nav aria-label="Contents" className="hidden lg:block mt-7">
                <ul className="list-none p-0 m-0 space-y-2">
                  {[
                    { id: 'about', label: 'Currently' },
                    { id: 'research', label: 'Research' },
                    { id: 'projects', label: 'Projects' },
                    { id: 'publications', label: 'Writing' },
                    { id: 'philosophy', label: 'Philosophy' },
                  ].map(({ id, label }) => {
                    const active = activeSection === id;
                    return (
                      <li key={id}>
                        <a
                          href={`#${id}`}
                          onClick={(e) => { e.preventDefault(); scrollToSection(id); }}
                          aria-current={active ? 'true' : undefined}
                          className="group flex items-baseline gap-3 transition-colors"
                          style={{ color: active ? 'var(--text)' : 'var(--muted)' }}
                        >
                          <span
                            aria-hidden="true"
                            className="shrink-0"
                            style={{ width: 14, height: 1, background: active ? VERMILLION : 'var(--hairline)', alignSelf: 'center' }}
                          />
                          <span
                            className="transition-all"
                            style={{ fontWeight: active ? 500 : 400, fontSize: 16, letterSpacing: '-0.01em', lineHeight: 1.25 }}
                          >
                            {label}
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>

            {/* ── Dossier ─────────────────────────────────────────────── */}

            <div className="mt-9">
              <SideLabel>Studying at</SideLabel>
              <div className="flex items-start gap-3.5">
                <img
                  src={canvasImage}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  className="usm-seal shrink-0 object-contain"
                  style={{ width: 26, height: 26, marginTop: 1, opacity: 0.85 }}
                />
                <div className="min-w-0">
                  <p className="m-0" style={{ fontSize: 14, fontWeight: 500, lineHeight: 1.3, letterSpacing: '-0.01em', color: 'var(--text)' }}>
                    {education.school}
                  </p>
                  <p className="m-0 mt-[3px] text-[12.5px] leading-[1.4]" style={{ color: 'var(--muted)' }}>
                    {education.degree}
                  </p>
                  <p className="nums m-0 mt-[2px] text-[12.5px] leading-[1.4]" style={{ color: 'var(--faint)' }}>
                    {education.year}
                  </p>
                </div>
              </div>

              {/* Same record, set flush under the school — no second rule */}
              <div className="mt-4 pl-10">
                <SideLabel tone="var(--faint)" mark>Distinctions</SideLabel>
                <ul className="list-none p-0 m-0 space-y-1.5">
                  {honors.map((h) => (
                    <li key={h.title} className="text-[12.5px] leading-[1.4]" style={{ color: 'var(--text)' }}>
                      {h.title}
                      {h.detail && (
                        <span className="ml-1.5 whitespace-nowrap" style={{ color: 'var(--faint)', fontFamily: SERIF, fontStyle: 'italic' }}>
                          {h.detail}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-9 pt-7" style={{ borderTop: '1px solid var(--hairline)' }}>
              <ThemeToggle />
            </div>

          </div>
        </aside>

        {/* Main Content */}
        <main id="main-content" className="main-content flex-1 min-w-0 w-full lg:max-w-[720px] px-5 sm:px-8 lg:px-0 lg:ml-20 xl:ml-24">

          {/* About Section */}
          <section
            id="about"
            data-reveal
            ref={(el) => (sectionsRef.current.about = el)}
            className="relative pt-14 lg:pt-20 mb-24 lg:mb-40"
          >
            <Head>Currently</Head>
            <Rule />

            {/* Roles */}
            <ul className="list-none p-0 m-0 mb-12 space-y-4 text-[17px] max-w-[560px]">
              <li className="leading-[1.65]">
                Research Intern at{' '}
                <a
                  href="https://www.gatech.edu/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-slide"
                >
                  Georgia Institute of Technology
                </a>
              </li>
              <li className="leading-[1.65]">
                Research Software Engineer at{' '}
                <a
                  href="https://www.usm.edu/advanced-analytics-security/index.php"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-slide"
                >
                  Institute of Advanced Analytics &amp; Security
                </a>
              </li>
              <li className="leading-[1.65]">
                Research Assistant,{' '}
                <a
                  href="https://cil.usm.edu/people"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-slide"
                >
                  Cyber Innovations Lab
                </a>
              </li>
              <li className="leading-[1.65]">
                Secretary,{' '}
                <a
                  href="https://www.instagram.com/oscusm/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-slide"
                >
                  Open Source Club, USM
                </a>
              </li>
            </ul>


            {/* Opener */}
            <div className="text-[17px] lg:text-[18px] leading-[1.78] max-w-[560px]">
              <p className="m-0">
                I split my time between computer-science research and philosophy. The research
                is mostly machine learning for chip design and interpretability; the reading is
                mostly early Buddhism and Stoicism (I love Marcus Aurelius). I like
                those who live by their philosophy.
              </p>
            </div>

            {/* The record that used to sit in the margin */}
            <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-10 max-w-[672px]">
              <div>
                <SideLabel>Formerly</SideLabel>
                <ol className="list-none p-0 m-0 space-y-4">
                  {formerRoles.map((x) => (
                    <li key={x.role}>
                      <p className="m-0" style={{ fontSize: 14.5, fontWeight: 500, lineHeight: 1.35, letterSpacing: '-0.01em', color: 'var(--text)' }}>
                        {x.role}
                      </p>
                      <p className="m-0 mt-0.5 text-[13px] leading-[1.4]" style={{ color: 'var(--muted)' }}>{x.org}</p>
                      {x.detail && (
                        <p className="nums m-0 mt-0.5 text-[12px] leading-[1.45]" style={{ color: 'var(--faint)' }}>{x.detail}</p>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
              <div>
                <SideLabel>Research interests</SideLabel>
                <ul className="list-none p-0 m-0 space-y-2">
                  {researchInterests.map((r) => (
                    <li key={r} className="text-[14.5px] leading-[1.45]" style={{ color: 'var(--text)' }}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Research Section */}
          <section
            id="research"
            data-reveal
            ref={(el) => (sectionsRef.current.research = el)}
            className="relative mb-24 lg:mb-40"
          >
            <Head kicker="Papers & preprints">Research</Head>
            <Rule />

            <ol className="list-none p-0 m-0">
              {research.map((item, index) => {
                const st = STATUS_META[item.status];
                return (
                  <li
                    key={index}
                    className="paper group relative py-6 lg:py-8"
                    style={{ borderTop: index === 0 ? 'none' : '1px solid var(--hairline)' }}
                  >
                    {/* margin folio numeral */}
                    <span
                      className="nums absolute -left-20 w-14 text-right top-[24px] lg:top-[36px] hidden lg:block select-none"
                      style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 16, color: 'var(--faint)', lineHeight: 1 }}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    <div className="max-w-[672px]">
                      {/* title + status stamp */}
                      <div>
                        <h3 className="paper-title leading-[1.3] max-w-[560px]" style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em' }}>
                          {item.link ? (
                            <a href={item.link} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text)' }}>
                              {item.title}
                            </a>
                          ) : (
                            <span style={{ color: 'var(--text)' }}>{item.title}</span>
                          )}
                        </h3>
                      </div>

                      {/* authors */}
                      {item.authors && (
                        <p className="max-w-[560px] text-[15px] leading-6 mt-4" style={{ color: 'var(--muted)' }}>
                          {item.authors.split('Barsat Khadka').map((part, i) => (
                            <React.Fragment key={i}>
                              {i > 0 && (
                                <span style={{ color: 'var(--text)', borderBottom: `1px solid ${VERMILLION}`, paddingBottom: 1 }}>
                                  Barsat Khadka
                                </span>
                              )}
                              {part}
                            </React.Fragment>
                          ))}
                        </p>
                      )}

                      {/* venue + links */}
                      {(item.venue || (item.links && item.links.length)) && (
                        <div className="nums max-w-[560px] mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1.5 text-[14px] leading-6" style={{ color: 'var(--muted)' }}>
                          {item.venue && (
                            <span style={{ color: 'var(--text)' }}>{item.venue}</span>
                          )}
                          {item.links && item.links.length > 0 && (
                            <>
                              <span className="opacity-40">·</span>
                              {item.links.map((l, i) => (
                                <React.Fragment key={l.label}>
                                  {i > 0 && <span className="opacity-30">/</span>}
                                  <a href={l.href} target="_blank" rel="noopener noreferrer" className="link-slide" style={{ color: 'var(--accent)' }}>
                                    {l.label}
                                  </a>
                                </React.Fragment>
                              ))}
                            </>
                          )}
                          {st && (
                            <>
                              <span className="opacity-40">·</span>
                              <span
                                className="inline-flex items-center gap-1.5 whitespace-nowrap"
                                style={{ color: st.fg }}
                              >
                                {st.seal && <span aria-hidden="true" style={{ fontStyle: 'italic', fontSize: 11 }}>✶</span>}
                                {st.label}
                              </span>
                            </>
                          )}
                        </div>
                      )}

                      {item.figure && (
                        <figure className="m-0 mt-10">
                          <img
                            src={item.figure}
                            alt={item.figureCaption ? `Figure ${index + 1}. ${item.figureCaption}` : `Figure ${index + 1} from ${item.title}`}
                            width="1600"
                            height="800"
                            loading="lazy"
                            decoding="async"
                            className="figure-plate w-full h-auto block"
                            style={{ border: '1px solid var(--hairline)', background: '#FFFFFF' }}
                          />
                          <figcaption className="mt-4 text-[14px] leading-[1.7] max-w-[480px]" style={{ color: 'var(--muted)' }}>
                            <span style={{ fontFamily: SERIF, fontSize: 12.5, letterSpacing: '0.02em', color: VERMILLION, marginRight: 10 }}>
                              {`Fig. ${index + 1}`}
                            </span>
                            {item.figureCaption}
                          </figcaption>
                        </figure>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Projects Section */}
          <section
            id="projects"
            data-reveal
            ref={(el) => (sectionsRef.current.projects = el)}
            className="relative mb-24 lg:mb-40"
          >
            <Head kicker="Built & building">Projects</Head>
            <Rule />

            {/* Filter */}
            <p className="mb-12 text-[15px] tracking-[0.02em]" style={{ color: 'var(--muted)' }}>
              <span className="tracking-[0.04em] text-[12.5px] mr-3">Showing</span>
              {['ongoing', 'previous'].map((t, i) => (
                <React.Fragment key={t}>
                  {i > 0 && <span className="mx-3 opacity-40">·</span>}
                  <button
                    type="button"
                    onClick={() => setActiveProjectType(t)}
                    className="transition-colors capitalize"
                    style={{
                      fontWeight: activeProjectType === t ? 500 : 400,
                      color: activeProjectType === t ? 'var(--text)' : 'var(--muted)',
                      borderBottom: activeProjectType === t ? `1px solid ${VERMILLION}` : '1px solid transparent',
                      paddingBottom: 2,
                      fontSize: 15,
                      letterSpacing: '-0.005em',
                    }}
                  >
                    {t}
                  </button>
                </React.Fragment>
              ))}
            </p>

            <ol className="list-none p-0 m-0 space-y-12 lg:space-y-16">
              {activeProjectType === 'ongoing' && ongoingProjects.map((project, index) => (
                <li key={index} className="relative">
                  {/* Floating year marginalia */}
                  <span
                    className="nums hidden lg:block absolute -left-20 w-14 top-[10px] text-right text-[12px]"
                    style={{ color: 'var(--muted)' }}
                  >
                    {project.year ? `${project.year} —` : project.status}
                  </span>

                  <div className="flex items-baseline gap-3 mb-4">
                    <h3 style={{ fontSize: 26, fontWeight: 500, letterSpacing: '-0.03em', lineHeight: 1.3 }}>
                      {project.link ? (
                        <a href={project.link} target="_blank" rel="noopener noreferrer" className="link-slide" style={{ color: 'var(--text)' }}>
                          {project.title}
                        </a>
                      ) : (
                        project.title
                      )}
                    </h3>
                    {project.title === 'Vinaya Journal' && (
                      <span className="inline-flex items-center gap-2 text-[11px] tracking-[0.06em]" style={{ color: 'var(--muted)', fontFamily: SERIF }}>
                        {repoStats.stars} stars
                        <span className="opacity-40">·</span>
                        {repoStats.forks} forks
                      </span>
                    )}
                  </div>

                  <p className="mb-5 max-w-[480px] text-[17px] leading-[1.65]">{project.description}</p>

                  <div className="text-[14px] leading-6 tracking-wide flex flex-wrap gap-x-6 gap-y-2" style={{ color: 'var(--muted)' }}>
                    {project.github && (
                      <a href={project.github} target="_blank" rel="noopener noreferrer" className="link-slide" style={{ color: 'inherit' }}>
                        ↗ {project.github.replace('https://', '')}
                      </a>
                    )}
                    {project.link && (
                      <a href={project.link} target="_blank" rel="noopener noreferrer" className="link-slide" style={{ color: 'inherit' }}>
                        ↗ {project.link.replace('https://', '')}
                      </a>
                    )}
                  </div>

                  {project.title === 'Vinaya Journal' && (
                    <figure className="mt-12 max-w-[672px] m-0 overflow-hidden" style={{ border: '1px solid var(--border)', background: 'var(--bg)', boxShadow: 'var(--plate-shadow-lg)' }}>
                      <div className="flex items-center gap-1.5 px-3.5 py-2.5" style={{ borderBottom: '1px solid var(--border)' }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: VERMILLION, display: 'inline-block' }} />
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--faint)', display: 'inline-block' }} />
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--faint)', display: 'inline-block' }} />
                        <span className="ml-3 text-[11px] tracking-[0.06em]" style={{ color: 'var(--muted)', fontFamily: SERIF }}>
                          vinaya-journal.vercel.app
                        </span>
                      </div>
                      <a href={project.link} target="_blank" rel="noopener noreferrer" className="block">
                        <img
                          src={projectImage}
                          alt="Vinaya Journal — offline-first AI journaling app"
                          loading="lazy"
                          decoding="async"
                          className="w-full block"
                          style={{ filter: 'grayscale(0.06) contrast(0.99)' }}
                        />
                      </a>
                    </figure>
                  )}
                </li>
              ))}

              {activeProjectType === 'previous' && previousProjects.map((project, index) => (
                <li key={index} className="relative">
                  <span
                    className="nums hidden lg:block absolute -left-20 w-14 top-[10px] text-right text-[12px]"
                    style={{ color: 'var(--muted)' }}
                  >
                    {project.year || project.status}
                  </span>

                  <h3 className="mb-4" style={{ fontSize: 24, fontWeight: 500, letterSpacing: '-0.03em', lineHeight: 1.3 }}>
                    {project.github ? (
                      <a href={project.github} target="_blank" rel="noopener noreferrer" className="link-slide" style={{ color: 'var(--text)' }}>
                        {project.title}
                      </a>
                    ) : project.title}
                  </h3>
                  <p className="mb-3 max-w-[480px] text-[16px] leading-[1.75]">{project.description}</p>
                  {project.github && (
                    <a href={project.github} target="_blank" rel="noopener noreferrer" className="link-slide text-[14px]" style={{ color: 'var(--muted)' }}>
                      ↗ {project.github.replace('https://', '')}
                    </a>
                  )}
                </li>
              ))}
            </ol>
          </section>

          {/* Writing / Blogs Section */}
          <section
            id="publications"
            data-reveal
            ref={(el) => (sectionsRef.current.publications = el)}
            className="relative mb-24 lg:mb-40"
          >
            <Head kicker="From the notebook">Writing</Head>
            <Rule />

            <p className="mb-12 text-[17px] lg:text-[18px] max-w-[560px] leading-[1.78]" style={{ color: 'var(--muted)' }}>
              Essays and technical notes — thinking out loud, in public.
            </p>

            <ol className="list-none p-0 m-0 space-y-4">
              {publications.map((pub, index) => (
                <IndexEntry key={pub.slug} to={`/blogs/${pub.slug}`} title={pub.title} year={pub.year} marker={`§${index + 1}`}>
                  {pub.description}
                  <span className="mx-1.5 opacity-50">·</span>
                  <span>{pub.type}</span>
                </IndexEntry>
              ))}
            </ol>

            <p className="mt-16 lg:mt-[72px] mb-6 text-[12px] tracking-[0.08em]" style={{ color: 'var(--muted)', fontFamily: SERIF }}>
              Technical Reports
            </p>
            <ol className="list-none p-0 m-0 space-y-4">
              {technicalReports.map((report) => (
                <IndexEntry
                  key={report.title}
                  href={report.href}
                  title={report.title}
                  year={report.year}
                  image={report.image}
                  imageAlt={report.image ? `Architecture figure from ${report.title}` : ''}
                >
                  {report.venue}
                </IndexEntry>
              ))}
            </ol>
          </section>

          {/* Philosophy Section — kept brief and plain */}
          <section
            id="philosophy"
            data-reveal
            ref={(el) => (sectionsRef.current.philosophy = el)}
            className="relative mb-24 lg:mb-40"
          >
            <Head kicker="The other half of the day">Philosophy</Head>
            <Rule />

            <p className="max-w-[560px] text-[17px] lg:text-[18px] leading-[1.78] mb-12" style={{ color: 'var(--text)' }}>
              When I&apos;m not doing research, I read philosophy — mostly early Buddhism and
              Stoicism (I love Marcus Aurelius). I&apos;m not looking for a
              system that explains everything. I&apos;m more interested in keeping the oldest
              questions open and being honest about how little we actually see.
            </p>

            <ul className="list-none p-0 m-0 space-y-8 max-w-[560px]">
              {philosophyNotes.map((note, i) => (
                <li key={i} className="relative pl-5" style={{ borderLeft: `2px solid ${VERMILLION}` }}>
                  <p className="text-[17px] leading-[1.65]" style={{ color: 'var(--text)' }}>
                    {note}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          {/* Footer */}

            {/* Away from the desk — closing the page, not hanging beside it */}
            <div className="mb-24 pt-14" style={{ borderTop: '1px solid var(--hairline)' }}>
              <p className="text-[11px] tracking-[0.06em] mb-4" style={{ color: 'var(--muted)' }}>
                Away from the desk
              </p>
              <p className="max-w-[560px] text-[17px] lg:text-[18px] leading-[1.78] mb-10" style={{ color: 'var(--text)' }}>
                Music in the headphones, something on the stove, and long reads on the commute.
                The rest of the day goes to sitting with the older questions.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-[672px]">
                {[
                  { src: plateImage, num: 'i', caption: '“do something”' },
                  { src: plateImage2, num: 'ii', caption: 'nature, in a box of our own equations' },
                  { src: personal1, num: 'iii', caption: 'a platform, somewhere along the line' },
                ].map((plate) => (
                  <figure key={plate.num} className="m-0">
                    <img
                      src={plate.src}
                      alt={plate.caption}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-auto block"
                      style={{ filter: 'grayscale(0.1) saturate(0.92) contrast(1.01)', boxShadow: 'var(--plate-shadow-md)' }}
                    />
                    <figcaption className="mt-4 text-[14px] leading-[1.7]" style={{ color: 'var(--muted)' }}>
                      <span style={{ fontStyle: 'italic', color: VERMILLION, marginRight: 6 }}>{plate.num}</span>
                      {plate.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>

          <footer data-reveal className="relative pb-24 lg:pb-32">
            <div className="max-w-[560px] mx-auto pt-16 text-center" style={{ borderTop: '1px solid var(--hairline)' }}>
              <p style={{ fontFamily: NAME, fontSize: 20, fontWeight: 600, letterSpacing: '-0.015em', lineHeight: 1.2, color: 'var(--muted)' }}>
                Barsat Khadka
                <span style={{ fontFamily: DEVANAGARI, color: VERMILLION, marginLeft: 10, fontSize: 19 }} lang="ne">बर्सत खड्का</span>
              </p>
              <nav aria-label="Elsewhere" className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[14px]" style={{ fontFamily: UI, color: 'var(--text)' }}>
                <a href="mailto:khadkabarsat598@gmail.com" className="link-slide">Email</a>
                <span style={{ color: 'var(--faint)' }}>·</span>
                <a href="https://github.com/BarsatKhadka" target="_blank" rel="noopener noreferrer" className="link-slide">GitHub</a>
                <span style={{ color: 'var(--faint)' }}>·</span>
                <a href="https://scholar.google.com/citations?user=S0sDm5IAAAAJ&hl=en" target="_blank" rel="noopener noreferrer" className="link-slide">Scholar</a>
                <span style={{ color: 'var(--faint)' }}>·</span>
                <a href="https://www.linkedin.com/in/barsat-khadka" target="_blank" rel="noopener noreferrer" className="link-slide">LinkedIn</a>
              </nav>
              <p className="mt-8 text-[12px] tracking-[0.08em]" style={{ color: 'var(--muted)', fontFamily: SERIF }}>
                Grew up in Nepal · based in Hattiesburg · open source, open science
              </p>
            </div>
          </footer>

        </main>

      </div>
    </div>
  );
}
