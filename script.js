/* ==========================================================================
   Kenan | Code & Circuits Guy: small enhancements
   --------------------------------------------------------------------------
   The page works fully without this file. It adds:
     1. Header: background on scroll, current-section marker, progress bar
     2. Step-in entrance for content as it scrolls into view
     3. Soft spotlight on project cards that follows the pointer
     4. Pixel icons + the pixel cat (drawn from small bitmaps below)
     5. A live double pendulum in the hero, plus live GitHub and Lichess panels
        (with a live board while I play chess)
     6. Hidden commands: type a word anywhere on the page
          whoami · sudo · coffee · quote · wave · matrix · warp · play
        plus the Konami code (up up down down left right left right b a)
     7. Screensaver after 90 s without input (or type "warp")
     8. Schrödinger’s Cat: a tiny quantum game (click the cat or type "play")
   ========================================================================== */
"use strict";

/* Messages for the hidden commands. Edit freely. */
const MESSAGES = {
  whoami: "guest · visiting Kenan: student, founder of Barcona Systems, code & circuits guy.",
  sudo: "Permission denied: guest is not in the sudoers file. This incident will be reported. (To nobody. But still.)",
  coffee: "418 I’m a teapot. Brewing anyway. Productivity +10 for the next 25 minutes. Maybe try Flow?",
  quote: "“Force without power falls to its own weight.”",
  wave: {
    art:
      "            ___\n" +
      "        .-~~   ~~-.\n" +
      "     .-~    .-~~-. \\\n" +
      "   .~     .~      '~'\n" +
      "~~~   ~~~~   ~~~~~   ~~~",
    text: "The great wave, in five lines of ASCII.",
  },
  matrix: "Wake up, guest … (any key or click to stop)",
  konami: "Cheat code accepted. +30 lives, unlimited coffee, zero bugs (that last one is a lie).",
  reduced: "Skipped: your system asks for reduced motion.",
};

/* --------------------------------------------------------------------------
   Pixel art (original). Each string is one row; each character one pixel.
   Icons: "X" = filled (drawn in the current text colour), "." = empty.
   -------------------------------------------------------------------------- */
const ICONS = {
  code: [
    "...X...XX...",
    "..X...X..X..",
    ".X....X...X.",
    "X....X.....X",
    ".X...X....X.",
    "..X.X....X..",
    "...XX...X...",
  ],
  gear: [
    "....X....",
    ".X.XXX.X.",
    "..XX.XX..",
    ".XX...XX.",
    "XXX...XXX",
    ".XX...XX.",
    "..XX.XX..",
    ".X.XXX.X.",
    "....X....",
  ],
  chip: [
    "...X.X.X...",
    "..XXXXXXX..",
    "XXX.....XXX",
    "..X.XXX.X..",
    "XXX.X.X.XXX",
    "..X.XXX.X..",
    "XXX.....XXX",
    "..XXXXXXX..",
    "...X.X.X...",
  ],
  robot: [
    ".....X.....",
    ".....X.....",
    "..XXXXXXX..",
    ".X.......X.",
    ".X.XX.XX.X.",
    "XX.......XX",
    ".X..XXX..X.",
    ".X.......X.",
    "..XXXXXXX..",
  ],
  flask: [
    "..XXXXX..",
    "...X.X...",
    "...X.X...",
    "...X.X...",
    "..X...X..",
    ".X.....X.",
    "X..X.X..X",
    "X.XXXXX.X",
    ".XXXXXXX.",
  ],
  arrow: [
    "..XXXX",
    "....XX",
    "...X.X",
    "..X..X",
    ".X....",
    "X.....",
  ],
};

/* The ginger cat sitting on top of the contact box (an original sprite). */
const CAT_SIT = [
  "..........................",
  ".....kk........kk.........",
  "....kbbk......kbbk........",
  "....kbpbkkkkkkbpbk........",
  "....kbppbbbbbbppbk........",
  "....kbbbbbbbbbbbbk........",
  "....kbbbbbbbbbbbbk........",
  "....kbbbbbbbbbbbbk........",
  "....kbbeebbbbeebbk........",
  "..wwwbbbbbbbbbbbbwww......",
  "....kbbbbbnnbbbbbk........",
  "..wwwbbbbbbbbbbbbwww.kk...",
  "....kbbbbbbbbbbbbk..kbbk..",
  "...kbbbbbbbbbbbbbbk.kbbk..",
  "...kssbbbbbbbbbbssk..kbbk.",
  "..kbbbbbbbbbbbbbbbbk.kbbk.",
  "..kbssbbkbbbbkbbssbk.kbbk.",
  "..kbbbbbkbbbbkbbbbbk.kbk..",
  "...kbbbbkbbbbkbbbbkkkbbk..",
  "....kbbbkbbbbkbbbbbbbbk...",
  ".....kkbkbbbbkbkkkkbbk....",
  ".......kkkkkkkk....kk.....",
];
/* Blinking: the line eyes close for a moment. */
const CAT_SIT_BLINK_ROWS = { 8: "....kbbbbbbbbbbbbk........" };
const CAT_SIT_COLORS = {          // a ginger cat
  k: "#06110a", b: "#f2a65e", s: "#d4782f", p: "#ffd1da",
  e: "#06110a", n: "#e0607a", w: "#d8f5e0",
}

/* Game sprites (originals). The running ginger cat, two frames. */
const RUN_CAT = [[
  "..k............k...kk...",
  ".kbk..........kbkkkbbk..",
  "kbbk.........kbpbbbbpk..",
  "kbbk.........kbbbbbbbk..",
  "kbbk....kkkkkkbbbbbbbbk.",
  "kbbk.kkkbbbbbbbbbbeebbk.",
  ".kbbkbbbsbbsbbsbbbbbbbk.",
  "..kbbbbbsbbsbbsbbbbbbnk.",
  "...kbbbbbbbbbbbbbbbbbk..",
  "...kbbbbbbbbbbbbbbbbk...",
  "....kbbbbbbbbbbbkkkk....",
  "...kbbbbbbbbbbbbk.......",
  "...kbbkkkkkkkkkbbk......",
  "..kbbk........kbbk......",
  "...kk..........kk.......",
], [
  "..k............k...kk...",
  ".kbk..........kbkkkbbk..",
  "kbbk.........kbpbbbbpk..",
  "kbbk.........kbbbbbbbk..",
  "kbbk....kkkkkkbbbbbbbbk.",
  "kbbk.kkkbbbbbbbbbbeebbk.",
  ".kbbkbbbsbbsbbsbbbbbbbk.",
  "..kbbbbbsbbsbbsbbbbbbnk.",
  "...kbbbbbbbbbbbbbbbbbk..",
  "...kbbbbbbbbbbbbbbbbk...",
  "....kbbbbbbbbbbbkkkk....",
  ".....kkbbbbbbbkk........",
  "......kbbkkkbbk.........",
  ".......kbbkkbbk.........",
  "........kk..kk..........",
]];
const RUN_CAT_COLORS = {
  k: "#06110a", b: "#f2a65e", s: "#d4782f", p: "#ffd1da", e: "#06110a", n: "#e0607a",
};
/* The lab: a poison flask, a Geiger counter and a fish. */
const FLASK = [
  "...kkk...",
  "...kck...",
  "...kck...",
  "..kkgkk..",
  "..kgggk..",
  ".kgggggk.",
  "kgvvvvvgk",
  "kvvhvvvvk",
  "kvvvvvvvk",
  "kvvvvvhvk",
  ".kvvvvvk.",
  "..kkkkk..",
];
const GEIGER = [
  "..........k.",
  ".........kk.",
  "kkkkkkkkkk..",
  "kyyyyyyyyk..",
  "kykkkkkkyk..",
  "kykwwwrwyk..",
  "kykwwrwwyk..",
  "kykkkkkkyk..",
  "kyyyyyyyyk..",
  "kyykyykyyk..",
  "kkkkkkkkkk..",
];
const FISH = [
  "..kkkk..k.",
  ".kffffkkfk",
  "kfeffffffk",
  ".kffffkkfk",
  "..kkkk..k.",
];
const LAB_COLORS = {
  k: "#06110a", c: "#8a5a3c", g: "#9aa3b0", v: "#7cfc5a", h: "#e8ffe0",
  y: "#f2c94c", w: "#e8eee9", r: "#e0607a", f: "#8fd3ff", e: "#06110a",
};

