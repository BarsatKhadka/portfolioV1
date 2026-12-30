/* eslint-disable react/prop-types */
import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import projectImage from '../assets/image.webp';
import canvasImage from './canvas.webp';
import portrait from './portrait.webp';
import plateImage from './image.webp';
import plateImage2 from './image2.webp';
import heroSplash from './heroSplash.webp';
import ThemeToggle from './ThemeToggle';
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

// Research — newest first, regardless of status; each entry says its own.
const research = [
  {
    title: 'CTS-Bench: Benchmarking Graph Coarsening Trade-offs for GNNs in Clock Tree Synthesis',
    authors: 'Barsat Khadka, Kawsher Roxy, Md Rubel Ahmed',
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
    figureCaption: 'Placement features feed a lightweight surrogate that predicts CTS metrics; K-shot calibration transfers it to a new design, and NSGA-II returns the Pareto front.',
    figureWidth: 1600,
    figureHeight: 738,
    authors: 'Barsat Khadka, Kawsher Roxy, Md Rubel Ahmed',
    venue: 'Under review at ICCAD 2026',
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
    figureCaption: 'One pruning policy removes edges from a GPT-2 computation graph under a faithfulness reward, recovering a circuit for twelve behaviours and transferring to held-out ones.',
    figureWidth: 1600,
    figureHeight: 800,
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
    authors: 'Barsat Khadka, Prasant Koirala, Kshitiz Neupane, Nick Rahimi',
    venue: 'Under submission to Springer',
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
    venue: 'Jane Street “Can you design a chip?” challenge · Tiny Tapeout IHP 130 nm CMOS5L',
    year: 'Dec 2026',
    figureNumber: 4,
    figureCaption: 'Four hardware contexts share one issue stage and one time reference.',
    imageHref: '/polyrhythm_architecture.webp'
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
  {
    text: 'We do not observe nature as it really is, but nature exposed to our methods of perception.',
    source: 'after Werner Heisenberg',
  },
];

// Hero news — newest first.
const news = [
  {
    date: 'Now',
    text: 'Currently working on a world model for chip design.'
  },
  {
    date: 'Dec 24',
    text: 'POLYRHYTHM released: a timing-certified programmable I/O architecture, built for the Jane Street chip challenge.',
    link: 'POLYRHYTHM',
    href: '/POLYRHYTHM-paper.pdf'
  },
  {
    date: 'Sep 29',
    text: 'MechRL accepted to the Interp4Discovery workshop at NeurIPS 2026.',
    link: 'MechRL',
    href: 'https://arxiv.org/abs/2605.26343'
  },
  {
    date: 'Sep 28',
    text: 'CHIA-OpenROAD accepted to the A3 Workshop at MICRO (short paper).',
    link: 'CHIA-OpenROAD',
    href: 'https://openreview.net/forum?id=iFzJJksIU2'
  },
  {
    date: 'Aug 2',
    text: 'Completed Machine Learning Foundations, Break Through Tech.',
    link: 'Machine Learning Foundations',
    href: '/Barsat-Khadka-eCornell-ML-Foundations.pdf'
  },
  {
    date: 'Jun 30',
    text: 'Updated MechRL — full version now on arXiv.',
    link: 'MechRL',
    href: 'https://arxiv.org/abs/2605.26343'
  },
  {
    date: 'Jun 23–26',
    text: 'SDSC CIML Summer Institute, UC San Diego.',
    link: 'SDSC CIML Summer Institute',
    href: '/Barsat-Khadka-COA.pdf'
  },
  {
    date: 'May–Jul',
    text: 'Enrolled in the UR2PhD program (CRA).',
    link: 'UR2PhD program',
    href: 'https://cra.org/ur2phd/'
  },
  {
    date: 'Apr',
    text: 'Joined Open Source Club, USM as Secretary.',
    link: 'Open Source Club, USM',
    href: 'https://www.instagram.com/oscusm/'
  }
];

// A term on its own says what field you are in; a term with a line under it
// says what you actually do in it. The second is what a reader skims for and
// what a retriever can quote — each of these is drawn from a paper below.
const researchInterests = [
  {
    term: 'Machine learning for chip design',
    detail: 'Surrogate models that predict power, wirelength and skew from placement, so a clock tree can be tuned before it is routed.',
  },
  {
    term: 'Computer architecture',
    detail: 'Programmable I/O and timing — four hardware contexts sharing one issue stage and one time reference.',
  },
  {
    term: 'World models',
    detail: 'Models that learn a design flow well enough to plan against, rather than memorising one path through it.',
  },
  {
    term: 'Mechanistic interpretability',
    detail: 'Recovering the circuit a network actually uses for a behaviour, by pruning its computation graph under a faithfulness reward.',
  },
];

// The bare terms, for the places that want a list of strings.
const researchTerms = researchInterests.map((r) => r.term);

const education = {
  school: 'The University of Southern Mississippi',
  degree: 'B.S., Computer Engineering',
  year: '2024–Present · GPA 3.92'
};

const formerRoles = [
  { role: 'AI/ML Fellow', org: 'Break Through Tech AI', detail: 'Summer 2026 · Machine Learning Foundations' },
  { role: 'Software Engineering Intern', org: 'Sports Media (Dakdan Worldwide)' },
  { role: 'Web / App Developer Intern', org: 'Crystal ERP' },
  { role: 'Computer Hardware Intern', org: 'Namo Buddha Service Center' },
];

// The posts, as data — the rail renders them on the home page, where the
// masthead has already said who and where.
const currentRoles = [
  { title: 'Research Intern', org: 'Georgia Institute of Technology' },
  { title: 'Research Software Engineer', org: 'Institute of Advanced Analytics & Security' },
  { title: 'Research Assistant', org: 'Cyber Innovations Lab' },
  { title: 'Secretary', org: 'Open Source Club, USM' },
];

const contacts = [
  { label: 'GitHub', href: 'https://github.com/BarsatKhadka' },
  { label: 'Scholar', href: 'https://scholar.google.com/citations?user=S0sDm5IAAAAJ&hl=en' },
  { label: 'ORCID', href: 'https://orcid.org/0009-0000-0026-4960' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/barsat-khadka' },
  { label: 'CV', href: '/Barsat-Khadka-CV.pdf' },
];

const honors = [
  { title: 'Honors Scholar' },
  { title: 'Academic Excellence Scholarship', detail: 'full tuition' },
  { title: "President’s List", detail: 'Spring 2025' },
];

// A personal snapshot, kept small, off to the side.
const SERIF = "'Source Serif 4', 'Iowan Old Style', Georgia, serif";
const DISPLAY = SERIF;
const NAME = SERIF;
const UI = "'Archivo', ui-sans-serif, system-ui, sans-serif";
const DEVANAGARI = "'Noto Serif Devanagari', 'Tiro Devanagari Sanskrit', 'Mukta', 'Kohinoor Devanagari', serif";
const MARK = 'var(--accent-2)'; // the page's one mark colour

// Status stamps — quiet outlines; accepted gets a small mark.
const STATUS_META = {
  accepted: { label: 'Accepted', fg: 'var(--text)', settled: true },
  'under review': { label: 'Under review', fg: 'var(--faint)', settled: false },
};

// The four marks under the portrait. Each is drawn as a path in the page's
// ink rather than loaded as a brand asset, so they take the accent, the dark
// theme and the print stylesheet like everything else does.
const CONTACT_MARKS = {
  GitHub: (
    <path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2.1c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.43-2.69 5.4-5.25 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z" />
  ),
  Scholar: (
    <>
      <path d="M12 2 1.5 8.2 12 14.4l10.5-6.2L12 2Z" />
      <path d="M5.1 11.1v4.2c0 2.3 3.1 4.1 6.9 4.1s6.9-1.8 6.9-4.1v-4.2L12 15.1l-6.9-4Z" />
    </>
  ),
  ORCID: (
    <>
      <circle cx="12" cy="12" r="11.4" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <rect x="6.1" y="9.1" width="1.7" height="8.4" />
      <circle cx="6.95" cy="6.6" r="1.15" />
      <path d="M10.4 9.1h4.05c2.9 0 4.55 1.9 4.55 4.2 0 2.5-1.95 4.2-4.6 4.2H10.4V9.1Zm1.7 1.55v5.3h2.2c1.9 0 3-1.15 3-2.65 0-1.45-1-2.65-3-2.65h-2.2Z" />
    </>
  ),
  LinkedIn: (
    <path d="M21.6 0H2.4A2.4 2.4 0 0 0 0 2.4v19.2A2.4 2.4 0 0 0 2.4 24h19.2a2.4 2.4 0 0 0 2.4-2.4V2.4A2.4 2.4 0 0 0 21.6 0ZM7.4 20.5H3.8V9.1h3.6v11.4ZM5.6 7.5a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2Zm14.9 13h-3.6v-5.6c0-1.33-.03-3.04-1.86-3.04-1.86 0-2.14 1.45-2.14 2.95v5.69H9.3V9.1h3.44v1.56h.05a3.77 3.77 0 0 1 3.4-1.86c3.63 0 4.3 2.39 4.3 5.5v6.2Z" />
  ),
  CV: (
    <>
      <path d="M5 1.5h9L19.5 7v15.5h-14a.5.5 0 0 1-.5-.5v-20a.5.5 0 0 1 .5-.5Z" opacity="0.92" />
      <path d="M13.6 1.9v5.2h5.2" fill="none" stroke="var(--rail)" strokeWidth="1.3" />
    </>
  ),
};

// The two institutions, as marks that link. They appear in the hero on the
// home page and in the rail on the inner pages, so they live here once.
function InstitutionGT() {
  return (
    <a
      href="https://www.gatech.edu/"
      target="_blank"
      rel="noopener noreferrer"
      className="contact-mark flex items-start gap-3.5 no-underline"
      style={{ color: 'var(--text)' }}
    >
      <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
        <path d="M12 2.6 2.4 7.4v1.5h19.2V7.4L12 2.6Z" fill="currentColor" opacity="0.9" />
        <path d="M4.6 10.4v7.2M8.9 10.4v7.2M15.1 10.4v7.2M19.4 10.4v7.2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M2.4 19.1h19.2v1.9H2.4z" fill="currentColor" opacity="0.9" />
      </svg>
      <span className="min-w-0">
        <span className="block" style={{ fontSize: 14, fontWeight: 500, lineHeight: 1.3, letterSpacing: '-0.01em' }}>
          Georgia Institute of Technology
        </span>
        <span className="block mt-0.5" style={{ fontSize: 12.5, lineHeight: 1.45, color: 'var(--faint)' }}>
          gatech.edu
        </span>
      </span>
    </a>
  );
}

function InstitutionUSM() {
  return (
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
  );
}

// The four places to find him, drawn as a callout stack: a leader runs down
// from each mark, turns left, and ends at its name. One coordinate system for
// the marks, the leaders and the labels, so nothing can drift out of register.
function ContactCallouts({ items }) {
  const ICON = 22;
  const COL_X = [151, 186, 221, 256, 291];  // where each mark sits
  const ROW_Y = [46, 68, 90, 112, 134];     // where its leader runs
  const LINE_START = 62;                    // leaders stop clear of the names

  return (
    <svg
      viewBox="0 0 320 146"
      width="100%"
      role="group"
      aria-label="Elsewhere"
      /* Capped: below the two-column breakpoint the rail is the full width of
         the screen, and an uncapped viewBox would scale the labels to 24px. */
      style={{ height: 'auto', overflow: 'visible', marginTop: 14, maxWidth: 340 }}
    >
      {items.map((c, i) => {
        const cx = COL_X[i] + ICON / 2;
        const ry = ROW_Y[i];
        return (
          <a
            key={c.label}
            href={c.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={c.label}
            className="callout"
          >
            {/* the leader: down from the mark, a turn, then left to the name */}
            <path
              d={`M${cx} ${ICON + 3} V${ry - 10} Q${cx} ${ry} ${cx - 10} ${ry} H${LINE_START}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
              opacity="0.42"
            />
            <text
              x="0"
              y={ry + 3.6}
              fontSize="11"
              fontFamily="'Archivo', ui-sans-serif, system-ui, sans-serif"
              letterSpacing="0.02em"
              fill="currentColor"
            >
              {c.label}
            </text>
            <g transform={`translate(${COL_X[i]}, 0)`}>
              <rect width={ICON} height={ICON} fill="transparent" />
              <g transform={`scale(${ICON / 24})`} fill="currentColor">
                {CONTACT_MARKS[c.label]}
              </g>
            </g>
          </a>
        );
      })}
    </svg>
  );
}

// A star, drawn rather than borrowed, so it sits in the page's ink and lines
// up on the figure baseline next to the count.
function StarMark() {
  return (
    <svg
      aria-hidden="true"
      width="11"
      height="11"
      viewBox="0 0 16 16"
      fill="currentColor"
      style={{ flexShrink: 0, position: 'relative', top: '0.06em', color: 'var(--gilt)' }}
    >
      <path d="M8 1.1l2.02 4.33 4.6.6-3.4 3.2.88 4.67L8 11.65 3.9 13.9l.88-4.67-3.4-3.2 4.6-.6z" />
    </svg>
  );
}

// The arrow that marks an outbound link: drawn, because none of the four
// faces this page ships carries one.
function ExternalMark() {
  return (
    <svg aria-hidden="true" width="9" height="9" viewBox="0 0 10 10" fill="none" className="inline-block mr-2 align-baseline">
      <path d="M2 8 8 2M3.4 2H8v4.6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// The sidebar's kicker — the same small serif label the page uses elsewhere
function SideLabel({ children, tone = 'var(--accent)' }) {
  return (
    <p className="label m-0 mb-4 text-[13px] leading-4" style={{ color: tone, fontFamily: SERIF }}>

      {children}
    </p>
  );
}

function Head({ children, kicker }) {
  return (
    <div className="mb-10 lg:mb-12">
      {kicker && (
        <p className="label mb-4 text-[13px] leading-4" style={{ color: 'var(--accent)', fontFamily: SERIF }}>
          {kicker}
        </p>
      )}
      <h2
        className="text-[35px] lg:text-[50px] leading-[1.0]"
        style={{
          fontFamily: DISPLAY,
          fontWeight: 600,
          letterSpacing: '-0.02em',
          marginLeft: '-0.015em',
          color: 'var(--text)',
        }}
      >
        {children}
      </h2>
    </div>
  );
}

// An index row: title, a line of detail, and the year hanging in the margin.
// Writing and Technical Reports are the same object with different sources.
function IndexEntry({ to, href, title, year, children, image, imageAlt, imageHref, kind, figureNumber, figureCaption }) {
  // Only the title and its line of detail are the link; a figure whose caption
  // carries its own link cannot sit inside another anchor.
  const Inner = (
    <>
      <h3
        className="m-0"
        style={{ fontSize: 20, fontWeight: 500, letterSpacing: '-0.015em', lineHeight: 1.4, color: 'var(--accent)' }}
      >
        <span className="entry-title">{title}</span>
      </h3>
      {children && (
        <p className="m-0 mt-2 text-[17px] leading-7 max-w-[448px]" style={{ color: 'var(--text)' }}>
          {children}
        </p>
      )}
    </>
  );

  return (
    <li className="relative">
      <span
        className="nums hidden lg:block absolute -left-20 w-[68px] text-right text-[12.5px] whitespace-nowrap"
        style={{ top: 0, lineHeight: '28px', letterSpacing: '0.01em', color: 'var(--text)' }}
      >
        {year}
      </span>
      {kind && (
        <span
          className="hidden min-[1160px]:block absolute right-0 top-[2px] w-[88px] text-right text-[13.5px] italic"
          style={{ color: 'var(--faint)' }}
        >
          {kind}
        </span>
      )}

      {to ? (
        <Link to={to} className="group block">{Inner}</Link>
      ) : (
        <a href={href} target="_blank" rel="noopener noreferrer" className="group block">{Inner}</a>
      )}

      <span className="nums lg:hidden block mt-1 text-[14px]" style={{ color: 'var(--text)' }}>{year}</span>
      {kind && (
        <span className="min-[1160px]:hidden block mt-1 text-[13.5px] italic" style={{ color: 'var(--faint)' }}>
          {kind}
        </span>
      )}

      {image && (
        <figure className="m-0 mt-8 max-w-[672px]">
          {/* Same as the papers: the plate as published, the whole of it a
              link to the full-size version. */}
          {image && (
            <a href={imageHref || image} target="_blank" rel="noopener noreferrer" className="block mb-8 max-w-[560px]" style={{ cursor: 'zoom-in' }}>
              <img
                src={image}
                alt={imageAlt || `Figure from ${title}`}
                width="1800"
                height="897"
                loading="lazy"
                decoding="async"
                className="figure-plate w-full h-auto block"
                style={{ background: 'var(--plate-ground)', boxShadow: 'var(--plate-shadow-md)' }}
              />
            </a>
          )}
          {/* Number and caption both come from the entry. They used to be a
              default of 3 and a hardcoded sentence about POLYRHYTHM, which was
              right only while POLYRHYTHM was the one illustrated entry — a
              second one would have silently inherited both. */}
          <figcaption className="m-0 mt-6 text-[14px] leading-[1.7] max-w-[560px]" style={{ color: 'var(--text)' }}>
            <span className="label" style={{ fontFamily: SERIF, fontSize: 13, color: 'var(--accent)', marginRight: 10 }}>{`Fig. ${figureNumber}`}</span>
            {figureCaption}
            {imageHref && (
              <>
                {' '}
                <a href={imageHref} target="_blank" rel="noopener noreferrer" className="link-slide" style={{ color: 'var(--accent)' }}>
                  Figure from the report
                </a>
              </>
            )}
          </figcaption>
        </figure>
      )}
    </li>
  );
}

// A news item is a sentence, and the thing it is about is the link — so only
// that phrase is underlined, not the whole three-line block. Underlining the
// paragraph turned the column into a field of rules; underlining the subject
// reads like a line of editorial copy and still says plainly where it goes.
function NewsText({ item }) {
  if (!item.href) return item.text;

  const at = item.link ? item.text.indexOf(item.link) : -1;
  if (at === -1) {
    // No named subject (or it drifted out of the sentence): link the lot.
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" className="news-link" style={{ color: 'var(--accent)' }}>
        {item.text}
      </a>
    );
  }

  return (
    <>
      {item.text.slice(0, at)}
      <a href={item.href} target="_blank" rel="noopener noreferrer" className="news-link" style={{ color: 'var(--accent)' }}>
        {item.link}
      </a>
      {item.text.slice(at + item.link.length)}
    </>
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
          subject: `Collaboration note from ${values.name} — barsat.dev`,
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
        Thanks — that landed in my inbox. I’ll get back to you.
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
            background: MARK,
            color: 'var(--bg)',
            opacity: status === 'sending' ? 0.6 : 1,
          }}
        >
          {status === 'sending' ? 'Sending…' : 'Send'}
        </button>
        {status === 'error' && (
          <span className="text-[12.5px]" style={{ color: MARK }}>
            Something went wrong — try emailing me directly instead.
          </span>
        )}
      </div>
    </form>
  );
}

// Each section is its own page now, not an anchor down one long scroll. The
// nav navigates; a reader can link to the research and land on the research.
// It is also four more documents a search or an answer engine can hold
// separately, each with its own title, canonical and summary.
export const PAGES = [
  { id: 'about', path: '/', label: 'Currently', title: 'Barsat Khadka · बर्सत खड्का', description: 'Barsat Khadka — computer engineering researcher. Machine learning for chip design and EDA, computer architecture, world models, and mechanistic interpretability.' },
  { id: 'research', path: '/research', label: 'Research', title: 'Research · Barsat Khadka', description: 'Papers and preprints on machine learning for clock tree synthesis, agentic RTL-to-GDS loops, and circuit discovery for mechanistic interpretability.' },
  { id: 'projects', path: '/projects', label: 'Projects', title: 'Projects · Barsat Khadka', description: 'Things Barsat Khadka has built, including Vinaya Journal — an offline-first journaling app with a private local model.' },
  { id: 'publications', path: '/writing', label: 'Writing', title: 'Writing · Barsat Khadka', description: 'Essays and technical notes on EDA, reverse-engineering silicon, gate-level power analysis, and the limits of reinforcement learning.' },
  { id: 'philosophy', path: '/philosophy', label: 'Philosophy', title: 'Philosophy · Barsat Khadka', description: 'The other half of the day — early Buddhism, Stoicism, and keeping the oldest questions open.' },
];

// The same nav in both places: inside the masthead on the home page, and on
// its own line above the content everywhere else.
function SectionNav({ page }) {
  return (
    <nav aria-label="Sections" className="flex flex-wrap items-center gap-x-5 gap-y-2">
      {PAGES.map((s) => {
        const active = page === s.id;
        return (
          <Link
            key={s.id}
            to={s.path}
            aria-current={active ? 'page' : undefined}
            className="hero-nav-link group inline-flex items-baseline gap-2 py-2 text-[12.5px] sm:text-[13px] tracking-[0.04em]"
            style={{ color: 'var(--muted)', fontFamily: UI }}
          >
            <span className="link-slide" style={{ color: 'var(--text)' }}>{s.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export default function Home({ page = 'about' }) {
  const here = PAGES.find((x) => x.id === page) || PAGES[0];
  const isHome = page === 'about';
  const [activeProjectType, setActiveProjectType] = useState('ongoing');
  const [repoStats, setRepoStats] = useState({ stars: 0, forks: 0 });
  const [showCollab, setShowCollab] = useState(false);
  const [showAllNews, setShowAllNews] = useState(false);
  const sectionsRef = useRef({});
  const heroSplashRef = useRef(null);

  useEffect(() => {
    const fetchRepoStats = async () => {
      try {
        const response = await fetch('https://api.github.com/repos/BarsatKhadka/Vinaya-Journal');
        // A rate-limited call answers 403 with a JSON body that has no counts
        // in it; reading that body would set the counts from nothing.
        if (!response.ok) return;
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

  // Each page is its own document: its own tab, its own canonical, its own
  // summary. The home page keeps what index.html declares.
  useEffect(() => {
    if (page === 'about') return undefined;
    const prevTitle = document.title;
    document.title = here.title;
    const url = `https://www.barsat.dev${here.path}`;
    const set = (sel, attr, value) => {
      const el = document.head.querySelector(sel);
      if (!el) return () => {};
      const was = el.getAttribute(attr);
      el.setAttribute(attr, value);
      return () => el.setAttribute(attr, was);
    };
    const undo = [
      set('link[rel="canonical"]', 'href', url),
      set('meta[name="description"]', 'content', here.description),
      set('meta[property="og:url"]', 'content', url),
      set('meta[property="og:title"]', 'content', here.title),
      set('meta[property="og:description"]', 'content', here.description),
    ];
    return () => {
      document.title = prevTitle;
      undo.forEach((f) => f());
    };
  }, [page, here]);

  // One linked entity graph, not a pile of loose records.
  //
  // The GEO literature is consistent on two points: retrieval matters more
  // than wording, and an answer engine selects an entity rather than a string.
  // So every author, venue, employer and school on this page is a node with
  // its own @id, every paper names the same person node rather than a bare
  // name that has to be matched by text, and each node carries a sameAs out to
  // the identifiers the knowledge graphs already hold — Scholar, GitHub,
  // arXiv, the universities' own domains. It is all generated from the arrays
  // the page renders, so it cannot drift from what a reader sees.
  useEffect(() => {
    const SITE = 'https://www.barsat.dev';
    const ME = `${SITE}/#person`;
    const MONTHS = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' };
    const iso = (y) => {
      const m = /^([A-Z][a-z]{2})\s+(\d{4})$/.exec((y || '').trim());
      return m ? `${m[2]}-${MONTHS[m[1]]}-01` : /^\d{4}$/.test((y || '').trim()) ? `${y.trim()}-01-01` : undefined;
    };
    const org = (name, url) => ({ '@type': 'Organization', '@id': `${SITE}/#org-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`, name, ...(url ? { url } : {}) });

    const USM = org('The University of Southern Mississippi', 'https://www.usm.edu/');
    const GT = org('Georgia Institute of Technology', 'https://www.gatech.edu/');

    const person = {
      '@type': 'Person',
      '@id': ME,
      name: 'Barsat Khadka',
      alternateName: 'बर्सत खड्का',
      url: `${SITE}/`,
      email: 'mailto:khadkabarsat598@gmail.com',
      jobTitle: 'Research Intern',
      description:
        'Computer engineering researcher working on machine learning for chip design and electronic design automation (EDA), computer architecture and memory systems, world models, and mechanistic interpretability.',
      affiliation: [GT, USM],
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Hattiesburg',
        addressRegion: 'Mississippi',
        addressCountry: 'US',
      },
      homeLocation: { '@type': 'Place', name: 'Hattiesburg, Mississippi, United States' },
      worksFor: GT,
      knowsAbout: researchTerms.concat([
        'Clock tree synthesis',
        'Graph neural networks for EDA',
        'OpenROAD',
        'Circuit discovery',
        'Reinforcement learning',
      ]),
      sameAs: [
        'https://github.com/BarsatKhadka',
        'https://scholar.google.com/citations?user=S0sDm5IAAAAJ&hl=en',
        'https://www.linkedin.com/in/barsat-khadka',
        'https://orcid.org/0009-0000-0026-4960',
      ],
      // ORCID is the universal identifier for a researcher: the one string
      // that resolves to this person across every index that matters.
      identifier: { '@type': 'PropertyValue', propertyID: 'ORCID', value: '0009-0000-0026-4960', url: 'https://orcid.org/0009-0000-0026-4960' },
    };

    const authorNodes = (authors) =>
      authors.split(',').map((raw) => {
        const name = raw.trim().replace(/^Dr\.\s*/, '');
        return name === 'Barsat Khadka' ? { '@id': ME } : { '@type': 'Person', name };
      });

    const papers = research.map((item) => {
      const accepted = item.status === 'accepted';
      return {
        '@type': 'ScholarlyArticle',
        '@id': item.link,
        headline: item.title,
        name: item.title,
        author: authorNodes(item.authors),
        url: item.link,
        ...(item.figureCaption ? { abstract: item.figureCaption } : {}),
        about: researchTerms,
        ...(accepted
          ? { isPartOf: { '@type': 'PublicationEvent', name: item.venue } }
          : { creativeWorkStatus: 'Preprint, under review' }),
      };
    });

    const reports = technicalReports.map((r) => ({
      '@type': 'ScholarlyArticle',
      '@id': r.href.startsWith('http') ? r.href : SITE + r.href,
      headline: r.title,
      name: r.title,
      author: { '@id': ME },
      url: r.href.startsWith('http') ? r.href : SITE + r.href,
      ...(iso(r.year) ? { datePublished: iso(r.year) } : {}),
      ...(r.figureCaption ? { abstract: r.figureCaption } : {}),
    }));

    const essays = publications.map((pub) => ({
      '@type': 'BlogPosting',
      '@id': `${SITE}/blogs/${pub.slug}`,
      headline: pub.title,
      name: pub.title,
      abstract: pub.description,
      description: pub.description,
      author: { '@id': ME },
      url: `${SITE}/blogs/${pub.slug}`,
      ...(iso(pub.year) ? { datePublished: iso(pub.year) } : {}),
      inLanguage: 'en',
      keywords: researchTerms.join(', '),
      isPartOf: { '@id': `${SITE}/#website` },
    }));

    const node = document.createElement('script');
    node.type = 'application/ld+json';
    node.dataset.generated = 'research';
    node.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'ProfilePage',
          '@id': `${SITE}/#profile`,
          url: `${SITE}/`,
          name: 'Barsat Khadka',
          mainEntity: { '@id': ME },
          dateModified: new Date().toISOString().slice(0, 10),
          isPartOf: { '@id': `${SITE}/#website` },
        },
        { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'Barsat Khadka', inLanguage: 'en', publisher: { '@id': ME } },
        person,
        USM,
        GT,
        ...papers,
        ...reports,
        ...essays,
      ],
    });
    document.head.appendChild(node);
    return () => node.remove();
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
      // threshold 0, not a fraction of the element: a section only has to
      // enter the window at all. A fraction is a trap for a tall block — at
      // 0.12 the Research section, 1667px of it, needed 218px of viewport
      // before it would ever reveal, so a short window left it at opacity 0
      // even on a direct load. The negative bottom margin still holds the
      // reveal back until the section is properly in view.
      { threshold: 0, rootMargin: '0px 0px -12% 0px' }
    );
    targets.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      root.classList.remove('reveal-ready');
    };
    // Keyed on `page`: react-router keeps this same Home instance mounted
    // across the nav links, so with an empty dep list the observer would hold
    // the previous page's (now detached) sections and never see the new ones.
    // Each inner page is a single [data-reveal] section, so that left the
    // whole page sitting at opacity 0 — a blank page until a reload.
  }, [page]);


  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}>
      <a href="#main-content" className="skip-link">Skip to content</a>

      {/* One shell for the whole page. The masthead used to be full-bleed while
          everything under it was capped and flush left, so above about 1600px
          the hero's right edge kept travelling and the body never followed —
          at 1920 a third of the window was blank paper on one side, at 2560
          half of it. Hero, columns and footer now share one field and one pair
          of verticals, which is the only thing that makes a two-part page read
          as one document. */}
      <div className="page-shell">

      {/* One nav, at the top, on every page — not repeated at the foot of the
          masthead on one page and above the head on the others. The theme
          sits at its right, where a reader looks for it. */}
      <div className="top-bar flex items-center justify-between gap-6 px-5 sm:px-8 lg:px-10">
        <SectionNav page={page} />
        <ThemeToggle className="shrink-0" />
      </div>

      {/* ░░ Hero — a clean typographic masthead ░░ */}
      {isHome && (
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
              opacity: 0.66,
              filter: 'saturate(1.18) contrast(1.06) brightness(1.04) blur(0.5px)',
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

        {/* ░░ Identity band ░░
            Name and lede on the left, portrait and the ways to reach him on
            the right. A reader who gives this thirty seconds leaves knowing
            the field, both institutions and the actual work — without
            scrolling, at 1440, at 1024 and on a phone. The lede used to open
            the Currently section a thousand pixels down, which is a thousand
            pixels after the question a visitor arrived with. */}
        <div className="hero-id relative z-10">

          <div className="hero-id-portrait hero-fade" style={{ animationDelay: '0.34s' }}>
            <img
              src={portrait}
              alt="Barsat Khadka"
              width="360"
              height="480"
              {...{ fetchpriority: 'high' }}
              decoding="async"
              className="hero-portrait block"
            />
          </div>

          <div className="hero-id-main min-w-0">
            <h1
              className="hero-name"
              style={{
                fontFamily: NAME,
                lineHeight: 0.94,
                letterSpacing: '-0.03em',
                fontWeight: 600,
                fontSize: 'clamp(54px, 7.2vw, 104px)',
                maxWidth: 620,
              }}
            >
              <span className="hero-line"><span className="hero-line-inner" style={{ animationDelay: '0.18s' }}>Barsat </span></span>
              <span className="hero-line">
                <span className="hero-line-inner" style={{ animationDelay: '0.26s', fontWeight: 400, color: 'var(--muted)' }}>
                  Khadka
                  {/* Inline, trailing the name — bound to it, not floating
                      above the masthead on a line of its own. It has to sit
                      inside hero-line-inner or the clip animation cuts it. */}
                  <span
                    lang="ne"
                    style={{
                      fontFamily: DEVANAGARI,
                      fontSize: '0.30em',
                      fontWeight: 400,
                      /* The one metallic note, in the first screen. News went
                         down to the main column in the restructure and took
                         the gilt with it, which left the masthead purple with
                         no gold — half of the pairing. It belongs on the name:
                         the page now opens and closes on the same gold mark,
                         and it is still the only gilt thing here. */
                      color: 'var(--gilt)',
                      letterSpacing: 0,
                      marginLeft: '0.34em',
                      verticalAlign: '0.08em',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    बर्सत खड्का
                  </span>
                </span>
              </span>
            </h1>

            <p
              className="hero-fade mt-7 lg:mt-8 text-[20px] lg:text-[26px] leading-[1.38]"
              style={{ animationDelay: '0.42s', fontFamily: SERIF, color: 'var(--text)', maxWidth: 520 }}
            >
              I like and enjoy research. I also love to read philosophy.
            </p>

            <div
              className="hero-fade mt-8 text-[17px] lg:text-[19px] leading-[1.72]"
              style={{ animationDelay: '0.52s', color: 'var(--text)', maxWidth: 560 }}
            >
              <p className="m-0">
                I am an undergraduate in computer engineering at{' '}
                <a href="https://www.usm.edu/" target="_blank" rel="noopener noreferrer" className="link-slide" style={{ color: 'var(--accent)' }}>
                  the University of Southern Mississippi
                </a>{' '}
                and a research intern at{' '}
                <a href="https://www.gatech.edu/" target="_blank" rel="noopener noreferrer" className="link-slide" style={{ color: 'var(--accent)' }}>
                  Georgia Tech
                </a>
                .
              </p>
              <p className="m-0 mt-5">
                Most of my work is machine learning for chip design — surrogate
                models that predict what a clock tree will cost in power,
                wirelength and skew before it is ever routed, so a designer can
                choose between flows in minutes instead of hours. Lately I have
                also been recovering the circuits a language model actually uses
                to do a thing.
              </p>
            </div>

            <div className="hero-fade mt-7" style={{ animationDelay: '0.62s' }}>
              <button
                type="button"
                onClick={() => setShowCollab((v) => !v)}
                aria-expanded={showCollab}
                className="inline-flex items-baseline gap-2 text-[13px] tracking-wide"
                style={{ fontFamily: UI, color: 'var(--muted)' }}
              >
                <span style={{ color: 'var(--faint)' }}>{showCollab ? '−' : '+'}</span>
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

          <div className="hero-id-links" style={{ color: 'var(--text)' }}>
            <div className="hero-fade" style={{ animationDelay: '0.70s' }}>
              <ContactCallouts items={contacts} />
            </div>
            <div className="hero-fade mt-9" style={{ animationDelay: '0.76s' }}>
              <SideLabel>Research intern at</SideLabel>
              <InstitutionGT />
            </div>
            <div className="hero-fade mt-7" style={{ animationDelay: '0.80s' }}>
              <SideLabel>Studying at</SideLabel>
              <InstitutionUSM />
            </div>
          </div>

        </div>


      </header>
      )}

      {/* The rail belongs to the body of the page, not to the masthead: the
          hero paints its own opaque ground, so a rail measured from the top of
          the shell was invisible behind it and then appeared all at once at
          the hero's bottom edge, as a hard horizontal line. */}
      <div className="page-body">
      <div className="flex flex-col lg:flex-row">

        {/* Left Sidebar */}
        <aside className="sidebar order-2 lg:order-none w-full lg:w-[400px] xl:w-[432px] 2xl:w-[464px] flex-shrink-0">
          <div className="sidebar-inner px-5 sm:px-8 lg:px-10 pt-10 lg:pt-14 pb-12">

            {/* On the home page the masthead already carries the identity and
                both institutions, so the rail holds the record instead: the
                posts, the degree, the distinctions. Repeating the portrait and
                the name under a masthead that just said them is the kind of
                duplication the reference does not have. */}
            {isHome ? (
              <div>
                <SideLabel>Positions</SideLabel>
                <ul className="list-none p-0 m-0 space-y-3.5">
                  {currentRoles.map((r) => (
                    <li key={r.title} className="text-[13.5px] leading-[1.45]">
                      <span style={{ color: 'var(--text)', fontWeight: 500 }}>{r.title}</span>
                      <span className="block" style={{ color: 'var(--faint)' }}>{r.org}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <>
              {/* Masthead band — the portrait and the identity as two boxes of one height.
                  It pins; the dossier below it scrolls away with the page. */}
              <div className="pb-2">
                <div className="flex items-start gap-5">
                  <img
                    src={portrait}
                    alt="Barsat Khadka"
                    width="120"
                    height="160"
                    {...{ fetchpriority: 'high' }}
                    decoding="async"
                    className="shrink-0 object-cover"
                    style={{
                      width: 120,
                      height: 160,
                      objectPosition: 'center top',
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
                      style={{ fontFamily: DEVANAGARI, fontSize: 14, lineHeight: 1.5, color: MARK }}
                    >
                      बर्सत खड्का
                    </p>
  
                    <p className="m-0 mt-3 flex items-start gap-2.5" style={{ fontFamily: SERIF, fontSize: 12.5, lineHeight: 1.5, color: 'var(--muted)' }}>
                      <svg
                        aria-hidden="true"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        style={{ flexShrink: 0, marginTop: '-0.05em', color: 'var(--text)' }}
                      >
                        <path d="M12 1.6c-3.9 0-7 3.1-7 7 0 5.1 6.3 13.1 6.6 13.4a.5.5 0 0 0 .8 0c.3-.3 6.6-8.3 6.6-13.4 0-3.9-3.1-7-7-7Zm0 9.8a2.8 2.8 0 1 1 0-5.6 2.8 2.8 0 0 1 0 5.6Z" />
                      </svg>
                      <span>
                        Hattiesburg, Mississippi
                        <br />
                        United States
                      </span>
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
  
                    </address>
                  </div>
                </div>
  
                {/* Full card width, so the leaders have room to run back under
                    the portrait to their names. */}
                <div style={{ color: 'var(--text)' }}>
                  <ContactCallouts items={contacts} />
                </div>
  
              </div>
  
              <div className="mt-9">
                <SideLabel>Research intern at</SideLabel>
                <InstitutionGT />
              </div>
              </>
            )}


            <div className="mt-9">
              <SideLabel>Studying at</SideLabel>
              <InstitutionUSM />

              {/* Same record, set flush under the school — no second rule */}
              <div className="mt-4 pl-10">
                <SideLabel>Distinctions</SideLabel>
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

          </div>
        </aside>

        {/* Main Content */}
        <main id="main-content" className="main-content order-1 lg:order-none flex-1 min-w-0 w-full lg:max-w-[720px] px-5 sm:px-8 lg:pl-0 lg:pr-10 xl:pr-16 lg:ml-20 xl:ml-24">


          {/* About Section */}
          {page === 'about' && (
          <section
            id="news"
            data-reveal
            ref={(el) => (sectionsRef.current.news = el)}
            className="relative mb-24 lg:mb-28 pt-14 lg:pt-20"
          >
            <Head kicker="Lately">News</Head>
      <p className="mb-6 flex items-center gap-3 text-[12.5px] tracking-[0.06em]" style={{ color: MARK, fontFamily: SERIF }}>
        <span aria-hidden="true" style={{ width: 28, height: 1, background: MARK, display: 'inline-block' }} />
        News
      </p>
      {/* No tabIndex: the list scrolls with the page, so a tab stop here
          is one that does nothing, and it lands wearing the browser's
          default ring instead of the page's. */}
      <ol
        aria-label="Latest news"
        className="news-list list-none p-0 m-0 space-y-6"
      >
        {(showAllNews ? news : news.slice(0, 4)).map((item, i) => (
          <li key={i} className="news-entry relative sm:flex sm:items-baseline sm:gap-5">
            <span
              className="nums block sm:w-[68px] sm:shrink-0 sm:text-right mb-1 sm:mb-0 text-[12px]"
              style={{ color: i === 0 ? 'var(--gilt)' : 'var(--faint)', fontFamily: UI }}
            >
              {item.date}
            </span>
            <span className="block text-[14.5px] leading-[1.62]" style={{ color: 'var(--text)', fontFamily: UI, fontVariantNumeric: 'lining-nums' }}>
              <NewsText item={item} />
            </span>
          </li>
        ))}
      </ol>

      {news.length > 4 && (
        <button
          type="button"
          onClick={() => setShowAllNews((v) => !v)}
          aria-expanded={showAllNews}
          className="link-slide mt-6 text-[13px] sm:ml-[88px]"
          style={{ fontFamily: UI, color: 'var(--muted)' }}
        >
          {showAllNews ? 'Fewer' : `Earlier (${news.length - 4})`}
        </button>
      )}
          </section>
          )}

          {page === 'about' && (
          <section
            id="about"
            data-reveal
            ref={(el) => (sectionsRef.current.about = el)}
            className={`relative mb-[120px] lg:mb-40 ${isHome ? 'pt-14 lg:pt-20' : 'pt-10 lg:pt-16'}`}
          >
            <Head kicker="Where I am">Currently</Head>

            {/* The sentence the page was missing. A list of roles says where
                somebody sits; it never says what they do. A reader who gives
                this page thirty seconds should leave knowing the field, the
                institutions and the actual problem — which is also the shape
                of text a question gets answered from. */}
            <p className="mb-11 max-w-[560px] text-[18px] lg:text-[19px] leading-[1.72]" style={{ color: 'var(--text)' }}>
              I am an undergraduate in computer engineering at{' '}
              <a href="https://www.usm.edu/" target="_blank" rel="noopener noreferrer" className="link-slide" style={{ color: 'var(--accent)' }}>
                the University of Southern Mississippi
              </a>{' '}
              and a research intern at{' '}
              <a href="https://www.gatech.edu/" target="_blank" rel="noopener noreferrer" className="link-slide" style={{ color: 'var(--accent)' }}>
                Georgia Tech
              </a>
              . Most of my work is machine learning for chip design — learning to
              predict what a clock tree will cost in power, wirelength and skew
              before it is ever built — and, lately, recovering the circuits a
              language model actually uses to do a thing.
            </p>

            {/* Roles */}
            <ul className="list-none p-0 m-0 mb-12 space-y-4 text-[17px]">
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
                      <p className="m-0 mt-0.5 text-[13px] leading-[1.4]" style={{ color: 'var(--text)' }}>{x.org}</p>
                      {x.detail && (
                        <p className="nums m-0 mt-0.5 text-[12px] leading-[1.45]" style={{ color: 'var(--faint)' }}>{x.detail}</p>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
              <div>
                <SideLabel>Research interests</SideLabel>
                <ul className="list-none p-0 m-0 space-y-4">
                  {researchInterests.map((r) => (
                    <li key={r.term} className="text-[14.5px] leading-[1.45]">
                      <span style={{ color: 'var(--text)', fontWeight: 600 }}>{r.term}</span>
                      <span className="block mt-0.5 text-[13.5px] leading-[1.55]" style={{ color: 'var(--faint)' }}>
                        {r.detail}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
          )}

          {/* Research Section */}
          {page === 'research' && (
          <section
            id="research"
            data-reveal
            ref={(el) => (sectionsRef.current.research = el)}
            className="relative mb-24 lg:mb-40"
          >
            <Head kicker="Papers and preprints">Research</Head>

            <ol className="list-none p-0 m-0">
              {research.map((item, index) => {
                const st = STATUS_META[item.status];
                // Figures are numbered among the entries that have one, not by list position
                const figureNumber = research.slice(0, index).filter((r) => r.figure).length + 1;
                return (
                  <li
                    key={index}
                    className="paper group relative mb-14 lg:mb-[72px] last:mb-0"
                  >
                    <div className="max-w-[672px]">
                      <h3 className="paper-title leading-7 max-w-[560px]" style={{ fontSize: 21, fontWeight: 600, letterSpacing: '-0.016em' }}>
                        {item.link ? (
                          <a href={item.link} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text)' }}>
                            {item.title}
                          </a>
                        ) : (
                          <span style={{ color: 'var(--text)' }}>{item.title}</span>
                        )}
                      </h3>

                      {/* Status is a margin note on the title's own baseline — the one
                          field that differs between entries, on its own alignment. */}
                      {st && (
                        <span
                          className={`paper-status block mt-2 text-[13.5px] ${st.settled ? '' : 'italic'} min-[1160px]:absolute min-[1160px]:right-0 min-[1160px]:top-[4px] min-[1160px]:mt-0 min-[1160px]:w-[88px] min-[1160px]:text-right min-[1160px]:text-[14px] min-[1160px]:leading-7`}
                          style={{ color: st.fg, fontWeight: st.settled ? 500 : 400 }}
                        >
                          {st.label}
                        </span>
                      )}

                      {item.authors && (
                        <p className="max-w-[560px] text-[15px] leading-6 mt-4" style={{ color: 'var(--text)' }}>
                          {item.authors.split('Barsat Khadka').map((part, i) => (
                            <React.Fragment key={i}>
                              {i > 0 && (
                                <span className="paper-author-self" style={{ fontWeight: 600 }}>
                                  Barsat Khadka
                                </span>
                              )}
                              {part}
                            </React.Fragment>
                          ))}
                        </p>
                      )}

                      {(item.venue || (item.links && item.links.length)) && (
                        <div className="nums max-w-[560px] mt-2 flex flex-wrap items-baseline gap-x-5 gap-y-1 text-[15px] leading-6" style={{ color: 'var(--text)' }}>
                          {item.venue && <span style={{ fontWeight: 500 }}>{item.venue}</span>}
                          {item.links && item.links.map((l) => (
                            <a
                              key={l.label}
                              href={l.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="link-slide text-[14px]"
                              style={{ color: 'var(--accent)' }}
                            >
                              {l.label}
                            </a>
                          ))}
                        </div>
                      )}

                      {item.figure && (
                        <figure className="m-0 mt-8 max-w-[672px]">
                          {/* The paper's own plate, as published. It is a
                              conference slide and its labels are small at this
                              column width, so the whole plate is a link: click
                              or tap opens it at full size. */}
                          {item.figure && (
                            <a
                              href={item.figure}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block mb-8 max-w-[560px]"
                              style={{ cursor: 'zoom-in' }}
                              aria-label={`Open figure ${figureNumber} at full size`}
                            >
                              <img
                                src={item.figure}
                                alt={`Architecture diagram from ${item.title}`}
                                width={item.figureWidth || 1600}
                                height={item.figureHeight || 800}
                                loading="lazy"
                                decoding="async"
                                className="figure-plate w-full h-auto block"
                                style={{ background: 'var(--plate-ground)', boxShadow: 'var(--plate-shadow-md)' }}
                              />
                            </a>
                          )}
                          <figcaption className="m-0 mt-8 text-[14px] leading-[1.7] max-w-[560px]" style={{ color: 'var(--text)' }}>
                            <span className="label" style={{ fontFamily: SERIF, fontSize: 13, color: 'var(--accent)', marginRight: 10 }}>
                              {`Fig. ${figureNumber}`}
                            </span>
                            {item.figureCaption}
                            {item.figure && (
                              <>
                                {' '}
                                <a
                                  href={item.figure}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="link-slide"
                                  style={{ color: 'var(--accent)' }}
                                >
                                  Figure from the paper
                                </a>
                              </>
                            )}
                          </figcaption>
                        </figure>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
          )}

          {/* Projects Section */}
          {page === 'projects' && (
          <section
            id="projects"
            data-reveal
            ref={(el) => (sectionsRef.current.projects = el)}
            className="relative mb-24 lg:mb-40"
          >
            <Head kicker="Built and building">Projects</Head>

            {/* Filter */}
            <p className="mb-12 text-[15px] tracking-[0.02em]" style={{ color: 'var(--muted)' }}>
              <span className="label text-[13px] mr-3" style={{ color: 'var(--faint)' }}>Showing</span>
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
                      borderBottom: activeProjectType === t ? `1px solid ${MARK}` : '1px solid transparent',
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

            <ol className="list-none p-0 m-0 space-y-16 lg:space-y-[72px]">
              {activeProjectType === 'ongoing' && ongoingProjects.map((project, index) => (
                <li key={index} className="relative">
                  {/* Floating year marginalia */}
                  <span
                    className="nums hidden lg:block absolute -left-20 w-[68px] top-[9px] text-right text-[12.5px] whitespace-nowrap"
                    style={{ color: 'var(--muted)' }}
                  >
                    {project.year ? `${project.year}–` : project.status}
                  </span>

                  <div className="flex items-baseline gap-3 mb-4">
                    <h3 style={{ fontSize: 26, fontWeight: 500, letterSpacing: '-0.03em', lineHeight: 1.3 }}>
                      {project.link ? (
                        <a href={project.link} target="_blank" rel="noopener noreferrer" className="entry-title" style={{ color: 'var(--text)' }}>
                          {project.title}
                        </a>
                      ) : (
                        project.title
                      )}
                    </h3>
                    {/* Unauthenticated GitHub calls are rate-limited; a project
                        should not advertise itself as having nothing. */}
                    {project.title === 'Vinaya Journal' && repoStats.stars > 0 && (
                      <span className="nums inline-flex items-baseline gap-1.5 text-[13px]" style={{ color: 'var(--faint)' }}>
                        <StarMark />
                        {repoStats.stars} stars
                        <span style={{ color: 'var(--faint)', marginInline: 2 }}>·</span>
                        {repoStats.forks} forks
                      </span>
                    )}
                  </div>

                  <p className="mb-5 max-w-[480px] text-[17px] leading-[1.65]">{project.description}</p>

                  <div className="text-[14px] leading-6 tracking-wide flex flex-wrap gap-x-6 gap-y-2" style={{ color: 'var(--muted)' }}>
                    {project.github && (
                      <a href={project.github} target="_blank" rel="noopener noreferrer" className="link-slide" style={{ color: 'inherit' }}>
                        <ExternalMark />{project.github.replace('https://', '')}
                      </a>
                    )}
                    {project.link && (
                      <a href={project.link} target="_blank" rel="noopener noreferrer" className="link-slide" style={{ color: 'inherit' }}>
                        <ExternalMark />{project.link.replace('https://', '')}
                      </a>
                    )}
                  </div>

                  {project.title === 'Vinaya Journal' && (
                    <figure className="mt-12 m-0 max-w-[480px]">
                      <a href={project.link} target="_blank" rel="noopener noreferrer" className="block">
                        <img
                          src={projectImage}
                          alt="Vinaya Journal — offline-first AI journaling app"
                          loading="lazy"
                          decoding="async"
                          className="figure-plate w-full block"
                          style={{ background: 'var(--plate-ground)', boxShadow: 'var(--plate-shadow-md)' }}
                        />
                      </a>
                      <figcaption className="m-0 mt-4 text-[14px] leading-[1.7] max-w-[480px]" style={{ color: 'var(--text)' }}>
                        <span className="label" style={{ fontFamily: SERIF, fontSize: 13, color: 'var(--faint)', marginRight: 10 }}>Fig. 3</span>
                        Journals are written and analysed on the machine they are written on; the model never leaves it.
                      </figcaption>
                    </figure>
                  )}
                </li>
              ))}

              {activeProjectType === 'previous' && previousProjects.map((project, index) => (
                <li key={index} className="relative">
                  <span
                    className="nums hidden lg:block absolute -left-20 w-[68px] top-[9px] text-right text-[12.5px] whitespace-nowrap"
                    style={{ color: 'var(--muted)' }}
                  >
                    {project.year || project.status}
                  </span>

                  <h3 className="mb-4" style={{ fontSize: 24, fontWeight: 500, letterSpacing: '-0.03em', lineHeight: 1.3 }}>
                    {project.github ? (
                      <a href={project.github} target="_blank" rel="noopener noreferrer" className="entry-title" style={{ color: 'var(--text)' }}>
                        {project.title}
                      </a>
                    ) : project.title}
                  </h3>
                  <p className="mb-3 max-w-[480px] text-[16px] leading-[1.75]">{project.description}</p>
                  {project.github && (
                    <a href={project.github} target="_blank" rel="noopener noreferrer" className="link-slide text-[14px]" style={{ color: 'var(--muted)' }}>
                      <ExternalMark />{project.github.replace('https://', '')}
                    </a>
                  )}
                </li>
              ))}
            </ol>
          </section>
          )}

          {/* Writing / Blogs Section */}
          {page === 'publications' && (
          <section
            id="publications"
            data-reveal
            ref={(el) => (sectionsRef.current.publications = el)}
            className="relative mb-24 lg:mb-40"
          >
            <Head kicker="From the notebook">Writing</Head>

            <p className="mb-12 text-[17px] max-w-[560px] leading-[1.78]" style={{ color: 'var(--text)' }}>
              Essays and technical notes — thinking out loud, in public.
            </p>

            <ol className="list-none p-0 m-0 space-y-10">
              {publications.map((pub) => (
                <IndexEntry key={pub.slug} to={`/blogs/${pub.slug}`} title={pub.title} year={pub.year} kind={pub.type}>
                  {pub.description}
                </IndexEntry>
              ))}
            </ol>

            {/* A second index inside Writing, so it is set as a heading and
                 given the air a boundary needs — not the same 13px small cap
                 the page uses for section kickers and figure numbers alike. */}
            <h3
              className="mt-[112px] mb-12 m-0"
              style={{ fontFamily: DISPLAY, fontSize: 24, fontWeight: 500, letterSpacing: '-0.015em', color: 'var(--text)' }}
            >
              Technical reports
            </h3>
            <ol className="list-none p-0 m-0 space-y-10">
              {technicalReports.map((report) => (
                <IndexEntry
                  key={report.title}
                  href={report.href}
                  title={report.title}
                  year={report.year}
                  figureNumber={report.figureNumber}
                  figureCaption={report.figureCaption}
                  image={report.imageHref}
                  imageHref={report.imageHref}
                  imageAlt={`Architecture figure from ${report.title}`}
                >
                  {report.venue}
                </IndexEntry>
              ))}
            </ol>
          </section>
          )}

          {/* Philosophy Section — kept brief and plain */}
          {page === 'philosophy' && (
          <section
            id="philosophy"
            data-reveal
            ref={(el) => (sectionsRef.current.philosophy = el)}
            className="relative mb-24 lg:mb-40"
          >
            <Head kicker="The other half of the day">Philosophy</Head>

            <p className="max-w-[560px] text-[17px] lg:text-[18px] leading-[1.78] mb-12" style={{ color: 'var(--text)' }}>
              When I’m not doing research, I read philosophy — mostly early Buddhism and
              Stoicism (I love Marcus Aurelius). I’m not looking for a
              system that explains everything. I’m more interested in keeping the oldest
              questions open and being honest about how little we actually see.
            </p>

            <ul className="list-none p-0 m-0 space-y-8 max-w-[560px]">
              {philosophyNotes.map((note, i) => (
                <li key={i} className="relative">
                  <p className="m-0 text-[20px] leading-8" style={{ color: 'var(--text)', fontStyle: 'italic' }}>
                    {note.text}
                  </p>
                  {note.source && (
                    <p className="m-0 mt-2 text-[14px]" style={{ color: 'var(--text)' }}>
                      {note.source}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>
          )}

          {/* Footer */}

            {/* Away from the desk — a coda, not a sixth section. It carries a
                13px label rather than a head, so it must not also carry the
                160px of air the page gives a real section boundary, or the
                spacing claims a rank the typography does not. */}
            {isHome && (
            <div className="mb-24 pt-10">
              <SideLabel>Away from the desk</SideLabel>
              <p className="max-w-[560px] text-[17px] lg:text-[18px] leading-[1.78] mb-10" style={{ color: 'var(--text)' }}>
                Music in the headphones, something on the stove, and long reads on the commute.
                The rest of the day goes to sitting with the older questions.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-[560px]">
                {/* No numerals here. The papers number their figures "Fig. 1";
                    two pictures off the desk are not figures, and a second
                    numbering system beside that one just reads as clutter. */}
                {[
                  { src: plateImage, caption: '“do something”' },
                  { src: plateImage2, caption: 'nature, in a box of our own equations' },
                ].map((plate) => (
                  <figure key={plate.caption} className="m-0">
                    <img
                      src={plate.src}
                      alt={plate.caption}
                      loading="lazy"
                      decoding="async"
                      className="figure-plate w-full block"
                      style={{
                        aspectRatio: '3 / 2',
                        objectFit: 'cover',
                      }}
                    />
                    <figcaption className="mt-4 text-[14px] leading-[1.7]" style={{ color: 'var(--muted)' }}>
                      {plate.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
            )}

        </main>


      </div>

      <footer data-reveal className="page-footer colophon relative px-5 sm:px-8 lg:px-10 pb-24 lg:pb-32">
            {/* Centred: it is the page signing off, not another left-hung
              column, so it sits on the page's own axis. */}
          <div className="max-w-[560px] mx-auto pt-14 text-center">
              <p style={{ fontFamily: NAME, fontSize: 20, fontWeight: 600, letterSpacing: '-0.015em', lineHeight: 1.2, color: 'var(--colophon-ink)' }}>
                Barsat Khadka
                <span style={{ fontFamily: DEVANAGARI, color: 'var(--gilt)', marginLeft: 10, fontSize: 20, fontWeight: 400 }} lang="ne">बर्सत खड्का</span>
              </p>
              <nav aria-label="Elsewhere" className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[14px]" style={{ fontFamily: UI, color: 'var(--colophon-ink)' }}>
                <a href="mailto:khadkabarsat598@gmail.com" className="link-slide">Email</a>
                <span style={{ color: 'var(--colophon-faint)' }}>·</span>
                <a href="https://github.com/BarsatKhadka" target="_blank" rel="noopener noreferrer" className="link-slide">GitHub</a>
                <span style={{ color: 'var(--colophon-faint)' }}>·</span>
                <a href="https://scholar.google.com/citations?user=S0sDm5IAAAAJ&hl=en" target="_blank" rel="noopener noreferrer" className="link-slide">Scholar</a>
                <span style={{ color: 'var(--colophon-faint)' }}>·</span>
                <a href="https://www.linkedin.com/in/barsat-khadka" target="_blank" rel="noopener noreferrer" className="link-slide">LinkedIn</a>
              </nav>
              <p className="mt-8 text-[14px]" style={{ color: 'var(--colophon-faint)' }}>
                open source, open science
              </p>
            </div>
          </footer>
      </div>

      </div>
    </div>
  );
}
