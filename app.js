/* ==========================================================================
   Nativity — عيد ميلاد مجيد
   Interactive navigation, twinkling starfield, and in-page hymn embed
   ========================================================================== */

(() => {
  "use strict";

  const HYMN_VIDEO_ID = "AreTXyTRXDk";
  const HYMN_LABEL = "خورس آفا أنطوني والمعلم بولا منير";
  const HYMN_EMBED_URL =
    `https://www.youtube.com/embed/${HYMN_VIDEO_ID}?autoplay=1&loop=1&playlist=${HYMN_VIDEO_ID}&rel=0&playsinline=1&enablejsapi=1&modestbranding=1`;

  // DOM References
  const body = document.body;
  const homeScreen = document.getElementById("home-screen");
  const nativityScreen = document.getElementById("nativity-screen");
  const nativityBtn = document.getElementById("nativity-btn");
  const backBtn = document.getElementById("back-btn");

  const ytIframe = document.getElementById("yt-iframe");
  const embedWrap = document.getElementById("embed-wrap");
  const toggleVideoBtn = document.getElementById("toggle-video-btn");
  const statusEl = document.getElementById("music-status");
  const eqBars = document.getElementById("eq-bars");

  const localAudioBtn = document.getElementById("local-audio-btn");
  const localAudioInput = document.getElementById("local-audio-input");
  const localAudioWrap = document.getElementById("local-audio-wrap");
  const localAudioEl = document.getElementById("local-audio-el");

  const lyricsToggleBtn = document.getElementById("lyrics-toggle-btn");
  const lyricsCloseBtn = document.getElementById("lyrics-close-btn");
  const lyricsDrawer = document.getElementById("lyrics-drawer");
  const lyricsBody = document.querySelector(".lyrics-body");
  const lyricsTabs = document.querySelectorAll(".lyrics-tab");

  let audioMode = "youtube"; // "youtube" | "local"
  let localObjectUrl = null;

  /* ------------------------------------------------------------------------
     In-Page Hymn Playback
     ------------------------------------------------------------------------ */
  function startHymn() {
    if (audioMode === "local") {
      localAudioEl.play().catch(() => {});
      eqBars.classList.add("is-active");
      return;
    }

    embedWrap.hidden = false;
    localAudioWrap.hidden = true;
    statusEl.textContent = HYMN_LABEL;
    eqBars.classList.add("is-active");

    if (ytIframe.getAttribute("src") !== HYMN_EMBED_URL) {
      ytIframe.setAttribute("src", HYMN_EMBED_URL);
    } else {
      nudgeYouTubePlay();
    }
  }

  function nudgeYouTubePlay() {
    try {
      ytIframe.contentWindow?.postMessage(
        JSON.stringify({ event: "command", func: "playVideo", args: [] }),
        "https://www.youtube.com"
      );
      ytIframe.contentWindow?.postMessage(
        JSON.stringify({ event: "command", func: "unMute", args: [] }),
        "https://www.youtube.com"
      );
    } catch {
      // ignore cross-origin restrictions
    }
  }

  ytIframe.addEventListener("load", () => {
    if (audioMode === "youtube" && ytIframe.getAttribute("src") === HYMN_EMBED_URL) {
      nudgeYouTubePlay();
    }
  });

  if (toggleVideoBtn) {
    toggleVideoBtn.addEventListener("click", () => {
      const collapsed = embedWrap.classList.toggle("is-collapsed");
      toggleVideoBtn.setAttribute("aria-expanded", String(!collapsed));
      toggleVideoBtn.textContent = collapsed ? "إظهار الفيديو" : "إخفاء الفيديو";
    });
  }

  function stopHymn() {
    eqBars.classList.remove("is-active");
    if (audioMode === "local") {
      localAudioEl.pause();
    } else {
      ytIframe.setAttribute("src", "about:blank");
    }
  }

  /* ------------------------------------------------------------------------
     View Routing
     ------------------------------------------------------------------------ */
  function showScreen(view, { pushHash = true } = {}) {
    const isNativity = view === "nativity";

    body.classList.toggle("state-home", !isNativity);
    body.classList.toggle("state-nativity", isNativity);

    homeScreen.classList.toggle("is-active", !isNativity);
    homeScreen.setAttribute("aria-hidden", String(isNativity));

    nativityScreen.classList.toggle("is-active", isNativity);
    nativityScreen.setAttribute("aria-hidden", String(!isNativity));

    if (pushHash) {
      const targetHash = isNativity ? "#nativity" : "#home";
      if (window.location.hash !== targetHash) {
        history.pushState({ view }, "", targetHash);
      }
    }

    if (isNativity) {
      nativityScreen.scrollTop = 0;
      startHymn();
    } else {
      closeLyrics();
      stopHymn();
    }
  }

  nativityBtn.addEventListener("click", () => {
    showScreen("nativity", { pushHash: true });
  });

  backBtn.addEventListener("click", () => {
    showScreen("home", { pushHash: true });
  });

  window.addEventListener("popstate", () => {
    showScreen(window.location.hash === "#nativity" ? "nativity" : "home", {
      pushHash: false,
    });
  });

  /* ------------------------------------------------------------------------
     Optional Local MP3 Override
     ------------------------------------------------------------------------ */
  localAudioBtn.addEventListener("click", () => {
    localAudioInput.click();
  });

  localAudioInput.addEventListener("change", () => {
    const file = localAudioInput.files?.[0];
    if (!file) return;

    ytIframe.setAttribute("src", "about:blank");
    if (localObjectUrl) URL.revokeObjectURL(localObjectUrl);
    localObjectUrl = URL.createObjectURL(file);
    localAudioEl.src = localObjectUrl;
    audioMode = "local";

    embedWrap.hidden = true;
    localAudioWrap.hidden = false;
    statusEl.textContent = file.name.replace(/\.[^.]+$/, "");

    localAudioEl.play().catch(() => {});
  });

  localAudioEl.addEventListener("play", () => {
    if (audioMode === "local") eqBars.classList.add("is-active");
  });

  localAudioEl.addEventListener("pause", () => {
    if (audioMode === "local") eqBars.classList.remove("is-active");
  });

  /* ------------------------------------------------------------------------
     Lyrics Drawer
     ------------------------------------------------------------------------ */
  function openLyrics() {
    lyricsDrawer.hidden = false;
    lyricsToggleBtn.setAttribute("aria-expanded", "true");
    lyricsCloseBtn.focus();
  }

  function closeLyrics() {
    if (lyricsDrawer.hidden) return;
    lyricsDrawer.hidden = true;
    lyricsToggleBtn.setAttribute("aria-expanded", "false");
    lyricsToggleBtn.focus();
  }

  lyricsToggleBtn.addEventListener("click", () => {
    if (lyricsDrawer.hidden) openLyrics();
    else closeLyrics();
  });

  lyricsCloseBtn.addEventListener("click", closeLyrics);
  lyricsDrawer.addEventListener("click", (e) => {
    if (e.target === lyricsDrawer) closeLyrics();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lyricsDrawer.hidden) {
      closeLyrics();
    }
  });

  // Lyrics language filter tabs (عربي + قبطي / عربي / قبطي)
  lyricsTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const lang = tab.getAttribute("data-lang") || "both";
      lyricsBody.setAttribute("data-show", lang);
      lyricsTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
    });
  });

  /* ------------------------------------------------------------------------
     Twinkling Starfield & Warm Floating Motes Canvas
     ------------------------------------------------------------------------ */
  function initStarfield() {
    const canvas = document.getElementById("starfield");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let stars = [];
    let motes = [];
    let rafId = null;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const starCount = Math.min(180, Math.floor((width * height) / 7200));
      stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height * 0.85,
        r: Math.random() * 1.45 + 0.35,
        baseAlpha: Math.random() * 0.6 + 0.18,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.0014 + 0.0005,
        warm: Math.random() > 0.62,
      }));

      motes = Array.from({ length: 24 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.9 + 0.7,
        vy: -(Math.random() * 0.14 + 0.05),
        vx: (Math.random() - 0.5) * 0.08,
        alpha: Math.random() * 0.24 + 0.06,
        phase: Math.random() * Math.PI * 2,
      }));
    }

    function render(time) {
      ctx.clearRect(0, 0, width, height);

      for (const s of stars) {
        const twinkle = prefersReduced
          ? 1
          : 0.55 + 0.45 * Math.sin(time * s.speed + s.phase);
        const alpha = s.baseAlpha * twinkle;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.warm
          ? `rgba(255, 232, 180, ${alpha.toFixed(3)})`
          : `rgba(222, 234, 255, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      if (!prefersReduced) {
        for (const m of motes) {
          m.y += m.vy;
          m.x += m.vx + Math.sin(time * 0.0005 + m.phase) * 0.05;
          if (m.y < -12) {
            m.y = height + 12;
            m.x = Math.random() * width;
          }
          if (m.x < -12) m.x = width + 12;
          if (m.x > width + 12) m.x = -12;

          const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 3.2);
          grad.addColorStop(0, `rgba(248, 223, 162, ${m.alpha.toFixed(3)})`);
          grad.addColorStop(1, "rgba(248, 223, 162, 0)");
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r * 3.2, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        }
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });
    if (prefersReduced) render(0);
    else rafId = requestAnimationFrame(render);

    window.addEventListener("beforeunload", () => {
      if (rafId) cancelAnimationFrame(rafId);
    });
  }

  /* ------------------------------------------------------------------------
     Initial Boot
     ------------------------------------------------------------------------ */
  initStarfield();

  if (window.location.hash === "#nativity") {
    showScreen("nativity", { pushHash: false });
  }
})();
