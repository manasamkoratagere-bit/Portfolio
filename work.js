(() => {
  const reduce = (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("a11y-reduce"));
  const sections = [...document.querySelectorAll(".cat")];
  const pills = [...document.querySelectorAll(".cats .pill")];
  const status = document.getElementById("status");
  const selEl = document.getElementById("selected");
  const names = {};
  sections.forEach((s) => (names[s.id] = s.querySelector("h2").textContent));
  const total = document.querySelectorAll(".row:not(.row--also)").length;

  // fade rows in as they scroll into view
  const items = document.querySelectorAll("[data-reveal]");
  let io = null;
  if (!reduce && "IntersectionObserver" in window) {
    io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add("in"));
  }

  // list / cards view
  const cardsEl = document.getElementById("cards"), tog = document.getElementById("viewtog");
  let view = "list", curFilter = "selected";
  try { view = localStorage.getItem("workView") === "cards" ? "cards" : "list"; } catch (e) {}
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function renderCards() {
    const isSel = curFilter === "selected" || curFilter === "art", on = view === "cards" && !isSel;
    tog.hidden = isSel;
    tog.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === view)));
    document.body.classList.toggle("view-cards", on);
    cardsEl.hidden = !on;
    if (!on) { cardsEl.innerHTML = ""; return; }
    const rows = [...document.querySelectorAll(".cat:not([hidden]) .row")].filter((r) => curFilter !== "all" || !r.classList.contains("row--also"));
    const seen = new Set(), tones = ["lav", "pink", "sky", "blush"];
    let html = "", n = 0;
    rows.forEach((r) => {
      const a = r.querySelector("a.row__link"), key = (a ? a.getAttribute("href") : "") + r.querySelector(".row__title").textContent;
      if (curFilter !== "all" && seen.has(key)) return; seen.add(key);
      const label = r.querySelector(".row__label").textContent, title = r.querySelector(".row__title").textContent, sub = r.querySelector(".row__sub").textContent;
      const img = r.querySelector(".row__thumb img"), li = r.querySelector(".row__in"), locked = r.classList.contains("is-locked");
      const art = locked ? '<span class="card__lock" aria-hidden="true">🔒</span>' : li ? '<span class="card__in" aria-hidden="true">in</span>' : img ? '<img src="' + esc(img.getAttribute("src")) + '" alt="" loading="lazy">' : "";
      const inner = '<span class="card__art blob' + (n % 3) + '">' + art + '</span><span class="card__label">' + esc(label) + '</span><span class="card__title">' + esc(title) + '</span><span class="card__sub">' + esc(sub) + '</span><span class="card__btn">' + (locked ? "IN PROGRESS" : "VIEW PROJECT ↗") + "</span>";
      html += locked ? '<div class="card card--' + tones[n % 4] + ' is-locked">' + inner + "</div>" : '<a class="card card--' + tones[n % 4] + '" href="' + esc(a.getAttribute("href")) + '">' + inner + "</a>";
      n++;
    });
    cardsEl.innerHTML = html;
    if (!reduce) cardsEl.querySelectorAll(".card").forEach((c, i) => { c.style.animationDelay = i * 50 + "ms"; });
  }
  tog.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    view = b.dataset.view; try { localStorage.setItem("workView", view); } catch (er) {}
    renderCards();
  });

  // filter by genre: "all" shows every section, a genre shows only that one
  function apply(filter, { push = true, animate = true } = {}) {
    if (filter !== "all" && filter !== "selected" && !names[filter]) filter = "selected";
    const isSel = filter === "selected";
    selEl.hidden = !isSel;
    sections.forEach((s) => { s.hidden = isSel || !(filter === "all" || s.id === filter); });
    pills.forEach((p) => p.setAttribute("aria-pressed", String(p.dataset.filter === filter)));
    document.body.classList.toggle("is-filtered", filter !== "all" && !isSel);   // projects can sit in several genres; "all" lists each once
    sections.forEach((s) => {
      const n = s.id === "art" ? s.querySelectorAll(".art__item").length : s.querySelectorAll(filter === "all" ? ".row:not(.row--also)" : ".row").length;
      const cc = s.querySelector(".cat__count"); if (cc) cc.textContent = String(n).padStart(2, "0");
    });
    const shown = [...document.querySelectorAll(".cat:not([hidden]) .row")].filter((r) => filter !== "all" || !r.classList.contains("row--also"));
    status.textContent = filter === "art" ? "SHOWING ART" : isSel
      ? `SHOWING ${selEl.querySelectorAll(".sel__card").length} SELECTED PROJECTS · ${total} IN ALL`
      : filter === "all"
      ? `SHOWING ALL ${total} PROJECTS`
      : `SHOWING ${shown.length} OF ${total} PROJECTS · ${names[filter]}`;

    if (isSel) { selEl.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("in")); }
    if (animate && !isSel) {
      if (reduce) { shown.forEach((r) => r.classList.add("in")); }
      else {
        shown.forEach((r) => { r.classList.remove("in"); r.style.transitionDelay = ""; });
        void document.body.offsetWidth;                       // restart the fade
        shown.forEach((r, i) => { r.style.transitionDelay = i * 70 + "ms"; r.classList.add("in"); });
        setTimeout(() => shown.forEach((r) => (r.style.transitionDelay = "")), shown.length * 70 + 900);
      }
    }
    curFilter = filter; renderCards();
    if (push) {
      try { history.replaceState(null, "", isSel ? location.pathname + location.search : "#" + filter); } catch (e) {}
    }
  }
  pills.forEach((p) => p.addEventListener("click", () => apply(p.dataset.filter)));
  addEventListener("hashchange", () => apply(location.hash.slice(1) || "all", { push: false }));
  apply(location.hash.slice(1) || "selected", { push: false, animate: false });   // supports links like work.html#play

  // locked projects: tapping them wiggles the padlock (touch screens have no hover)
  document.querySelectorAll(".row.is-locked").forEach((row) => {
    row.addEventListener("click", () => {
      row.classList.remove("is-poked"); void row.offsetWidth; row.classList.add("is-poked");
      setTimeout(() => row.classList.remove("is-poked"), 700);
    });
  });
})();
