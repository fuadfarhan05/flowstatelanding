import React from "react";

// Animated art for the S.T.A.R. Stories drill card.
//   1. STAR sits in a row (white).
//   2. The letters settle into a column on the left.
//   3. Row by row, a selection pill steps down the list; each STAR letter
//      dims as its FLOW counterpart slides out from behind it:
//      F Fuel · L Leverage · O Opportunity · W Why now?
//   4. Holds, fades, loops.
// No lines, no glow — it reads as a list being worked through.
const SW = 250, SH = 150;
const STAR = ["S", "T", "A", "R"];
const FLOW = [
  { letter: "F", word: "Fuel" },
  { letter: "L", word: "Leverage" },
  { letter: "O", word: "Opportunity" },
  { letter: "W", word: "Why now?" },
];

const T = { in: 350, stack0: 650, stackDur: 800, stackGap: 80, rows: [1750, 2550, 3350, 4150], rowDur: 520, out0: 6300, outDur: 600, loop: 7300 };
const STILL = 5200;

const ROW_H = 31, Y0 = SH / 2 - 1.5 * ROW_H;
const STAR_X = 34, TILE_X = 64, TILE = 24, WORD_X = 98;

const c01 = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, d) => c01((t - a) / d);
const ease = (x) => { const k = c01(x); return 1 - Math.pow(1 - k, 4); };
const inOut = (x) => { const k = c01(x); return k < .5 ? 8 * k ** 4 : 1 - Math.pow(-2 * k + 2, 4) / 2; };

export function StarToFlowVisual({ width = "100%", height = "100%", fontSize = 22, paused = false, style }) {
  const reduce = typeof window !== "undefined" && window.matchMedia
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const still = reduce || paused;

  const [t, setT] = React.useState(still ? STILL : 0);
  React.useEffect(() => {
    if (still) { setT(STILL); return; }
    let raf;
    const t0 = performance.now();
    const tick = () => setT((performance.now() - t0) % T.loop);
    const loop = () => { tick(); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    const id = setInterval(tick, 50);
    return () => { cancelAnimationFrame(raf); clearInterval(id); };
  }, [still]);

  const boxRef = React.useRef(null);
  const [scale, setScale] = React.useState(1);
  React.useLayoutEffect(() => {
    const el = boxRef.current; if (!el) return;
    const read = () => {
      const r = el.getBoundingClientRect();
      if (r.width && r.height) setScale(Math.min(r.width / SW, r.height / SH) * 0.94);
    };
    read();
    if (typeof ResizeObserver !== "function") return;
    const ro = new ResizeObserver(read); ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const alpha = Math.min(span(t, 0, T.in), 1 - span(t, T.out0, T.outDur));
  const rowY = (i) => Y0 + i * ROW_H;

  // Selection pill: appears on row 0, then steps down with each reveal.
  let pillRow = 0;
  for (let i = 1; i < T.rows.length; i += 1) pillRow += inOut(span(t, T.rows[i] - 120, T.rowDur + 80));
  const pillIn = ease(span(t, T.rows[0] - 200, 400));

  return (
    <span
      ref={boxRef}
      role="img"
      aria-label="STAR becomes FLOW: Fuel, Leverage, Opportunity, Why now"
      style={{
        position: "relative", flexShrink: 0, boxSizing: "border-box",
        width, height, display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "var(--font-core)", overflow: "hidden",
        ...style,
      }}
    >
      <span style={{ position: "relative", width: SW, height: SH, flexShrink: 0, transform: "scale(" + scale + ")", opacity: alpha }}>
        {/* selection pill */}
        <span style={{
          position: "absolute", left: 16, right: 14, height: ROW_H - 3,
          top: rowY(pillRow) - (ROW_H - 3) / 2,
          borderRadius: 10,
          background: "rgba(255,255,255,.07)",
          boxShadow: "inset 0 0 0 1px rgba(255,255,255,.09)",
          opacity: pillIn,
          transform: "scaleX(" + (0.94 + 0.06 * pillIn) + ")",
        }} />

        {STAR.map((L, i) => {
          const k = inOut(span(t, T.stack0 + i * T.stackGap, T.stackDur));
          const rx = SW / 2 + (i - 1.5) * fontSize * 0.86, ry = SH / 2;
          const x = rx + (STAR_X - rx) * k, y = ry + (rowY(i) - ry) * k;
          const r = ease(span(t, T.rows[i], T.rowDur));
          const size = fontSize * (1 - 0.18 * k);
          return (
            <span key={L} style={{
              position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)",
              fontSize: size, fontWeight: 800, lineHeight: 1, letterSpacing: "-.02em",
              color: "var(--fs-ink-050)", opacity: 1 - 0.62 * r,
            }}>{L}</span>
          );
        })}

        {FLOW.map((f, i) => {
          const r = ease(span(t, T.rows[i], T.rowDur));
          const y = rowY(i);
          const slide = (1 - r) * -22;
          return (
            <React.Fragment key={f.letter}>
              <span style={{
                position: "absolute", left: TILE_X, top: y - TILE / 2, width: TILE, height: TILE,
                borderRadius: 7, display: "grid", placeItems: "center",
                fontSize: fontSize * 0.68, fontWeight: 800, lineHeight: 1, color: "#fff",
                background: "var(--fs-blue-450)",
                opacity: r, transform: "translateX(" + slide + "px) scale(" + (0.82 + 0.18 * r) + ")",
              }}>{f.letter}</span>
              <span style={{
                position: "absolute", left: WORD_X, top: y, transform: "translate(" + slide * 0.6 + "px,-50%)",
                fontSize: fontSize * 0.66, fontWeight: 700, lineHeight: 1, letterSpacing: "-.01em",
                color: "var(--fs-ink-050)", whiteSpace: "nowrap",
                opacity: ease(span(t, T.rows[i] + 90, T.rowDur)),
              }}>{f.word}</span>
            </React.Fragment>
          );
        })}
      </span>
    </span>
  );
}
