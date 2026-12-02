/* ==========================================================================
   Kenan | Code & Circuits Guy: small enhancements
   --------------------------------------------------------------------------
   The page works fully without this file. It adds:
     1. Header: background on scroll, current-section marker, progress bar
     2. Step-in entrance for content as it scrolls into view
     3. Soft spotlight on project cards that follows the pointer
     4. Pixel icons + the pixel robot (drawn from small bitmaps below)
     5. A live double pendulum in the hero, and a live GitHub panel
     6. Hidden commands: type a word anywhere on the page
          whoami · sudo · coffee · quote · wave · matrix · warp · play
        plus the Konami code (up up down down left right left right b a)
     7. Screensaver after 90 s without input (or type "warp")
     8. Bug Hop: a tiny game (click the robot or type "play")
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

/* The robot ("Bit"), an original sprite. Colours by letter: ROBOT_COLORS. */
const ROBOT = [
  "......rr......",
  "......kk......",
  "..kkkkkkkkkk..",
  ".kmmmmmmmmmmk.",
  ".kmllllllllgk.",
  ".kmlwwllwwlgk.",
  ".kmlwellwelgk.",
  ".kmllllllllgk.",
  ".kmllkkkkllgk.",
  ".kggggggggggk.",
  "..kkkkkkkkkk..",
  "...kmllllgk...",
  "..kkmlrrlgkk..",
  "...kmllllgk...",
  "...kkkkkkkk...",
  "...kk....kk...",
];
const ROBOT_BLINK_ROWS = { 5: ".kmllllllllgk.", 6: ".kmlkkllkklgk." };
const ROBOT_STEP_ROW = { 15: "....kk..kk...." };
const ROBOT_COLORS = {
  k: "#06110a", m: "#d8f5e0", l: "#8fd8a5", g: "#5fa36f",
  w: "#ffffff", e: "#0b0f0c", r: "#f0876a",
};

