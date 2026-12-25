/* ==========================================================================
   PARTNER CIRCLE: icons travel clockwise. Drag to turn. Click an icon to stop
   the circle and show a short note, which fades away by itself.
   Names, logos, notes and links: data.json > work > partners
   Speed and note time: data.json > settings
   ========================================================================== */
(() => {
  "use strict";
  const ML = window.ML = window.ML || {};
  let frame = 0, timer = null;

  /* ---------- 1. MARKUP ------------------------------------------------- */
  const face = p => `<span class="orbit-short">${ML.esc(p.short || p.name.slice(0, 2))}</span>${p.logo ? `<img src="${ML.esc(p.logo)}" alt="" onload="this.previousElementSibling.hidden=true" onerror="this.remove()">` : ""}`;

  function html(partners) {
    const e = ML.esc, site = ML.data().site;
    return `<section class="partner-section"><div class="container">
      <div class="section-heading reveal"><div><p class="section-kicker">${e(partners.eyebrow)}</p><h2>${e(partners.title)}</h2></div><p>${e(partners.intro)}</p></div>
      <div class="orbit">
        <div class="orbit-ring" aria-hidden="true"></div>
        <img class="orbit-centre" src="${e(site.logo)}" alt="">
        ${partners.items.map((p, i) => `<button type="button" class="orbit-node" data-index="${i}" aria-expanded="false"><span class="orbit-icon">${face(p)}</span><span class="orbit-name">${e(p.name)}</span></button>`).join("")}
        <div class="orbit-note" role="status" inert></div>
      </div></div></section>`;
  }

  /* ---------- 2. MOVEMENT AND CLICKS ------------------------------------ */
  function setup() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    const root = ML.$(".orbit");
    if (!root) return;
    const { settings, work } = ML.data();
    const nodes = ML.$$(".orbit-node", root), note = ML.$(".orbit-note", root);
    let angle = -90, last = 0, open = null, drag = null, dragged = false, focused = false;

    const place = () => {
      const radius = (root.clientWidth - nodes[0].offsetWidth) / 2;
      nodes.forEach((node, i) => {
        const a = (angle + i * 360 / nodes.length) * Math.PI / 180;
        node.style.transform = `translate(-50%, -50%) translate(${Math.cos(a) * radius}px, ${Math.sin(a) * radius}px)`;
      });
    };

    const loop = now => {
      if (!root.isConnected) { clearTimeout(timer); return; }
      const dt = Math.min(now - (last || now), 50);
      last = now;
      if (open === null && !drag && !focused && !ML.reducedMotion()) angle += dt * settings.partnerCircleSpeed / 1000; // clockwise
      place();
      frame = requestAnimationFrame(loop);
    };

    function hide() {
      clearTimeout(timer);
      open = null;
      focused = false;
      note.classList.remove("show");
      note.inert = true;
      nodes.forEach(n => { n.classList.remove("selected"); n.setAttribute("aria-expanded", "false"); });
    }
    const countdown = () => { clearTimeout(timer); timer = setTimeout(hide, settings.partnerNoteSeconds * 1000); };

    // put the note beside the icon; if there is no room, just below or above it
    function position(node) {
      const box = root.getBoundingClientRect(), icon = node.getBoundingClientRect();
      const x = icon.left - box.left, y = icon.top - box.top, w = note.offsetWidth, h = note.offsetHeight;
      const clamp = (v, max) => Math.max(0, Math.min(v, max));
      let left = x + icon.width + 6, top = clamp(y + icon.height / 2 - h / 2, box.height - h);
      if (left + w > box.width) left = x - w - 6;
      if (left < 0) {
        left = clamp(x + icon.width / 2 - w / 2, box.width - w);
        top = y + icon.height / 2 < box.height / 2 ? y + icon.height + 4 : y - h - 4;
      }
      note.style.left = `${left}px`;
      note.style.top = `${top}px`;
    }

    function select(node) {
      hide();
      const partner = work.partners.items[node.dataset.index], e = ML.esc;
      open = node;
      node.classList.add("selected");
      node.setAttribute("aria-expanded", "true");
      node.classList.remove("pop");
      void node.offsetWidth; // restart the icon animation
      node.classList.add("pop");
      const external = /^https?:/i.test(partner.link || "");
      note.innerHTML = `<small>${e(partner.tag)}</small><h3>${e(partner.name)}</h3><p>${e(partner.text)}</p>` + (partner.link
        ? `<a class="button button-orange" href="${e(partner.link)}"${external ? ' target="_blank" rel="noopener"' : ""}>${e(partner.buttonText)} <span>↗</span></a>`
        : `<span class="orbit-soon">Website coming soon</span>`);
      note.inert = false;
      position(node);
      note.classList.add("show");
      countdown();
    }

    nodes.forEach(node => {
      node.addEventListener("click", () => { if (!dragged) select(node); });
      node.addEventListener("focus", () => { if (node.matches(":focus-visible")) focused = true; });
      node.addEventListener("blur", () => { focused = false; });
    });
    // reading the note or using its button keeps it open
    ["pointerenter", "focusin"].forEach(n => note.addEventListener(n, () => clearTimeout(timer)));
    ["pointerleave", "focusout"].forEach(n => note.addEventListener(n, () => { if (open) countdown(); }));
    root.addEventListener("keydown", e => { if (e.key === "Escape") hide(); });

    // drag around the circle to turn it by hand
    const pointerAngle = e => {
      const box = root.getBoundingClientRect();
      return Math.atan2(e.clientY - box.top - box.height / 2, e.clientX - box.left - box.width / 2) * 180 / Math.PI;
    };
    root.addEventListener("pointerdown", e => {
      if (e.target.closest(".orbit-note")) return;
      drag = { from: pointerAngle(e), angle, x: e.clientX, y: e.clientY };
      dragged = false;
    });
    root.addEventListener("pointermove", e => {
      if (!drag) return;
      if (!dragged && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) { dragged = true; hide(); root.setPointerCapture(e.pointerId); }
      if (dragged) angle = drag.angle + pointerAngle(e) - drag.from;
    });
    ["pointerup", "pointercancel"].forEach(n => root.addEventListener(n, () => { drag = null; }));

    place();
    frame = requestAnimationFrame(loop);
  }

  ML.partners = { html, setup };
})();
