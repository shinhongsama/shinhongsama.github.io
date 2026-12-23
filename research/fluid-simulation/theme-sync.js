(() => {
  "use strict";

  const DARK_KEY = "darkMode";
  const MONET_KEY = "monetEnabled";
  const MONET_VARS_KEY = "monetCachedVars";

  function applyCachedMonetVars() {
    try {
      const raw = localStorage.getItem(MONET_VARS_KEY);
      if (!raw) return;
      const vars = JSON.parse(raw);
      const rs = document.documentElement.style;
      Object.keys(vars).forEach((k) => {
        if (k.startsWith("--monet-")) rs.setProperty(k, vars[k]);
      });
    } catch (_) {}
  }

  function clearInlineMonetVars() {
    const rs = document.documentElement.style;
    [
      "--monet-base", "--monet-a1", "--monet-a2", "--monet-a3", "--monet-a4",
      "--monet-nav-1", "--monet-nav-2", "--monet-nav-3",
      "--monet-dot-1", "--monet-dot-2", "--monet-dot-3", "--monet-accent"
    ].forEach((k) => rs.removeProperty(k));
  }

  function isDark() {
    return document.documentElement.classList.contains("dark-mode");
  }

  function setDark(on, persist) {
    document.documentElement.classList.toggle("dark-mode", on);
    if (document.body) document.body.classList.toggle("dark-mode", on);
    // Re-sync cached inline monet vars only if mode matches; otherwise let CSS dark defaults take over cleanly
    if (on) {
      clearInlineMonetVars();
    } else if (document.documentElement.classList.contains("monet-enabled")) {
      applyCachedMonetVars();
    }
    if (persist) {
      try { localStorage.setItem(DARK_KEY, String(on)); } catch (_) {}
    }
    const btn = document.getElementById("pf-dark-toggle");
    if (btn) {
      btn.textContent = on ? "☀️" : "🌙";
      btn.setAttribute("aria-label", on ? "切换浅色模式" : "切换深色模式");
    }
  }

  function setMonet(on, persist) {
    document.documentElement.classList.toggle("monet-enabled", on);
    if (document.body) document.body.classList.toggle("monet-enabled", on);
    if (on && !isDark()) {
      applyCachedMonetVars();
    } else {
      clearInlineMonetVars();
    }
    if (persist) {
      try { localStorage.setItem(MONET_KEY, String(on)); } catch (_) {}
    }
    const btn = document.getElementById("pf-monet-toggle");
    if (btn) {
      btn.setAttribute("aria-pressed", String(on));
      btn.style.opacity = on ? "1" : "0.62";
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    // Ensure Monet ambient backdrop exists
    if (!document.getElementById("monet-bg-layer")) {
      const bg = document.createElement("div");
      bg.id = "monet-bg-layer";
      bg.setAttribute("aria-hidden", "true");
      document.body.prepend(bg);
    }

    const savedDark = localStorage.getItem(DARK_KEY) === "true";
    const savedMonetRaw = localStorage.getItem(MONET_KEY);
    const savedMonet = savedMonetRaw === null ? true : savedMonetRaw === "true";

    setDark(savedDark, false);
    setMonet(savedMonet, false);

    const darkBtn = document.getElementById("pf-dark-toggle");
    if (darkBtn) {
      darkBtn.addEventListener("click", () => setDark(!isDark(), true));
    }

    const monetBtn = document.getElementById("pf-monet-toggle");
    if (monetBtn) {
      monetBtn.addEventListener("click", () => {
        setMonet(!document.documentElement.classList.contains("monet-enabled"), true);
      });
    }

    // Mobile drawer toggle
    const mobBtn = document.getElementById("pf-mobile-toggle");
    const navLinks = document.getElementById("pf-nav-links");
    if (mobBtn && navLinks) {
      mobBtn.addEventListener("click", () => {
        const open = navLinks.classList.toggle("open");
        mobBtn.setAttribute("aria-expanded", String(open));
      });
    }

    // Auto-hide header on downward scroll (matching header-scroll.js)
    const header = document.querySelector(".site-header");
    let lastY = window.scrollY;
    window.addEventListener("scroll", () => {
      if (!header) return;
      const y = window.scrollY;
      if (y > 120 && y > lastY + 8) {
        header.classList.add("nav-up");
      } else if (y < lastY - 6 || y < 80) {
        header.classList.remove("nav-up");
      }
      lastY = y;
    }, { passive: true });

    // Cross-tab sync with main blog
    window.addEventListener("storage", (e) => {
      if (e.key === DARK_KEY) setDark(e.newValue === "true", false);
      if (e.key === MONET_KEY) setMonet(e.newValue === "true", false);
    });

    // Category filter tabs on overview page
    const filterBtns = document.querySelectorAll(".filter-btn[data-filter]");
    const cards = document.querySelectorAll(".case-card[data-group]");
    if (filterBtns.length && cards.length) {
      filterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = btn.getAttribute("data-filter");
          filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
          cards.forEach((card) => {
            const grp = card.getAttribute("data-group");
            card.classList.toggle("is-hidden", target !== "all" && grp !== target);
          });
        });
      });
    }

    // Lightbox zoom for figure images
    const zoomables = document.querySelectorAll(".figure-card img, .doc-shell img:not(.no-zoom)");
    if (zoomables.length) {
      const box = document.createElement("div");
      box.className = "pf-lightbox";
      const imgEl = document.createElement("img");
      box.appendChild(imgEl);
      document.body.appendChild(box);

      zoomables.forEach((img) => {
        if (img.closest(".eq-box")) return;
        img.addEventListener("click", () => {
          imgEl.src = img.currentSrc || img.src;
          imgEl.alt = img.alt || "";
          box.classList.add("open");
        });
      });
      box.addEventListener("click", () => box.classList.remove("open"));
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") box.classList.remove("open");
      });
    }
  });
})();