/* A bug for the game (two walking frames) */
const BUG = [
  "k......k",
  ".k.kk.k.",
  "..krrk..",
  ".krrrrk.",
  "kkrrrrkk",
  ".k.kk.k.",
];
const BUG_STEP = [
  "k......k",
  ".k.kk.k.",
  "..krrk..",
  ".krrrrk.",
  "kkrrrrkk",
  "k..kk..k",
];
const BUG_COLORS = { k: "#f0876a", r: "#9c3d2a" };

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

  /* ---- 4. Pixel icons + robot --------------------------------------------- */
  document.querySelectorAll(".picon[data-icon]").forEach(function (slot) {
    const bitmap = ICONS[slot.dataset.icon];
    if (bitmap) slot.append(pixelSVG(bitmap));
  });

  const mascot = document.getElementById("mascot");
  const sprite = document.getElementById("mascot-sprite");
  if (mascot && sprite) {
    const open = pixelSVG(ROBOT, ROBOT_COLORS);
    const shut = pixelSVG(withRows(ROBOT, ROBOT_BLINK_ROWS), ROBOT_COLORS);
    open.classList.add("open-frame");
    shut.classList.add("blink-frame");
    sprite.append(open, shut);
    mascot.hidden = false;
    mascot.addEventListener("click", function () { bugHop(mascot); });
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
    play: function () { bugHop(null); },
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

  /* ---- 8. Bug Hop -----------------------------------------------------------
     A tiny endless runner: the robot jumps over bugs. Space / up / W / tap to
     jump, Esc or the Quit button to leave. Drawn on a 320x180 buffer and
     scaled up with crisp pixels.                                           */
  function bugHop(opener) {
    if (overlay) return;
    const VW = 320, VH = 180, GROUND = 148;
    const buf = document.createElement("canvas");
    buf.width = VW;
    buf.height = VH;
    const b = buf.getContext("2d");

    const robotA = pixelCanvas(ROBOT, ROBOT_COLORS);
    const robotB = pixelCanvas(withRows(ROBOT, ROBOT_STEP_ROW), ROBOT_COLORS);
    const bugA = pixelCanvas(BUG, BUG_COLORS);
    const bugB = pixelCanvas(BUG_STEP, BUG_COLORS);

    let best = 0;
    try { best = Number(localStorage.getItem("bughop.best")) || 0; } catch (e) { best = 0; }

    const S = { state: "ready", y: 0, vy: 0, bugs: [], speed: 95, spawn: 1, score: 0, last: 0, ground: 0, stars: [] };
    for (let i = 0; i < 46; i++) S.stars.push({ x: Math.random() * VW, y: Math.random() * 110, big: Math.random() < 0.2 });

    function start() {
      S.state = "play";
      S.y = 0; S.vy = 0; S.bugs = []; S.speed = 95; S.spawn = 0.9; S.score = 0;
    }

    function jump() {
      if (S.state !== "play") { start(); return; }
      if (S.y === 0) S.vy = 240;
    }

    function update(dt) {
      if (S.state !== "play") return;
      S.speed = Math.min(240, S.speed + 3.2 * dt);
      S.score += dt * 10;
      S.vy -= 760 * dt;
      S.y = Math.max(0, S.y + S.vy * dt);
      if (S.y === 0) S.vy = 0;

      S.spawn -= dt;
      if (S.spawn <= 0) {
        S.bugs.push({ x: VW + 8 });
        if (Math.random() < 0.18 && S.speed > 130) S.bugs.push({ x: VW + 20 }); // a pair
        S.spawn = (0.75 + Math.random() * 1.1) * (120 / S.speed) + 0.35;
      }
      S.bugs.forEach(function (bug) { bug.x -= S.speed * dt; });
      S.bugs = S.bugs.filter(function (bug) { return bug.x > -12; });

      // collision (boxes trimmed a little to feel fair)
      const rx1 = 42, rx2 = 52, ry2 = GROUND - S.y, ry1 = ry2 - 13;
      const hit = S.bugs.some(function (bug) {
        return bug.x + 1 < rx2 && bug.x + 7 > rx1 && GROUND - 5 < ry2 && GROUND > ry1;
      });
      if (hit) {
        S.state = "over";
        const sc = Math.floor(S.score);
        if (sc > best) {
          best = sc;
          try { localStorage.setItem("bughop.best", String(best)); } catch (e) { /* storage blocked */ }
        }
      }
    }

    function text(str, x, y, sizePx, color, align) {
      b.font = sizePx + 'px "Pixelify Sans", monospace';
      b.textAlign = align || "left";
      b.textBaseline = "top";
      b.fillStyle = "#06110a";
      b.fillText(str, x + 1, y + 1);
      b.fillStyle = color;
      b.fillText(str, x, y);
    }

    function render(t, dt) {
      b.fillStyle = "#0b0f0c";
      b.fillRect(0, 0, VW, VH);

      // stars (slow parallax)
      S.stars.forEach(function (s) {
        if (S.state === "play") s.x -= S.speed * 0.12 * dt;
        if (s.x < 0) s.x += VW;
        b.fillStyle = s.big ? "#3f7d52" : "#1f3325";
        b.fillRect(Math.round(s.x), Math.round(s.y), s.big ? 2 : 1, s.big ? 2 : 1);
      });

      // ground
      if (S.state === "play") S.ground = (S.ground + S.speed * dt) % 8;
      b.fillStyle = "#2f5a3c";
      b.fillRect(0, GROUND + 1, VW, 1);
      b.fillStyle = "#1f3325";
      for (let x = -S.ground; x < VW; x += 8) b.fillRect(Math.round(x), GROUND + 5, 4, 1);
      for (let x = -S.ground * 0.5; x < VW; x += 16) b.fillRect(Math.round(x) + 6, GROUND + 10, 2, 1);

      // bugs
      const step = Math.floor(t * 8) % 2;
      S.bugs.forEach(function (bug) { b.drawImage(step ? bugB : bugA, Math.round(bug.x), GROUND - 5); });

      // robot
      const legs = S.state === "play" && S.y === 0 && step ? robotB : robotA;
      b.drawImage(legs, 40, Math.round(GROUND - 15 - S.y));

      // HUD
      text("HI " + String(best).padStart(5, "0") + "   " + String(Math.floor(S.score)).padStart(5, "0"), VW - 8, 8, 10, "#8fd8a5", "right");
      if (S.state === "ready") {
        text("BUG HOP", VW / 2, 52, 24, "#d8f5e0", "center");
        text("SPACE / TAP TO JUMP", VW / 2, 84, 10, "#8fd8a5", "center");
        text("ESC TO QUIT", VW / 2, 98, 10, "#5fa36f", "center");
      } else if (S.state === "over") {
        text("GAME OVER", VW / 2, 56, 20, "#f0876a", "center");
        text("SPACE / TAP TO RETRY", VW / 2, 84, 10, "#8fd8a5", "center");
      }
    }

    const quit = el("button", "game-quit", "Quit");
    quit.type = "button";

    function onKey(e) {
      if (e.key === "Escape") { e.preventDefault(); game.close(); return; }
      if (e.target === quit && e.key === "Enter") return; // Enter on Quit quits
      if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W" || e.key === "Enter") {
        e.preventDefault();
        if (!e.repeat) jump();
      }
    }
    function onPointer(e) {
      if (e.target === quit) return;
      e.preventDefault();
      jump();
    }

    const game = openOverlay(function (ctx, w, h, t) {
      const dt = Math.min(0.05, t - S.last);
      S.last = t;
      update(dt);
      render(t, dt);
      let scale = Math.min(w / VW, h / VH);
      if (scale >= 2) scale = Math.floor(scale);
      const dw = Math.round(VW * scale), dh = Math.round(VH * scale);
      ctx.fillStyle = "#0b0f0c";
      ctx.fillRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(buf, Math.round((w - dw) / 2), Math.round((h - dh) / 2), dw, dh);
    }, {
      className: "game",
      interactive: true,
      dialogLabel: "Bug Hop mini-game. Space or tap to jump, Escape to quit.",
      frameMs: 14,
      extra: quit,
      onClose: function () {
        window.removeEventListener("keydown", onKey, true);
        if (opener) opener.focus();
      },
    });
    if (!game) return;

    quit.addEventListener("click", function () { game.close(); });
    game.box.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey, true);
    // Focus the game area (not the Quit button), so Space always jumps.
    game.box.tabIndex = -1;
    game.box.focus({ preventScroll: true });
  }
})();