(function () {
  const IDLE_MS = 90000;   // screensaver delay
  const MATRIX_MS = 6000;  // matrix length

  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  const toastEl = document.getElementById("toast");
  const SVGNS = "http://www.w3.org/2000/svg";

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  /* Turns a bitmap into a crisp SVG (one <path> per colour). */
  function pixelSVG(rows, colors) {
    const h = rows.length;
    const w = rows[0].length;
    const paths = {};
    rows.forEach(function (row, y) {
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch === ".") continue;
        (paths[ch] = paths[ch] || []).push("M" + x + " " + y + "h1v1h-1z");
      }
    });
    const svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.setAttribute("width", w);
    svg.setAttribute("height", h);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    Object.keys(paths).forEach(function (ch) {
      const p = document.createElementNS(SVGNS, "path");
      p.setAttribute("d", paths[ch].join(""));
      p.setAttribute("fill", colors && colors[ch] ? colors[ch] : "currentColor");
      svg.append(p);
    });
    return svg;
  }

  /* Same bitmap, drawn onto a small canvas (for the game). */
  function pixelCanvas(rows, colors) {
    const c = document.createElement("canvas");
    c.width = rows[0].length;
    c.height = rows.length;
    const x = c.getContext("2d");
    rows.forEach(function (row, y) {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        x.fillStyle = colors[row[i]];
        x.fillRect(i, y, 1, 1);
      }
    });
    return c;
  }

  function withRows(base, changes) {
    return base.map(function (row, i) { return changes[i] || row; });
  }

  /* ---- 1. Header ---------------------------------------------------------- */
  const topbar = document.querySelector(".topbar");
  const bar = document.getElementById("progress");
  const navLinks = Array.from(document.querySelectorAll(".nav a"));
  const sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute("href")); });

  function onScroll() {
    topbar.classList.toggle("scrolled", window.scrollY > 8);

    // block progress bar: width snaps to whole 12px blocks
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const share = max > 0 ? window.scrollY / max : 0;
    bar.style.width = Math.round((share * window.innerWidth) / 12) * 12 + "px";

    // current section = the one crossing 40% of the screen height
    const mid = window.innerHeight * 0.4;
    let current = -1;
    sections.forEach(function (s, i) {
      if (s && s.getBoundingClientRect().top <= mid) current = i;
    });
    if (max > 0 && window.scrollY >= max - 4) current = sections.length - 1;
    navLinks.forEach(function (a, i) {
      if (i === current) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---- 2. Entrance animations --------------------------------------------- */
  const reveals = Array.from(document.querySelectorAll(".reveal"));
  if (REDUCED || !("IntersectionObserver" in window)) {
    reveals.forEach(function (r) { r.classList.add("in"); });
  } else {
    const io = new IntersectionObserver(function (entries) {
      let n = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.style.setProperty("--delay", Math.min(n++, 6) * 80 + "ms");
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    reveals.forEach(function (r) { io.observe(r); });
  }

  /* ---- 3. Project card spotlight ------------------------------------------ */
  document.querySelectorAll(".project").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  /* ---- 4. Pixel icons + cat ----------------------------------------------- */
  document.querySelectorAll(".picon[data-icon]").forEach(function (slot) {
    const bitmap = ICONS[slot.dataset.icon];
    if (bitmap) slot.append(pixelSVG(bitmap));
  });

  const mascot = document.getElementById("mascot");
  const sprite = document.getElementById("mascot-sprite");
  if (mascot && sprite) {
    const open = pixelSVG(CAT_SIT, CAT_SIT_COLORS);
    const shut = pixelSVG(withRows(CAT_SIT, CAT_SIT_BLINK_ROWS), CAT_SIT_COLORS);
    open.classList.add("open-frame");
    shut.classList.add("blink-frame");
    sprite.append(open, shut);
    mascot.hidden = false;
    mascot.addEventListener("click", function () { schrodinger(mascot); });
    if (!REDUCED) {
      (function blink() {
        setTimeout(function () {
          sprite.classList.add("blinking");
          setTimeout(function () { sprite.classList.remove("blinking"); blink(); }, 160);
        }, 2500 + Math.random() * 2500);
      })();
    }
  }

  /* ---- 5. Hero double pendulum --------------------------------------------
     A real double pendulum: two point masses on light rods, moved by the
     exact equations of motion (Lagrangian mechanics), integrated with
     4th-order Runge-Kutta in 1 ms steps. Gravity is 9.81 m/s², the rods are
     1.0 m and 0.9 m long, each weight is 1 kg, and a little joint friction
     slowly takes energy out, as in a real one.
     Grab the inner weight: the outer one swings from your hand.
     Grab the outer weight: the arm follows it. Let go while moving to throw.
     Pauses when off screen.                                                 */
  (function initPendulum() {
    const box = document.getElementById("toy");
    const canvas = document.getElementById("toy-canvas");
    if (!box || !canvas || !canvas.getContext) return;
    const hero = box.parentElement;
    const ctx = canvas.getContext("2d");
    const out1 = document.getElementById("toy-t1");
    const out2 = document.getElementById("toy-t2");
    const outE = document.getElementById("toy-e");
    const resetBtn = document.getElementById("toy-reset");

    // Physical constants (SI units)
    const G = 9.81;            // gravity, m/s²
    const L1 = 1.0, L2 = 0.9;  // rod lengths, m
    const M1 = 1.0, M2 = 1.0;  // masses, kg
    const FRICTION = 0.004;    // joint friction, 1/s
    const H = 1 / 1000;        // integration step, s
    const MAX_W = 30;          // limit for thrown angular speed, rad/s
    const V_MIN = -(M1 + M2) * G * L1 - M2 * G * L2; // potential energy at rest

    const START = [2.1, 2.9, 0, 0]; // released from high up, at rest
    let s = REDUCED ? [0, 0, 0, 0] : START.slice(); // θ1, θ2, ω1, ω2

    let w = 0, h = 0, scale = 1, px0 = 0, py0 = 0, r1 = 10, r2 = 12;
    let grab = 0;              // 0 = free, 1 = inner weight held, 2 = outer weight held
    let aim = null;            // pointer position in metres, relative to the pivot
    let alpha1 = 0;            // estimated angular acceleration of the held inner arm
    let trail = [];            // recent positions of the outer weight (metres)
    let simTime = 0, lastNow = 0, lastReadout = 0;
    let running = false, visible = true, raf = 0;

    /* Time derivatives of the state. While the inner weight is held, its
       motion is given (θ1, ω1, alpha1) and only the outer arm is free. */
    function deriv(t1, t2, w1, w2) {
      const d = t1 - t2;
      const sd = Math.sin(d), cd = Math.cos(d);
      if (grab === 1) {
        const a2 = (-G * Math.sin(t2) - L1 * alpha1 * cd + L1 * w1 * w1 * sd) / L2 - FRICTION * (w2 - w1);
        return [w1, w2, 0, a2];
      }
      const den = 2 * M1 + M2 - M2 * Math.cos(2 * d);
      const a1 = (-G * (2 * M1 + M2) * Math.sin(t1) - M2 * G * Math.sin(t1 - 2 * t2) -
        2 * sd * M2 * (w2 * w2 * L2 + w1 * w1 * L1 * cd)) / (L1 * den) - FRICTION * w1;
      const a2 = (2 * sd * (w1 * w1 * L1 * (M1 + M2) + G * (M1 + M2) * Math.cos(t1) +
        w2 * w2 * L2 * M2 * cd)) / (L2 * den) - FRICTION * (w2 - w1);
      return [w1, w2, a1, a2];
    }

    function rk4(dt) {
      const k1 = deriv(s[0], s[1], s[2], s[3]);
      const k2 = deriv(s[0] + k1[0] * dt / 2, s[1] + k1[1] * dt / 2, s[2] + k1[2] * dt / 2, s[3] + k1[3] * dt / 2);
      const k3 = deriv(s[0] + k2[0] * dt / 2, s[1] + k2[1] * dt / 2, s[2] + k2[2] * dt / 2, s[3] + k2[3] * dt / 2);
      const k4 = deriv(s[0] + k3[0] * dt, s[1] + k3[1] * dt, s[2] + k3[2] * dt, s[3] + k3[3] * dt);
      for (let i = 0; i < 4; i++) s[i] += (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) * dt / 6;
    }

    function energy() {
      const [t1, t2, w1, w2] = s;
      const kin = 0.5 * M1 * L1 * L1 * w1 * w1 +
        0.5 * M2 * (L1 * L1 * w1 * w1 + L2 * L2 * w2 * w2 + 2 * L1 * L2 * w1 * w2 * Math.cos(t1 - t2));
      const pot = -(M1 + M2) * G * L1 * Math.cos(t1) - M2 * G * L2 * Math.cos(t2);
      return kin + pot - V_MIN;
    }

    // Angle difference wrapped to (-π, π]
    function wrap(a) {
      return a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
    }

    function clampW(v) {
      return Math.max(-MAX_W, Math.min(MAX_W, v));
    }

    /* Moves the held weight toward the pointer for this frame and works out
       how fast the arms are turning, so letting go keeps that speed. */
    function followPointer(dt) {
      if (!aim || dt <= 0) return;
      const k = Math.min(1, dt * 60 * 0.45); // light smoothing of the velocity estimate
      if (grab === 1) {
        const target = Math.atan2(aim.x, aim.y);
        const newW = clampW(wrap(target - s[0]) / dt);
        alpha1 = Math.max(-400, Math.min(400, (newW - s[2]) / dt)) * k;
        s[2] += (newW - s[2]) * k;
        return;
      }
      // Outer weight held: solve the two-link arm for the pointer position.
      let x = aim.x, y = aim.y;
      let dist = Math.hypot(x, y);
      const lo = Math.abs(L1 - L2) + 1e-3, hi = L1 + L2 - 1e-3;
      if (dist < lo || dist > hi) {
        const c = Math.max(lo, Math.min(hi, dist)) / (dist || 1);
        x *= c; y *= c; dist = Math.hypot(x, y);
      }
      const base = Math.atan2(x, y);
      const off = Math.acos((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist));
      // Two ways to bend the elbow: keep the one closest to the current pose.
      const a = base + off, b = base - off;
      const t1 = Math.abs(wrap(a - s[0])) < Math.abs(wrap(b - s[0])) ? a : b;
      const t2 = Math.atan2(x - L1 * Math.sin(t1), y - L1 * Math.cos(t1));
      const nw1 = clampW(wrap(t1 - s[0]) / dt), nw2 = clampW(wrap(t2 - s[1]) / dt);
      s[2] += (nw1 - s[2]) * k;
      s[3] += (nw2 - s[3]) * k;
      s[0] = s[0] + wrap(t1 - s[0]);
      s[1] = s[1] + wrap(t2 - s[1]);
    }

    function step(dt) {
      followPointer(dt);
      if (grab === 2) { simTime += dt; return; } // both angles set by the hand
      let left = dt;
      while (left > 1e-9) {
        const hstep = Math.min(H, left);
        rk4(hstep);
        left -= hstep;
      }
      simTime += dt;
    }

    /* ---- drawing ---- */
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scale = (Math.min(w, h) * 0.46) / (L1 + L2); // pixels per metre
      px0 = w / 2;
      py0 = h / 2;
      r1 = Math.max(9, scale * 0.085);
      r2 = Math.max(10, scale * 0.095);
    }

    function joints() {
      const x1 = L1 * Math.sin(s[0]), y1 = L1 * Math.cos(s[0]);
      return { x1: x1, y1: y1, x2: x1 + L2 * Math.sin(s[1]), y2: y1 + L2 * Math.cos(s[1]) };
    }

    function bob(x, y, r, held) {
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
      g.addColorStop(0, "#f2fff6");
      g.addColorStop(0.35, "#8fd8a5");
      g.addColorStop(1, "#2f5a3c");
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.beginPath();
      ctx.arc(x + 3, y + 5, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      if (held) {
        ctx.strokeStyle = "rgba(216, 245, 224, 0.6)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, r + 6, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const j = joints();
      const X = function (m) { return px0 + m * scale; };
      const Y = function (m) { return py0 + m * scale; };

      // reach circle
      ctx.strokeStyle = "rgba(143, 216, 165, 0.08)";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 7]);
      ctx.beginPath();
      ctx.arc(px0, py0, (L1 + L2) * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // trail of the outer weight, fading with age
      const now = simTime;
      trail.push({ x: j.x2, y: j.y2, t: now });
      while (trail.length && now - trail[0].t > 2.6) trail.shift();
      ctx.lineCap = "round";
      ctx.lineWidth = 2;
      for (let i = 1; i < trail.length; i++) {
        const age = (now - trail[i].t) / 2.6;
        ctx.strokeStyle = "rgba(143, 216, 165, " + (0.55 * (1 - age) * (1 - age)).toFixed(3) + ")";
        ctx.beginPath();
        ctx.moveTo(X(trail[i - 1].x), Y(trail[i - 1].y));
        ctx.lineTo(X(trail[i].x), Y(trail[i].y));
        ctx.stroke();
      }

      // rods
      ctx.strokeStyle = "#5fa36f";
      ctx.lineWidth = Math.max(3, scale * 0.028);
      ctx.beginPath();
      ctx.moveTo(px0, py0);
      ctx.lineTo(X(j.x1), Y(j.y1));
      ctx.lineTo(X(j.x2), Y(j.y2));
      ctx.stroke();

      // pivot
      ctx.fillStyle = "#172419";
      ctx.fillRect(px0 - 22, py0 - 12, 44, 6);
      ctx.fillStyle = "#3f7d52";
      ctx.fillRect(px0 - 22, py0 - 14, 44, 3);
      ctx.fillStyle = "#d8f5e0";
      ctx.beginPath();
      ctx.arc(px0, py0, 4.5, 0, Math.PI * 2);
      ctx.fill();

      bob(X(j.x1), Y(j.y1), r1, grab === 1);
      bob(X(j.x2), Y(j.y2), r2, grab === 2);
      ctx.fillStyle = "#0b0f0c";
      ctx.beginPath();
      ctx.arc(X(j.x1), Y(j.y1), 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    function readout(force) {
      if (!force && simTime - lastReadout < 0.1) return;
      lastReadout = simTime;
      const deg = function (a) { return (wrap(a) * 180 / Math.PI).toFixed(1) + "°"; };
      out1.textContent = deg(s[0]);
      out2.textContent = deg(s[1]);
      outE.textContent = energy().toFixed(2) + " J";
    }

    function loop(now) {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(1 / 30, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;
      step(dt);
      draw();
      readout(false);
    }

    function update() {
      const should = visible && !document.hidden;
      if (should && !running) {
        running = true;
        lastNow = performance.now();
        raf = requestAnimationFrame(loop);
      }
      if (!should && running) { running = false; cancelAnimationFrame(raf); }
    }

    /* ---- pointer ---- */
    function toMetres(e) {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left - px0) / scale, y: (e.clientY - r.top - py0) / scale };
    }

    function hit(p) {
      const j = joints();
      const d2 = Math.hypot(p.x - j.x2, p.y - j.y2) * scale;
      const d1 = Math.hypot(p.x - j.x1, p.y - j.y1) * scale;
      const reach = 30;
      if (d2 < reach && d2 <= d1) return 2;
      if (d1 < reach) return 1;
      return 0;
    }

    hero.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || e.target.closest("a, button, input, textarea")) return;
      const p = toMetres(e);
      const which = hit(p);
      if (!which) return;
      e.preventDefault();
      grab = which;
      aim = p;
      alpha1 = 0;
      hero.setPointerCapture(e.pointerId);
      hero.classList.add("toy-grabbing");
      update();
    });

    hero.addEventListener("pointermove", function (e) {
      const p = toMetres(e);
      if (grab) { aim = p; return; }
      if (e.pointerType === "mouse") {
        const over = hit(p) && !e.target.closest("a, button");
        hero.classList.toggle("toy-grab", !!over);
      }
    });

    function release() {
      if (!grab) return;
      grab = 0;
      aim = null;
      alpha1 = 0;
      hero.classList.remove("toy-grabbing");
    }
    hero.addEventListener("pointerup", release);
    hero.addEventListener("pointercancel", release);
    hero.addEventListener("lostpointercapture", release);

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        s = START.slice();
        trail = [];
        readout(true);
        if (!running) draw();
      });
    }

    size();
    draw();
    readout(true);
    box.classList.add("ready");

    window.addEventListener("resize", function () { size(); trail = []; if (!running) draw(); });
    document.addEventListener("visibilitychange", update);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        update();
      }).observe(box);
    }
    update();
  })();

  /* ---- 5b. Live GitHub panel -----------------------------------------------
     Lists my most recently updated public repositories, straight from the
     GitHub API (no key needed; 60 requests per hour per visitor, so the
     answer is kept for 10 minutes). Add repo names to HIDE to leave them out. */
  (function initActivity() {
    const list = document.getElementById("activity-list");
    if (!list) return;
    const USER = "TheGreatWave21";
    const HIDE = ["TheGreatWave21", "test"];
    const SHOW = 4;
    const KEY = "gh-activity-v1";
    const MAX_AGE = 10 * 60 * 1000;

    function ago(iso) {
      const sec = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
      const steps = [[60, "second"], [60, "minute"], [24, "hour"], [7, "day"], [4.35, "week"], [12, "month"], [Infinity, "year"]];
      let v = sec;
      for (const [size, unit] of steps) {
        if (v < size) {
          const n = Math.floor(v);
          if (unit === "second") return "just now";
          return n + " " + unit + (n === 1 ? "" : "s") + " ago";
        }
        v /= size;
      }
      return "";
    }

    function render(repos) {
      list.replaceChildren();
      if (!repos.length) {
        list.append(el("li", "activity-status", "No public activity yet."));
        return;
      }
      repos.forEach(function (r, i) {
        const li = el("li", "activity-item");
        const a = el("a", "activity-link");
        a.href = r.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        const top = el("span", "activity-top");
        top.append(el("span", "activity-name", r.name));
        const time = el("time", "activity-time", (i === 0 ? "latest · " : "") + "updated " + ago(r.pushed));
        time.dateTime = r.pushed;
        top.append(time);
        a.append(top);
        if (r.desc) a.append(el("span", "activity-desc", r.desc));
        if (r.lang) a.append(el("span", "activity-lang", r.lang));
        a.append(el("span", "sr-only", " (opens in a new tab)"));
        li.append(a);
        list.append(li);
      });
    }

    function fail() {
      list.replaceChildren(el("li", "activity-status", "Live activity couldn’t load right now. See all repositories on GitHub."));
    }

    try {
      const cached = JSON.parse(sessionStorage.getItem(KEY) || "null");
      if (cached && Date.now() - cached.t < MAX_AGE) { render(cached.repos); return; }
    } catch (e) { /* storage unavailable: just fetch */ }

    fetch("https://api.github.com/users/" + USER + "/repos?sort=pushed&per_page=20", {
      headers: { Accept: "application/vnd.github+json" },
    })
      .then(function (res) { if (!res.ok) throw new Error(res.status); return res.json(); })
      .then(function (data) {
        const repos = data
          .filter(function (r) { return !r.fork && !r.archived && HIDE.indexOf(r.name) === -1; })
          .slice(0, SHOW)
          .map(function (r) {
            return { name: r.name, url: r.html_url, desc: r.description || "", lang: r.language || "", pushed: r.pushed_at };
          });
        try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), repos: repos })); } catch (e) { /* ignore */ }
        render(repos);
      })
      .catch(fail);
  })();

  let reloadChess = function () {};

  /* ---- 5c. Live chess panel -------------------------------------------------
     My Lichess ratings, straight from the public Lichess API (no key needed).
     The answer is kept for 10 minutes. Change MODES to show other game types. */
  (function initChess() {
    const list = document.getElementById("chess-stats");
    const meta = document.getElementById("chess-meta");
    if (!list) return;
    const USER = "Schildie";
    const PROFILE = "https://lichess.org/@/" + USER;
    const MODES = [
      ["bullet", "Bullet"],
      ["blitz", "Blitz"],
      ["rapid", "Rapid"],
      ["puzzle", "Puzzles"],
    ];
    const KEY = "lichess-v1";
    const MAX_AGE = 10 * 60 * 1000;
    const fmt = function (n) { return Number(n).toLocaleString("en-US"); };

    function render(d) {
      list.replaceChildren();
      MODES.forEach(function (m) {
        const p = d.perfs[m[0]];
        if (!p) return;
        const li = el("li", "chess-stat");
        const a = el("a", "chess-link");
        a.href = m[0] === "puzzle" ? PROFILE : PROFILE + "/perf/" + m[0];
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.append(el("span", "chess-mode", m[1]));
        const r = el("span", "chess-rating", String(p.rating) + (p.prov ? "?" : ""));
        if (p.prov) r.title = "Provisional rating: not enough recent games yet";
        a.append(r);
        const sub = el("span", "chess-sub", fmt(p.games) + (m[0] === "puzzle" ? " puzzles" : " games"));
        if (p.prog) {
          const up = p.prog > 0;
          const t = el("span", "chess-trend " + (up ? "up" : "down"), (up ? "▲ " : "▼ ") + Math.abs(p.prog));
          t.title = "Rating change over the last 12 games";
          sub.append(" ", t);
        }
        a.append(sub);
        a.append(el("span", "sr-only", " (opens in a new tab)"));
        li.append(a);
        list.append(li);
      });
      if (meta && d.count) {
        const hours = Math.round((d.playTime ? d.playTime.total : 0) / 3600);
        meta.textContent = fmt(d.count.all) + " games played · " + fmt(d.count.win) + " wins" +
          (hours ? " · " + fmt(hours) + " hours at the board" : "");
      }
    }

    function fail() {
      list.replaceChildren(el("li", "activity-status", "Live ratings couldn’t load right now. See the profile on Lichess."));
    }

    function load(useCache) {
      try {
        const cached = JSON.parse(sessionStorage.getItem(KEY) || "null");
        if (useCache && cached && Date.now() - cached.t < MAX_AGE) { render(cached.d); return; }
      } catch (e) { /* storage unavailable: just fetch */ }
      fetchRatings();
    }
    reloadChess = function () { load(false); }; // used after a live game ends
    load(true);

    function fetchRatings() {
    fetch("https://lichess.org/api/user/" + USER, { headers: { Accept: "application/json" } })
      .then(function (res) { if (!res.ok) throw new Error(res.status); return res.json(); })
      .then(function (j) {
        if (j.disabled || !j.perfs) throw new Error("unavailable");
        // keep only what the panel shows
        const d = { perfs: {}, count: j.count, playTime: j.playTime };
        MODES.forEach(function (m) { if (j.perfs[m[0]]) d.perfs[m[0]] = j.perfs[m[0]]; });
        try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), d: d })); } catch (e) { /* ignore */ }
        render(d);
      })
      .catch(fail);
    }
  })();

  /* ---- 5d. Live chess -------------------------------------------------------
     While I play on Lichess, the site shows the game live: a LIVE badge in
     the header, and a pixel board in the chess panel with clocks and the
     ginger cat reacting to the game. Uses the public Lichess API only:
       /api/users/status?withGameIds=true   is Schildie playing? which game?
       /api/stream/game/{id}                every move and both clocks, live
     Checks every 20 s while the page is visible. After a game the result
     shows for a minute, then the panel goes back to the ratings.
     Test with any live game: add ?chess-live=GAMEID to the page address.    */
  (function initLive() {
    const box = document.getElementById("chess-live");
    const pill = document.getElementById("live-pill");
    if (!box || !window.fetch || !window.TextDecoder) return;
    const ME = "schildie";
    const POLL_MS = 20000;
    const SQ = 12;                                   // board square, in pixels
    const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
    const testId = new URLSearchParams(location.search).get("chess-live");

    /* original pixel pieces: "#" = body; the outline is added automatically */
    const SHAPES = {
      p: ["..........", "....##....", "...####...", "...####...", "....##....", "...####...", "....##....", "...####...", "..######..", ".########."],
      r: ["..#.##.#..", "..######..", "...####...", "...####...", "...####...", "...####...", "...####...", "..######..", ".########.", ".########."],
      n: ["....#.....", "...####...", "..######..", ".###.###..", "....####..", "...####...", "..#####...", "..######..", ".########.", ".########."],
      b: ["....##....", "...####...", "..###.##..", "..##.###..", "...####...", "....##....", "...####...", "..######..", ".########.", ".########."],
      q: [".#..##..#.", ".#.####.#.", "..######..", "...####...", "...####...", "....##....", "...####...", "..######..", ".########.", ".########."],
      k: ["....##....", "..######..", "....##....", "..######..", ".########.", "..######..", "...####...", "..######..", ".########.", ".########."],
    };
    const PIECE_COLORS = {
      w: { f: "#f4f7f4", h: "#ffffff", o: "#06110a" },
      b: { f: "#262b33", h: "#4a5361", o: "#06110a" },
    };
    const pieces = {};
    Object.keys(SHAPES).forEach(function (t) {
      ["w", "b"].forEach(function (side) {
        const m = SHAPES[t];
        const cv = document.createElement("canvas");
        cv.width = SQ; cv.height = SQ;
        const x = cv.getContext("2d");
        const on = function (cx, cy) { return cy >= 0 && cy < 10 && cx >= 0 && cx < 10 && m[cy][cx] === "#"; };
        for (let y = -1; y <= 10; y++) for (let xx = -1; xx <= 10; xx++) {
          let col = null;
          if (on(xx, y)) col = (!on(xx, y - 1) ? PIECE_COLORS[side].h : PIECE_COLORS[side].f);
          else if (on(xx + 1, y) || on(xx - 1, y) || on(xx, y + 1) || on(xx, y - 1)) col = PIECE_COLORS[side].o;
          if (col) { x.fillStyle = col; x.fillRect(xx + 1, y + 1, 1, 1); }
        }
        pieces[side + t] = cv;
      });
    });

    /* the panel: board, players, clocks and the cat */
    box.innerHTML = "";
    const head = el("p", "live-head");
    const grid = el("div", "live-grid");
    const board = el("canvas", "live-board");
    board.width = SQ * 8; board.height = SQ * 8;
    board.setAttribute("role", "img");
    const bctx = board.getContext("2d");
    const side = el("div", "live-side");
    const top = el("div", "live-player");
    const bottom = el("div", "live-player");
    const lastMove = el("p", "live-move");
    const catWrap = el("div", "live-cat");
    const bubble = el("span", "live-bubble", "hmm…");
    const watch = el("a", "live-watch", "Watch on Lichess");
    watch.target = "_blank";
    watch.rel = "noopener noreferrer";
    side.append(top, lastMove, bottom, watch);
    grid.append(board, side, catWrap);
    box.append(head, grid);

    // the cat's faces (changes to the sitting cat's rows)
    const eyesRow = CAT_SIT[8];
    const swap = function (row, xs, ch) { const a = row.split(""); xs.forEach(function (x) { a[x] = ch; }); return a.join(""); };
    const MOODS = {
      think: { rows: {}, text: "hmm…" },
      happy: { rows: { 7: swap(CAT_SIT[7], [8, 13], "e"), 8: swap(swap(eyesRow, [8, 13], "b"), [7, 9, 12, 14], "e") }, text: "yum!" },
      shock: { rows: { 7: swap(swap(CAT_SIT[7], [8, 14], "e"), [7, 13], "w") }, text: "oh no…" }, // big round eyes
    };
    const faces = {};
    Object.keys(MOODS).forEach(function (k) {
      const svg = pixelSVG(withRows(CAT_SIT, MOODS[k].rows), CAT_SIT_COLORS);
      svg.classList.add("live-face");
      faces[k] = svg;
      catWrap.append(svg);
    });
    catWrap.append(bubble);

    let G = null;          // the game being shown
    let ctrl = null;       // aborts the stream
    let endTimer = 0;

    function setMood(m, hold) {
      if (!G) return;
      G.mood = m;
      G.moodUntil = performance.now() + (hold || 0);
      Object.keys(faces).forEach(function (k) { faces[k].style.display = k === m ? "block" : "none"; });
      bubble.textContent = MOODS[m].text;
    }

    function parseFen(fen) {
      const rows = fen.split(" ")[0].split("/");
      const sq = [];
      rows.forEach(function (r) {
        const line = [];
        for (const ch of r) {
          if (/\d/.test(ch)) for (let i = 0; i < +ch; i++) line.push(null);
          else line.push((ch === ch.toUpperCase() ? "w" : "b") + ch.toLowerCase());
        }
        sq.push(line);
      });
      return { sq: sq, turn: fen.split(" ")[1] === "w" ? "white" : "black" };
    }
    function material(sq, color) {
      let m = 0;
      sq.forEach(function (r) { r.forEach(function (p) { if (p && p[0] === color[0]) m += VALUE[p[1]]; }); });
      return m;
    }

    function drawBoard() {
      if (!G || !G.pos) return;
      const flip = G.me === "black";
      const lm = G.lm ? [G.lm.slice(0, 2), G.lm.slice(2, 4)] : [];
      for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
        const rank = flip ? r : 7 - r, file = flip ? 7 - f : f;   // board square shown at (f, r)
        const name = "abcdefgh"[file] + (rank + 1);
        bctx.fillStyle = (rank + file) % 2 ? "#5fa36f" : "#2f5a3c";
        bctx.fillRect(f * SQ, r * SQ, SQ, SQ);
        if (lm.indexOf(name) >= 0) {
          bctx.fillStyle = "rgba(215, 245, 106, 0.5)";
          bctx.fillRect(f * SQ, r * SQ, SQ, SQ);
        }
        const p = G.pos.sq[7 - rank][file];
        if (p) bctx.drawImage(pieces[p], f * SQ, r * SQ);
      }
      board.setAttribute("aria-label", "Live chess board. " + (G.pos.turn === G.me ? "Kenan" : "The opponent") + " to move.");
    }

    function clock(sec) {
      sec = Math.max(0, sec);
      const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
      return m + ":" + String(s).padStart(2, "0") + (sec < 10 ? "." + Math.floor((sec % 1) * 10) : "");
    }
    function player(elm, color) {
      const pl = G.players[color] || {};
      const name = (pl.user && pl.user.name) || (pl.aiLevel ? "Stockfish level " + pl.aiLevel : "Anonymous");
      const title = pl.user && pl.user.title ? pl.user.title + " " : "";
      let t = color === "white" ? G.wc : G.bc;
      const ticking = G.live && G.pos && G.pos.turn === color && G.moves >= 2;
      if (ticking && t != null) t -= (performance.now() - G.at) / 1000;
      elm.replaceChildren(
        el("span", "live-dot " + color),
        el("span", "live-name", title + name + (pl.rating ? " (" + pl.rating + ")" : "")),
        el("span", "live-clock" + (ticking ? " on" : ""), t == null ? "–" : clock(t))
      );
    }
    function drawSide() {
      if (!G) return;
      const opp = G.me === "white" ? "black" : "white";
      player(top, opp);
      player(bottom, G.me);
      lastMove.textContent = G.lm ? "last move " + G.lm.slice(0, 2) + " → " + G.lm.slice(2, 4) : G.live ? "waiting for the first move" : "final position";
    }

    // the clocks tick between moves
    setInterval(function () { if (G && G.live && !document.hidden) drawSide(); }, 200);

    function show(on) {
      box.hidden = !on;
      if (pill) pill.hidden = !on;
    }

    function handle(o) {
      if (o.players) {                                   // first line: who plays what
        G.players = o.players;
        const w = o.players.white && o.players.white.user, b = o.players.black && o.players.black.user;
        G.me = b && b.id === ME ? "black" : "white";
        const kind = [o.speed, o.rated ? "rated" : "casual"].filter(Boolean).join(" · ");
        G.kind = kind;
        head.replaceChildren(el("span", "live-badge", "LIVE"), document.createTextNode(" Kenan is playing " + (o.speed || "chess") + (o.rated ? " · rated" : "")));
        if (!(w && w.id === ME) && !(b && b.id === ME)) head.lastChild.textContent = " Live game (test view)";
      }
      if (o.fen) {
        const pos = parseFen(o.fen);
        if (G.pos && o.lm && performance.now() - G.started > 1500) {   // react to new moves only
          const opp = G.me === "white" ? "black" : "white";
          const mover = pos.turn === "white" ? "black" : "white";
          const lostOpp = material(G.pos.sq, opp) - material(pos.sq, opp);
          const lostMe = material(G.pos.sq, G.me) - material(pos.sq, G.me);
          if (mover === G.me && lostOpp > 0) setMood("happy", 2600);
          else if (mover !== G.me && lostMe > 0) setMood("shock", 2600);
        }
        G.pos = pos;
        G.lm = o.lm || null;
        if (o.wc != null) G.wc = o.wc;
        if (o.bc != null) G.bc = o.bc;
        G.at = performance.now();
        G.moves++;
        drawBoard();
        drawSide();
      }
      if (o.status && o.status.name && o.status.name !== "started") finish(o);
    }

    function start(id) {
      if (ctrl) ctrl.abort();
      clearTimeout(endTimer);
      ctrl = new AbortController();
      G = { id: id, players: {}, me: "white", pos: null, lm: null, wc: null, bc: null, at: 0, moves: 0, live: true, started: performance.now(), mood: "think" };
      watch.href = "https://lichess.org/" + id;
      head.replaceChildren(el("span", "live-badge", "LIVE"), document.createTextNode(" connecting…"));
      setMood("think");
      show(true);
      fetch("https://lichess.org/api/stream/game/" + encodeURIComponent(id), { signal: ctrl.signal })
        .then(function (res) {
          if (!res.ok || !res.body) throw new Error(res.status);
          const reader = res.body.getReader();
          const dec = new TextDecoder();
          let buf = "";
          return (function read() {
            return reader.read().then(function (r) {
              if (r.done) { finish(null); return; }
              buf += dec.decode(r.value, { stream: true });
              const lines = buf.split("\n");
              buf = lines.pop();
              lines.forEach(function (line) { if (line.trim()) try { handle(JSON.parse(line)); } catch (e) { /* skip a bad line */ } });
              return read();
            });
          })();
        })
        .catch(function (e) { if (e.name !== "AbortError") finish(null); });
    }

    // the game is over: show the result for a minute, then back to the ratings
    function finish(o) {
      if (!G || !G.live) return;
      G.live = false;
      const id = G.id;
      const say = function (status, winner) {
        let text = "Game over";
        if (winner) text = winner === G.me ? "Kenan won! 🎉" : "Kenan lost this one";
        else if (status && /draw|stalemate/.test(status)) text = "Draw";
        else if (status === "aborted") text = "Game aborted";
        head.replaceChildren(el("span", "live-badge done", "ENDED"), document.createTextNode(" " + text));
        setMood(winner ? (winner === G.me ? "happy" : "shock") : "think", 60000);
        if (pill) pill.hidden = true;
        drawSide();
      };
      if (o && o.status) say(o.status.name, o.winner);
      else {
        fetch("https://lichess.org/game/export/" + id + "?moves=false", { headers: { Accept: "application/json" } })
          .then(function (r) { return r.json(); })
          .then(function (j) { say(j.status, j.winner); })
          .catch(function () { say(null, null); });
      }
      endTimer = setTimeout(function () {
        show(false);
        G = null;
        try { sessionStorage.removeItem("lichess-v1"); } catch (e) { /* ignore */ }
        reloadChess();
      }, 60000);
    }

    function poll() {
      if (document.hidden || (G && G.live)) return;
      fetch("https://lichess.org/api/users/status?ids=" + ME + "&withGameIds=true")
        .then(function (r) { return r.json(); })
        .then(function (list) {
          const me = list && list[0];
          if (me && me.playing && me.playingId && (!G || G.id !== me.playingId)) start(me.playingId);
        })
        .catch(function () { /* try again next time */ });
    }

    show(false);
    if (testId) { start(testId); return; }
    poll();
    setInterval(poll, POLL_MS);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) poll(); });
  })();

  /* ---- 6. Hidden commands -------------------------------------------------- */
  let toastTimer = 0;
  function toast(label, text, art) {
    toastEl.replaceChildren(el("span", "toast-label", "> " + label));
    if (art) toastEl.append(el("pre", "", art));
    toastEl.append(el("span", "", text));
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 6000);
  }

  const COMMANDS = {
    whoami: function () { toast("whoami", MESSAGES.whoami); },
    sudo: function () { toast("sudo", MESSAGES.sudo); },
    coffee: function () { toast("coffee", MESSAGES.coffee); },
    quote: function () { toast("quote", MESSAGES.quote); },
    wave: function () { toast("wave", MESSAGES.wave.text, MESSAGES.wave.art); },
    matrix: function () { matrix(); },
    warp: function () { screensaver(); },
    play: function () { schrodinger(null); },
  };

  let typed = "";
  document.addEventListener("keydown", function (e) {
    if (overlay) return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || !/[a-z]/i.test(e.key)) return;
    if (e.target.closest && e.target.closest("input, textarea, [contenteditable]")) return;
    typed = (typed + e.key.toLowerCase()).slice(-10);
    Object.keys(COMMANDS).some(function (cmd) {
      if (typed.slice(-cmd.length) !== cmd) return false;
      typed = "";
      COMMANDS[cmd]();
      return true;
    });
  });

  // Konami code
  const KONAMI = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft",
    "arrowright", "arrowleft", "arrowright", "b", "a"];
  let konamiAt = 0;
  document.addEventListener("keydown", function (e) {
    if (overlay) return;
    const k = e.key.toLowerCase();
    konamiAt = k === KONAMI[konamiAt] ? konamiAt + 1 : (k === KONAMI[0] ? 1 : 0);
    if (konamiAt < KONAMI.length) return;
    konamiAt = 0;
    toast("konami", MESSAGES.konami);
    if (REDUCED) return;
    root.classList.add("konami");
    setTimeout(function () { root.classList.remove("konami"); }, 4000);
  });

  /* ---- Full-screen canvas overlay (matrix, screensaver, game) ------------ */
  let overlay = null;

  function openOverlay(draw, opts) {
    if (overlay) return null;
    const box = el("div", "overlay" + (opts.className ? " " + opts.className : ""));
    if (opts.dialogLabel) {
      box.setAttribute("role", "dialog");
      box.setAttribute("aria-modal", "true");
      box.setAttribute("aria-label", opts.dialogLabel);
    } else {
      box.setAttribute("aria-hidden", "true");
    }
    const canvas = el("canvas");
    canvas.setAttribute("aria-hidden", "true");
    box.append(canvas);
    if (opts.extra) box.append(opts.extra);
    document.body.append(box);

    const ctx = canvas.getContext("2d");
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      if (opts.onSize) opts.onSize(canvas.clientWidth, canvas.clientHeight);
    }
    size();
    window.addEventListener("resize", size);

    const t0 = performance.now();
    let last = 0;
    let raf = requestAnimationFrame(function loop(now) {
      raf = requestAnimationFrame(loop);
      if (now - last < (opts.frameMs || 25)) return;
      last = now;
      draw(ctx, canvas.clientWidth, canvas.clientHeight, (now - t0) / 1000);
    });
    requestAnimationFrame(function () { box.classList.add("on"); });

    const guardUntil = performance.now() + 400; // ignore the input that opened it
    const timer = opts.duration ? setTimeout(close, opts.duration) : 0;

    function close() {
      if (overlay !== api) return;
      overlay = null;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      window.removeEventListener("resize", size);
      box.classList.remove("on");
      setTimeout(function () { box.remove(); }, 450);
      if (opts.onClose) opts.onClose();
    }

    const api = {
      box: box,
      close: close,
      interactive: !!opts.interactive,
      guarded: function () { return performance.now() < guardUntil; },
    };
    overlay = api;
    return api;
  }

  // Any input closes a passive overlay (matrix, screensaver) and does nothing
  // else; it also resets the idle timer for the screensaver.
  let idleTimer = 0;
  function activity(e) {
    if (overlay && !overlay.interactive && !overlay.guarded()) {
      if (e.type === "keydown" || e.type === "pointerdown") {
        e.preventDefault();
        e.stopPropagation();
      }
      overlay.close();
    }
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () {
      if (!document.hidden && !REDUCED && !overlay) screensaver();
    }, IDLE_MS);
  }
  ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"].forEach(function (type) {
    window.addEventListener(type, activity, { capture: true, passive: type !== "keydown" && type !== "pointerdown" });
  });
  activity({ type: "init" });

  /* ---- matrix ------------------------------------------------------------ */
  function matrix() {
    if (REDUCED) return toast("matrix", MESSAGES.reduced);
    const size = 16;
    const glyphs = "アイウエオカキクケコサシスセソタチツテト0123456789<>/_$#";
    let drops = [];
    toast("matrix", MESSAGES.matrix);
    openOverlay(function (ctx, w, h) {
      ctx.fillStyle = "rgba(11,15,12,0.16)";
      ctx.fillRect(0, 0, w, h);
      ctx.font = size + "px monospace";
      drops.forEach(function (y, c) {
        ctx.fillStyle = Math.random() > 0.94 ? "#d8f5e0" : "#5fa36f";
        ctx.fillText(glyphs[Math.floor(Math.random() * glyphs.length)], c * size, y * size);
        drops[c] = y * size > h && Math.random() > 0.96 ? 0 : y + 1;
      });
    }, {
      frameMs: 50,
      duration: MATRIX_MS,
      onSize: function (w) {
        drops = [];
        for (let c = 0; c < Math.ceil(w / size); c++) drops.push(Math.random() * -40);
      },
      onClose: function () { toastEl.classList.remove("show"); },
    });
  }

  /* ---- 7. Screensaver ------------------------------------------------------
     Thin horizontal stripes; on each one a soft green glow travels from right
     to left, staggered from stripe to stripe so they form a rolling wave.  */
  function screensaver() {
    if (REDUCED) return toast("warp", MESSAGES.reduced);
    const label = el("div", "overlay-label");
    const clock = el("b");
    label.append(clock, el("span", "", "Move the mouse or press any key"));
    const pad = function (n) { return String(n).padStart(2, "0"); };

    openOverlay(function (ctx, w, h, t) {
      const now = new Date();
      clock.textContent = pad(now.getHours()) + ":" + pad(now.getMinutes()) + ":" + pad(now.getSeconds());

      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#0b0f0c";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      const rows = Math.max(14, Math.min(44, Math.round(h / 24)));
      const band = h / rows;
      const thick = Math.max(4, Math.round(band * 0.45 / 4) * 4);
      const len = w * 0.42;
      const period = 4.6;
      const span = w + len;

      for (let r = 0; r < rows; r++) {
        const y = Math.round(r * band + (band - thick) / 2);
        const p = r / rows;
        const lag = (Math.sin(p * Math.PI * 1.6) * 0.32 + p * 0.25) * period;
        const head = Math.round((w - (((t + lag) / period) % 1) * span) / 8) * 8; // stepped
        const col = r % 4 === 0 ? "#8fd8a5" : "#5fa36f";

        ctx.globalAlpha = 0.04;
        ctx.fillStyle = "#3f7d52";
        ctx.fillRect(0, y, w, thick);

        // the glow as a row of fading blocks (8-bit style)
        const blocks = 24;
        const bw = len / blocks;
        ctx.fillStyle = col;
        for (let i = 0; i < blocks; i++) {
          const fade = i < 2 ? 0.6 : 1 - (i - 2) / (blocks - 2);
          ctx.globalAlpha = 0.34 * fade;
          ctx.fillRect(head + i * bw, y, Math.ceil(bw) - 2, thick);
        }
      }
    }, { extra: label });
  }

  /* ---- 8. Schrödinger's Cat ------------------------------------------------
     A tiny quantum game (click the cat or type "play").

     The cat is a quantum state spread over three lanes |0⟩ |1⟩ |2⟩:
       ψ = (ψ0, ψ1, ψ2), complex amplitudes; |ψn|² is the chance to find it there.
     It evolves by the real Schrödinger equation (ħ = 1), integrated with RK4:
       i dψ/dt = Hψ,   H = −J (|0⟩⟨1| + |1⟩⟨2| + h.c.) + F·(n − 1)
     J lets the cat hop between neighbouring lanes: from an edge lane it
     reaches the other edge in exactly π/(√2·J) = 1.6 s. Holding TILT sets F;
     when F ≫ J the cat stays put (Wannier–Stark localisation).
     OBSERVE collapses ψ at random with the Born rule. Flasks, Geiger counters
     and fish are measurements of their lanes too: if the cat is found next
     to a hazard the round ends; if not, ψ is projected onto the other lanes
     and renormalised (the idea behind the Elitzur–Vaidman bomb test).
     Keys: Space observe · ↑/W and ↓/S tilt · T tutorial · Esc quit.          */
  function schrodinger(opener) {
    if (overlay) return;
    const VW = 320, VH = 180;
    const LANE_Y = [72, 110, 148];             // floor line of each lane (buffer px)
    const PANEL = 66;                          // width of the readout panel (buffer px)
    const CAT_X = 104;                         // where the cat runs (buffer px)
    const J = Math.PI / (1.6 * Math.SQRT2);    // hopping: edge-to-edge in 1.6 s
    const F_TILT = 8;                          // tilt strength (F ≫ J)
    const STEP = 1 / 240;                      // integration step, s
    const COOLDOWN = 1.0;                      // seconds between observations
    const MONO = 'ui-monospace, "Cascadia Code", Consolas, monospace';
    const SANS = 'Inter, "Segoe UI", system-ui, sans-serif';
    const PIXEL = '"Pixelify Sans", ui-monospace, monospace';
    const FACTS = [
      "Elitzur–Vaidman (1993): a measurement can tell you something without touching it. A flask that ‘misses’ still collapses ψ onto the other lanes.",
      "The cat moved by the Schrödinger equation with lane hopping J. From an edge lane it reaches the other edge after exactly π/(√2·J) = 1.6 s.",
      "Tilting adds a potential slope F. When F is much larger than J, the cat stays in its lane: Wannier–Stark localisation.",
      "Probabilities are |ψ|². The amplitudes are complex numbers; their phase (the little dials) decides how the lanes interfere.",
      "Observing very often freezes a quantum system in place: the quantum Zeno effect. That’s why OBSERVE has a cooldown here.",
      "Schrödinger (1935) invented his cat to show how strange superposition would look at everyday scale.",
    ];

    const buf = document.createElement("canvas");
    buf.width = VW;
    buf.height = VH;
    const b = buf.getContext("2d");
    b.imageSmoothingEnabled = false;
    const catA = pixelCanvas(RUN_CAT[0], RUN_CAT_COLORS);
    const catB = pixelCanvas(RUN_CAT[1], RUN_CAT_COLORS);
    const SPRITES = {
      flask: pixelCanvas(FLASK, LAB_COLORS),
      geiger: pixelCanvas(GEIGER, LAB_COLORS),
      fish: pixelCanvas(FISH, LAB_COLORS),
    };
    const NAMES = { flask: "Poison flask", geiger: "Geiger counter", fish: "Fish" };

    let best = 0, tutDone = false;
    try {
      best = Number(localStorage.getItem("schrodinger.best")) || 0;
      tutDone = localStorage.getItem("schrodinger.tutorial") === "1";
    } catch (e) { /* storage blocked */ }

    const S = {
      mode: "title",            // title · tut · play · over
      tutStep: 0, tutT: 0, tiltHeld: 0,
      re: [0, 1, 0], im: [0, 0, 0],
      t: 0, cool: 0, F: 0,
      things: [], speed: 55, spawn: 1.5, dist: 0, fish: 0,
      msg: "", msgT: 0, flash: 0,
      over: null, fact: "",
      up: false, down: false,
      anim: 0, ground: 0,
    };

    /* ---- quantum state ---- */
    function prob() {
      return [0, 1, 2].map(function (i) { return S.re[i] * S.re[i] + S.im[i] * S.im[i]; });
    }
    function normalise() {
      const n = Math.sqrt(prob().reduce(function (a, p) { return a + p; }, 0)) || 1;
      for (let i = 0; i < 3; i++) { S.re[i] /= n; S.im[i] /= n; }
    }
    function collapse(k) {
      S.re = [0, 0, 0]; S.im = [0, 0, 0]; S.re[k] = 1;
      S.flash = 0.35;
    }
    // dψ/dt = −iHψ, split into real and imaginary parts
    function deriv(re, im, F) {
      const V = [-F, 0, F];
      const hr = [V[0] * re[0] - J * re[1], -J * re[0] + V[1] * re[1] - J * re[2], -J * re[1] + V[2] * re[2]];
      const hi = [V[0] * im[0] - J * im[1], -J * im[0] + V[1] * im[1] - J * im[2], -J * im[1] + V[2] * im[2]];
      return [hi, hr.map(function (x) { return -x; })];
    }
    function evolve(dt) {
      let left = dt;
      while (left > 1e-9) {
        const h = Math.min(STEP, left);
        const r = S.re, m = S.im, F = S.F;
        const add = function (a, d, s) { return a.map(function (x, i) { return x + d[i] * s; }); };
        const k1 = deriv(r, m, F);
        const k2 = deriv(add(r, k1[0], h / 2), add(m, k1[1], h / 2), F);
        const k3 = deriv(add(r, k2[0], h / 2), add(m, k2[1], h / 2), F);
        const k4 = deriv(add(r, k3[0], h), add(m, k3[1], h), F);
        S.re = r.map(function (x, i) { return x + (k1[0][i] + 2 * k2[0][i] + 2 * k3[0][i] + k4[0][i]) * h / 6; });
        S.im = m.map(function (x, i) { return x + (k1[1][i] + 2 * k2[1][i] + 2 * k3[1][i] + k4[1][i]) * h / 6; });
        left -= h;
      }
      normalise();
      S.t += dt;
    }
    // Born rule: pick one lane of `lanes`, weighted by |ψ|²
    function pick(lanes) {
      const P = prob();
      const total = lanes.reduce(function (a, i) { return a + P[i]; }, 0);
      let r = Math.random() * total;
      for (const i of lanes) { r -= P[i]; if (r <= 0) return i; }
      return lanes[lanes.length - 1];
    }
    const pct = function (p) { return (p * 100).toFixed(1) + "%"; };
    const ket = function (lanes) { return lanes.map(function (i) { return "|" + i + "⟩"; }).join(""); };
    function say(text) { S.msg = text; S.msgT = 3.2; }

    function observe() {
      if (S.mode === "title") { begin(tutDone ? "play" : "tut"); return; }
      if (S.mode === "over") { begin("play"); return; }
      if (S.mode === "tut" && S.tutStep === TUT.length - 1) { finishTut(); return; }
      if (S.cool > 0) return;
      const P = prob();
      const k = pick([0, 1, 2]);
      collapse(k);
      S.cool = COOLDOWN;
      say("Observed: the cat is in |" + k + "⟩ (P was " + pct(P[k]) + ")");
      if (S.mode === "tut" && S.tutStep === 0 && S.tutT > 0.8) nextTut();
    }

    // A flask, counter or fish reaches the cat: it measures its lanes.
    function measure(th) {
      const P = prob();
      const p = th.lanes.reduce(function (a, i) { return a + P[i]; }, 0);
      if (Math.random() < p) {
        const k = pick(th.lanes);
        collapse(k);
        if (th.kind === "fish") {
          S.fish++;
          say("Fish caught in |" + k + "⟩ (P = " + pct(p) + "): ψ collapsed there. +25");
          if (S.mode === "tut") S.tutOk = S.tutT; // fish step: move on shortly
        } else if (S.mode === "tut") {
          S.fails++;
          say("Caught! The cat was in the middle (P was " + pct(p) + "). No problem, try again.");
          S.things.push({ x: VW + 20, kind: "flask", lanes: [1], done: false });
        } else {
          gameOver(th, k, p);
        }
        return;
      }
      th.lanes.forEach(function (i) { S.re[i] = 0; S.im[i] = 0; });
      normalise();
      if (th.kind === "fish") {
        say("Missed: the cat wasn’t in " + ket(th.lanes) + " (P was " + pct(p) + "). Fish can be lucky too.");
        if (S.mode === "tut") S.tutOk = S.tutT;
      }
      else {
        say(NAMES[th.kind] + " measured " + ket(th.lanes) + ": empty (P = " + pct(p) + "). ψ renormalised.");
        if (S.mode === "tut" && S.tutStep === 3) { say("Safe! The flask found the middle lane empty."); S.tutOk = S.tutT; }
      }
    }

    function gameOver(th, k, p) {
      S.mode = "over";
      const score = Math.floor(S.dist) + S.fish * 25;
      if (score > best) {
        best = score;
        try { localStorage.setItem("schrodinger.best", String(best)); } catch (e) { /* storage blocked */ }
      }
      S.over = { score: score, text: "Found in |" + k + "⟩ next to the " + NAMES[th.kind].toLowerCase() + " (P was " + pct(p) + ")" };
      S.fact = FACTS[Math.floor(Math.random() * FACTS.length)];
    }

    function begin(mode) {
      S.mode = mode;
      S.re = [0, 1, 0]; S.im = [0, 0, 0];
      S.t = 0; S.cool = 0; S.things = []; S.dist = 0; S.fish = 0;
      S.speed = mode === "tut" ? 32 : 55; S.spawn = 1.4;
      S.tutStep = 0; S.tutT = 0; S.tiltHeld = 0; S.tutOk = -1; S.fails = 0; S.msg = "";
      if (mode === "tut") goTut(0);
    }

    /* ---- tutorial: one idea per step, in plain words ----
       Each step: a title, two short lines, a goal (what to do now), what to
       highlight, and optionally what happens when it starts.              */
    const TUT = [
      { title: "Meet your cat",
        lines: ["Right now it is in all 3 lanes at the same time.", "The brighter a cat, the more likely it is really there."],
        goal: "Press OBSERVE to look at it.", glow: ["observe", "panel"],
        enter: function () { const a = 1 / Math.sqrt(3); S.re = [a, a, a]; S.im = [0, 0, 0]; } },
      { title: "You looked!",
        lines: ["Looking makes the cat pick ONE lane, by chance.", "A lane with a bigger % had a bigger chance."],
        goal: "", glow: ["panel"], auto: 4 },
      { title: "It spreads out again",
        lines: ["When nobody looks, the cat flows across the lanes:", "top → middle → bottom → back, every 3.2 seconds."],
        goal: "Just watch the % numbers for a moment.", glow: ["panel"], auto: 7,
        enter: function () { collapse(0); say("Let’s start it in the top lane."); } },
      { title: "Danger: a poison flask!",
        lines: ["It checks the MIDDLE lane when it reaches the cat.", "If the cat is there, it’s caught. Keep the middle % low."],
        goal: "Tip: press OBSERVE just before it arrives.", glow: ["lane1", "observe"],
        enter: function () { S.things = [{ x: VW + 20, kind: "flask", lanes: [1], done: false }]; } },
      { title: "Stay where you are",
        lines: ["Holding TILT keeps the cat in its lane.", "Use it when the cat is in a safe lane."],
        goal: "Hold TILT ▲ or ▼ for 2 seconds.", glow: ["tilt"] },
      { title: "Fish = points",
        lines: ["A fish checks its lane too, but that’s good news:", "if the cat is there, it eats the fish (+25 points)."],
        goal: "Try to catch this one.", glow: ["observe"],
        enter: function () {
          const P = prob();
          const lane = P.indexOf(Math.max.apply(null, P));
          S.things = [{ x: VW + 20, kind: "fish", lanes: [lane], done: false }];
        } },
      { title: "You’re ready!",
        lines: ["OBSERVE: the cat picks one lane.   TILT: it stays there.", "Flasks and counters check their lane: don’t be there."],
        goal: "Press OBSERVE to start the real run.", glow: ["observe"] },
    ];
    function goTut(n) {
      S.tutStep = n;
      S.tutT = 0;
      S.tiltHeld = 0;
      if (TUT[n].enter) TUT[n].enter();
    }
    function nextTut() {
      if (S.tutStep + 1 < TUT.length) goTut(S.tutStep + 1);
    }
    function finishTut() {
      tutDone = true;
      try { localStorage.setItem("schrodinger.tutorial", "1"); } catch (e) { /* storage blocked */ }
      begin("play");
      say("The real run starts: good luck!");
    }

    /* ---- world ---- */
    function spawn() {
      const far = S.dist > 250;
      if (Math.random() < 0.24) {
        S.things.push({ x: VW + 16, kind: "fish", lanes: [Math.floor(Math.random() * 3)], done: false });
      } else {
        let lanes = [Math.floor(Math.random() * 3)];
        if (far && Math.random() < 0.4) {
          const skip = Math.floor(Math.random() * 3); // two lanes: leave one free
          lanes = [0, 1, 2].filter(function (i) { return i !== skip; });
        }
        S.things.push({ x: VW + 16, kind: Math.random() < 0.5 ? "flask" : "geiger", lanes: lanes, done: false });
      }
      S.spawn = (1.5 + Math.random() * 1.2) * (60 / S.speed) + 0.5;
    }

    function update(dt) {
      S.anim += dt;
      S.flash = Math.max(0, S.flash - dt);
      S.msgT = Math.max(0, S.msgT - dt);
      if (S.mode !== "tut" && S.mode !== "play") return;
      const dir = (S.down ? 1 : 0) - (S.up ? 1 : 0);
      S.F = dir * F_TILT;
      S.cool = Math.max(0, S.cool - dt);
      evolve(dt);
      S.ground = (S.ground + S.speed * dt) % 12;

      if (S.mode === "tut") {
        S.tutT += dt;
        const step = TUT[S.tutStep];
        if (step.auto && S.tutT > step.auto) nextTut();
        if (S.tutStep === 4) {
          if (dir !== 0) S.tiltHeld += dt;
          if (S.tiltHeld >= 2) nextTut();
        }
        // after a success (flask passed, fish measured) wait a moment, then go on
        if (S.tutOk >= 0 && S.tutT - S.tutOk > 1.6) { S.tutOk = -1; nextTut(); }
      } else {
        S.speed = Math.min(125, S.speed + 1.1 * dt);
        S.dist += S.speed * dt / 12;
        S.spawn -= dt;
        if (S.spawn <= 0) spawn();
      }

      S.things.forEach(function (th) {
        th.x -= S.speed * dt;
        if (!th.done && th.x <= CAT_X && S.mode !== "over") { th.done = true; measure(th); }
      });
      S.things = S.things.filter(function (th) { return th.x > -40; });
    }

    // How close the next hazard is in each lane: 0 = none soon, 1 = arriving now.
    const WARN_S = 1.8;
    function danger() {
      const d = [0, 0, 0], eta = [null, null, null];
      S.things.forEach(function (th) {
        if (th.done || th.kind === "fish") return;
        const sec = (th.x - CAT_X) / S.speed;
        if (sec < 0 || sec > WARN_S) return;
        th.lanes.forEach(function (i) {
          const v = 1 - sec / WARN_S;
          if (v > d[i]) { d[i] = v; eta[i] = sec; }
        });
      });
      return { level: d, eta: eta };
    }

    /* ---- drawing: the pixel world goes into the 320×180 buffer ---- */
    function drawWorld() {
      b.fillStyle = "#0b0f0c";
      b.fillRect(0, 0, VW, VH);
      // lab grid
      b.fillStyle = "#121b15";
      for (let x = PANEL + ((-S.ground * 0.5) % 12 + 12) % 12; x < VW; x += 12) b.fillRect(Math.round(x), 38, 1, VH - 38);
      // lanes
      LANE_Y.forEach(function (y, i) {
        b.fillStyle = i % 2 ? "#0f1712" : "#0d140f";
        b.fillRect(PANEL, y - 36, VW - PANEL, 36);
        b.fillStyle = "#2f5a3c";
        b.fillRect(PANEL, y, VW - PANEL, 1);
        b.fillStyle = "#1f3325";
        for (let x = PANEL - S.ground; x < VW; x += 12) if (x >= PANEL) b.fillRect(Math.round(x), y + 3, 5, 1);
      });
      // lanes about to be checked glow red
      const dz = danger();
      LANE_Y.forEach(function (y, i) {
        if (!dz.level[i]) return;
        b.globalAlpha = 0.08 + 0.22 * dz.level[i] * (0.75 + 0.25 * Math.sin(S.anim * 14));
        b.fillStyle = "#f0876a";
        b.fillRect(PANEL, y - 36, VW - PANEL, 36);
        b.globalAlpha = 1;
      });
      // readout panel
      b.fillStyle = "#0a110c";
      b.fillRect(0, 36, PANEL, VH - 36);
      b.fillStyle = "#26382b";
      b.fillRect(PANEL, 36, 1, VH - 36);
      b.fillRect(0, 36, VW, 1);

      // hazards and fish (clipped to the playing field)
      b.save();
      b.beginPath();
      b.rect(PANEL + 1, 37, VW - PANEL - 1, VH - 37);
      b.clip();
      S.things.forEach(function (th) {
        const img = SPRITES[th.kind];
        th.lanes.forEach(function (i) {
          const w = img.width * 2, h = img.height * 2;
          const y = th.kind === "fish" ? LANE_Y[i] - 26 + Math.round(Math.sin(S.anim * 5 + th.x) * 2) : LANE_Y[i] - h;
          b.drawImage(img, Math.round(th.x - w / 2), y, w, h);
        });
      });
      b.restore();

      // the cat: one ghost per lane, as bright as its probability
      const P = prob();
      const frame = Math.floor(S.anim * 9) % 2 ? catB : catA;
      for (let i = 0; i < 3; i++) {
        if (P[i] < 0.004) continue;
        b.globalAlpha = Math.min(1, 0.08 + 0.92 * P[i]);
        b.drawImage(frame, CAT_X - 24, LANE_Y[i] - 30, 48, 30);
      }
      b.globalAlpha = 1;
      if (S.flash > 0) {
        b.globalAlpha = S.flash * 0.25;
        b.fillStyle = "#d8f5e0";
        b.fillRect(PANEL + 1, 37, VW - PANEL - 1, VH - 37);
        b.globalAlpha = 1;
      }
    }

    /* ---- drawing: text and numbers at full screen resolution ---- */
    function txt(ctx, str, x, y, size, color, align, weight, font) {
      ctx.font = (weight || 400) + " " + size + "px " + (font || MONO);
      ctx.textAlign = align || "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = color;
      ctx.fillText(str, x, y);
    }
    function cnum(re, im) {
      const sgn = function (v) { return v < 0 ? "−" : "+"; };
      return sgn(re) + Math.abs(re).toFixed(2) + " " + sgn(im) + " " + Math.abs(im).toFixed(2) + "i";
    }

    function drawHud(ctx, X, Y, s) {
      const f = Math.max(10, Math.min(18, s * 4.4));      // small text
      const fb = Math.max(13, Math.min(26, s * 6.6));     // big numbers
      const P = prob();
      const dz = danger();

      // top bar: time, constants and the equation (or the tutorial)
      const tut = S.mode === "tut" ? TUT[S.tutStep] : null;
      const glow = tut ? tut.glow : [];
      const pulse = 0.55 + 0.45 * Math.sin(S.anim * 6);
      if (tut) {
        txt(ctx, tut.title, X(4), Y(1.5), fb, "#d8f5e0", "left", 700, SANS);
        txt(ctx, "Step " + (S.tutStep + 1) + " of " + TUT.length, X(VW - 4), Y(3), f, "#5fa36f", "right");
        tut.lines.forEach(function (line, n) { txt(ctx, line, X(4), Y(11.5 + n * 6.8), f, "#c4d6c8"); });
        let goal = tut.goal;
        if (S.tutStep === 3 && S.fails >= 2) goal = "Tip: wait until the top or bottom % is high, then OBSERVE.";
        if (S.tutStep === 4) goal += "   " + Math.min(100, Math.round(S.tiltHeld / 2 * 100)) + "%";
        if (goal) txt(ctx, "▶ " + goal, X(4), Y(26), f, "#d7f56a", "left", 700);
      } else {
        txt(ctx, "t = " + S.t.toFixed(1) + " s   J = " + J.toFixed(2) + "   F = " + (S.F >= 0 ? "+" : "−") + Math.abs(S.F).toFixed(1) +
          "   ΣP = " + P.reduce(function (a, p) { return a + p; }, 0).toFixed(3), X(4), Y(3), f, "#9ba89d");
        const score = Math.floor(S.dist) + S.fish * 25;
        txt(ctx, "SCORE " + score + "   BEST " + best, X(VW - 4), Y(3), f * 1.05, "#d8f5e0", "right", 700, SANS);
      }
      if (!tut) {
        txt(ctx, "i dψ/dt = Hψ,   H = −J(|0⟩⟨1| + |1⟩⟨2| + h.c.) + F·(n − 1)", X(4), Y(13), f, "#5fa36f");
        txt(ctx, "OBSERVE " + (S.cool > 0 ? "recharging " + S.cool.toFixed(1) + " s" : "ready"), X(4), Y(22), f, S.cool > 0 ? "#7d8a80" : "#8fd8a5");
      }

      // per lane: probability, amplitude, bar and a phase dial
      for (let i = 0; i < 3; i++) {
        const y = LANE_Y[i];
        txt(ctx, "|" + i + "⟩", X(3), Y(y - 33), f, "#5fa36f");
        const hot = dz.level[i] > 0;
        txt(ctx, pct(P[i]), X(PANEL - 4), Y(y - 34), fb, hot ? "#f0876a" : P[i] > 0.5 ? "#d8f5e0" : "#8fd8a5", "right", 700, SANS);
        ctx.fillStyle = "#1f3325";
        ctx.fillRect(X(3), Y(y - 21), (PANEL - 22) * s, 3 * s);
        ctx.fillStyle = "#8fd8a5";
        ctx.fillRect(X(3), Y(y - 21), (PANEL - 22) * s * P[i], 3 * s);
        if (tut) ctx.globalAlpha = 0.35; // the maths is still there, just quieter
        txt(ctx, "ψ " + cnum(S.re[i], S.im[i]), X(3), Y(y - 14), f * 0.92, "#9ba89d");
        // phase dial: arrow = complex amplitude
        const cx = X(PANEL - 9), cy = Y(y - 20), r = 6 * s;
        ctx.strokeStyle = "#2f5a3c";
        ctx.lineWidth = Math.max(1, s * 0.6);
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = "#d7f56a";
        ctx.lineWidth = Math.max(1.5, s * 0.8);
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + S.re[i] * r, cy - S.im[i] * r); ctx.stroke();
        ctx.globalAlpha = 1;
        // warning: which lane gets checked, and when
        if (hot && dz.eta[i] != null) txt(ctx, "⚠ checked in " + dz.eta[i].toFixed(1) + " s", X(PANEL + 6), Y(y - 34), f, "#f0876a", "left", 700);
      }
      // tutorial highlights: a pulsing frame around what the step is about
      ctx.lineWidth = Math.max(2, s * 0.9);
      ctx.strokeStyle = "rgba(215, 245, 106, " + pulse.toFixed(2) + ")";
      if (glow.indexOf("panel") >= 0) ctx.strokeRect(X(1), Y(38), (PANEL - 2) * s, (VH - 40) * s);
      if (glow.indexOf("lane1") >= 0) ctx.strokeRect(X(1), Y(LANE_Y[1] - 36), (VW - 2) * s, 36 * s);

      // last event
      if (S.msgT > 0 && S.msg) {
        ctx.globalAlpha = Math.min(1, S.msgT * 2);
        txt(ctx, S.msg, X(PANEL + 6), Y(VH - 10), f, "#d7f56a");
        ctx.globalAlpha = 1;
      }

      // title and game-over cards
      if (S.mode === "title" || S.mode === "over") {
        ctx.fillStyle = "rgba(6, 17, 10, 0.86)";
        ctx.fillRect(X(PANEL + 14), Y(46), (VW - PANEL - 28) * s, 118 * s);
        const cx = X(PANEL + (VW - PANEL) / 2);
        if (S.mode === "title") {
          txt(ctx, "SCHRÖDINGER’S CAT", cx, Y(54), fb * 1.5, "#d8f5e0", "center", 600, PIXEL);
          txt(ctx, "The cat is in 3 lanes at once. Hazards measure their lane.", cx, Y(80), f, "#9ba89d", "center");
          txt(ctx, "Observe at the right moment so it’s never found next to one.", cx, Y(88), f, "#9ba89d", "center");
          txt(ctx, "SPACE / OBSERVE: " + (tutDone ? "play" : "start with the tutorial"), cx, Y(108), f * 1.1, "#d7f56a", "center", 700);
          txt(ctx, "↑ ↓ tilt   ·   T tutorial   ·   Esc quit", cx, Y(122), f, "#5fa36f", "center");
          if (best) txt(ctx, "Best: " + best, cx, Y(138), f, "#8fd8a5", "center");
        } else {
          txt(ctx, "MEASURED.", cx, Y(52), fb * 1.5, "#f0876a", "center", 600, PIXEL);
          txt(ctx, S.over.text, cx, Y(74), f, "#d8f5e0", "center");
          txt(ctx, "Score " + S.over.score + "   ·   Best " + best, cx, Y(84), f * 1.1, "#d7f56a", "center", 700, SANS);
          wrap(ctx, S.fact, cx, Y(100), (VW - PANEL - 44) * s, f * 0.95, "#9ba89d");
          txt(ctx, "SPACE / OBSERVE: try again   ·   T tutorial", cx, Y(150), f, "#8fd8a5", "center");
        }
      }
    }
    function wrap(ctx, str, cx, y, maxW, size, color) {
      ctx.font = size + "px " + MONO;
      const words = str.split(" ");
      let line = "", n = 0;
      words.forEach(function (w) {
        const test = line ? line + " " + w : w;
        if (ctx.measureText(test).width > maxW && line) { txt(ctx, line, cx, y + n * size * 1.35, size, color, "center"); line = w; n++; }
        else line = test;
      });
      if (line) txt(ctx, line, cx, y + n * size * 1.35, size, color, "center");
    }

    /* ---- controls ---- */
    const quit = el("button", "game-quit", "Quit");
    quit.type = "button";
    const pad = el("div", "qc-pad");
    const bUp = el("button", "qc-btn", "TILT ▲");
    const bObs = el("button", "qc-btn qc-observe", "OBSERVE");
    const bDown = el("button", "qc-btn", "TILT ▼");
    [bUp, bObs, bDown].forEach(function (x) { x.type = "button"; pad.append(x); });
    const skip = el("button", "game-quit qc-skip", "Skip tutorial");
    skip.type = "button";
    const extra = el("div", "qc-extra");
    extra.append(quit, skip, pad);
    // keep the HTML controls in step with the game: skip only in the tutorial,
    // and the buttons the current tutorial step is about gently glow
    function syncControls() {
      const tut = S.mode === "tut" ? TUT[S.tutStep] : null;
      skip.hidden = !tut;
      bObs.classList.toggle("qc-glow", !!tut && tut.glow.indexOf("observe") >= 0);
      const tilt = !!tut && tut.glow.indexOf("tilt") >= 0;
      bUp.classList.toggle("qc-glow", tilt);
      bDown.classList.toggle("qc-glow", tilt);
    }

    function hold(btn, key) {
      btn.addEventListener("pointerdown", function (e) { e.preventDefault(); e.stopPropagation(); S[key] = true; btn.setPointerCapture(e.pointerId); });
      ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (type) {
        btn.addEventListener(type, function () { S[key] = false; });
      });
    }
    hold(bUp, "up");
    hold(bDown, "down");
    bObs.addEventListener("pointerdown", function (e) { e.preventDefault(); e.stopPropagation(); observe(); });

    function onKey(e) {
      if (e.key === "Escape") { e.preventDefault(); game.close(); return; }
      if (e.target === quit && e.key === "Enter") return; // Enter on Quit quits
      const k = e.key.toLowerCase();
      if (k === "arrowup" || k === "w") { e.preventDefault(); S.up = true; }
      else if (k === "arrowdown" || k === "s") { e.preventDefault(); S.down = true; }
      else if (k === " " || k === "enter") { e.preventDefault(); if (!e.repeat) observe(); }
      else if (k === "t" && (S.mode === "title" || S.mode === "over")) { e.preventDefault(); begin("tut"); }
    }
    function onKeyUp(e) {
      const k = e.key.toLowerCase();
      if (k === "arrowup" || k === "w") S.up = false;
      if (k === "arrowdown" || k === "s") S.down = false;
    }
    function onPointer(e) {
      if (e.target.closest("button")) return;
      e.preventDefault();
      observe();
    }

    let lastT = 0;
    const game = openOverlay(function (ctx, w, h, t) {
      const dt = Math.max(0, Math.min(0.05, t - lastT)); // never step backwards
      lastT = t;
      update(dt);
      syncControls();
      drawWorld();
      const room = h - Math.min(110, Math.max(80, h * 0.14)); // keep the buttons clear
      let s = Math.min(w / VW, room / VH);
      if (s >= 2) s = Math.floor(s * 2) / 2;
      const dw = VW * s, dh = VH * s;
      const ox = Math.round((w - dw) / 2), oy = Math.round(Math.max(0, (room - dh) / 2));
      ctx.fillStyle = "#0b0f0c";
      ctx.fillRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(buf, ox, oy, dw, dh);
      drawHud(ctx, function (bx) { return ox + bx * s; }, function (by) { return oy + by * s; }, s);
    }, {
      className: "game",
      interactive: true,
      dialogLabel: "Schrödinger’s Cat, a quantum mini-game. Space observes, arrow keys tilt, Escape quits.",
      frameMs: 14,
      extra: extra,
      onClose: function () {
        window.removeEventListener("keydown", onKey, true);
        window.removeEventListener("keyup", onKeyUp, true);
        if (opener) opener.focus();
      },
    });
    if (!game) return;

    quit.addEventListener("click", function () { game.close(); });
    skip.addEventListener("click", function () { finishTut(); game.box.focus({ preventScroll: true }); });
    game.box.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("keyup", onKeyUp, true);
    game.box.tabIndex = -1;
    game.box.focus({ preventScroll: true });
  }
})();
