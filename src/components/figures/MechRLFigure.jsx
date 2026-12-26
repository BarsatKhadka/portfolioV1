/* eslint-disable react/prop-types */

// MechRL's loop, redrawn in the page's ink. The source figure is a slide whose
// node-graph detail disappears at any size a reading column can hold; what
// matters is the cycle and what comes out of it. Four columns, no crossings.
export default function MechRLFigure({ title = 'The MechRL loop' }) {
  const behaviours = ['Gendered pronoun', 'Subject–verb', 'Country–capital', 'Syllogism', 'Acronyms', 'Multiple choice'];
  const nodes = [[14, 44], [50, 22], [92, 36], [44, 66], [84, 86], [124, 60]];

  const steps = [
    { label: 'GPT-2 small', sub: '≈3k-node computation graph' },
    { label: 'One pruning policy', sub: 'πθ, shared across tasks' },
    { label: 'A faithful circuit', sub: 'frozen policy, one per behaviour' },
    { label: 'Twelve behaviours', sub: 'three families, plus held-out' },
  ];

  return (
    <>
    {/* Stacked on a phone, where a four-column diagram would set at 7px */}
    <ol className="sm:hidden list-none p-0 m-0 space-y-4">
      {steps.map((st, i) => (
        <li key={st.label}>
          <p className="m-0 text-[16px] leading-6" style={{ fontWeight: 500 }}>
            {i > 0 && <span aria-hidden="true" style={{ color: 'var(--faint)', marginRight: 8 }}>↓</span>}
            {st.label}
          </p>
          <p className="m-0 text-[14px] leading-6" style={{ color: 'var(--faint)' }}>{st.sub}</p>
        </li>
      ))}
      <li>
        <p className="m-0 text-[14px] leading-6" style={{ color: 'var(--accent-2)' }}>
          Cutting an edge earns a faithfulness reward, which trains the policy.
        </p>
      </li>
    </ol>
    <svg
      className="hidden sm:block"
      viewBox="0 0 672 212"
      width="100%"
      role="img"
      aria-label={title}
      style={{ display: 'block', height: 'auto', overflow: 'visible' }}
    >
      <g
        fill="var(--text)"
        fontFamily="'Source Serif 4', Georgia, serif"
        style={{ fontVariantNumeric: 'lining-nums' }}
      >
        {/* The graph being pruned */}
        <g stroke="var(--text)" strokeOpacity="0.3" strokeWidth="1" fill="none">
          <path d="M14 44 L50 22 M50 22 L92 36 M14 44 L44 66 M44 66 L92 36 M44 66 L84 86 M92 36 L124 60 M84 86 L124 60" />
        </g>
        {nodes.map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3.2" fill="var(--text)" opacity="0.5" />
        ))}
        <text x="0" y="120" fontSize="15" fontWeight="500">GPT-2 small</text>
        <text x="0" y="140" fontSize="13" fill="var(--faint)">≈3k-node graph</text>

        <g stroke="var(--text)" strokeOpacity="0.5" strokeWidth="1" fill="none">
          <path d="M146 56 h28" />
          <path d="M169 52 l5 4 -5 4" strokeLinecap="round" strokeLinejoin="round" />
        </g>

        {/* The policy and the cycle it sits in */}
        <rect x="196" y="28" width="150" height="1" fill="var(--text)" opacity="0.28" />
        <text x="196" y="22" fontSize="15" fontWeight="500">One pruning policy</text>
        <text x="196" y="48" fontSize="13" fill="var(--faint)">πθ, shared across tasks</text>

        <g stroke="var(--accent-2)" strokeWidth="1" fill="none">
          <path d="M268 60 v38" />
          <path d="M264 94 l4 6 4 -6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M318 148 v24 H178 v-108" strokeDasharray="3 3" />
          <path d="M174 68 l4 -6 4 6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <text x="278" y="84" fontSize="13" fill="var(--accent-2)">cut an edge</text>
        <text x="196" y="190" fontSize="13" fill="var(--accent-2)">faithfulness reward</text>

        {/* What the frozen policy returns */}
        <rect x="196" y="118" width="132" height="1" fill="var(--text)" opacity="0.28" />
        <text x="196" y="112" fontSize="15" fontWeight="500">A faithful circuit</text>
        <text x="196" y="138" fontSize="13" fill="var(--faint)">frozen policy</text>

        <g stroke="var(--text)" strokeOpacity="0.5" strokeWidth="1" fill="none">
          <path d="M344 108 h28" />
          <path d="M367 104 l5 4 -5 4" strokeLinecap="round" strokeLinejoin="round" />
        </g>

        {/* And what it generalises to */}
        <rect x="398" y="28" width="166" height="1" fill="var(--text)" opacity="0.28" />
        <text x="398" y="22" fontSize="15" fontWeight="500">Twelve behaviours</text>
        <text x="398" y="48" fontSize="13" fill="var(--faint)">three families, plus held-out</text>
        {behaviours.map((b, i) => (
          <g key={b}>
            <circle cx="402" cy={68 + i * 22} r="2.4" fill="var(--text)" opacity="0.45" />
            <text x="414" y={72 + i * 22} fontSize="13">{b}</text>
          </g>
        ))}
      </g>
    </svg>
    </>
  );
}
