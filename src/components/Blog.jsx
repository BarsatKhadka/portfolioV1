import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import { SectionNav } from './Home';

export default function Blog() {
  const { slug } = useParams();

  // Blog content mapping - can be extended for more blogs
  const blogContent = {
    'reverse-engineering-an-asic-from-its-layout': {
      title: 'Reverse-Engineering an ASIC From Its Layout',
      dateline: 'August 2026',
      keywords: 'ASIC, GDSII, netlist extraction, SkyWater PDK, reverse engineering, formal verification, Star Battle',
      summary: 'Recovering a gate-level netlist from a raw GDS, verifying it against known-good references, and solving the Star Battle puzzle hidden in the silicon.',
      content: (
        <div className="text-[17px] lg:text-[18px] leading-[1.78] space-y-7">

          <p className="text-[14px] italic" style={{ color: 'var(--muted)' }}>
            <span className="citation_author">Barsat Khadka</span> · August 2026 · Technical
          </p>

          <p>
            Jane Street published a puzzle: they designed a chip, ran it through a real physical
            design flow, and released only the <strong>GDS</strong> &mdash; the geometry file a
            foundry would use to actually manufacture it. Every human-readable name was stripped
            along the way. Your job is to work out what the chip does and make its{' '}
            <code className="code-inline">success</code> output go high.
          </p>

          <p>
            This is a writeup of how I did that: recovering a netlist from raw polygons, proving
            the recovery was faithful, and then solving the thing that turned out to be hiding
            inside.
          </p>


          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>What you actually get</h2>

          <p>
            One file matters: <code className="code-inline">puzzle.gds</code>. It is
            1.4&nbsp;MB of rectangles &mdash; roughly 50,000 of them &mdash; describing about
            200&nbsp;&times;&nbsp;353&nbsp;&micro;m of silicon in SkyWater’s open 130&nbsp;nm
            process. No module names, no signal names, no comments. Just shapes on layers.
          </p>

          <p>The chip exposes six signals:</p>

          <ul className="list-disc pl-6 space-y-2">
            <li><code className="code-inline">clk</code>, <code className="code-inline">rst_n</code>, <code className="code-inline">enable</code> &mdash; the usual controls</li>
            <li><code className="code-inline">I</code> &mdash; a one-bit serial input</li>
            <li><code className="code-inline">O[7:0]</code> &mdash; an eight-bit output</li>
            <li><code className="code-inline">success</code> &mdash; the &ldquo;you got it&rdquo; flag</li>
          </ul>

          <p>
            So it is a lock. You feed it bits and it decides. There is also a recording of somebody
            entering a wrong answer, and a <code className="code-inline">warmup/</code>{' '}
            directory containing a small practice design <em>with its original source</em> &mdash;
            which turns out to be the most valuable file in the repository.
          </p>


          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>Step 1: A netlist out of geometry</h2>

          <h3 className="text-[20px] lg:text-[22px] leading-[1.3] mt-10 mb-4" style={{ fontWeight: 600, letterSpacing: '-0.012em' }}>The lucky break</h3>

          <p>
            A GDS is hierarchical, and this one kept the names of the <strong>standard cells</strong>{' '}
            &mdash; the pre-made logic bricks the chip is assembled from:
          </p>

          <pre tabIndex={0} role="region" aria-label="Code sample" className="code-block p-5 rounded-sm overflow-x-auto text-[13.5px] leading-[1.6] font-mono">
{`sky130_fd_sc_hd__nand2_2   at (177.10, 92.48)
sky130_fd_sc_hd__dfrtp_2   at ( 26.22, 38.08)
... 726 more`}
          </pre>

          <p>
            That is a real gift. Identifying gates from raw polygons is the part everyone expects to
            be hard, and it was already done. <strong>728 logic cells</strong>, plus 676 well taps
            and 204 decaps that carry no signal and can be dropped.
          </p>

          <p>
            Better still, each cell’s own drawing carries text labels naming its pins &mdash;{' '}
            <code className="code-inline">&quot;A&quot;</code> at (175.005, 90.950), and
            so on. So the entire problem collapses to one question:{' '}
            <strong>which pins are wired together?</strong> That, the flow really did erase.
          </p>

          <h3 className="text-[20px] lg:text-[22px] leading-[1.3] mt-10 mb-4" style={{ fontWeight: 600, letterSpacing: '-0.012em' }}>The geometry problem</h3>

          <p>
            Routing lives on six conductor layers: li1 (local interconnect) and met1 through met5.
            Between adjacent layers sit <em>cuts</em> &mdash; vias &mdash; which are the only places
            two layers connect.
          </p>

          <p>The extraction algorithm is three lines of idea:</p>

          <ol className="list-decimal pl-6 space-y-2">
            <li>Flatten every conductor polygon to top-level coordinates.</li>
            <li>Union-find shapes that <strong>overlap on the same layer</strong>.</li>
            <li>For every via cut, union the shape below it with the shape above it.</li>
          </ol>

          <p>
            Same-layer overlap means connected; different layers mean nothing without a cut. That is
            the entire physics of it. I used <strong>gdstk</strong> to read and flatten the GDS and{' '}
            <strong>shapely</strong> with an STRtree to make the 50,000-shape overlap test fast. It
            runs in about 2.5 seconds.
          </p>

          <p>
            Then, for each cell instance, look up which blob covers each pin label &mdash; and you
            have connectivity.
          </p>

          <h3 className="text-[20px] lg:text-[22px] leading-[1.3] mt-10 mb-4" style={{ fontWeight: 600, letterSpacing: '-0.012em' }}>Did it work?</h3>

          <pre tabIndex={0} role="region" aria-label="Code sample" className="code-block p-5 rounded-sm overflow-x-auto text-[13.5px] leading-[1.6] font-mono">
{`cut li1 ->met1 : 19764/19764 bridged
cut met1->met2 :  6869/6869  bridged
cut met2->met3 :  3423/3423  bridged
cut met3->met4 :  3159/3159  bridged
cut met4->met5 :   108/108   bridged`}
          </pre>

          <p>
            <strong>33,323 of 33,323 vias landed on metal on both sides.</strong> If the layer map
            or the coordinate transforms were wrong, vias would be floating in space. None were.
          </p>

          <p>
            The recovered design: 728 functional cells across 69 types, 92 flip-flops, 734 nets,
            zero combinational loops, zero multiply-driven nets, and exactly one net with no driver
            (more on that at the end).
          </p>


          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>Step 2: What the gates do</h2>

          <p>
            A netlist is useless without cell semantics, so I pulled the functional model for every
            cell type in the design from the open SkyWater PDK.
          </p>

          <p>
            One trap worth flagging: <strong>the human-readable equations in the PDK headers are not
            reliable.</strong>
          </p>

          <pre tabIndex={0} role="region" aria-label="Code sample" className="code-block p-5 rounded-sm overflow-x-auto text-[13.5px] leading-[1.6] font-mono">
{`nor3:   Y = !(A | B | C | !D)      <- nor3 has no D input
nor3b:  Y = (!(A | B)) & !C)       <- unbalanced parentheses`}
          </pre>

          <p>
            Below those comments, though, each model has a <em>structural</em> body built from
            Verilog primitives, which is unambiguous. I parse the structural bodies and ignore the
            prose entirely.
          </p>


          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>Step 3: Proving the reconstruction is faithful</h2>

          <p>
            This is the step that matters most, and it is exactly why the warm-up directory exists.
            Anyone can produce <em>an</em> answer. The real question is why you should believe it.
          </p>

          <h3 className="text-[20px] lg:text-[22px] leading-[1.3] mt-10 mb-4" style={{ fontWeight: 600, letterSpacing: '-0.012em' }}>Test 1 &mdash; the warm-up, where the answer is known</h3>

          <p>
            The warm-up ships a small design run through the same flow, including its original
            Verilog, which says the design asserts its output when{' '}
            <code className="code-inline">A + B == 496</code>. So: run the identical
            pipeline on the warm-up GDS, which has names stripped exactly like the puzzle, and check
            against the known answer. I tested all 65,536 input pairs.
          </p>

          <pre tabIndex={0} role="region" aria-label="Code sample" className="code-block p-5 rounded-sm overflow-x-auto text-[13.5px] leading-[1.6] font-mono">
{`ERRORS=0   S_high_count=15 (expected 15)`}
          </pre>

          <p>
            Zero mismatches. Fifteen is right: with eight-bit operands,{' '}
            <code className="code-inline">a + b == 496</code> has exactly fifteen
            solutions.
          </p>

          <h3 className="text-[20px] lg:text-[22px] leading-[1.3] mt-10 mb-4" style={{ fontWeight: 600, letterSpacing: '-0.012em' }}>Test 2 &mdash; their own recording</h3>

          <p>
            The provided VCD records a wrong attempt. Decoding the{' '}
            <code className="code-inline">O</code> bus as ASCII gave the first real clue
            about the chip:
          </p>

          <pre tabIndex={0} role="region" aria-label="Code sample" className="code-block p-5 rounded-sm overflow-x-auto text-[13.5px] leading-[1.6] font-mono">
{`0x54 0x52 0x59 0x20 0x41 0x47 0x41 0x49 0x4E
  T    R    Y   ' '   A    G    A    I    N`}
          </pre>

          <p>
            The chip talks back. So I replayed the same stimulus through my reconstruction and
            compared <code className="code-inline">O</code> and{' '}
            <code className="code-inline">success</code> at every sample:{' '}
            <strong>0 mismatches over 624 golden samples</strong>, same characters at the same clock
            ticks.
          </p>

          <h3 className="text-[20px] lg:text-[22px] leading-[1.3] mt-10 mb-4" style={{ fontWeight: 600, letterSpacing: '-0.012em' }}>Test 3 &mdash; a real simulator, none of my code</h3>

          <p>
            Finally I emitted a gate-level Verilog netlist and ran it under Icarus Verilog against
            the official SkyWater cell models, with none of my own code in the loop:
          </p>

          <pre tabIndex={0} role="region" aria-label="Code sample" className="code-block p-5 rounded-sm overflow-x-auto text-[13.5px] leading-[1.6] font-mono">
{`== warm-up netlist vs known answer, all 65536 pairs ==
ERRORS=0  S_high_count=15 (expected 15)

== puzzle netlist ==
VCD wrong input: success=0  message="TRY AGAIN"`}
          </pre>


          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>Step 4: The protocol</h2>

          <p>Reading clock edges out of the VCD makes the interface obvious:</p>

          <pre tabIndex={0} role="region" aria-label="Code sample" className="code-block p-5 rounded-sm overflow-x-auto text-[13.5px] leading-[1.6] font-mono">
{`edges 0-2    rst_n = 0            reset
edge  3      rst_n = 1
edges 4-124  enable = 1           <- 121 bits shifted in on I
edge  125    enable = 0           <- message begins immediately`}
          </pre>

          <p>
            <strong>121 input bits.</strong> Tracing back from{' '}
            <code className="code-inline">success</code> shows a sticky flag whose set
            condition is a wide AND tree &mdash; and that tree decomposes into two groups of{' '}
            <em>eleven</em> near-identical two-bit comparisons, each checking a counter equals two.
            Eleven of one thing, eleven of another, everything compared against two. I did not read
            that correctly until later.
          </p>


          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>Step 5: Solving</h2>

          <p>
            121 bits is 2<sup>121</sup> possibilities. Brute force is not on the table.
          </p>

          <p>
            I first checked whether the state update was linear over GF(2) &mdash; if it were an
            LFSR or a CRC, Gaussian elimination would crack it instantly. It is not: twenty out of
            twenty linearity predictions failed. Genuinely nonlinear. So, SAT.
          </p>

          <p>
            I unrolled the netlist over 129 clock cycles and Tseitin-encoded every gate from its
            primitive structure, giving a gate-exact CNF of <strong>370,618 clauses</strong> over{' '}
            <strong>109,256 variables</strong>, plus one extra clause:{' '}
            <code className="code-inline">success = 1</code>.
          </p>

          <p>
            CaDiCaL returned an answer in <strong>15 milliseconds</strong>. Adding a blocking clause
            and re-solving returned UNSAT &mdash; the key is unique.
          </p>

          <pre tabIndex={0} role="region" aria-label="Code sample" className="code-block p-5 rounded-sm overflow-x-auto text-[13.5px] leading-[1.6] font-mono">
{`cycle 121 | 0x28 '('  success=1
cycle 122 | 0x2a '*'  success=1
cycle 123 | 0x20 ' '  success=1
cycle 124 | 0x54 'T'  success=1
...
cycle 135 | 0x29 ')'  success=1`}
          </pre>

          <p className="text-lg">
            <strong>(* TWO STARS *)</strong>
          </p>

          <p>
            An OCaml comment, which for Jane Street is about as on-brand as it gets.
          </p>


          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>Step 6: The puzzle inside the puzzle</h2>

          <p>Then I looked at the key itself. <strong>121 = 11 &times; 11.</strong></p>

          <pre tabIndex={0} role="region" aria-label="Code sample" className="code-block p-5 rounded-sm overflow-x-auto text-[13.5px] leading-[1.6] font-mono">
{`. . . . . . . * . * .
* . . . . * . . . . .
. . . . . . . * . * .
* . * . . . . . . . .
. . . . * . * . . . .
. . * . . . . . * . .
. . . . * . . . . . *
. * . . . . * . . . .
. . . * . . . . . . *
. . . . . * . . * . .
. * . * . . . . . . .`}
          </pre>

          <p>
            Exactly two stars in every row. Exactly two in every column. No two stars touching, not
            even diagonally. It is a <strong>Star Battle</strong> &mdash; and &ldquo;TWO
            STARS&rdquo; had been telling me the whole time. The eleven-plus-eleven pairs of
            &ldquo;counter equals two&rdquo; in the success tree were the column counters and the
            region counters.
          </p>


          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>Step 7: Recovering the regions</h2>

          <p>
            Star Battle also needs irregular regions, two stars each. Those are baked into the
            chip’s logic, so I extracted them by probing: shift in a grid with a single star at
            cell <em>i</em>, diff the 92-bit flop state against the empty grid, repeat for all 121
            cells. Cells feeding the same counter belong to the same region.
          </p>

          <p>Eleven flops partition the 121 cells exactly, with nothing left over:</p>

          <pre tabIndex={0} role="region" aria-label="Code sample" className="code-block p-5 rounded-sm overflow-x-auto text-[13.5px] leading-[1.6] font-mono">
{`A A A A A B B C D D E
A A F A A B C C D D E
A A F B B B B C C D E
A A F B G G G E C C E
F A F B G E E E E E E
F F F B G G G E H H H
B B B B B B G E H I I
B J J J G G G E H I I
B J J K E E E E H I I
B B J K K E E E H H H
B J J K E E E E E E E`}
          </pre>

          <p>
            Sizes A=14 B=21 C=7 D=5 E=28 F=8 G=11 H=9 I=6 J=8 K=4, summing to 121, every region
            orthogonally contiguous, as a well-formed Star Battle requires.
          </p>


          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>Step 8: Closing the loop</h2>

          <p>
            The last check. I took the recovered region map, wrote a plain Star Battle solver using
            the standard rules, and made no reference to the circuit at all.
          </p>

          <pre tabIndex={0} role="region" aria-label="Code sample" className="code-block p-5 rounded-sm overflow-x-auto text-[13.5px] leading-[1.6] font-mono">
{`independent Star Battle solutions: 1
matches chip solution: True`}
          </pre>

          <p>
            One solution, and it is the same grid the SAT solver pulled out of the transistors. The
            puzzle in the silicon and the puzzle on paper agree.
          </p>


          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>What else is hiding in there</h2>

          <p>
            The chip has more to say than pass or fail. Feeding it degenerate grids produces
            different replies, and one string is reachable only by reading the logic:
          </p>

          <ul className="list-disc pl-6 space-y-2">
            <li><code className="code-inline">TRY AGAIN</code> &mdash; any ordinary wrong grid</li>
            <li><code className="code-inline">EMPTY SKY</code> &mdash; all 121 bits zero</li>
            <li><code className="code-inline">BIG BANG</code> &mdash; all 121 bits one</li>
            <li><code className="code-inline">(* TWO STARS *)</code> &mdash; the correct grid</li>
            <li>
              <code className="code-inline">TWO&quot;NOT TOUCH</code> &mdash; the alternate
              name for Star Battle, encoded in the output generator but{' '}
              <strong>unreachable from any input</strong>. I proved that with SAT: constrain the
              output bus to those bytes over a free starting state and it is satisfiable; do the
              same over reachable states and it is UNSAT. A dead string you can only find by
              reverse-engineering the ROM.
            </li>
          </ul>

          <p>
            There are quieter ones too. The provided VCD is dated{' '}
            <code className="code-inline">Sat Dec 31 23:59:60 2016</code> &mdash; a real
            leap second &mdash; and its version field reads &ldquo;Leave no stone unturned!&rdquo;.
            And the warm-up’s magic constant, 496, is the third perfect number.
          </p>


          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>Loose ends</h2>

          <p>
            One net has no driver in my extraction. Two input pins in the output-generator block are
            routed to each other on met1 and met2, but the source connection is not recovered.
            Everything else in the design connects cleanly, so I suspect a routing pattern my
            overlap rule does not cover rather than anything deliberate.
          </p>

          <p>
            It is provably irrelevant here: both polarities reproduce the golden waveform exactly,
            and both produce the same unique solution and the same message. I tied it off explicitly
            in the emitted netlist with a comment rather than papering over it.
          </p>


          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>Tools</h2>

          <p>
            Everything is free and open source, which is clearly deliberate on Jane Street’s
            part: <strong>gdstk</strong> to read and flatten the GDS, <strong>shapely</strong> for
            geometry and spatial indexing, the <strong>SkyWater sky130 PDK</strong> for cell
            semantics, <strong>python-sat</strong> with CaDiCaL for solving,{' '}
            <strong>Icarus Verilog</strong> for independent verification, and{' '}
            <strong>KLayout</strong> and <strong>Surfer</strong> for looking at things. Total
            pipeline runtime from GDS to answer: under five seconds.
          </p>


          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>What I would tell someone starting this</h2>

          <p>
            Do the warm-up first, properly. It is not busywork &mdash; it is the only thing that
            tells you your extractor is right before you point it at a design where you cannot check
            the answer. Two of my early bugs would have produced plausible, completely wrong
            netlists, and the warm-up caught both.
          </p>

          <p>
            And you do not need to understand the circuit to solve it. I never did, not until
            afterwards. Rebuild it exactly, prove the rebuild is faithful against known answers, then
            let a SAT solver do the reasoning. The insight that it was a Star Battle came from
            staring at the 121-bit key and noticing 11 &times; 11.
          </p>

        </div>
      )
    },
    'why-traditional-rl-will-not-yield-agi': {
      title: 'Why Traditional Reinforcement Learning Will Not Yield AGI',
      dateline: 'April 2026',
      keywords: 'reinforcement learning, AGI, reward specification, Goodhart law, world models, MuZero, causality',
      summary: 'An argument for why narrow reward optimization and stationary environments are fundamentally insufficient for general intelligence.',
      content: (
        <div className="text-[17px] lg:text-[18px] leading-[1.78] space-y-7">

          {/* ── Human intro ── */}
          <p className="text-[14px] italic" style={{ color: 'var(--muted)' }}>
            <span className="citation_author">Barsat Khadka</span> · April 2026 · Essay
          </p>

          <p>
            The first time I asked myself what it would take for a machine to be as smart as a person, I was not thinking about chess, or about recognizing cats in photographs. I was thinking about how a curious ten-year-old is smart — able to pick up a new game in five minutes, laugh at a joke they have never heard, and ask “but <em>why</em>?” about anything.
          </p>

          <p>
            The more time I spend in ML research, the more I think reinforcement learning, in the form this argument is about, does not get us there — and that the obstacle is structural rather than a matter of compute or reward shaping.
          </p>

          <p>
            By <em>traditional RL</em> I mean the setting the textbooks formalize: a stationary Markov decision process, a scalar reward fixed in advance, and a policy improved by sampling that environment. Model-free methods are the purest case, but the constraint I am arguing about is the objective and the environment model, not whether a learned dynamics model sits in the loop. Where that distinction matters below, I say so.
          </p>


          {/* ── What is AGI ── */}
          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>First, what are we even talking about?</h2>

          <p>
            AGI — Artificial General Intelligence — is one of those terms that everyone uses and nobody fully agrees on. So let me be honest about what I mean when I use it, because the definition shapes the whole argument.
          </p>

          <p>
            I don’t mean a machine that scores 100% on every benchmark. Benchmarks are narrow by design. I mean something that can <em>learn to do new things</em> the way humans do: by watching, asking, reading, experimenting — and then actually <em>understanding</em> what it learned well enough to use it somewhere else entirely.
          </p>

          <p>
            Think about how you learned to drive. Maybe you watched other people drive for years before you ever touched a steering wheel. You understood, roughly, what the goal was (get to a place without hitting things), what the controls did, and what the consequences of bad decisions looked like. When you finally sat in the driver’s seat, you weren’t starting from zero. You brought an enormous scaffolding of prior knowledge — physics, social norms, spatial reasoning, self-preservation — and the actual “learning to drive” part was just fitting a thin new layer on top of all of that.
          </p>

          <p>
            No RL agent does anything remotely like this. That gap is what I want to examine.
          </p>


          {/* ── What RL actually is ── */}
          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>What traditional RL actually does</h2>

          <p>
            At its core, reinforcement learning is elegant and simple: an agent acts in an environment, receives a scalar reward signal, and updates its behavior to maximize the expected sum of future rewards. That’s it. Everything else — policy gradients, Q-learning, actor-critic methods, PPO — is engineering layered on top of that loop.
          </p>

          <p>
            The framework is grounded in a mathematical object called a Markov Decision Process (MDP): states, actions, transitions, and rewards. Solve the MDP, and you’ve “solved” the task. It’s a beautiful abstraction. It’s also an abstraction that quietly assumes things about the world that are catastrophically wrong at the scale of general intelligence.
          </p>


          {/* ── The problems ── */}
          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>The problems — one by one</h2>

          <h3 className="text-[20px] lg:text-[22px] leading-[1.3] mt-10 mb-4" style={{ fontWeight: 600, letterSpacing: '-0.012em' }}>1. The reward specification problem</h3>

          <p>
            Every RL system needs someone to define what “good” looks like as a scalar number. This sounds trivial. It is not. Charles Goodhart’s observation (1975) was about monetary policy — a statistical regularity breaks down once you start steering by it — and Marilyn Strathern later gave it the form everyone quotes: <em>when a measure becomes a target, it ceases to be a good measure.</em>
          </p>

          <p>
            RL systems find this with ruthless efficiency. The classic examples are not subtle: an evolved creature rewarded for locomotion that grows tall and falls over, because falling covers ground; an agent rewarded for game score that farms a respawning bonus forever. OpenAI’s boat-racing agent (Clark and Amodei, 2016), trained to maximize score, learned to spin in circles collecting pickups rather than finishing the race. None of these was cheating — each was doing exactly what it was told. The reward was wrong.
          </p>

          <p>
            Now scale this problem up. What reward do you specify for “be a good general assistant”? For “understand the world”? For “be curious”? Human values aren’t a scalar. They’re a tangled, context-dependent, culturally-embedded web of preferences, and we don’t know how to compress them into a number without losing everything important.
          </p>

          <h3 className="text-[20px] lg:text-[22px] leading-[1.3] mt-10 mb-4" style={{ fontWeight: 600, letterSpacing: '-0.012em' }}>2. Sample inefficiency</h3>

          <p>
            AlphaGo’s policy network was bootstrapped on some 30 million board positions drawn from human games (Silver et al., 2016), and AlphaGo Zero played millions of games against itself over three days on a bank of TPUs before it played at that level (Silver et al., 2017). A child can learn the rules of Go in an afternoon and be playing reasonably within a few days, on a brain that runs on roughly twenty watts.
          </p>

          <p>
            This asymmetry isn’t just a hardware problem. It reflects something deep: humans don’t learn from raw experience. We learn from <em>structured experience mediated by prior knowledge, language, culture, and rich internal models</em>. When you tell a child “the goal is to surround your opponent’s stones,” they immediately bring years of spatial reasoning, strategic intuition, and social theory of mind to bear. The RL agent starts from nothing, every time.
          </p>

          <p>
            This might improve with better algorithms. But the degree of improvement required isn’t incremental — it’s many orders of magnitude. That suggests the gap isn’t about optimization efficiency. It’s architectural.
          </p>

          <h3 className="text-[20px] lg:text-[22px] leading-[1.3] mt-10 mb-4" style={{ fontWeight: 600, letterSpacing: '-0.012em' }}>3. Brittle generalization</h3>

          <p>
            Train an RL agent to walk on flat terrain, then change the friction or move the goal, and a policy that was not trained to expect the change often falls apart. This is the problem domain randomization and sim-to-real transfer exist to attack (Tobin et al., 2017), and the fact that an entire subfield exists to attack it is the point: robustness here is something you have to engineer in, not something the objective gives you.
          </p>

          <p>
            The agent learns a function from observations to actions that produces high reward in the training distribution. A deep policy is not a lookup table — it generalizes across states it never saw, which is the whole reason function approximation is there. But what it generalizes over is the reward surface, not the mechanism: nothing in the objective asks it to represent <em>why</em> an action worked, or that “walking” is a strategy for moving a body through space under constraints.
          </p>

          <p>
            Humans, meanwhile, generalize effortlessly across contexts that share underlying structure, even when the surface features are completely different. This is because we reason about causes, not just correlations.
          </p>

          <h3 className="text-[20px] lg:text-[22px] leading-[1.3] mt-10 mb-4" style={{ fontWeight: 600, letterSpacing: '-0.012em' }}>4. No causal understanding</h3>

          <p>
            Judea Pearl, the computer scientist and philosopher who developed the mathematical theory of causation, draws a hierarchy: association (seeing), intervention (doing), and counterfactual (imagining). Traditional RL operates almost entirely at the first level. It sees correlations between states, actions, and rewards. It can intervene — that’s what taking an action is — but it cannot reason about counterfactuals in the way humans naturally do.
          </p>

          <p>
            “What would have happened if I had turned left instead?” is a simple question for a human driver. It’s structurally outside what a standard RL agent can answer, because answering it requires a causal model of the environment, not just a policy.
          </p>

          <p>
            Tree search of the AlphaZero kind needs a simulator of the environment, which board games hand you for free and the world does not. MuZero (Schrittwieser et al., 2020) is the obvious answer to that and a real advance: it learns a model good enough to plan against, without being given the rules. But what it learns is a model of value, policy and reward — the quantities search consumes — not of the mechanism underneath, which is exactly the level the counterfactual question lives at.
          </p>

          <h3 className="text-[20px] lg:text-[22px] leading-[1.3] mt-10 mb-4" style={{ fontWeight: 600, letterSpacing: '-0.012em' }}>5. The transfer problem</h3>

          <p>
            The honest version of this is narrower than the slogan. AlphaZero (Silver et al., 2018) plays Go, chess and shogi from one algorithm — but it trains a separate network per game, from scratch, against a given simulator. That is generality of <em>method</em>, not transfer of knowledge: nothing the Go network learned makes the chess network cheaper. And outside games it is harder still — a system that learns to manipulate blocks does not thereby fold laundry. Each new task starts over, with its own samples and its own reward function.
          </p>

          <p>
            AGI, by definition, must transfer knowledge across domains. Humans do this constantly — we apply game theory to salary negotiations, use cooking intuitions in chemistry labs, and understand new languages by analogy to ones we already know. The machinery that enables this transfer is not a reward signal. It’s something closer to a structured, compositional, symbolic-ish world model built over a lifetime of embodied experience.
          </p>

          <h3 className="text-[20px] lg:text-[22px] leading-[1.3] mt-10 mb-4" style={{ fontWeight: 600, letterSpacing: '-0.012em' }}>6. The environment stationarity assumption</h3>

          <p>
            MDPs assume the environment’s transition and reward functions are fixed. The real world is not stationary. Other agents are learning and adapting. Social contexts shift. Physical conditions change. Goals evolve. An agent optimizing against a fixed world model will, over time, be optimizing against a fiction.
          </p>

          <p>
            Multi-agent RL addresses some of this, but introduces its own problems — emergent coordination failures, Nash equilibria that are locally stable but globally catastrophic, and combinatorial explosions in joint state spaces.
          </p>


          {/* ── What AGI requires ── */}
          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>What AGI actually requires</h2>

          <p>
            I want to be careful not to just list problems without gesturing at what a solution might look like. My read, after a lot of reading across cognitive science, AI and philosophy of mind, is something like this:
          </p>

          <ul className="list-disc pl-6 space-y-3">
            <li>
              <strong>World models</strong>, not just policies. An agent that builds and maintains an internal model of how the world works — causally, not just statistically — can plan, simulate, and reason about situations it has never encountered.
            </li>
            <li>
              <strong>Compositional, hierarchical representations.</strong> Intelligence seems to rely on the ability to combine concepts into new concepts, and to reason at multiple levels of abstraction simultaneously. Language is the most obvious example of this; so is mathematics.
            </li>
            <li>
              <strong>Intrinsic motivation and curiosity</strong> as primary drives, not as supplementary rewards bolted onto an extrinsic signal. Children explore because exploring is intrinsically interesting, and this exploration builds the foundation from which task-specific skills emerge cheaply.
            </li>
            <li>
              <strong>Few-shot learning from sparse, rich data.</strong> Not millions of rollouts. Reading a paragraph. Watching a demonstration once. Asking a clarifying question.
            </li>
            <li>
              <strong>Social and linguistic grounding.</strong> Human intelligence is not individual. It is deeply embedded in language, culture, and social interaction. Any system that ignores this is building on an impoverished substrate.
            </li>
          </ul>


          {/* ── What might work ── */}
          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>So what might actually work?</h2>

          <p>
            I don’t have a clean answer. The threads that look most promising to me combine things traditional RL, as defined above, does not have:
          </p>

          <p>
            <strong>Large language models as a substrate.</strong> LLMs encode a vast amount of world knowledge, causal structure, and compositional reasoning in a form that transfers astonishingly well across domains. They are not RL systems. They are compression engines for human thought. The interesting question is whether RL can be used <em>on top of</em> this substrate (as in RLHF — Ouyang et al., 2022) rather than as a foundation — and whether that hybrid can generalize in ways neither component could alone.
          </p>

          <p>
            <strong>Causal RL and world models.</strong> Work on model-based RL, particularly systems like Dreamer (Hafner et al., 2020), and on causal representation learning, points toward agents that build structured internal models rather than memorizing stimulus-response mappings. This is a much harder optimization target, but it may be the right one.
          </p>

          <p>
            <strong>Meta-learning.</strong> Learning to learn — rather than learning a fixed policy — is a structural shift that directly targets the sample efficiency and transfer problems. MAML (Finn et al., 2017) frames the goal as finding parameter initializations that can adapt rapidly to new tasks from a small number of examples. This is closer in spirit to how biological learning seems to work.
          </p>


          {/* ── Where this leaves you ── */}
          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>The uncomfortable conclusion</h2>

          <p>
            I want to end with the thing I actually believe, stated plainly: reinforcement learning is a tool for solving well-specified optimization problems in known environments. It is a remarkable tool. It has produced systems that beat the best humans at Go, Dota 2, and StarCraft. It will continue to produce remarkable engineering achievements.
          </p>

          <p>
            But AGI — if it’s possible at all — is not a well-specified optimization problem. It is not a problem with a fixed reward function, a stationary environment, and an infinite supply of training rollouts. It is the problem of building something that can understand, learn, and reason across the entire messy complexity of the world the way humans do.
          </p>

          <p>
            The reason I care about this isn’t defeatism. It’s the opposite. If we correctly identify why our current tools fall short, we can build better ones. The history of science is mostly the history of finding out that the intuitive framework was wrong, and then building a better one. I think we’re at that moment in AI.
          </p>

          <p>
            Traditional RL got us here. Getting further will require something different.
          </p>

          {/* ── Sources ── */}
          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>The work this argues with</h2>

          <p>
            Everything above is an argument about other people’s results, so here is what it is arguing with — and each claim above names its source where it is made, rather than leaving the two to be matched up afterwards. The disagreement is with the framing, not the science; each of these is worth reading on its own terms.
          </p>

          {/* A bibliography, so it sets like one: hanging indent, no markers. */}
          <ul className="list-none p-0 m-0 space-y-3 text-[16px] lg:text-[17px] leading-[1.7]" style={{ paddingLeft: '1.6em', textIndent: '-1.6em' }}>
            <li>Sutton and Barto, <em>Reinforcement Learning: An Introduction</em> — the MDP formalism as the field states it.</li>
            <li>Mnih et al., “Human-level control through deep reinforcement learning,” <em>Nature</em>, 2015 — Atari from pixels, and the sample counts that come with it.</li>
            <li>Silver et al., “Mastering the game of Go with deep neural networks and tree search,” <em>Nature</em>, 2016, and “Mastering the game of Go without human knowledge,” <em>Nature</em>, 2017 — the two training regimes I describe above.</li>
            <li>Clark and Amodei, “Faulty reward functions in the wild,” OpenAI, 2016 — the boat that spins in circles.</li>
            <li>Amodei et al., “Concrete problems in AI safety,” 2016 — reward hacking stated as a research agenda rather than an anecdote.</li>
            <li>Silver et al., “Mastering chess and shogi by self-play,” 2018 — one algorithm, three games, a new network for each.</li>
            <li>Tobin et al., “Domain randomization for transferring deep neural networks from simulation to the real world,” 2017.</li>
            <li>Schrittwieser et al., “Mastering Atari, Go, chess and shogi by planning with a learned model,” <em>Nature</em>, 2020 — MuZero.</li>
            <li>Pearl and Mackenzie, <em>The Book of Why</em> — the three-level hierarchy I lean on in §4.</li>
            <li>Hafner et al., “Dream to control: learning behaviors by latent imagination,” 2020 — the world-model line I think is the promising one.</li>
            <li>Finn et al., “Model-agnostic meta-learning for fast adaptation of deep networks,” 2017.</li>
            <li>Ouyang et al., “Training language models to follow instructions with human feedback,” 2022 — RL on top of a learned substrate instead of underneath one.</li>
          </ul>

        </div>
      )
    },
    'converting-netlist-to-vcd-and-vcd-to-saif': {
      title: 'Converting Netlist to VCD and VCD to SAIF: An Open Source Flow',
      dateline: 'January 2026',
      keywords: 'VCD, SAIF, power analysis, OpenLane, OpenROAD, Icarus Verilog, wave2saif, gate-level simulation',
      summary: 'An open-source toolchain for gate-level power analysis in OpenLane 2 EDA workflows.',
      content: (
        <div className="text-[17px] lg:text-[18px] leading-[1.78] space-y-7">
          <p className="text-[14px] italic" style={{ color: 'var(--muted)' }}>
            <span className="citation_author">Barsat Khadka</span> · January 2026 · Technical
          </p>

          <p>
            In the world of digital ASIC design, getting to a placed and routed netlist is a massive achievement. But your job isn’t done yet. One crucial question remains: <strong>How much power will this chip consume?</strong>
          </p>

          <p>
            A gate-level netlist gets you leakage, because leakage is a property of the cells and their states, not of what the design is doing. Dynamic power is the other term, and it is the one that needs an answer to “how often does each net switch?” Vector-based power analysis — OpenSTA inside OpenROAD, or any commercial equivalent — will not give you that number without being told the switching activity. You need <strong>dynamic toggle activity</strong>.
          </p>

          <p>
            In commercial flows, this is standard. In the open-source ecosystem, it used to be a significant hurdle. Today, between Icarus Verilog and <strong>wave2saif</strong>, there is a fully open-source path to generate this data.
          </p>

          <p>
            This is the flow I use: simulate a gate-level netlist to get a VCD, then condense that VCD into the SAIF that power analysis actually wants.
          </p>

          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>The Acronyms: VCD vs. SAIF</h2>

          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>VCD (Value Change Dump)</strong>: An ASCII-based format that records every single signal change at specific timestamps during a simulation. It is extremely detailed and, consequently, grows with the number of events rather than the size of the design — a long gate-level run can reach many gigabytes.
            </li>
            <li>
              <strong>SAIF (Switching Activity Interchange Format)</strong>: An industry-standard format optimized for power analysis. Instead of recording when every event happens, it accumulates totals per net: how long the signal was high (T1), how long it was low (T0), and how many times it toggled (TC). T0 and T1 are durations, not probabilities — a tool divides them by the simulation window to get a duty cycle. It is significantly smaller and faster for power tools to parse.
            </li>
          </ul>

          <p>
            So: simulate to get the detailed VCD, then condense it to SAIF.
          </p>

          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>The Open Source Toolchain</h2>

          <p>
            Three pieces:
          </p>

          <ol className="list-decimal pl-6 space-y-2">
            <li>
              <strong>Icarus Verilog</strong> (iverilog/vvp) does the simulation.
            </li>
            <li>
              <strong>wave2saif</strong> parses the VCD and accumulates the T0, T1 and TC totals.
            </li>
            <li>
              <strong>The design</strong>: a gate-level netlist (OpenROAD’s output, say), the standard cell Verilog models that go with it — SkyWater 130 here — and a testbench.
            </li>
          </ol>

          <h3 className="text-[20px] lg:text-[22px] leading-[1.3] mt-10 mb-4" style={{ fontWeight: 600, letterSpacing: '-0.012em' }}>Setting up wave2saif</h3>

          <p>
            Icarus Verilog is in most package managers. wave2saif is newer, from the Surfer Project, and is the piece the open-source flow was missing.
          </p>

          <p>
            You will need to grab the binaries or build it from source.
          </p>

          <p>
            <a href="https://gitlab.com/surfer-project/wave2saif" target="_blank" rel="noopener noreferrer" className="link-slide" style={{ color: 'var(--accent)' }}>Download wave2saif here</a>
          </p>

          <p>
            Check their releases page for pre-built binaries appropriate for your OS, or follow their instructions to build using Rust’s cargo.
          </p>

          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>The Workflow: Step-by-Step</h2>

          <p>
            The process involves two distinct phases: running the simulation and performing the conversion.
          </p>

          <h3 className="text-[20px] lg:text-[22px] leading-[1.3] mt-10 mb-4" style={{ fontWeight: 600, letterSpacing: '-0.012em' }}>Phase 1: Gate-Level Simulation (Netlist to VCD)</h3>

          <p>
            To get accurate switching activity, we must simulate the post-implementation netlist, not the RTL. This means the simulator needs to know about the actual standard cells used (AND gates, Flip-Flops, etc.).
          </p>

          <p>
            We use Icarus Verilog in two stages: compilation (iverilog) and execution (vvp).
          </p>

          <h4 className="text-lg lg:text-xl font-semibold mt-4 mb-2">1. Compilation</h4>
          <p className="mb-2">We combine the testbench, the design netlist, and the standard cell behavioral models.</p>
          
          <pre tabIndex={0} role="region" aria-label="Code sample" className="code-block p-5 rounded-sm overflow-x-auto text-[13.5px] leading-[1.6] font-mono">
{`iverilog -o sim_gate.out \\
    -DFUNCTIONAL -DUNIT_DELAY=#1 \\
    testbench.v \\
    design.nl.v \\
    primitives.v \\
    sky130_fd_sc_hd.v`}
          </pre>

          <h4 className="text-lg lg:text-xl font-semibold mt-4 mb-2">2. Execution</h4>
          <p className="mb-2">We run the compiled executable. The testbench must be set up to dump VCD data (usually using $dumpfile and $dumpvars system tasks in Verilog).</p>
          
          <pre tabIndex={0} role="region" aria-label="Code sample" className="code-block p-5 rounded-sm overflow-x-auto text-[13.5px] leading-[1.6] font-mono">
{`vvp sim_gate.out`}
          </pre>

          <p>
            This leads to the generation of a potentially very large .vcd file.
          </p>

          <h3 className="text-[20px] lg:text-[22px] leading-[1.3] mt-10 mb-4" style={{ fontWeight: 600, letterSpacing: '-0.012em' }}>Phase 2: The Conversion (VCD to SAIF)</h3>

          <p>
            This is the step wave2saif exists for. It reads the time-domain VCD and accumulates the per-net toggle statistics SAIF carries.
          </p>

          <pre tabIndex={0} role="region" aria-label="Code sample" className="code-block p-5 rounded-sm overflow-x-auto text-[13.5px] leading-[1.6] font-mono">
{`/path/to/wave2saif -o design.saif output.vcd`}
          </pre>

          <p>
            The resulting .saif file is compact and ready to be fed into a power analysis engine.
          </p>

          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>Automating the Flow with Python</h2>

          <p>
            Doing these steps manually for every design iteration is tedious and error-prone, especially when dealing with complex file paths or designs that require firmware loading (like a RISC-V CPU).
          </p>

          <p>
            Below is a Python script that automates this entire process. It handles defining paths based on the design name, compiling the right files, managing optional firmware hex files, running the simulation, and finally, executing the VCD-to-SAIF conversion.
          </p>

          <p>
            Review the script below to see how it orchestrates the command-line tools we just discussed.
          </p>

          <pre tabIndex={0} role="region" aria-label="Code sample" className="code-block p-5 rounded-sm overflow-x-auto text-[13.5px] leading-[1.6] font-mono">
{`import os
import subprocess
import sys

# --- Configuration and Argument Parsing ---
if len(sys.argv) < 2:
    print("Error: You must provide the Run Tag as an argument!")
    print("Usage: python gen_saif.py <RUN_TAG> (e.g., picorv32_run1)")
    sys.exit(1)

FILENAME = sys.argv[1]  # Example input: "picorv32_test_run"

# Configuration mapping for different design needs
DESIGN_CONFIG = {
    "picorv32": {
        "tb_file": "testbench.v",
        "vcd_file": "testbench.vcd",
        "needs_firmware": True
    },
    "aes": {
        "tb_file": "tb_aes.v",
        "vcd_file": "tb_aes.vcd",
        "needs_firmware": False # AES is hardware-only, no C code needed
    }
}

# --- Path Definitions ---
PROJECT_ROOT = os.getcwd()
# Assuming a standard OpenLane/OpenROAD directory structure
RUN_DIR = os.path.join(PROJECT_ROOT, "runs", FILENAME)
PLACEMENT_DIR = os.path.join(RUN_DIR, "11-openroad-detailedplacement")

# Extract design name from the run tag (assuming "designname_tag" format)
DESIGN_NAME = FILENAME.split("_")[0]
DESIGN_SRC_DIR = os.path.join(PROJECT_ROOT, "designs", DESIGN_NAME)

if DESIGN_NAME not in DESIGN_CONFIG:
    print(f"Error: Design '{DESIGN_NAME}' not found in DESIGN_CONFIG.")
    sys.exit(1)

current_config = DESIGN_CONFIG[DESIGN_NAME]

# Input Files
NETLIST_PATH = os.path.join(PLACEMENT_DIR, f"{DESIGN_NAME}.nl.v")
TESTBENCH_PATH = os.path.join(DESIGN_SRC_DIR, "tb", current_config["tb_file"])
FIRMWARE_PATH = os.path.join(DESIGN_SRC_DIR, "firmware", "firmware.hex")
# Standard Cell PDK models
PRIMITIVES_PATH = os.path.join(PROJECT_ROOT , "designs" , "primitives.v")
SKY130_PATH = os.path.join(PROJECT_ROOT,  "designs", "sky130_fd_sc_hd.v")

# Tools
# Ensure wave2saif binary is placed here or change path
WAVE2SAIF_PATH = os.path.join(PROJECT_ROOT,  "wave2saif")

# Output files (Saved inside the run folder for organization)
SIM_EXEC = os.path.join(RUN_DIR, "sim_gate.out")
VCD_FILE = os.path.join(RUN_DIR, current_config["vcd_file"])
SAIF_FILE = os.path.join(RUN_DIR, f"{DESIGN_NAME}.saif")


def run_command(cmd, cwd=None):
    """Helper to run shell commands and verify success"""
    print(f"[RUNNING]: {' '.join(cmd)}")
    try:
        # capture_output=True hides stdout unless there's an error.
        # Change to False to see simulator output in real-time.
        result = subprocess.run(cmd, cwd=cwd, check=True, text=True, capture_output=True)
        # print(result.stdout) # Uncomment for verbose logs during runs
    except subprocess.CalledProcessError as e:
        print(f"[ERROR]: Command failed!\\n{e.stderr}")
        sys.exit(1)

# --- Main Execution Flow ---

print(f"--- Starting SAIF Generation flow for design: {DESIGN_NAME} ---")

# 1. Compile with Icarus Verilog (iverilog)
print("Step 1: Compiling Netlist and Testbench...")
iverilog_cmd = [
    "iverilog",
    "-o", SIM_EXEC,
    "-DFUNCTIONAL",     # Standard defines for gate-level sim
    "-DUNIT_DELAY=#1",
    TESTBENCH_PATH,
    NETLIST_PATH,
    PRIMITIVES_PATH,
    SKY130_PATH
]
run_command(iverilog_cmd)


# Ensure wave2saif executable permissions
if os.path.exists(WAVE2SAIF_PATH):
    subprocess.run(["chmod", "+x", WAVE2SAIF_PATH])
else:
    print(f"[ERROR] wave2saif tool not found at specified path: {WAVE2SAIF_PATH}")
    print("Please download binaries from https://gitlab.com/surfer-project/wave2saif")
    sys.exit(1)


# 2. Run Simulation (vvp) to generate VCD
print(f"Step 2: Running simulation to generate {VCD_FILE}...")
vvp_cmd = ["vvp", SIM_EXEC]

# Handle optional firmware loading for CPU designs
if current_config["needs_firmware"]:
    if not os.path.exists(FIRMWARE_PATH):
        print(f"[ERROR]: Firmware hex file not found at {FIRMWARE_PATH}")
        sys.exit(1)
    # Passing firmware path as an argument to the simulation
    vvp_cmd.append(f"+firmware={FIRMWARE_PATH}")

# Run VVP inside the RUN_DIR so VCD is dumped there correctly
run_command(vvp_cmd, cwd=RUN_DIR)

# Verify VCD was created
if not os.path.exists(VCD_FILE):
    print(f"[ERROR] VCD file was not generated at {VCD_FILE}. Check simulation logs.")
    sys.exit(1)


# 3. Convert VCD to SAIF (wave2saif)
print(f"Step 3: Converting VCD to SAIF...")
wave2saif_cmd = [
    WAVE2SAIF_PATH,
    "-o", SAIF_FILE,
    VCD_FILE
]
run_command(wave2saif_cmd)

print(f"--- SUCCESS ---")
print(f"SAIF file generated at: {SAIF_FILE}")
# Optional: Clean up the massive VCD file to save space
# os.remove(VCD_FILE)`}
          </pre>

          <h2 className="text-[26px] lg:text-[30px] leading-[1.2] mt-16 mb-5" style={{ fontWeight: 600, letterSpacing: '-0.018em' }}>Where this leaves you</h2>

          <p>
            Icarus Verilog and wave2saif between them produce everything OpenROAD needs for power analysis, which means the switching activity for a design can be gathered without a commercial simulator in the loop.
          </p>
        </div>
      )
    }
  };

  const currentBlog = blogContent[slug];

  // Each essay names its own tab; a reader arriving from arXiv should see the
  // piece's title, not the site's. It also claims its own canonical URL —
  // index.html hardcodes the site root, so without this every essay tells a
  // crawler it is a duplicate of the home page and asks not to be indexed.
  useEffect(() => {
    if (!currentBlog) return undefined;

    // Always the canonical host, never window.location.origin: these strings
    // are baked into the built file by the prerender, and a localhost URL in a
    // canonical or an @id is worse than none at all.
    const origin = 'https://www.barsat.dev';
    const url = `${origin}/blogs/${slug}`;
    const title = `${currentBlog.title} · Barsat Khadka`;

    const head = (sel, make) => {
      const el = document.head.querySelector(sel);
      if (el) return { el, created: false };
      const made = make();
      document.head.appendChild(made);
      return { el: made, created: true };
    };

    const fields = [
      ['link[rel="canonical"]', 'href', url, () => Object.assign(document.createElement('link'), { rel: 'canonical' })],
      ['meta[name="description"]', 'content', currentBlog.summary, () => Object.assign(document.createElement('meta'), { name: 'description' })],
      ['meta[property="og:url"]', 'content', url, () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:url'); return m; }],
      ['meta[property="og:title"]', 'content', title, () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:title'); return m; }],
      ['meta[property="og:description"]', 'content', currentBlog.summary, () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:description'); return m; }],
      ['meta[property="og:type"]', 'content', 'article', () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:type'); return m; }],
      ['meta[name="twitter:title"]', 'content', title, () => Object.assign(document.createElement('meta'), { name: 'twitter:title' })],
      ['meta[name="twitter:description"]', 'content', currentBlog.summary, () => Object.assign(document.createElement('meta'), { name: 'twitter:description' })],
    ];

    const previousTitle = document.title;
    document.title = title;

    const restore = fields.map(([sel, attr, value, make]) => {
      const { el, created } = head(sel, make);
      const was = el.getAttribute(attr);
      if (value) el.setAttribute(attr, value);
      return () => { if (created) el.remove(); else if (was !== null) el.setAttribute(attr, was); };
    });

    // Each essay is a page an answer engine can cite on its own, so it carries
    // its own BlogPosting node — dated, keyworded, and pointing at the same
    // person entity the home page declares rather than a loose author string.
    // The literature is consistent that a recent, explicit date is one of the
    // few content signals that reliably moves whether a source gets cited.
    const SITE = origin;
    const MONTHS = { January: '01', February: '02', March: '03', April: '04', May: '05', June: '06', July: '07', August: '08', September: '09', October: '10', November: '11', December: '12' };
    const dated = /([A-Z][a-z]+)\s+(\d{4})/.exec(currentBlog.dateline || '');
    const citationDate = dated && MONTHS[dated[1]] ? `${dated[2]}/${MONTHS[dated[1]]}/01` : undefined;
    const ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.dataset.generated = 'research';
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BlogPosting',
          '@id': url,
          headline: currentBlog.title,
          name: currentBlog.title,
          description: currentBlog.summary,
          abstract: currentBlog.summary,
          url,
          inLanguage: 'en',
          ...(dated && MONTHS[dated[1]] ? { datePublished: `${dated[2]}-${MONTHS[dated[1]]}-01` } : {}),
          dateModified: new Date().toISOString().slice(0, 10),
          author: { '@id': `${SITE}/#person` },
          publisher: { '@id': `${SITE}/#person` },
          mainEntityOfPage: { '@type': 'WebPage', '@id': url },
          isPartOf: { '@type': 'WebSite', '@id': `${SITE}/#website` },
          ...(currentBlog.keywords ? { keywords: currentBlog.keywords } : {}),
        },
        {
          '@type': 'Person',
          '@id': `${SITE}/#person`,
          name: 'Barsat Khadka',
          url: `${SITE}/`,
          sameAs: [
            'https://github.com/BarsatKhadka',
            'https://scholar.google.com/citations?user=S0sDm5IAAAAJ&hl=en',
            'https://www.linkedin.com/in/barsat-khadka',
            'https://orcid.org/0009-0000-0026-4960',
          ],
          identifier: { '@type': 'PropertyValue', propertyID: 'ORCID', value: '0009-0000-0026-4960', url: 'https://orcid.org/0009-0000-0026-4960' },
        },
      ],
    });
    document.head.appendChild(ld);

    // Highwire Press citation tags — the set Google Scholar reads. Written
    // from what the page shows: citation_title is the <h1>, citation_author is
    // the byline above it, citation_publication_date is the same date printed
    // beside it. Scholar flags a mismatch between tags and visible content, so
    // there is none. No citation_journal_title, because there is no journal.
    const citationTags = [
      ['citation_title', currentBlog.title],
      ['citation_author', 'Khadka, Barsat'],
      ['citation_author_institution', 'The University of Southern Mississippi'],
      ['citation_publication_date', citationDate],
      ['citation_online_date', citationDate],
      ['citation_fulltext_world_readable', ''],
      ['citation_abstract_html_url', url],
      ['citation_language', 'en'],
      ['citation_keywords', currentBlog.keywords || ''],
    ].filter(([, v]) => v !== undefined && v !== null);

    const citationNodes = citationTags.map(([name, content]) => {
      const m = document.createElement('meta');
      m.setAttribute('name', name);
      m.setAttribute('content', content);
      m.dataset.generated = 'citation';
      document.head.appendChild(m);
      return m;
    });

    return () => {
      document.title = previousTitle;
      restore.forEach((undo) => undo());
      ld.remove();
      citationNodes.forEach((n) => n.remove());
    };
  }, [currentBlog, slug]);

  if (!currentBlog) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}>
        <div className="mx-auto px-5 sm:px-8 py-16 lg:py-24" style={{ maxWidth: 624 }}>
          <Link 
            to="/" 
            className="link-slide inline-flex items-center gap-2 mb-12 text-[14px]"
            style={{ color: 'var(--muted)' }}
          >
            <span aria-hidden="true">←</span>
            <span>Back</span>
          </Link>
          <h1 className="text-3xl lg:text-4xl font-bold mb-6">Blog Not Found</h1>
          <p>The blog post you’re looking for doesn’t exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}>
      <a href="#essay" className="skip-link">Skip to content</a>
      {/* The same bar the rest of the site carries. An essay used to be the
          one place with no way on anywhere — a reader who finished it could
          go back, and nowhere else. */}
      <div className="top-bar flex items-start justify-between gap-5 px-5 sm:px-8 lg:px-10">
        <SectionNav page="publications" />
        <ThemeToggle className="shrink-0" />
      </div>

      <main className="mx-auto px-5 sm:px-8 pt-12 pb-16 lg:pt-16 lg:pb-24" style={{ maxWidth: 624 }}>
        <div className="mb-11">
          <Link
            to="/writing"
            className="link-slide inline-flex items-center gap-2 text-[14px]"
            style={{ color: 'var(--muted)' }}
          >
            <span aria-hidden="true">←</span>
            <span>Writing</span>
          </Link>
        </div>

        <article id="essay">
          <h1
            className="mb-8 text-[32px] lg:text-[40px] leading-[1.12]"
            style={{ fontWeight: 600, letterSpacing: '-0.022em' }}
          >
            {currentBlog.title}
          </h1>

          {currentBlog.content}
        </article>

        <footer className="mt-24 pt-10 text-[14px]" style={{ color: 'var(--faint)' }}>
          <Link to="/" className="link-slide" style={{ color: 'var(--accent)' }}>
            Back to the index
          </Link>
        </footer>
      </main>
    </div>
  );
}
