/* eslint-disable react/prop-types */

// MechRL's loop, on the same single-axis grammar as Fig. 1: one baseline, one
// reading direction, and the cycle drawn below the line it belongs to. The
// source figure is a slide whose node-graph detail disappears at any size a
// reading column can hold; what matters is the loop and what comes out of it.
export default function MechRLFigure({ title = 'The MechRL loop' }) {
  const stages = [
    { x: 0, w: 110, label: 'GPT-2 small', sub: ['≈3k-node graph'] },
    { x: 158, w: 150, label: 'One pruning policy', sub: ['πθ, shared across tasks'] },
    { x: 356, w: 124, label: 'A faithful circuit', sub: ['one per behaviour'] },
    { x: 528, w: 144, label: 'Twelve behaviours', sub: ['three families,', 'plus held-out'], flat: 'three families, plus held-out' },
  ];

  return (
    <>
      {/* Stacked on a phone, where a four-column figure sets at 7px */}
      <ol className="sm:hidden list-none p-0 m-0 space-y-4">
        {stages.map((st, i) => (
          <li key={st.label}>
            <p className="m-0 text-[16px] leading-6" style={{ fontWeight: 500 }}>
              {i > 0 && <span aria-hidden="true" style={{ color: 'var(--faint)', marginRight: 8 }}>↓</span>}
              {st.label}
            </p>
            <p className="m-0 text-[14px] leading-6" style={{ color: 'var(--faint)' }}>{st.flat || st.sub.join(' ')}</p>
          </li>
        ))}
        <li>
          <p className="m-0 text-[14px] leading-6" style={{ color: 'var(--faint)' }}>
            Each cut edge earns a faithfulness reward, which trains the policy.
          </p>
        </li>
      </ol>

      <svg
        className="hidden sm:block"
        viewBox="0 0 672 170"
        width="100%"
        role="img"
        aria-label={title}
        style={{ height: 'auto', overflow: 'visible' }}
      >
        <g
          fill="var(--text)"
          fontFamily="'Source Serif 4', Georgia, serif"
          style={{ fontVariantNumeric: 'lining-nums' }}
        >
          {stages.map((st, i) => (
            <g key={st.label}>
              <rect x={st.x} y="52" width={st.w} height="1" fill="var(--text)" opacity="0.28" />
              <text x={st.x} y="44" fontSize="15" fontWeight="500">{st.label}</text>
              {st.sub.map((line, j) => (
                <text key={line} x={st.x} y={72 + j * 17} fontSize="13" fill="var(--faint)">{line}</text>
              ))}
              {i < stages.length - 1 && (
                <g stroke="var(--text)" strokeOpacity="0.5" strokeWidth="1" fill="none">
                  <path d={`M${st.x + st.w + 14} 40 h18`} />
                  <path d={`M${st.x + st.w + 27} 36 l5 4 -5 4`} strokeLinecap="round" strokeLinejoin="round" />
                </g>
              )}
            </g>
          ))}

          {/* The loop: the reward returns from the circuit to the policy */}
          <g stroke="var(--text)" strokeOpacity="0.32" strokeWidth="1" fill="none" strokeDasharray="2 4">
            <path d="M412 104 v30 H222 v-28" />
          </g>
          <path d="M218 110 l4 -6 4 6" fill="none" stroke="var(--text)" strokeOpacity="0.32" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
          <text x="246" y="152" fontSize="13" fontStyle="italic" fill="var(--faint)">faithfulness reward trains the policy</text>
        </g>
      </svg>
    </>
  );
}
