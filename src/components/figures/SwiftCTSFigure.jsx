/* eslint-disable react/prop-types */

// The SwiftCTS pipeline, redrawn in the page's ink. The source figure is a
// slide: six saturated colours and labels that fall to 3px once the plate is
// set in a reading column. This carries the same chain at the column's own
// width, so it can actually be read, and the original stays one click away.
export default function SwiftCTSFigure({ title = 'The SwiftCTS pipeline' }) {
  // Four stages, sized so the longest label clears the column at 15px and the
  // last one ends inside the viewBox rather than running off it.
  const stages = [
    { x: 0, w: 112, label: 'Placement data', sub: ['DEF · SAIF', 'timing paths'] },
    { x: 162, w: 128, label: 'Surrogate model', sub: ['power · wirelength', 'skew'] },
    { x: 340, w: 134, label: 'K-shot calibration', sub: ['once per design'] },
    { x: 524, w: 148, label: 'NSGA-II search', sub: ['Pareto front, verified', 'in OpenROAD'], flat: 'Pareto front, verified in OpenROAD' },
  ];

  return (
    <>
    {/* A diagram scaled to a phone sets its labels at 7px; the same chain
        reads better stacked, in the page's own type. */}
    <ol className="sm:hidden list-none p-0 m-0 space-y-4">
      {stages.map((st, i) => (
        <li key={st.label}>
          <p className="m-0 text-[16px] leading-6" style={{ fontWeight: 500 }}>
            {i > 0 && <span aria-hidden="true" style={{ color: 'var(--faint)', marginRight: 8 }}>↓</span>}
            {st.label}
          </p>
          <p className="m-0 text-[14px] leading-6" style={{ color: 'var(--faint)' }}>{st.flat || st.sub.join(' · ')}</p>
        </li>
      ))}
      <li>
        <p className="m-0 text-[14px] leading-6" style={{ color: 'var(--faint)' }}>
          The search feeds knob-derived features back to the model.
        </p>
      </li>
    </ol>
    <svg
      className="hidden sm:block"
      viewBox="0 0 672 174"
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
        {stages.map((s, i) => (
          <g key={s.label}>
            {/* Each stage is a rule under its name, not a box: a drawn box in a
                reading column reads as a UI control. */}
            <rect x={s.x} y="52" width={s.w} height="1" fill="var(--text)" opacity="0.28" />
            <text x={s.x} y="44" fontSize="15" fontWeight="500">{s.label}</text>
            {s.sub.map((line, j) => (
              <text key={line} x={s.x} y={72 + j * 17} fontSize="13" fill="var(--faint)">
                {line}
              </text>
            ))}
            {i < stages.length - 1 && (
              <g stroke="var(--text)" strokeOpacity="0.5" strokeWidth="1" fill="none">
                <path d={`M${s.x + s.w + 10} 40 h18`} />
                <path d={`M${s.x + s.w + 23} 36 l5 4 -5 4`} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </g>
        ))}

        {/* The loop is the claim of the paper: the search feeds knob-derived
            features back into the model it is searching against. */}
        <g stroke="var(--text)" strokeOpacity="0.45" strokeWidth="1" fill="none" strokeDasharray="3 3">
          <path d="M580 96 v36 H228 v-34" />
        </g>
        <path d="M224 102 l4 -6 4 6" fill="none" stroke="var(--text)" strokeOpacity="0.45" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
        <text x="330" y="152" fontSize="13" fontStyle="italic" fill="var(--faint)">knob-derived features</text>
      </g>
    </svg>
    </>
  );
}
