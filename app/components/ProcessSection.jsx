"use client";

// Home "how it works" illustration (replaces the old dashboard screenshot). The artwork
// (public/process/*.webp) is one 1509x1042 render cut into layers -- the connector lines, the
// centre tile and the four numbered tiles -- so each tile can float on its own, enter in order
// 1 -> 4, and an energy pulse can travel along the connectors. Layers are positioned in % of
// the original canvas, so the composition stays pixel-identical to the source image at rest.
import { useEffect, useRef, useState } from "react";
import { useTheme } from "./ThemeProvider";

const W = 1509;
const H = 1042;

// [x, y, w, h] of every cropped layer inside the 1509x1042 canvas.
const LAYERS = {
  center: { box: [576, 240, 439, 298], depth: 3, enter: 0.05, float: { dur: 7.5, delay: 0.6, amp: 5 } },
  screens: { box: [181, 501, 428, 289], depth: 10, enter: 0.55, float: { dur: 6.2, delay: 1.2, amp: 7 } },
  reviews: { box: [593, 61, 234, 166], depth: 5, enter: 0.75, float: { dur: 5.4, delay: 0.2, amp: 6 } },
  compare: { box: [999, 107, 303, 208], depth: 7, enter: 0.95, float: { dur: 6.8, delay: 0.9, amp: 6 } },
  quick: { box: [651, 577, 544, 361], depth: 14, enter: 1.15, float: { dur: 7.1, delay: 0.4, amp: 8 } },
};

// Connector paths, drawn centre -> tile (same coordinates as the artwork). Order matches the
// numbers on the tiles: 1 Screens, 2 Reviews, 3 Compare, 4 Quick Wins.
const PULSES = [
  { d: "M688 468 L500 572", delay: 0 },
  { d: "M690 313 L592 254 Q567 236 584 218 L645 180", delay: 1.4 },
  { d: "M942 335 L1085 262", delay: 2.8 },
  { d: "M916 458 L1160 598 Q1175 608 1160 622 L1082 668", delay: 4.2 },
];

const pct = (v, total) => `${(v / total) * 100}%`;
const ALL = ["lines", ...Object.keys(LAYERS)];

