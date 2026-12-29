import { useEffect, useId, useMemo, useRef } from "react";
import "../styles/animations.css";

/* ------------------------------------------------------------------
   A 36 x 36 grid of tiny dots/pixels, shaded with a bit of math.
   Legs and antennae are separate groups so they can move on their own.
------------------------------------------------------------------- */
const W = 36;
const H = 36;
const C = 4; // size of one cell in SVG units
const CX = 17.5; // centre line of the body

/* ---------- colour helpers ---------- */
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const rgb = (c) => `rgb(${c.map(Math.round).join(",")})`;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ell = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;

function ramp(stops, t) {
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i][0]) {
      const [p0, c0] = stops[i - 1];
      const [p1, c1] = stops[i];
      return mix(c0, c1, (t - p0) / (p1 - p0));
    }
  }
  return stops[stops.length - 1][1];
}

/* ---------- palette (edit these to restyle) ---------- */
const SHELL_STOPS = [
  [0, hex("#ff5a3c")],
  [0.35, hex("#e02a22")],
  [0.7, hex("#b3141b")],
  [1, hex("#6a080e")],
];
const SHELL_EDGE = hex("#3c050a");
const RIM = hex("#ff7a5c");
const GLOSS = hex("#ffe3d6");
const SPOT = hex("#0d0507");
const SEAM = hex("#2a0306");
const PALE = hex("#f4eddc");

/* ---------- build the body ---------- */
function buildBody() {
  const cells = new Map();
  const put = (x, y, c) => cells.set(`${x},${y}`, { x, y, fill: rgb(c) });
  const each = (fn) => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) fn(x, y);
  };

  // round, chubby shell
  each((x, y) => {
    const d = ell(x, y, CX, 21, 12.5, 12);
    if (d > 1) return;
    const nx = (x - CX) / 12.5;
    const ny = (y - 21) / 12;
    let c = ramp(SHELL_STOPS, clamp01(Math.hypot(nx + 0.35, ny + 0.45) / 1.45));
    if (d > 0.8) c = mix(c, SHELL_EDGE, ((d - 0.8) / 0.2) * 0.65);
    if (d > 0.66 && d < 0.9 && y > 26) c = mix(c, RIM, 0.22); // soft rim light
    const gloss =
      0.6 * Math.exp(-(((x - 12) / 1.8) ** 2 + ((y - 14.5) / 3.2) ** 2)) +
      0.3 * Math.exp(-(((x - 23.5) / 1.3) ** 2 + ((y - 15) / 2.4) ** 2));
    c = mix(c, GLOSS, Math.min(gloss, 0.75));
    if ((x === 17 || x === 18) && y >= 14) c = mix(c, SEAM, 0.55);
    put(x, y, c);
  });

  // 7 spots: [x, y, radius]
  const spots = [
    [17.5, 16.5, 1.4],
    [11, 17.5, 2.2], [24, 17.5, 2.2],
    [10.5, 25, 2.4], [24.5, 25, 2.4],
    [14, 30, 1.5], [21, 30, 1.5],
  ];
  spots.forEach(([sx, sy, r]) =>
    each((x, y) => {
      if (Math.hypot(x - sx, y - sy) <= r && cells.has(`${x},${y}`)) put(x, y, SPOT);
    })
  );

  // head (tucked under the pronotum)
  each((x, y) => {
    if (ell(x, y, CX, 6.2, 4.5, 3) <= 1)
      put(x, y, mix(hex("#5a4e51"), hex("#1a1214"), clamp01((y - 3.2) / 6)));
  });

  // pronotum (dark shield) with white cheek patches
  each((x, y) => {
    if (ell(x, y, CX, 10, 8.5, 4) <= 1)
      put(x, y, mix(hex("#4a4144"), hex("#0f080a"), clamp01((y - 6) / 8)));
  });
  [11.5, 23.5].forEach((mx) =>
    each((x, y) => {
      if (ell(x, y, mx, 8.8, 2.3, 2) <= 1 && ell(x, y, CX, 10, 8.5, 4) <= 1) put(x, y, PALE);
    })
  );

  return [...cells.values()];
}

