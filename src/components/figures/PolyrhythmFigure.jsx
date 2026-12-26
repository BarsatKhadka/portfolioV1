/* eslint-disable react/prop-types */

// POLYRHYTHM, redrawn in the page's ink. The source figure is a four-quadrant
// slide; what it is really claiming is this: four contexts share one issue
// stage and one time reference, each holds its own queue of deadlines, and
// every head is compared against the same tick — so two contexts can fire on
// the same edge without either one drifting.
export default function PolyrhythmFigure({ title = 'The POLYRHYTHM architecture' }) {
  const contexts = [
    { id: 'T0', queue: ['132', '128', '124', '120'], due: true },
    { id: 'T1', queue: ['136', '132', '128', '124'], due: false },
    { id: 'T2', queue: ['144', '136', '128', '120'], due: true },
    { id: 'T3', queue: ['140', '136', '132', '128'], due: false },
  ];

  const rowY = (i) => 76 + i * 30;

  return (
    <>
      {/* Stacked on a phone, where a five-column figure sets at 7px */}
      <ol className="sm:hidden list-none p-0 m-0 space-y-4">
        <li>
          <p className="m-0 text-[16px] leading-6" style={{ fontWeight: 500 }}>One issue stage, four contexts</p>
          <p className="m-0 text-[14px] leading-6" style={{ color: 'var(--faint)' }}>round-robin fetch, decode, issue</p>
        </li>
        <li>
          <p className="m-0 text-[16px] leading-6" style={{ fontWeight: 500 }}>One 32-bit counter at 50 MHz</p>
          <p className="m-0 text-[14px] leading-6" style={{ color: 'var(--faint)' }}>every queue head is compared against the same tick</p>
        </li>
        <li>
          <p className="m-0 text-[16px] leading-6" style={{ fontWeight: 500 }}>Four deadline queues</p>
          <p className="m-0 text-[14px] leading-6" style={{ color: 'var(--faint)' }}>T0 and T2 both hold 120, so both fire on that edge; T1 and T3 wait</p>
        </li>
        <li>
          <p className="m-0 text-[14px] leading-6" style={{ color: 'var(--faint)' }}>
            Disjoint pin masks, so concurrent contexts never contend.
          </p>
        </li>
      </ol>

      <svg
        className="hidden sm:block"
        viewBox="0 0 672 212"
        width="100%"
        role="img"
        aria-label={title}
        style={{ height: 'auto', overflow: 'visible' }}
      >
        <g
          fill="var(--text)"
          fontFamily="'Source Serif 4', Georgia, serif"
          style={{ fontVariantNumeric: 'lining-nums tabular-nums' }}
        >
          <text x="0" y="16" fontSize="15" fontWeight="500">One issue stage</text>
          <text x="0" y="36" fontSize="13" fill="var(--faint)">round-robin</text>

          <text x="158" y="16" fontSize="15" fontWeight="500">Deadline queues</text>
          <text x="158" y="36" fontSize="13" fill="var(--faint)">four slots each, head last</text>

          <text x="470" y="16" fontSize="15" fontWeight="500">At tick</text>
          <text x="524" y="16" fontSize="15" fontWeight="600">120</text>
          <text x="470" y="36" fontSize="13" fill="var(--faint)">one 32-bit counter, 50 MHz</text>

          <rect x="0" y="50" width="672" height="1" fill="var(--text)" opacity="0.28" />

          {contexts.map((c, i) => (
            <g key={c.id}>
              <text x="0" y={rowY(i)} fontSize="14">{c.id}</text>
              {c.queue.map((v, j) => {
                const head = j === c.queue.length - 1;
                return (
                  <text
                    key={v + j}
                    x={158 + j * 56}
                    y={rowY(i)}
                    fontSize="14"
                    fill="var(--text)"
                    fontWeight={head && c.due ? 600 : 400}
                    opacity={head ? 1 : 0.4}
                  >
                    {v}
                  </text>
                );
              })}
              <text
                x="470"
                y={rowY(i)}
                fontSize="14"
                fontWeight={c.due ? 600 : 400}
                fontStyle={c.due ? 'normal' : 'italic'}
                fill={c.due ? 'var(--text)' : 'var(--faint)'}
              >
                {c.due ? 'fires' : 'waits'}
              </text>
              {c.due && (
                <g stroke="var(--text)" strokeOpacity="0.45" strokeWidth="1" fill="none">
                  <path d={`M530 ${rowY(i) - 4} h22`} />
                  <path d={`M547 ${rowY(i) - 8} l5 4 -5 4`} strokeLinecap="round" strokeLinejoin="round" />
                </g>
              )}
              {c.due && (
                <text x="562" y={rowY(i)} fontSize="13" fill="var(--text)">
                  pin {c.id === 'T0' ? '0' : '2'}
                </text>
              )}
            </g>
          ))}

          <text x="0" y="206" fontSize="13" fill="var(--faint)">
            Two contexts share the edge; their pin masks are disjoint, so neither waits on the other.
          </text>
        </g>
      </svg>
    </>
  );
}