export default function ProcessSection() {
  const { theme } = useTheme();
  const light = theme === "light";
  const rootRef = useRef(null);
  const loadedRef = useRef(new Set());
  const [ready, setReady] = useState(false); // every layer decoded
  const [seen, setSeen] = useState(false); // scrolled into view
  const play = ready && seen;

  // The cut-out layers must all be there before the entrance starts, or tiles would pop in out of order.
  useEffect(() => {
    const imgs = rootRef.current?.querySelectorAll("img[data-layer]") || [];
    const mark = (k) => {
      loadedRef.current.add(k);
      if (loadedRef.current.size >= ALL.length) setReady(true);
    };
    imgs.forEach((img) => {
      const k = img.dataset.layer;
      if (img.complete && img.naturalWidth > 0) mark(k);
      else {
        img.addEventListener("load", () => mark(k), { once: true });
        img.addEventListener("error", () => mark(k), { once: true });
      }
    });
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Soft pointer parallax: nearer (larger) tiles travel further. Hover-capable devices only.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !window.matchMedia) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    if (!window.matchMedia("(hover: hover)").matches) return undefined;
    let raf = 0;
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--mx", Math.max(-1, Math.min(1, x)).toFixed(3));
        el.style.setProperty("--my", Math.max(-1, Math.min(1, y)).toFixed(3));
      });
    };
    const onLeave = () => {
      el.style.setProperty("--mx", "0");
      el.style.setProperty("--my", "0");
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section
      ref={rootRef}
      className={`kma-process${play ? " is-playing" : ""}${light ? " is-light" : ""}`}
      aria-label="How Kick My Apps works"
    >
      <style>{`
        .kma-process {
          --mx: 0; --my: 0;
          position: relative;
          width: 100%;
          max-width: 1170px;
          aspect-ratio: ${W} / ${H};
          margin: 150px auto 0;
        }
        @media (max-width: 780px) { .kma-process { margin-top: 48px; } }
        /* The artwork is drawn on black. On the dark page it simply sits on the background; on the
           light page it gets its own dark panel so the glass tiles keep their contrast. */
        .kma-process.is-light { background: #0a0c12; border-radius: 28px; overflow: hidden; }

        .pr-stage { position: absolute; inset: 0; }
        .pr-glow {
          position: absolute; left: 50%; top: 34%; width: 62%; aspect-ratio: 1; transform: translate(-50%, -50%);
          background: radial-gradient(closest-side, rgba(216, 108, 112, 0.26) 0%, rgba(160, 110, 165, 0.15) 30%, rgba(139, 112, 176, 0.07) 60%, rgba(139, 112, 176, 0.02) 82%, transparent 100%);
          filter: blur(40px); opacity: 0; pointer-events: none;
        }
        .is-playing .pr-glow { animation: pr-glow-in 1.6s ease-out 0.1s forwards, pr-glow-breathe 6s ease-in-out 1.7s infinite; }
        @keyframes pr-glow-in { to { opacity: 0.55; } }
        @keyframes pr-glow-breathe { 0%, 100% { opacity: 0.55; transform: translate(-50%, -50%) scale(1); } 50% { opacity: 0.9; transform: translate(-50%, -50%) scale(1.08); } }

        /* one layer = parallax wrapper > float wrapper > image (entrance) */
        .pr-layer { position: absolute; pointer-events: none; }
        .pr-par {
          width: 100%; height: 100%;
          transform: translate3d(calc(var(--mx) * var(--depth) * 1px), calc(var(--my) * var(--depth) * 0.6px), 0);
          transition: transform 0.5s cubic-bezier(0.2, 0.7, 0.2, 1);
        }
        .pr-float { width: 100%; height: 100%; }
        .pr-layer img {
          display: block; width: 100%; height: 100%; max-width: none; user-select: none;
          opacity: 0; transform: translateY(28px) scale(0.9); filter: blur(10px);
          transform-origin: 50% 60%;
        }
        .is-playing .pr-layer img {
          animation: pr-enter 1s cubic-bezier(0.2, 0.8, 0.2, 1) var(--enter) forwards;
        }
        .is-playing .pr-float {
          animation: pr-float var(--fdur) ease-in-out calc(var(--enter) + var(--fdelay) + 0.9s) infinite alternate;
        }
        @keyframes pr-enter { to { opacity: 1; transform: none; filter: blur(0); } }
        @keyframes pr-float { from { transform: translateY(calc(var(--amp) * -0.5px)); } to { transform: translateY(calc(var(--amp) * 0.5px)); } }
        .pr-layer.pr-lines img { transform: none; filter: none; }
        .is-playing .pr-layer.pr-lines img { animation: pr-fade 1.2s ease-out 0.4s forwards; }
        @keyframes pr-fade { to { opacity: 1; } }

        /* energy pulses travelling along the connectors */
        .pr-svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
        .pr-pulse {
          fill: none; stroke: url(#pr-grad); stroke-width: 3.2; stroke-linecap: round;
          stroke-dasharray: 9 91; stroke-dashoffset: 9; opacity: 0;
          filter: drop-shadow(0 0 5px rgba(216, 108, 112, 0.9)) drop-shadow(0 0 12px rgba(139, 112, 176, 0.7));
        }
        .is-playing .pr-pulse { animation: pr-run 5.6s cubic-bezier(0.45, 0, 0.35, 1) calc(var(--pd) + 2.4s) infinite; }
        @keyframes pr-run {
          0% { stroke-dashoffset: 9; opacity: 0; }
          6% { opacity: 1; }
          24% { stroke-dashoffset: -100; opacity: 1; }
          28%, 100% { stroke-dashoffset: -100; opacity: 0; }
        }

        @media (prefers-reduced-motion: reduce) {
          .pr-layer img { opacity: 1 !important; transform: none !important; filter: none !important; animation: none !important; }
          .pr-float, .pr-par, .pr-glow, .pr-pulse { animation: none !important; transition: none !important; }
          .pr-glow { opacity: 0.5; }
          .pr-pulse { display: none; }
        }
      `}</style>
      <div
        className="pr-stage"
        role="img"
        aria-label="Kick My Apps in four steps: 1 Screens, 2 Reviews, 3 Compare, 4 Quick Wins"
      >
        <div className="pr-glow" aria-hidden="true" />
        <div className="pr-layer pr-lines" style={{ left: 0, top: 0, width: "100%", height: "100%", "--depth": 0, "--enter": "0s", "--amp": 0, "--fdur": "1s", "--fdelay": "0s" }}>
          <div className="pr-par">
            <div className="pr-float">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img data-layer="lines" src="/process/lines.webp" alt="" draggable={false} />
            </div>
          </div>
        </div>
        <svg className="pr-svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" preserveAspectRatio="none">
          <defs>
            <linearGradient id="pr-grad" gradientUnits="userSpaceOnUse" x1="500" y1="0" x2="1160" y2="0">
              <stop offset="0" stopColor="#ff8a7a" />
              <stop offset="1" stopColor="#a78bfa" />
            </linearGradient>
          </defs>
          {PULSES.map((p) => (
            <path key={p.d} className="pr-pulse" d={p.d} pathLength="100" style={{ "--pd": `${p.delay}s` }} />
          ))}
        </svg>
        {Object.entries(LAYERS).map(([key, l]) => {
          const [x, y, w, h] = l.box;
          return (
            <div
              key={key}
              className="pr-layer"
              style={{
                left: pct(x, W), top: pct(y, H), width: pct(w, W), height: pct(h, H),
                "--depth": l.depth, "--enter": `${l.enter}s`, "--amp": l.float.amp, "--fdur": `${l.float.dur}s`, "--fdelay": `${l.float.delay}s`,
              }}
            >
              <div className="pr-par">
                <div className="pr-float">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img data-layer={key} src={`/process/${key}.webp`} alt="" draggable={false} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
