(() => {
  const tiles = [...document.querySelectorAll(".art__tile")];
  const lb = document.getElementById("lb"), host = document.getElementById("sk"), section = document.getElementById("art");
  if (!tiles.length || !lb) return;
  const root = document.documentElement;
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches || root.classList.contains("a11y-reduce");
  const pad = (n) => String(n).padStart(2, "0");
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- full-screen viewer (zoom) ---------- */
  const img = lb.querySelector(".lb__img"), num = lb.querySelector(".lb__n");
  let cur = 0, opener = null;
  function show(i) {
    cur = (i + tiles.length) % tiles.length;
    const t = tiles[cur], thumb = t.querySelector("img");
    img.style.animation = "none"; void img.offsetWidth; img.style.animation = "";
    img.src = t.dataset.full; img.alt = thumb.alt;
    num.textContent = pad(cur + 1) + " / " + pad(tiles.length);
    [cur + 1, cur - 1].forEach((n) => { const p = new Image(); p.src = tiles[(n + tiles.length) % tiles.length].dataset.full; });
  }
  function open(i, from) { opener = from; show(i); lb.hidden = false; document.body.classList.add("lb-open"); lb.querySelector(".lb__x").focus(); }
  function close() { lb.hidden = true; document.body.classList.remove("lb-open"); img.removeAttribute("src"); if (opener && document.contains(opener)) opener.focus(); }
  tiles.forEach((t, i) => t.addEventListener("click", () => open(i, t)));
  lb.querySelector(".lb__x").addEventListener("click", close);
  lb.querySelector(".lb__prev").addEventListener("click", () => show(cur - 1));
  lb.querySelector(".lb__next").addEventListener("click", () => show(cur + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target === lb.querySelector(".lb__fig")) close(); });
  addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(cur - 1);
    else if (e.key === "ArrowRight") show(cur + 1);
    else if (e.key === "Tab") {
      const f = [...lb.querySelectorAll("button")], a = document.activeElement;
      if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  let sx = null;
  lb.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
  });

  /* ---------- the sketchbook ---------- */
  if (!host) return;
  const N = tiles.length, LEAVES = Math.ceil(N / 2);           // paper leaves; leaf 0 is the cover
  const T_MAX = LEAVES + 1;                                      // t = how many leaves are turned (0 = closed)
  const art = tiles.map((t, i) => { const im = t.querySelector("img"); return { i, src: im.getAttribute("src"), alt: im.alt, r: (+t.dataset.w / +t.dataset.h).toFixed(4) }; });

  function page(p, side) {
    if (!p) return `<div class="sk__pg sk__pg--${side}" data-blank></div>`;
    return `<div class="sk__pg sk__pg--${side}"><div class="sk__zone"><button class="sk__mat" type="button" data-i="${p.i}" style="--r:${p.r}" aria-label="Zoom in on artwork ${p.i + 1}: ${esc(p.alt)}"><img src="${esc(p.src)}" alt="${esc(p.alt)}" loading="lazy" decoding="async"><i class="sk__tape sk__tape--a" aria-hidden="true"></i><i class="sk__tape sk__tape--b" aria-hidden="true"></i></button></div><span class="sk__no" aria-hidden="true">${pad(p.i + 1)}</span></div>`;
  }
  const endPage = '<div class="sk__pg sk__pg--l"><div class="sk__end"><img src="assets/crest-pink.png" alt=""><small>MORE SOON</small></div></div>';
  let leaves = `<div class="sk__leaf" data-leaf="0"><div class="sk__face sk__face--front"><button class="sk__cover" type="button" aria-label="Open the sketchbook"><img src="assets/sketchbook-cover.webp" alt="A navy sketchbook with an elastic band"></button></div>` +
    `<div class="sk__face sk__face--back"><div class="sk__endp"><div class="sk__label"><i class="sk__tape" aria-hidden="true"></i><small>THIS SKETCHBOOK BELONGS TO</small><b>Manasa Koratagere</b></div></div></div></div>`;
  for (let j = 1; j <= LEAVES; j++) {
    const f = art[2 * j - 2], b = art[2 * j - 1];
    leaves += `<div class="sk__leaf sk__leaf--paper" data-leaf="${j}"><div class="sk__face sk__face--front">${page(f, "r")}</div><div class="sk__face sk__face--back">${2 * j - 1 === N ? endPage : page(b, "l")}</div></div>`;
  }
  host.innerHTML = `<div class="sk__view" role="group" aria-roledescription="sketchbook" aria-label="Sketchbook of artwork"><div class="sk__book"><div class="sk__back"></div><div class="sk__block"></div>${leaves}</div></div>` +
    `<div class="sk__ctl"><button class="sk__btn sk__prev" type="button" aria-label="Previous page">←</button><span class="sk__stat" role="status" aria-live="polite"></span><button class="sk__btn sk__next" type="button" aria-label="Next page">→</button><button class="sk__close" type="button" hidden>CLOSE BOOK</button></div>` +
    `<p class="sk__hint"></p>`;
  host.hidden = false; section.classList.add("sk-on");

  const leafEls = [...host.querySelectorAll(".sk__leaf")];
  const stat = host.querySelector(".sk__stat"), prevB = host.querySelector(".sk__prev"), nextB = host.querySelector(".sk__next"), closeB = host.querySelector(".sk__close"), hint = host.querySelector(".sk__hint");
  const mq = matchMedia("(max-width: 700px)");
  // desktop views are spreads; on phones every page is its own view
  const views = () => {
    if (!mq.matches) return Array.from({ length: T_MAX + 1 }, (_, t) => ({ t, s: t === 0 ? "r" : "c" }));
    const v = [{ t: 0, s: "r" }, { t: 1, s: "r" }];
    for (let t = 2; t <= LEAVES; t++) v.push({ t, s: "l" }, { t, s: "r" });
    v.push({ t: T_MAX, s: "l" });
    return v;
  };
  let vi = 0, V = views();
  const zt = [];

  function render(first) {
    const v = V[vi], t = v.t;
    host.dataset.shift = v.s; host.toggleAttribute("data-end", t === T_MAX);
    leafEls.forEach((el, i) => {
      const was = el.classList.contains("is-flipped"), now = i < t;
      if (was !== now || first) {
        el.classList.toggle("is-flipped", now);
        clearTimeout(zt[i]);
        el.style.zIndex = first ? (now ? 10 + i : 100 - i) : 300;
        if (!first) zt[i] = setTimeout(() => { el.style.zIndex = now ? 10 + i : 100 - i; }, parseFloat(el.style.transitionDelay || 0) * 1000 + 1000);
      }
      const fr = el.querySelector(".sk__face--front"), bk = el.querySelector(".sk__face--back");
      const showF = i === t, showB = i === t - 1;                  // the two faces you can see right now
      fr.inert = !showF; bk.inert = !showB;
      fr.setAttribute("aria-hidden", String(!showF)); bk.setAttribute("aria-hidden", String(!showB));
    });
    // page labels
    const rightP = t >= 1 && t <= LEAVES ? 2 * t - 2 : null, leftP = t >= 2 && 2 * t - 3 < N ? 2 * t - 3 : null;
    let label;
    if (t === 0) label = "CLOSED";
    else if (t === T_MAX) label = "THE END";
    else if (mq.matches) label = "PAGE " + pad((v.s === "l" ? leftP : rightP) + 1) + " / " + pad(N);
    else label = leftP === null ? "PAGE " + pad(rightP + 1) + " / " + pad(N) : "PAGES " + pad(leftP + 1) + "–" + pad((rightP === null ? leftP : rightP) + 1) + " / " + pad(N);
    stat.textContent = label;
    prevB.disabled = vi === 0; nextB.disabled = vi === V.length - 1;
    closeB.hidden = t === 0; closeB.textContent = "CLOSE BOOK";
    hint.textContent = t === 0 ? "CLICK THE COVER TO OPEN" : (mq.matches ? "TAP A PAGE TO TURN · TAP THE ART TO ZOOM" : "CLICK A PAGE TO TURN · CLICK THE ART TO ZOOM");
  }
  const go = (n, stagger) => {
    n = Math.max(0, Math.min(V.length - 1, n)); if (n === vi) return;
    if (stagger) {
      const from = V[vi].t; leafEls.forEach((el, i) => { el.style.transitionDelay = i < from ? (from - 1 - i) * 0.09 + "s" : "0s"; });
      setTimeout(() => leafEls.forEach((el) => { el.style.transitionDelay = ""; }), 1800);
    }
    vi = n; render();
  };
  nextB.addEventListener("click", () => go(vi + 1));
  prevB.addEventListener("click", () => go(vi - 1));
  closeB.addEventListener("click", () => go(0, true));
  host.addEventListener("click", (e) => {
    if (e.target.closest(".sk__mat")) return;                                   // art: handled below (zoom)
    const face = e.target.closest(".sk__face"); if (!face || face.inert) return;
    go(vi + (face.classList.contains("sk__face--back") ? -1 : 1));
  });
  host.querySelectorAll(".sk__mat").forEach((m) => m.addEventListener("click", () => open(+m.dataset.i, m)));
  host.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { go(vi + 1); e.preventDefault(); }
    else if (e.key === "ArrowLeft") { go(vi - 1); e.preventDefault(); }
  });
  let tx = null;                                                               // swipe to turn
  host.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; }, { passive: true });
  host.addEventListener("touchend", (e) => {
    if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 45) go(vi + (dx < 0 ? 1 : -1));
  });
  mq.addEventListener("change", () => {                                        // keep your place when the screen size changes
    const t = V[vi].t; V = views(); vi = Math.max(0, V.findIndex((v) => v.t === t)); host.classList.add("sk--instant"); render(true); void host.offsetWidth; host.classList.remove("sk--instant");
  });
  host.classList.add("sk--instant"); render(true); void host.offsetWidth; host.classList.remove("sk--instant");
})();
