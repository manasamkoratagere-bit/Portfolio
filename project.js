(() => {
  const items = document.querySelectorAll("[data-reveal]");
  const reduce = (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("a11y-reduce"));
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });
    items.forEach((el) => io.observe(el));
  } else items.forEach((el) => el.classList.add("in"));

  // game: fullscreen button (falls back to a new tab where fullscreen isn't allowed, e.g. iPhone)
  const fs = document.getElementById("fs"), frame = document.getElementById("gameframe");
  if (fs && frame) fs.addEventListener("click", () => {
    const go = frame.requestFullscreen || frame.webkitRequestFullscreen;
    if (go) { try { const p = go.call(frame); if (p && p.catch) p.catch(() => window.open(frame.src, "_blank", "noopener")); return; } catch (e) {} }
    window.open(frame.src, "_blank", "noopener");
  });
})();

// poster carousel
(() => {
  document.querySelectorAll(".car").forEach((car) => {
    const track = car.querySelector(".car__track"), slides = [...track.querySelectorAll(".car__slide")];
    const dots = car.querySelector(".car__dots"), prev = car.querySelector('[data-dir="-1"]'), next = car.querySelector('[data-dir="1"]');
    let cur = 0;
    const go = (i) => {
      i = Math.max(0, Math.min(slides.length - 1, i));
      const s = slides[i];
      track.scrollTo({ left: s.offsetLeft - (track.clientWidth - s.clientWidth) / 2 });
    };
    slides.forEach((s, i) => {
      const d = document.createElement("button");
      d.type = "button"; d.className = "car__dot"; d.setAttribute("role", "tab"); d.setAttribute("aria-label", "Poster " + (i + 1));
      d.addEventListener("click", () => go(i)); dots.appendChild(d);
    });
    const dotEls = [...dots.children];
    const update = () => {
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0, bd = 1e9;
      slides.forEach((s, i) => { const d = Math.abs(s.offsetLeft + s.clientWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
      cur = best;
      dotEls.forEach((d, i) => d.setAttribute("aria-selected", i === cur ? "true" : "false"));
      prev.disabled = cur === 0; next.disabled = cur === slides.length - 1;
    };
    track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    prev.addEventListener("click", () => go(cur - 1)); next.addEventListener("click", () => go(cur + 1));
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
    });
    // mouse drag (touch uses native scrolling)
    let down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; });
    window.addEventListener("pointermove", (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = true; track.classList.add("is-drag"); } track.scrollLeft = sl - dx; });
    window.addEventListener("pointerup", () => { if (!down) return; down = false; track.classList.remove("is-drag"); if (moved) go(cur); });
    window.addEventListener("resize", update);
    update(); go(0);
  });
})();
