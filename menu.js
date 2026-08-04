(() => {
  const menuBtn = document.querySelector(".menu-btn");
  const menuLayer = document.getElementById("site-menu");
  const menuScrim = menuLayer?.querySelector(".menu-scrim");

  if (!menuBtn || !menuLayer) return;

  const tabbables = menuLayer.querySelectorAll("a");

  // ── Scramble text effect ──
  const glyphChars = "0123456789abcdef";
  const menuItems = menuLayer.querySelectorAll(".menu-item span");
  const scrambleStates = [];

  menuItems.forEach((span) => {
    const originalText = span.textContent;
    scrambleStates.push({ span, originalText, interval: null, running: false });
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
          .split("")
          .map((char, idx) => {
            if (idx < iteration) return state.originalText[idx];
            return glyphChars[Math.floor(Math.random() * glyphChars.length)];
          })
          .join("");
        iteration += 1 / 4;
        if (iteration >= len) {
          state.span.textContent = state.originalText;
          clearInterval(state.interval);
          state.interval = null;
          state.running = false;
        }
      }, 30);
    }, delayMs);
  }

  function scrambleAll() {
    scrambleStates.forEach((state, i) => {
      scrambleItem(state, i * 80);
    });
  }

  menuItems.forEach((span, index) => {
    span.parentElement.addEventListener("mouseenter", () => {
      scrambleItem(scrambleStates[index], 0);
    });
  });

  function openMenu() {
    menuBtn.setAttribute("aria-expanded", "true");
    menuLayer.setAttribute("aria-hidden", "false");
    menuLayer.setAttribute("data-open", "true");
    tabbables.forEach(a => a.setAttribute("tabindex", "0"));
    drawPanel();
    scrambleAll();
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

  const blobPath = menuLayer.querySelector(".blob-path");

  function drawPanel() {
    if (!blobPath) return;
    const panel = menuLayer.querySelector(".menu-panel");
    if (!panel) return;
    const r = panel.getBoundingClientRect();
    const w = r.width;
    const h = r.height;
    const cr = 26;
    blobPath.setAttribute("d",
      `M ${cr} 0 L ${w - cr} 0 A ${cr} ${cr} 0 0 1 ${w} ${cr} L ${w} ${h - cr} A ${cr} ${cr} 0 0 1 ${w - cr} ${h} L ${cr} ${h} A ${cr} ${cr} 0 0 1 0 ${h - cr} L 0 ${cr} A ${cr} ${cr} 0 0 1 ${cr} 0 Z`
    );
  }

  drawPanel();
  window.addEventListener("resize", drawPanel);
})();
