(() => {
  const stage = document.getElementById("stage");
  if (!stage) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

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
  });

  // a little swing once the polaroid has landed
  if (!reduce) setTimeout(nudgeEarrings, 2600);

  // ---- click the crest: open the 3DS, power on, zoom into the screen, land on the Work page ----
  const crest = document.querySelector(".nav__home");
  if (crest) {
    crest.setAttribute("aria-label", "Enter portfolio");
    crest.addEventListener("click", (e) => {
      e.preventDefault();
      if (reduce) return;
      playDS();
    });
  }
  let dsBusy = false;
  function playDS() {
    if (dsBusy) return; dsBusy = true;
    const go = () => { try { sessionStorage.setItem("ds", "1"); } catch (e) {} location.href = "index.html"; };
    const ds = document.createElement("div");
    ds.className = "ds"; ds.setAttribute("role", "presentation");
    ds.innerHTML = '<div class="ds__stage">' +
      '<div class="ds__base"><img class="ds__img" src="assets/ds.png" alt=""><img class="ds__img ds__off" src="assets/ds-off.png" alt=""><img class="ds__crest ds__crest--bot" src="assets/ds-crest.png" alt=""></div>' +
      '<div class="ds__lid"><img class="ds__img" src="assets/ds.png" alt=""><img class="ds__img ds__off" src="assets/ds-off.png" alt=""><img class="ds__crest" src="assets/ds-crest.png" alt=""></div>' +
      '</div><span class="ds__skip">click to skip</span>';
    document.body.appendChild(ds);
    const st = ds.querySelector(".ds__stage");
    const timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    ds.addEventListener("click", () => { timers.forEach(clearTimeout); go(); });
    addEventListener("keydown", (e) => { if (e.key === "Escape") { timers.forEach(clearTimeout); go(); } }, { once: true });
    requestAnimationFrame(() => ds.classList.add("is-in"));
    at(1000, () => ds.classList.add("is-on"));
    at(1650, () => ds.classList.add("is-crest"));
    at(3200, () => {
      const r = st.getBoundingClientRect(), k = r.width / 779;
      const cx = 440 * k, cy = 204 * k;                       // centre of the top screen inside the stage
      const sw = 333 * k, sh = 190 * k;                       // its size
      const s = 1.16 * Math.max((innerWidth + 0.36 * innerHeight) / sw, innerHeight / sh);
      st.style.transformOrigin = cx + "px " + cy + "px";
      st.style.setProperty("--tx", (innerWidth / 2 - (r.left + cx)) + "px");
      st.style.setProperty("--ty", (innerHeight / 2 - (r.top + cy)) + "px");
      st.style.setProperty("--rot", "-11.4deg");
      st.style.setProperty("--s", s);
      ds.classList.add("is-zoom");
    });
    at(4550, () => ds.classList.add("is-out"));
    at(5200, go);
  }
})();
