(() => {
  const canvas = document.getElementById("stage-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const TAU = 2 * Math.PI;
    const INK = "236, 233, 225";
    let W = 0, H = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const clamp = v => Math.max(0, Math.min(1, v));
    const easeInOutCubic = t => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;
    const hash = (a, b) => { let v = 43758.5453 * Math.sin(127.1*a + 311.7*b); return v - Math.floor(v); };

    const curveA = t => -2.75 + 0.25 * Math.sin(TAU * t / 53 - 0.64);
    const curveB = t => 1.4 + 0.9 * Math.sin(TAU * t / 37 - 0.59);

    const colorAt = norm => {
      const t = clamp(norm);
      return [Math.round(126 + 17*t), Math.round(231 - 96*t), Math.round(201 + 54*t)];
    };

    function computeRange(len, center, progress) {
      return [Math.round(center - progress * center), Math.round(center + progress * (len - 1 - center))];
    }

    function solveDepressedCubic(a, b) {
      const disc = 4*a*a*a + 27*b*b;
      if (disc < 0) {
        const r = 2 * Math.sqrt(-a / 3);
        const theta = Math.acos(Math.max(-1, Math.min(1, 3*b / (a*r)))) / 3;
        return [0, 1, 2].map(k => r * Math.cos(theta - TAU*k/3)).sort((x, y) => x - y);
      }
      const sq = Math.sqrt(b*b/4 + a*a*a/27);
      return [Math.cbrt(-b/2 + sq) + Math.cbrt(-b/2 - sq)];
    }

    function solveCurve(a, b, branchN, ovalN, mapX, mapY) {
      const f = x => x*x*x + a*x + b;
      const roots = solveDepressedCubic(a, b);
      const rightRoot = roots[roots.length - 1];
      let xMax = 2.5;
      for (let i = 0; i < 6; i++) xMax -= (f(xMax) - 12.6025) / (3*xMax*xMax + a);

      const branch = [];
      for (let i = -branchN; i <= branchN; i++) {
        const t = Math.abs(i) / branchN;
        const x = rightRoot + (xMax - rightRoot) * t * t;
        const y = Math.sign(i) * Math.sqrt(Math.max(f(x), 0));
        branch.push([mapX(x), mapY(y)]);
      }

      let oval = null;
      if (roots.length === 3) {
        const [x0, x1] = roots;
        oval = [];
        for (let i = 0; i <= ovalN; i++) {
          const t = i / ovalN;
          const x = x0 + (x1 - x0) * (0.5 - 0.5 * Math.cos(TAU * t));
          const y = (t < 0.5 ? 1 : -1) * Math.sqrt(Math.max(f(x), 0));
          oval.push([mapX(x), mapY(y)]);
        }
      }
      return { branch, oval };
    }

    function strokeCurve(pts, start, end, style) {
      if (end - start < 2) return;
      ctx.strokeStyle = style;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const [lw, alpha] of [[5.5, 0.08], [2.4, 0.2], [1.4, 1]]) {
        ctx.lineWidth = lw;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(pts[start][0], pts[start][1]);
        for (let i = start + 1; i <= end; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    function draw(time, isStatic) {
      if (!W || !H) return;
      ctx.clearRect(0, 0, W, H);

      const narrow = W < 760;
      const cellBase = narrow ? Math.min(0.92*W, 0.52*H) / 6.8 : 0.82*H / 6.8;
      const cx = narrow ? 0.5*W : 0.64*W;
      const cy = narrow ? 0.35*H : 0.47*H;
      const mapX = v => cx + v * cellBase;

      const gridStart = Math.round(W * (narrow ? 0.54 : 0.58));
      const fadeW = Math.max(60, 0.08 * W);
      const maxCol = narrow ? 22 : 34;

      const cols = [];
      let gx = gridStart, gw = 4;
      while (gx < W) {
        const w = Math.max(3, Math.round(gw));
        cols.push({ x0: gx, w });
        gx += w;
        gw = Math.min(1.17 * gw, maxCol);
      }

      const colAt = x => { if (x < gridStart) return -1; for (let i = 0; i < cols.length; i++) if (x < cols[i].x0 + cols[i].w) return i; return cols.length - 1; };
      const fade = x => clamp((x - gridStart) / fadeW);

      const leftB = mapX(-2.2), rightB = mapX(2.8);
      const normX = x => clamp((x - leftB) / (rightB - leftB));
      const gradW = clamp((gridStart - leftB) / (rightB - leftB));
      const gradL = clamp(Math.max(gradW + 0.001, (gridStart + fadeW - leftB) / (rightB - leftB)));

      // Auxiliary curves
      const T = isStatic ? 6.3 : time - 2;
      if (T > 0) {
        const ci = Math.floor(T / 14);
        const phase = (T - 14 * ci) / 14;
        let enterA = 1, exitA = 1;
        if (phase < 0.3) { enterA = easeInOutCubic(phase / 0.3); exitA = 0; }
        else if (phase < 0.55) { exitA = 0; }
        else if (phase < 0.88) { exitA = easeInOutCubic((phase - 0.55) / 0.33); }

        if (exitA < 1) {
          const sc = cellBase * (0.85 + 0.7 * hash(ci, 3));
          const acx = W * (0.06 + 0.44 * hash(ci, 1));
          const acy = H * (0.22 + 0.56 * hash(ci, 2));
          const aa = curveA(time + 7*ci) - 0.3 + 0.6 * hash(ci, 4);
          const ab = curveB(time + 7*ci) - 1.5 + 3.6 * hash(ci, 5);
          const aOpacity = 0.07 + 0.04 * hash(ci, 6);

          const ac = solveCurve(aa, ab, 180, 120, v => acx + v*sc, v => acy - v*sc);
          const totalPts = ac.branch.length + (ac.oval ? ac.oval.length : 0);
          const maxIdx = Math.round(enterA * (totalPts - 1));
          const minIdx = Math.round(exitA * (totalPts - 1));

          const auxGrad = ctx.createLinearGradient(leftB, 0, rightB, 0);
          auxGrad.addColorStop(0, `rgba(${INK},1)`);
          auxGrad.addColorStop(gradW, `rgba(${INK},1)`);
          auxGrad.addColorStop(gradL, `rgba(${INK},0)`);
          if (gradL < 1) auxGrad.addColorStop(1, `rgba(${INK},0)`);

          ctx.strokeStyle = auxGrad;
          ctx.lineWidth = 1;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.globalAlpha = aOpacity;

          const drawSeg = (pts, offset) => {
            const lo = Math.max(0, minIdx - offset);
            const hi = Math.min(pts.length - 1, maxIdx - offset);
            if (hi - lo < 2) return;
            ctx.beginPath();
            ctx.moveTo(pts[lo][0], pts[lo][1]);
            for (let i = lo + 1; i <= hi; i++) ctx.lineTo(pts[i][0], pts[i][1]);
            ctx.stroke();
          };
          drawSeg(ac.branch, 0);
          if (ac.oval) drawSeg(ac.oval, ac.branch.length);

          if (!isStatic) {
            const isEntering = phase < 0.3;
            if (isEntering || (phase >= 0.55 && phase < 0.88)) {
              const idx = isEntering ? maxIdx : minIdx;
              const pt = idx < ac.branch.length ? ac.branch[idx] : ac.oval ? ac.oval[idx - ac.branch.length] : null;
              if (pt) {
                ctx.globalAlpha = Math.min(0.4, 4 * aOpacity);
                ctx.fillStyle = `rgb(${INK})`;
                ctx.beginPath();
                ctx.arc(pt[0], pt[1], 1.8, 0, TAU);
                ctx.fill();
              }
            }
          }
          ctx.globalAlpha = 1;
        }
      }

      // Main curve
      const entrance = isStatic ? 1 : easeInOutCubic(clamp((time - 0.35) / 2.15));
      const mainGrad = ctx.createLinearGradient(leftB, 0, rightB, 0);
      const addGradStop = (pos, alpha) => {
        const [r, g, b] = colorAt(pos);
        mainGrad.addColorStop(pos, `rgba(${r},${g},${b},${alpha})`);
      };
      addGradStop(0, 1);
      addGradStop(gradW, 1);
      addGradStop(gradL, 0);
      if (gradL < 1) addGradStop(1, 0);

      const cells = new Map();
      const setCell = (ci, row, a) => {
        const key = 4096 * ci + row;
        const prev = cells.get(key);
        if (!prev || prev.a < a) cells.set(key, { ci, row, a });
      };

      const collectCells = (pts, start, end) => {
        let prevC = -1, prevR = 0;
        for (let i = start; i <= end; i++) {
          const [px, py] = pts[i];
          const fv = fade(px);
          const ci = fv > 0 ? colAt(px) : -1;
          if (ci < 0) { prevC = -1; continue; }
          const row = Math.floor(py / cols[ci].w);
          setCell(ci, row, fv);
          if (prevC === ci) {
            const dir = row > prevR ? 1 : -1;
            for (let r = prevR; r !== row; r += dir) setCell(ci, r, fv);
          }
          prevC = ci;
          prevR = row;
        }
      };

      const mc = solveCurve(curveA(time), curveB(time), 300, 200, mapX, v => cy - v * cellBase);

      const [bs, be] = computeRange(mc.branch.length, 300, entrance);
      strokeCurve(mc.branch, bs, be, mainGrad);
      collectCells(mc.branch, bs, be);

      if (mc.oval) {
        const [os, oe] = computeRange(mc.oval.length, 100, entrance);
        strokeCurve(mc.oval, os, oe, mainGrad);
        collectCells(mc.oval, os, oe);
      }

      // Draw grid squares
      for (const [, cell] of cells) {
        const col = cols[cell.ci];
        const sx = col.x0, sy = cell.row * col.w;
        const noiseVal = 43758.5453 * Math.sin(12.9898 * (4096 * cell.ci + cell.row));
        const pulse = 0.7 + 0.3 * Math.sin(1.6 * time + (noiseVal - Math.floor(noiseVal)) * TAU);
        const [r, g, b] = colorAt(normX(sx + col.w / 2));

        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.globalAlpha = 0.12 * cell.a * pulse;
        ctx.fillRect(sx - 1.5, sy - 1.5, col.w + 3, col.w + 3);
        ctx.globalAlpha = 0.92 * cell.a * pulse;
        ctx.fillRect(sx + 1, sy + 1, Math.max(1.5, col.w - 2), Math.max(1.5, col.w - 2));
      }
      ctx.globalAlpha = 1;
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.parentElement.clientWidth;
      H = canvas.parentElement.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedMotion) draw(3, true);
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement);
    resize();

    let raf = 0;
    const t0 = performance.now();
    const loop = now => {
      draw((now - t0) / 1000, false);
      raf = requestAnimationFrame(loop);
    };

    if (reducedMotion) {
      draw(3, true);
    } else {
      raf = requestAnimationFrame(loop);
    }
  }

  // ── Menu toggle ──
  const menuBtn = document.querySelector(".menu-btn");
  const menuLayer = document.getElementById("site-menu");
  const menuScrim = menuLayer?.querySelector(".menu-scrim");

  if (menuBtn && menuLayer) {
    const tabbables = menuLayer.querySelectorAll("a");

    function drawPanel() {
      const bp = menuLayer.querySelector(".blob-path");
      const panel = menuLayer.querySelector(".menu-panel");
      if (!bp || !panel) return;
      const r = panel.getBoundingClientRect();
      const w = r.width, h = r.height, cr = 26;
      bp.setAttribute("d",
        `M ${cr} 0 L ${w-cr} 0 A ${cr} ${cr} 0 0 1 ${w} ${cr} L ${w} ${h-cr} A ${cr} ${cr} 0 0 1 ${w-cr} ${h} L ${cr} ${h} A ${cr} ${cr} 0 0 1 0 ${h-cr} L 0 ${cr} A ${cr} ${cr} 0 0 1 ${cr} 0 Z`
      );
    }

    const glyphChars = "0123456789abcdef";
    const menuItems = menuLayer.querySelectorAll(".menu-item span");
    const scrambleStates = [];

    menuItems.forEach(span => {
      scrambleStates.push({ span, originalText: span.textContent, interval: null, running: false });
    });

    function scrambleItem(state, delayMs) {
      if (state.running) return;
      state.running = true;
      setTimeout(() => {
        if (state.interval) clearInterval(state.interval);
        let iteration = 0;
        const len = state.originalText.length;
        state.interval = setInterval(() => {
          state.span.textContent = state.originalText
            .split("").map((ch, idx) => " " === ch || idx < (iteration - 6) / 2 ? state.originalText[idx] : glyphChars[Math.floor(Math.random() * glyphChars.length)]).join("");
          iteration++;
          if (iteration >= 2 * len + 8) {
            state.span.textContent = state.originalText;
            clearInterval(state.interval);
            state.interval = null;
            state.running = false;
          }
        }, 28);
      }, delayMs);
    }

    function scrambleAll() {
      scrambleStates.forEach((state, i) => scrambleItem(state, i * 90));
    }

    menuItems.forEach((span, index) => {
      span.parentElement.addEventListener("mouseenter", () => scrambleItem(scrambleStates[index], 0));
    });

    function openMenu() {
      menuBtn.setAttribute("aria-expanded", "true");
      menuLayer.setAttribute("aria-hidden", "false");
      menuLayer.setAttribute("data-open", "true");
      tabbables.forEach(a => a.setAttribute("tabindex", "0"));
      drawPanel();
      setTimeout(scrambleAll, 400);
    }

    function closeMenu() {
      menuBtn.setAttribute("aria-expanded", "false");
      menuLayer.setAttribute("aria-hidden", "true");
      menuLayer.removeAttribute("data-open");
      tabbables.forEach(a => a.setAttribute("tabindex", "-1"));
    }

    menuBtn.addEventListener("click", () => {
      const open = menuBtn.getAttribute("aria-expanded") === "true";
      open ? closeMenu() : openMenu();
    });

    menuScrim?.addEventListener("click", closeMenu);

    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
        closeMenu();
        menuBtn.focus();
      }
    });

    drawPanel();
    window.addEventListener("resize", drawPanel);
  }
})();