/* ---------- legs and antennae: pixel lines between joints ---------- */
function line(points) {
  const out = new Map();
  for (let i = 1; i < points.length; i++) {
    let [x0, y0] = points[i - 1].map(Math.round);
    const [x1, y1] = points[i].map(Math.round);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      out.set(`${x0},${y0}`, [x0, y0]);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  const arr = [...out.values()];
  return arr.map(([x, y], i) => ({
    x, y,
    fill: rgb(mix([88, 78, 82], [150, 138, 140], arr.length > 1 ? i / (arr.length - 1) : 0)),
  }));
}

const LEG_JOINTS = [
  [[8, 12], [4, 11], [2, 7]],    // front
  [[6, 21], [3, 21], [1, 25]],   // middle
  [[9, 29], [5, 31], [3, 35]],   // back
];
const LEGS = LEG_JOINTS.map((pts) => ({ cells: line(pts), origin: pts[0] }));
const ANT_JOINTS = [[15, 4], [14, 1], [12, 0]];
const ANTENNA = { cells: line(ANT_JOINTS), origin: ANT_JOINTS[0] };
const BODY = buildBody();

/* ---------- drawing ---------- */
function Cells({ cells, variant }) {
  return cells.map((c) =>
    variant === "pixels" ? (
      <rect
        key={`${c.x},${c.y}`}
        x={c.x * C + 0.15} y={c.y * C + 0.15}
        width={C - 0.3} height={C - 0.3}
        fill={c.fill}
      />
    ) : (
      <circle
        key={`${c.x},${c.y}`}
        cx={(c.x + 0.5) * C} cy={(c.y + 0.5) * C}
        r={C * 0.46} fill={c.fill}
      />
    )
  );
}

const origin = ([x, y]) => ({ transformOrigin: `${(x + 0.5) * C}px ${(y + 0.5) * C}px` });
const MIRROR = `translate(${W * C} 0) scale(-1 1)`;

/* ------------------------------------------------------------------
   THE PATH: silky-smooth control points (x, y in drawing pixels).
   x = 432 is the horizontal center of the screen in layout().
------------------------------------------------------------------- */
const BASE = [
  // 1. Gentle top-left entry curving softly toward the loop
  [235, 15],  [244, 58],  [260, 100], [288, 134], [326, 158],  // 0..4
  [368, 174], [406, 188],                                      // 5..6

  // 2. Round, fluid loop (7..17)
  [438, 208], [456, 238], [454, 272], [434, 298], [402, 310],  // 7..11
  [370, 300], [352, 272], [354, 238], [376, 208], [412, 190],  // 12..16
  [454, 184],                                                  // 17 (smooth loop exit)

  // 3. Flowing S-curve down the screen (wide, relaxed turns)
  [496, 196], [530, 228], [546, 274], [544, 324], [524, 370],  // 18..22
  [486, 404], [436, 424], [384, 440], [342, 466], [324, 504],  // 23..27
  [334, 544], [370, 574], [418, 596], [462, 624], [486, 662],  // 28..32

  // 4. Centered, graceful exit straight down the middle (x -> 432)
  [484, 706], [466, 752], [446, 800], [435, 852], [432, 910],  // 33..37
  [432, 985],                                                  // 38 (exits bottom-center)
];

const LOOP_START = 7;
const LOOP_END = 17;
const PAUSE_POINTS = [11, 27]; // gentle mid-loop and mid-curve pauses

/* smooth curve through the points (Catmull-Rom turned into Beziers) */
function toPath(pts) {
  if (!pts.length) return "";
  let d = `M${pts[0][0].toFixed(2)},${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;

    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;

    d += ` C${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${p2[0].toFixed(2)},${p2[1].toFixed(2)}`;
  }
  return d;
}

/* ------------------------------------------------------------------
   THE RHYTHM: smooth speed along the path (1 = normal walking).
   Gentle start, smooth slow-down through the loop, soft pauses.
------------------------------------------------------------------- */
const LOOP_SPEED = 0.55;     // lower = slower through the loop
const PAUSE_WIDTH = 0.035;   // wider = softer, less jerky pause
const END_AT = 0.9;          // finishes at 90% of time, trail fades in the last 10%

const smoothstep = (edge0, edge1, x) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

// Cumulative arc length along control points (0 to 1)
const CHORD = BASE.reduce((acc, p, i) => {
  const prev = i ? acc[i - 1] : 0;
  const dist = i ? Math.hypot(p[0] - BASE[i - 1][0], p[1] - BASE[i - 1][1]) : 0;
  acc.push(prev + dist);
  return acc;
}, []);
const totalLen = CHORD[CHORD.length - 1] || 1;
const FRAC = CHORD.map((v) => v / totalLen);

const LOOP_A = FRAC[LOOP_START];
const LOOP_B = FRAC[LOOP_END];
const PAUSES = PAUSE_POINTS.map((i) => FRAC[i]);

const speedAt = (s) => {
  const u = clamp01(s);

  // Soft ease-in at the top
  const startEase = 0.35 + 0.65 * smoothstep(0.0, 0.09, u);

  // Extra-smooth slow-down into and out of the loop
  const enterLoop = smoothstep(LOOP_A - 0.085, LOOP_A + 0.065, u);
  const exitLoop = smoothstep(LOOP_B - 0.065, LOOP_B + 0.085, u);
  const loopFactor = clamp01(enterLoop - exitLoop);
  const loopMod = 1 - (1 - LOOP_SPEED) * loopFactor;

  // Soft, wide pauses
  let pauseMod = 1;
  for (let i = 0; i < PAUSES.length; i++) {
    const d = (u - PAUSES[i]) / PAUSE_WIDTH;
    const dip = Math.exp(-0.5 * d * d);
    pauseMod *= 1 - 0.75 * dip;
  }

  // Gentle ease-out as she glides down the middle at the end
  const endEase = 1 - 0.55 * smoothstep(0.82, 1.0, u);

  return Math.max(0.08, startEase * loopMod * pauseMod * endEase);
};

// High-resolution cumulative time lookup table for smooth constant/rhythm-mapped motion
const TABLE_N = 4000;
const TT = (() => {
  const t = new Float64Array(TABLE_N + 1);
  t[0] = 0;
  for (let i = 1; i <= TABLE_N; i++) {
    const sMid = (i - 0.5) / TABLE_N;
    t[i] = t[i - 1] + 1 / TABLE_N / speedAt(sMid);
  }
  const maxT = t[TABLE_N] || 1;
  for (let i = 0; i <= TABLE_N; i++) {
    t[i] /= maxT;
  }
  return t;
})();

function distanceAt(tm) {
  const tNorm = clamp01(tm);
  let lo = 0;
  let hi = TABLE_N;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (TT[mid] <= tNorm) lo = mid;
    else hi = mid;
  }
  const span = TT[lo + 1] - TT[lo];
  const frac = span > 1e-9 ? (tNorm - TT[lo]) / span : 0;
  return clamp01((lo + frac) / TABLE_N);
}

/**
- Props
-  duration   total length in seconds (default 12)
-  delay      seconds before it starts (default 0)
-  playKey    change this value to restart (not needed for normal use)
-  onComplete called once when the ladybug and her trail have faded out
-  variant    "dots" (round) | "pixels" (square pixel art)
 */
export default function Ladybug({
  duration = 12,
  delay = 0,
  playKey = 0,
  onComplete,
  variant = "dots",
}) {
  const uid = useId().replace(/:/g, "");
  const glowId = `glow-${uid}`;
  const shadowId = `shadow-${uid}`;

  const stageRef = useRef(null);
  const travelRef = useRef(null);
  const trailRef = useRef(null);
  const pathRefs = useRef([]);
  const doneRef = useRef(onComplete);
  doneRef.current = onComplete;

  const parts = useMemo(
    () => ({
      body: <Cells cells={BODY} variant={variant} />,
      legs: LEGS.map((leg) => ({ leg, el: <Cells cells={leg.cells} variant={variant} /> })),
      antenna: <Cells cells={ANTENNA.cells} variant={variant} />,
    }),
    [variant]
  );

  /* The animation loop. Runs outside React, so it never re-renders. */
  useEffect(() => {
    const stage = stageRef.current;
    const travel = travelRef.current;
    const trail = trailRef.current;
    const paths = pathRefs.current.filter(Boolean);
    if (!stage || !travel || !trail || paths.length === 0) return;
    const guide = paths[0];

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = duration * 1000;
    const startAt = performance.now() + delay * 1000;

    let vw = 0, vh = 0, size = 0, len = 1;
    let raf = 0;
    let finished = false;
    let resting = false;
    let heading = null;
    let last = performance.now();

    stage.classList.remove("lb-resting");
    travel.style.opacity = "0";
    trail.style.opacity = "0";

    // Fit the drawing to the screen (also runs when the window is resized)
    const layout = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      const sy = (1.18 * vh) / 955;
      const sx = Math.min(sy, (0.86 * vw) / 235);
      const pts = BASE.map(([x, y]) => [vw / 2 + (x - 432) * sx, (y - 30) * sy - 0.097 * vh]);
      const d = toPath(pts);
      size = travel.offsetWidth;
      paths.forEach((p) => p.setAttribute("d", d));
      len = guide.getTotalLength();
const widths = [
  Math.max(8, size * 0.21),   // soft outer magic halo
  Math.max(3, size * 0.041),  // sleek neon body
  Math.max(1.2, size * 0.035), // crisp bright thread core
];      paths.forEach((p, i) => {
        p.style.strokeDasharray = `${len} ${len}`;
        p.style.strokeWidth = `${widths[i]}`;
      });
    };
    layout();
    window.addEventListener("resize", layout);

    const tick = (now) => {
      const t = (now - startAt) / total;
      if (t < 0) {
        raf = requestAnimationFrame(tick);
        return;
      }
      if (t >= 1) {
        travel.style.opacity = "0";
        trail.style.opacity = "0";
        if (!finished) {
          finished = true;
          doneRef.current?.();
        }
        return;
      }

      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // reduced motion: just a calm fade in place, no walking and no trail
      if (reduce) {
        const o = smoothstep(0, 0.15, t) * (1 - smoothstep(0.8, 1, t));
        travel.style.transform = `translate3d(${vw / 2 - size / 2}px, ${vh * 0.42 - size / 2}px, 0) rotate(180deg)`;
        travel.style.opacity = o.toFixed(3);
        raf = requestAnimationFrame(tick);
        return;
      }

      const tm = clamp01(t / END_AT);
      const s = distanceAt(tm);
      const v = speedAt(s);
      const dist = s * len;

      const p = guide.getPointAtLength(dist);
      const a = guide.getPointAtLength(Math.max(0, dist - 4));
      const b = guide.getPointAtLength(Math.min(len, dist + 4));

      // face the way she is walking, turning with a tiny delay (head = up in the drawing)
      let target = (Math.atan2(b.x - a.x, -(b.y - a.y)) * 180) / Math.PI;
      if (heading === null) {
        heading = target;
      } else {
        let diff = target - heading;
        diff -= 360 * Math.round(diff / 360);
        heading += diff * (1 - Math.exp(-dt * 9));
      }

      const walk = clamp01((v - 0.1) / 0.5);  // 0 = paused, 1 = walking
      const rest = 1 - walk;
      const secs = (t * total) / 1000;
      // a little waddle when walking, a curious glance when paused
      const rot =
        heading +
        Math.sin(secs * 7) * 2.4 * walk +
        rest * (4 * Math.sin(secs * 2.1) + 2 * Math.sin(secs * 3.3));

      const isResting = v < 0.3;
      if (isResting !== resting) {
        resting = isResting;
        stage.classList.toggle("lb-resting", resting);
      }

      travel.style.transform = `translate3d(${(p.x - size / 2).toFixed(2)}px, ${(p.y - size / 2).toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      travel.style.opacity = (smoothstep(0, 0.04, t) * (1 - smoothstep(END_AT - 0.02, END_AT, t))).toFixed(3);

      // the glowing trail she draws behind her
      const offset = (len - dist).toFixed(1);
      paths.forEach((el) => (el.style.strokeDashoffset = offset));
      trail.style.opacity = (smoothstep(0, 0.03, t) * (1 - smoothstep(END_AT, 1, t))).toFixed(3);

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", layout);
    };
  }, [duration, delay, playKey]);

  const renderLegs = (phases) =>
    parts.legs.map(({ leg, el }, i) => (
      <g key={i} className={`lb-leg lb-leg--${phases[i]}`} style={origin(leg.origin)}>
        {el}
      </g>
    ));

  return (
    <div ref={stageRef} className="lb-stage">
      {/* the glowing trail */}
      <svg ref={trailRef} className="lb-trail" aria-hidden="true">
        <defs>
          <filter id={`neon-${uid}`} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g filter={`url(#neon-${uid})`}>
          <path ref={(el) => (pathRefs.current[0] = el)} className="lb-trail-wide" />
          <path ref={(el) => (pathRefs.current[1] = el)} className="lb-trail-mid" />
          <path ref={(el) => (pathRefs.current[2] = el)} className="lb-trail-core" />
        </g>
      </svg>

      {/* 1. TRAVEL: moved by the loop above */}
      <div ref={travelRef} className="lb-travel">
        {/* 2. FLOAT: tiny bobbing (CSS), separate so transforms never clash */}
        <div className="lb-float">
          <svg
            className="lb-svg"
            viewBox={`0 0 ${W * C} ${H * C}`}
            role="img"
            aria-label="A small ladybug walking down the screen"
          >
            <defs>
              <radialGradient id={glowId}>
  <stop offset="0%" stopColor="#ff2a2a" stopOpacity="0.32" />
  <stop offset="45%" stopColor="#ff1a24" stopOpacity="0.14" />
  <stop offset="100%" stopColor="#ff1a24" stopOpacity="0" />
</radialGradient>
              <radialGradient id={shadowId}>
                <stop offset="0%" stopColor="#000" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#000" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* red aura */}
            <circle cx={72} cy={84} r={135} fill={`url(#${glowId})`} />
            <ellipse cx={76} cy={94} rx={50} ry={52} fill={`url(#${shadowId})`} />

            {/* legs (tripod walking: opposite legs swing the other way) */}
            <g>{renderLegs("aba")}</g>
            <g transform={MIRROR}>{renderLegs("bab")}</g>

            {/* antennae */}
            <g className="lb-antenna lb-antenna--l" style={origin(ANTENNA.origin)}>
              {parts.antenna}
            </g>
            <g transform={MIRROR}>
              <g className="lb-antenna lb-antenna--r" style={origin(ANTENNA.origin)}>
                {parts.antenna}
              </g>
            </g>

            {/* body */}
            <g>{parts.body}</g>
          </svg>
        </div>
      </div>
    </div>
  );
}