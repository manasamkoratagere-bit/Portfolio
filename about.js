(() => {
  const reduce = (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("a11y-reduce"));
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // reveal on scroll
  const targets = [...$$("[data-reveal]"), ...$$("#sky")];
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { threshold: .16, rootMargin: "0px 0px -6% 0px" }) : null;
  targets.forEach((el) => (io ? io.observe(el) : el.classList.add("is-in")));

  // the middle photo cross-fades through the pictures
  const box = $("#slides"), slides = $$(".slide", box);
  let i = 0, timer = null;
  const show = (n) => { slides[i].classList.remove("is-active"); i = (n + slides.length) % slides.length; slides[i].classList.add("is-active"); };
  const next = () => show(i + 1);
  const stop = () => { clearInterval(timer); timer = null; };
  const start = () => { stop(); if (!reduce && !document.hidden) timer = setInterval(next, 4600); };
  box.addEventListener("click", () => { next(); start(); });
  box.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") { e.preventDefault(); next(); start(); }
    if (e.key === "ArrowLeft") { show(i - 1); start(); }
  });
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  start();

  // hover or focus a label to light up its triangle
  const tri = $(".tri");
  if (tri) $$("[data-k]", tri).forEach((el) => {
    const on = () => $$("[data-k='" + el.dataset.k + "']", tri).forEach((x) => x.classList.add("is-hot"));
    const off = () => $$(".is-hot", tri).forEach((x) => x.classList.remove("is-hot"));
    el.addEventListener("mouseenter", on); el.addEventListener("mouseleave", off);
    el.addEventListener("focus", on); el.addEventListener("blur", off);
  });

  // team photo carousel (scroll-snap, arrows and dots)
  const track = $("#team");
  if (track) {
    const items = $$(".team__item", track), dots = $(".team__dots");
    items.forEach((it, n) => {
      const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Photo " + (n + 1));
      b.addEventListener("click", () => it.scrollIntoView({ behavior: reduce ? "auto" : "smooth", inline: "center", block: "nearest" }));
      dots.appendChild(b);
    });
    const dotEls = $$("button", dots);
    const sync = () => {
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0, d = 1e9;
      items.forEach((it, n) => { const c = it.offsetLeft + it.offsetWidth / 2, dd = Math.abs(c - mid); if (dd < d) { d = dd; best = n; } });
      dotEls.forEach((b, n) => b.setAttribute("aria-current", n === best ? "true" : "false"));
    };
    track.addEventListener("scroll", () => requestAnimationFrame(sync), { passive: true }); sync();
    $$(".team__btn").forEach((b) => b.addEventListener("click", () => {
      const cur = dotEls.findIndex((x) => x.getAttribute("aria-current") === "true");
      const n = Math.min(items.length - 1, Math.max(0, cur + Number(b.dataset.dir)));
      items[n].scrollIntoView({ behavior: reduce ? "auto" : "smooth", inline: "center", block: "nearest" });
    }));
    track.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") $(".team__btn[data-dir='1']").click(); if (e.key === "ArrowLeft") $(".team__btn[data-dir='-1']").click(); });
  }

  // the constellation: stars of dust, and lines joining the five schools in order
  const sky = $("#sky");
  if (sky) {
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let n = 0; n < 70; n++) {
      const d = document.createElement("i"); d.className = "dust" + (rnd() > .85 ? " dust--b" : "");
      d.style.left = rnd() * 100 + "%"; d.style.top = rnd() * 100 + "%";
      d.style.animationDelay = (-rnd() * 4).toFixed(2) + "s"; d.style.animationDuration = (3 + rnd() * 3).toFixed(1) + "s";
      sky.insertBefore(d, sky.firstChild);
    }
    const svg = $(".sky__lines", sky);
    const draw = () => {
      const r = sky.getBoundingClientRect(); if (!r.width) return;
      const pts = $$(".star .star__dot", sky).map((d) => { const b = d.getBoundingClientRect(); return [b.left + b.width / 2 - r.left, b.top + b.height / 2 - r.top]; });
      svg.setAttribute("viewBox", "0 0 " + r.width + " " + r.height);
      const f = (p) => p[0].toFixed(1) + " " + p[1].toFixed(1);
      svg.innerHTML = '<path class="dim" d="M' + f(pts[3]) + "L" + f(pts[0]) + '"/><path class="main" d="M' + pts.map(f).join("L") + '"/>';
      const path = svg.querySelector(".main"); path.style.setProperty("--len", Math.ceil(path.getTotalLength()) + 2);
    };
    draw(); addEventListener("resize", draw);
    if ("ResizeObserver" in window) new ResizeObserver(draw).observe(sky);
  }

  // Saturn-style orbits: the things I love ride two rings around me
  const orbit = $("#orbit");
  if (orbit) {
    const rings = [
      { k: "a", cx: 500, cy: 400, rx: 440, ry: 110, tilt: -8, dir: 1, period: 48 },
      { k: "b", cx: 500, cy: 335, rx: 400, ry: 92, tilt: 32, dir: -1, period: 70 },
    ].map((r) => ({ ...r, t: (r.tilt * Math.PI) / 180, els: $$(".orb[data-r='" + r.k + "']", orbit), ang: r.k === "b" ? 0.4 : 0 }));
    let t0 = performance.now(), paused = false, raf = 0;
    const place = () => rings.forEach((r) => r.els.forEach((o, n) => {
      const th = r.ang + (n * Math.PI * 2) / r.els.length, dx = r.rx * Math.cos(th), dy = r.ry * Math.sin(th), s = Math.sin(th);
      const x = r.cx + dx * Math.cos(r.t) - dy * Math.sin(r.t), y = r.cy + dx * Math.sin(r.t) + dy * Math.cos(r.t), k = (s + 1) / 2;
      o.style.left = (x / 10) + "%"; o.style.top = (y / 6.4) + "%";
      o.style.transform = "scale(" + (0.8 + 0.3 * k).toFixed(3) + ")"; o.style.opacity = (0.78 + 0.22 * k).toFixed(2);
      o.style.zIndex = s > 0 ? 3 : 1; o.classList.toggle("is-back", s < 0.15);
    }));
    const tick = (now) => { if (!paused) rings.forEach((r) => (r.ang += ((now - t0) / 1000) * r.dir * (Math.PI * 2 / r.period))); t0 = now; place(); raf = requestAnimationFrame(tick); };
    place();
    if (!reduce) {
      const vis = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) { t0 = performance.now(); if (!raf) raf = requestAnimationFrame(tick); } else { cancelAnimationFrame(raf); raf = 0; }
      })) : null;
      vis ? vis.observe(orbit) : (raf = requestAnimationFrame(tick));
      orbit.addEventListener("mouseenter", () => (paused = true)); orbit.addEventListener("mouseleave", () => (paused = false));
    }
  }
})();
