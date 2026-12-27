/* Reading and display settings: dark mode, larger text, dyslexia-friendly font, spacing, link underlines, reduced motion.
   Saved in localStorage; applied before the page paints. */
(() => {
  const KEY = "a11yPrefs", root = document.documentElement;
  const defaults = { dark: null, size: 0, dys: false, space: false, links: false, calm: false };
  let prefs = { ...defaults };
  try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  if (prefs.dark === null) prefs.dark = !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);

  function apply() {
    root.classList.toggle("a11y-dark", !!prefs.dark);
    root.classList.toggle("a11y-dys", !!prefs.dys);
    root.classList.toggle("a11y-space", !!prefs.space);
    root.classList.toggle("a11y-links", !!prefs.links);
    root.classList.toggle("a11y-reduce", !!prefs.calm);
    root.classList.remove("a11y-t1", "a11y-t2", "a11y-t3");
    if (prefs.size > 0) root.classList.add("a11y-t" + prefs.size);
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {} }
  apply();

  function build() {
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "a11y-btn"; btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "a11y-panel");
    btn.innerHTML = '<span aria-hidden="true">Aa</span><span class="a11y-sr">Reading and display settings</span>';
    const panel = document.createElement("div");
    panel.id = "a11y-panel"; panel.className = "a11y-panel"; panel.hidden = true; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Reading and display settings");
    panel.innerHTML = `
      <div class="a11y-head"><p>MAKE IT EASIER TO READ</p><button type="button" class="a11y-x" aria-label="Close settings">×</button></div>
      <label class="a11y-row"><span>Dark mode</span><input type="checkbox" data-k="dark"><i class="a11y-sw" aria-hidden="true"></i></label>
      <div class="a11y-row a11y-row--size"><span id="a11y-sz">Larger text</span>
        <div class="a11y-seg" role="group" aria-labelledby="a11y-sz">
          <button type="button" data-size="0" aria-label="Normal text size">A</button>
          <button type="button" data-size="1" aria-label="Large text">A</button>
          <button type="button" data-size="2" aria-label="Larger text">A</button>
          <button type="button" data-size="3" aria-label="Largest text">A</button>
        </div></div>
      <label class="a11y-row"><span>Dyslexia-friendly font</span><input type="checkbox" data-k="dys"><i class="a11y-sw" aria-hidden="true"></i></label>
      <label class="a11y-row"><span>Extra letter and line spacing</span><input type="checkbox" data-k="space"><i class="a11y-sw" aria-hidden="true"></i></label>
      <label class="a11y-row"><span>Underline all links</span><input type="checkbox" data-k="links"><i class="a11y-sw" aria-hidden="true"></i></label>
      <label class="a11y-row"><span>Calm mode (no animation)</span><input type="checkbox" data-k="calm"><i class="a11y-sw" aria-hidden="true"></i></label>
      <button type="button" class="a11y-reset">Reset to default</button>`;
    document.body.append(btn, panel);

    const sync = () => {
      panel.querySelectorAll("input[data-k]").forEach((i) => { i.checked = !!prefs[i.dataset.k]; });
      panel.querySelectorAll("[data-size]").forEach((b) => { b.setAttribute("aria-pressed", String(+b.dataset.size === prefs.size)); });
    };
    sync();
    const open = (v) => { panel.hidden = !v; btn.setAttribute("aria-expanded", String(v)); if (v) panel.querySelector("input").focus(); else btn.focus(); };
    btn.addEventListener("click", () => open(panel.hidden));
    panel.querySelector(".a11y-x").addEventListener("click", () => open(false));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) open(false); });
    panel.addEventListener("change", (e) => { const k = e.target.dataset.k; if (!k) return; prefs[k] = e.target.checked; apply(); save(); });
    panel.addEventListener("click", (e) => {
      const s = e.target.closest("[data-size]");
      if (s) { prefs.size = +s.dataset.size; apply(); save(); sync(); }
      if (e.target.closest(".a11y-reset")) { prefs = { ...defaults, dark: false }; apply(); save(); sync(); }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
