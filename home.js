(() => {
  const stage = document.getElementById("stage");
  if (!stage) return;
  const reduce = (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("a11y-reduce"));

  // click / tap any "Portfolio" to watch the animation again
  function replay() {
    if (reduce) return;
    stage.getAnimations({ subtree: true }).forEach((a) => {
      if (a.animationName && !/^swing/.test(a.animationName)) { a.cancel(); a.play(); }
    });
    setTimeout(nudgeEarrings, 2500);
  }
  stage.querySelectorAll(".w").forEach((w) => w.addEventListener("click", replay));

  // earrings: swing on hover (CSS) or on tap (touch screens have no hover)
  const ears = stage.querySelectorAll(".nudge");
  function nudgeEarrings() {
    ears.forEach((el) => { el.classList.remove("is-nudged"); void el.offsetWidth; el.classList.add("is-nudged"); });
  }
  ears.forEach((el) => {
    el.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse") return;
      nudgeEarrings();
    });
    el.addEventListener("animationend", () => el.classList.remove("is-nudged"));
    // clicking an earring swings it, then opens About me
    el.addEventListener("click", () => { nudgeEarrings(); setTimeout(() => { location.href = "about.html"; }, reduce ? 0 : 450); });
  });

  // a little swing once the polaroid has landed
  let swingTimer;
  const startHome = () => { clearTimeout(swingTimer); if (!reduce) swingTimer = setTimeout(nudgeEarrings, 2600); };

  // ---- intro: the 3DS powers on, slides left, says hello, then the homepage plays ----
  // It runs on the first visit of a session, and again whenever the crest is clicked.
  const intro = document.getElementById("intro");
  const html = document.documentElement;
  let timers = [], running = false;
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));

  function endIntro() {
    if (!running) return;
    running = false; timers.forEach(clearTimeout); timers = [];
    try { sessionStorage.setItem("introSeen", "1"); } catch (e) {}
    intro.classList.add("is-leaving");
    html.classList.remove("intro-on");          // the homepage animation is released here
    replay(); startHome();
    setTimeout(() => { intro.classList.remove("is-active", "is-leaving", "is-in", "is-on", "is-crest", "is-split"); }, 750);
  }
  function playIntro() {
    if (!intro || reduce || running) return;
    running = true;
    intro.classList.remove("is-in", "is-on", "is-crest", "is-split", "is-leaving");
    intro.classList.add("is-active"); html.classList.add("intro-on");
    void intro.offsetWidth;
    requestAnimationFrame(() => intro.classList.add("is-in"));
    at(1300, () => intro.classList.add("is-on"));       // screens flicker on
    at(2000, () => intro.classList.add("is-crest"));    // the drushti gombe fades in on both screens
    at(3700, () => intro.classList.add("is-split"));    // the 3DS slides left, the greeting appears
    at(9200, endIntro);
  }
  if (intro) {
    intro.addEventListener("click", endIntro);
    addEventListener("keydown", (e) => { if (e.key === "Escape") endIntro(); });
    if (html.classList.contains("intro-on")) playIntro(); else startHome();
  } else startHome();

  // the crest on the homepage replays the intro
  const crest = document.querySelector(".nav__home");
  if (crest && intro) {
    crest.setAttribute("aria-label", "Play the intro again");
    crest.addEventListener("click", (e) => { e.preventDefault(); if (!reduce) playIntro(); });
  }
})();
