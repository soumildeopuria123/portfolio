/* Interactions: theme toggle, mobile menu, active nav, scroll reveal. */
(function () {
  "use strict";

  var root = document.documentElement;
  var toggle = document.getElementById("themeToggle");
  var menuBtn = document.getElementById("menuBtn");
  var navLinks = document.getElementById("navLinks");

  /* ---- theme ---- */
  function syncToggle() {
    if (!toggle) return;
    var dark = root.dataset.theme === "dark";
    toggle.setAttribute("aria-pressed", String(dark));
    toggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#141419" : "#ffc83d");
  }
  syncToggle();

  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("sd-theme", next); } catch (e) {}
      syncToggle();
    });
  }

  /* ---- mobile menu ---- */
  function closeMenu() {
    if (!navLinks || !menuBtn) return;
    navLinks.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open menu");
  }

  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
      var open = navLinks.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    navLinks.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });

    document.addEventListener("click", function (e) {
      if (!navLinks.classList.contains("is-open")) return;
      if (e.target.closest(".nav")) return;
      closeMenu();
    });
  }

  /* ---- active nav link ---- */
  var sections = ["projects", "certifications", "know-me", "connect", "games"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  var links = Array.prototype.slice.call(document.querySelectorAll(".nav-links a"));

  if ("IntersectionObserver" in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) {
          var active = link.getAttribute("href") === "#" + entry.target.id;
          link.classList.toggle("is-active", active);
          if (active) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    sections.forEach(function (s) { navObserver.observe(s); });
  }

  // Keep the nav unhighlighted while the hero is on screen.
  function clearNavOnHero() {
    if (window.scrollY > 240) return;
    links.forEach(function (link) {
      link.classList.remove("is-active");
      link.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", clearNavOnHero, { passive: true });
  clearNavOnHero();

  /* ---- reveal on scroll ---- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  if ("IntersectionObserver" in window &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = Array.prototype.slice.call(el.parentElement.children);
        var index = Math.max(0, siblings.indexOf(el) % 6);
        el.style.transitionDelay = (index * 70) + "ms";
        el.classList.add("is-visible");
        obs.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    revealEls.forEach(function (el) {
      // Anything already on screen appears immediately; only animate what scrolls in.
      if (el.getBoundingClientRect().top < window.innerHeight) {
        el.classList.add("is-visible");
      } else {
        revealObserver.observe(el);
      }
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }


  /* ---- learning path rail (Know me) ---- */
  (function initTrail() {
    var rail = document.querySelector(".trail");
    if (!rail) return;

    var tabs = Array.prototype.slice.call(rail.querySelectorAll(".trail-step"));
    var fill = rail.querySelector(".trail-fill");
    var panel = rail.querySelector(".trail-panel");
    if (!tabs.length || !fill || !panel) return;

    var labelEl = panel.querySelector("[data-panel-label]");
    var bodyEl = panel.querySelector("[data-panel-body]");
    var chipsEl = panel.querySelector("[data-panel-chips]");
    var linkEl = panel.querySelector("[data-panel-link]");
    var active = 0;

    var DATA = [
      {
        label: "01 / school",
        body: "Ryan International School in Greater Noida for the 10th, then Jai Hind Public School in New Delhi for the 12th.",
        chips: ["Greater Noida", "New Delhi"],
        link: null
      },
      {
        label: "02 / degree",
        body: "B.Tech in Computer Science & Engineering at Dr. A.P.J. Abdul Kalam Technical University, Lucknow — still in progress.",
        chips: ["CSE", "Lucknow", "In progress"],
        link: null
      },
      {
        label: "03 / self-taught",
        body: "Python, TensorFlow, PyTorch and Scikit-learn, learned outside the syllabus: data preprocessing, feature engineering, honest model comparison and evaluation.",
        chips: ["Python", "TensorFlow", "PyTorch", "Scikit-learn", "Pandas"],
        link: { href: "#toolbox", text: "Open the toolbox" }
      },
      {
        label: "04 / credentials",
        body: "Nineteen certificates and a Coforge internship completion letter across cloud, security, GenAI, ML and data — Coforge, Microsoft and the Raspberry Pi Foundation. Every one is on file as a PDF.",
        chips: ["Cloud", "Security", "GenAI", "ML"],
        link: { href: "#certifications", text: "Open the certificates" }
      },
      {
        label: "05 / industry",
        body: "Two months on the Amadeus travel-booking project at Coforge: 200+ test cases executed on the Booking Module, 50 defects logged, 98% resolved before release.",
        chips: ["Functional testing", "Regression", "Defect logging"],
        link: null
      },
      {
        label: "06 / now",
        body: "Nine builds shipped and open source: a Socratic tutor, a realtime chess room, a weather dashboard, a spaced-repetition study app, a travel journal with private accounts, a small arcade game, a hand-drawn indie game site, a 34-game browser arcade and a fully offline file-to-PDF toolkit.",
        chips: ["EdTech", "Realtime", "Weather", "Arcade", "Indie"],
        link: { href: "#projects", text: "See the nine builds" }
      }
    ];

    var railEl = rail.querySelector(".trail-rail");
    var track = rail.querySelector(".trail-track");
    var items = tabs.map(function (tab) { return tab.parentNode; });

    /* dot centres, measured from the rail's own box (offset* ignores scrolling) */
    function nodeCentre(item, vertical) {
      return vertical ? item.offsetTop + 27.5 : item.offsetLeft + 23.5;
    }

    function placeFill() {
      var accent = getComputedStyle(tabs[active]).getPropertyValue("--accent").trim();
      fill.style.background = accent || "";
      if (!railEl) return;

      var vertical = window.matchMedia("(max-width: 860px)").matches;
      var scroll = track && !vertical ? track.scrollLeft : 0;
      var start = nodeCentre(items[0], vertical) - scroll;
      var end = nodeCentre(items[items.length - 1], vertical) - scroll;
      var pos = nodeCentre(items[active], vertical) - scroll;

      railEl.style.setProperty("--rail-start", start + "px");
      railEl.style.setProperty("--rail-end", end + "px");
      railEl.style.setProperty("--rail-pos", pos + "px");
    }

    function select(index) {
      active = index;
      tabs.forEach(function (tab, i) {
        tab.setAttribute("aria-selected", i === index ? "true" : "false");
        tab.tabIndex = i === index ? 0 : -1;
      });

      var data = DATA[index];
      if (!data) return;
      if (labelEl) labelEl.textContent = "> " + data.label;
      if (bodyEl) bodyEl.textContent = data.body;
      if (chipsEl) {
        chipsEl.textContent = "";
        data.chips.forEach(function (chip) {
          var el = document.createElement("span");
          el.textContent = chip;
          chipsEl.appendChild(el);
        });
      }
      if (linkEl) {
        if (data.link) {
          linkEl.textContent = data.link.text + " \u2197";
          linkEl.setAttribute("href", data.link.href);
          linkEl.classList.remove("is-hidden");
        } else {
          linkEl.classList.add("is-hidden");
        }
      }
      panel.setAttribute("aria-labelledby", tabs[index].id);
      placeFill();
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(i); });
      tab.addEventListener("focus", function () { select(i); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = tabs.length - 1;
        if (next === null) return;
        e.preventDefault();
        tabs[next].focus();
      });
    });

    window.addEventListener("resize", placeFill);
    window.addEventListener("load", placeFill);
    if (track) track.addEventListener("scroll", placeFill, { passive: true });
    if (window.ResizeObserver && railEl) new ResizeObserver(placeFill).observe(railEl);
    select(0);
  })();

  /* ---- toolbox caption ---- */
  (function initToolbox() {
    var card = document.getElementById("toolbox");
    if (!card) return;

    var nameEl = card.querySelector("[data-tool-name]");
    var noteEl = card.querySelector("[data-tool-note]");
    var chips = Array.prototype.slice.call(card.querySelectorAll(".tag"));
    if (!nameEl || !noteEl || !chips.length) return;

    var baseName = nameEl.textContent;
    var baseNote = noteEl.textContent;

    function show(chip) {
      nameEl.textContent = "> " + chip.getAttribute("data-tool");
      noteEl.textContent = chip.getAttribute("data-note") || "";
    }

    function reset() {
      nameEl.textContent = baseName;
      noteEl.textContent = baseNote;
    }

    chips.forEach(function (chip) {
      chip.addEventListener("mouseenter", function () { show(chip); });
      chip.addEventListener("focus", function () { show(chip); });
      chip.addEventListener("mouseleave", reset);
      chip.addEventListener("blur", reset);
      /* touch: the first tap focuses instead of hovering, so mirror it */
      chip.addEventListener("touchstart", function () { show(chip); }, { passive: true });
    });
  })();

  /* ---- smooth inertial scrolling ---------------------------------------
     The reference site never steps the page a wheel-click at a time: input
     moves a target position and every frame the page eases toward it, so long
     pages glide. Wheel, keyboard and in-page anchor jumps all go through that
     same easing. Native touch scrolling, zooming, scrollbar drags, find-in-page
     and the reduced-motion preference are left exactly as they were. */
  (function initSmoothScroll() {
    if (!window.matchMedia || !window.requestAnimationFrame) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    /* Touch devices already have momentum; leave their native scrolling alone. */
    if (window.matchMedia("(hover: none) and (pointer: coarse)").matches) return;

    var EASE = 0.14;        /* share of the remaining distance covered per 60fps frame */
    var WHEEL_LINE = 16;    /* px per line for line-mode wheel deltas */
    var KEY_STEP = 96;      /* px per arrow-key press */

    var target = window.scrollY;
    var current = target;
    var running = false;
    var framed = false;
    var lastTime = 0;

    /* Let the stylesheet keep smooth anchors off while script eases the page. */
    root.classList.add("is-smooth-scrolling");

    function maxScroll() {
      return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    }

    function clamp(value) {
      return Math.min(Math.max(value, 0), maxScroll());
    }

    function paint() {
      window.scrollTo(0, current);
    }

    function tick(time) {
      framed = true;
      var dt = lastTime ? Math.min(time - lastTime, 120) : 16.7;
      lastTime = time;

      /* Something else moved the page (scrollbar drag, find-in-page, a jump we
         did not handle): take its word rather than fight it. */
      if (Math.abs(window.scrollY - current) > 6) {
        target = current = window.scrollY;
        running = false;
        lastTime = 0;
        return;
      }

      target = clamp(target);
      current += (target - current) * (1 - Math.pow(1 - EASE, dt / 16.7));

      if (Math.abs(target - current) < 0.4) {
        current = target;
        paint();
        running = false;
        lastTime = 0;
        return;
      }

      paint();
      window.requestAnimationFrame(tick);
    }

    function run() {
      if (running) return;
      running = true;
      framed = false;
      lastTime = 0;
      window.requestAnimationFrame(tick);
      /* If frames are being throttled (occluded window, hidden tab) the easing
         would never advance, so settle on the target instead of freezing. */
      window.setTimeout(function () {
        if (!running || framed) return;
        current = target;
        paint();
        running = false;
      }, 160);
    }

    function goTo(top, immediate) {
      if (immediate) {
        target = current = clamp(top);
        paint();
        return;
      }
      if (!running) current = window.scrollY;
      target = clamp(top);
      run();
    }

    function nudge(delta) {
      if (!running) target = current = window.scrollY;
      target = clamp(target + delta);
      run();
    }

    function gameRunning() {
      return !!document.querySelector(".game-card .game-overlay.is-hidden");
    }

    window.addEventListener("wheel", function (e) {
      if (e.ctrlKey || e.metaKey) return;          /* pinch / browser zoom */
      if (!e.cancelable) return;
      var unit = e.deltaMode === 1 ? WHEEL_LINE : e.deltaMode === 2 ? window.innerHeight : 1;
      var delta = e.deltaY * unit;
      if (!delta) return;                          /* sideways-only trackpad swipe */
      e.preventDefault();
      nudge(delta);
    }, { passive: false });

    window.addEventListener("keydown", function (e) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target && e.target.closest &&
          e.target.closest('input, textarea, select, button, a, [contenteditable], [role="textbox"]')) return;
      if (gameRunning()) return;                   /* a live arcade game owns the arrows */

      var page = Math.round(window.innerHeight * 0.9);
      var delta;
      if (e.key === "ArrowDown") delta = KEY_STEP;
      else if (e.key === "ArrowUp") delta = -KEY_STEP;
      else if (e.key === "PageDown") delta = page;
      else if (e.key === "PageUp") delta = -page;
      else if (e.key === " " || e.key === "Spacebar") delta = page;
      else if (e.key !== "Home" && e.key !== "End") return;

      e.preventDefault();
      if (e.key === "Home") goTo(0);
      else if (e.key === "End") goTo(maxScroll());
      else nudge(delta);
    });

    document.addEventListener("click", function (e) {
      var link = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!link) return;
      if (link.classList.contains("skip-link")) return;   /* keyboard users want the instant jump */
      var hash = link.getAttribute("href");
      if (!hash || hash.length < 2) return;
      var dest;
      try { dest = document.querySelector(hash); } catch (err) { return; }
      if (!dest) return;

      e.preventDefault();
      var top = 0;
      if (dest !== document.body) {
        var margin = parseFloat(window.getComputedStyle(dest).scrollMarginTop) || 0;
        top = dest.getBoundingClientRect().top + window.scrollY - margin;
      }
      goTo(top);
      if (window.history && window.history.pushState) window.history.pushState(null, "", hash);
    });
  })();

  /* ---- year ---- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
