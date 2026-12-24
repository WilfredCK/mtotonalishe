/* ==========================================================================
   ROUND MENU: opens from the top right button, closes back into the corner,
   then shows the chosen page. Words and icons: data.json > header
   ========================================================================== */
(() => {
  "use strict";
  const ML = window.ML = window.ML || {};
  const CLOSE_MS = 550; // same as the transition time in menu.css
  let menu = null;

  function build() {
    const { header } = ML.data();
    const options = ["home", "about", "work", "contact", "support"];
    const items = options.map((key, i) => {
      // spread the options from the top edge round to the right edge
      const angle = (12 + i * (68 / (options.length - 1))) * Math.PI / 180;
      const place = `right:calc(var(--radius) * ${(.73 * Math.cos(angle)).toFixed(3)});top:calc(var(--radius) * ${(.73 * Math.sin(angle)).toFixed(3)})`;
      const label = key === "support" ? header.supportButton : header[key];
      return `<button type="button" class="radial-item" data-go="${key}" style="${place}">${ML.icon(header.icons[key])}<span>${ML.esc(label)}</span></button>`;
    }).join("");

    menu = document.createElement("div");
    menu.className = "radial-menu";
    menu.innerHTML = `<div class="radial-backdrop" data-menu-close></div><nav class="radial-disc" aria-label="Pages">${items}<button type="button" class="radial-close" data-menu-close aria-label="Close menu">×</button></nav>`;
    document.body.appendChild(menu);

    menu.addEventListener("click", e => {
      if (e.target.closest("[data-menu-close]")) return close();
      const option = e.target.closest("[data-go]");
      if (!option) return;
      const key = option.dataset.go;
      close();
      // wait until the circle is back in the corner, then open the page
      setTimeout(() => {
        if (key === "support") ML.donate.open();
        else location.hash = key;
      }, ML.reducedMotion() ? 0 : CLOSE_MS);
    });
  }

  function open() {
    ML.$$(".radial-item", menu).forEach(b => b.classList.toggle("active", b.dataset.go === ML.page()));
    menu.classList.add("open");
    ML.$("#menu-toggle").setAttribute("aria-expanded", "true");
    ML.$(".radial-close", menu).focus({ preventScroll: true });
  }

  function close() {
    menu?.classList.remove("open");
    ML.$("#menu-toggle").setAttribute("aria-expanded", "false");
  }

  function setup() {
    build();
    ML.$("#menu-toggle").addEventListener("click", open);
  }

  ML.menu = { setup, close };
})();
