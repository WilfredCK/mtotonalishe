/* ==========================================================================
   SPECIAL SECTIONS (chosen with "style" in data.json > moreSections)
     1. "typewriter": points write themselves in one green panel
     2. "growth":     a smiling child who grows through the age groups
     3. "flour":      turning flour sack with ingredients pointing to it
     4. Team list under "Who we are"
   ========================================================================== */
(() => {
  "use strict";
  const ML = window.ML = window.ML || {};
  const e = value => ML.esc(value);
  const settings = () => ML.data().settings;
  let cleanups = []; // timers and observers of the page on screen

  // run once, when the element scrolls into view
  function whenSeen(element, action) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(x => x.isIntersecting)) { observer.disconnect(); action(); }
    }, { threshold: .25 });
    observer.observe(element);
    cleanups.push(() => observer.disconnect());
  }

  /* ---------- 1. TYPEWRITER PANEL -------------------------------------- */
  // the full text holds its space (invisible) while the letters appear, so nothing jumps
  const typeLine = (tag, text) => `<${tag}><span class="sr-only">${e(text)}</span><span class="type-line" aria-hidden="true" data-text="${e(text)}"><span class="typed"></span><span class="untyped">${e(text)}</span></span></${tag}>`;

  const typewriter = block => `<ol class="type-panel">${block.cards.map((c, i) =>
    `<li><span class="type-number" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span><div>${typeLine("h3", c.title)}${typeLine("p", c.text)}</div></li>`).join("")}</ol>`;

  function setupTypewriter(panel) {
    const items = [...panel.children];
    let timer = null;
    const write = (line, count) => {
      const text = line.dataset.text;
      line.firstElementChild.textContent = text.slice(0, count);
      line.lastElementChild.textContent = text.slice(count);
    };
    const finish = () => {
      clearTimeout(timer);
      items.forEach(li => { li.classList.add("started"); li.querySelectorAll(".type-line").forEach(line => write(line, line.dataset.text.length)); });
    };
    const typeItem = n => {
      const li = items[n];
      if (!li) return;
      li.classList.add("started");
      const lines = [...li.querySelectorAll(".type-line")];
      let line = 0, count = 0;
      const step = () => {
        write(lines[line], ++count);
        if (count >= lines[line].dataset.text.length) { line++; count = 0; }
        if (line < lines.length) timer = setTimeout(step, 1000 / settings().typingLettersPerSecond);
        else timer = setTimeout(() => typeItem(n + 1), settings().typingPauseSeconds * 1000); // pause, then continue downward
      };
      step();
    };
    cleanups.push(() => clearTimeout(timer));
    panel.addEventListener("click", finish); // tap to show everything at once
    if (ML.reducedMotion()) finish(); else whenSeen(panel, () => typeItem(0));
  }

  /* ---------- 2. GROWING CHILD ----------------------------------------- */
  // drawing of a smiling child; "grown" goes from 0 (baby) to 1 (school age)
  function child(grown) {
    const mix = (a, b) => a + (b - a) * grown;
    const baby = grown === 0;
    const ground = 250, leg = baby ? 0 : mix(28, 74), body = mix(46, 76), head = mix(33, 37), wide = mix(25, 30);
    const hip = ground - leg - 10, neck = hip - body, centre = neck - head + 7;
    const legs = baby
      ? `<path class="kid-limb" d="M88 ${hip} L52 ${ground - 8}M112 ${hip} L148 ${ground - 8}"/>`
      : `<path class="kid-limb" d="M${100 - wide / 2} ${hip} V${ground - 6}M${100 + wide / 2} ${hip} V${ground - 6}"/><path class="kid-shoe" d="M${100 - wide / 2} ${ground - 4}h-9M${100 + wide / 2} ${ground - 4}h9"/>`;
    const bag = grown > .9 ? `<rect class="kid-bag" x="${100 - wide - 13}" y="${neck + 8}" width="${wide * 2 + 26}" height="${body - 20}" rx="12"/>` : "";
    const hair = baby ? `<path class="kid-tuft" d="M100 ${centre - head} q-4 -20 14 -14"/>`
      : `<path class="kid-hair" d="M${100 - head} ${centre - 4} q2 ${-head - 8} ${head} ${-head - 4} t${head} ${head + 4} q-${head / 2} -${head / 2} -${head} -${head / 2} t-${head} ${head / 2}z"/>`;
    return `<svg class="kid" viewBox="0 0 200 262" role="img" aria-label="Smiling child">
      <ellipse class="kid-shadow" cx="100" cy="${ground + 4}" rx="${mix(58, 46)}" ry="6"/>${bag}${legs}
      <path class="kid-limb" d="M${100 - wide + 4} ${neck + 14} l-${mix(18, 20)} ${body * .55}M${100 + wide - 4} ${neck + 14} l${mix(18, 20)} ${-body * .28}"/>
      <path class="kid-shirt" d="M${100 - wide + 6} ${neck} h${2 * wide - 12} q8 2 10 12 L${100 + wide + 4} ${hip + 6} H${100 - wide - 4} L${100 - wide - 4} ${neck + 12} q2 -10 10 -12z"/>
      <circle class="kid-skin" cx="100" cy="${centre}" r="${head}"/>${hair}
      <circle class="kid-eye" cx="${100 - head * .36}" cy="${centre + 2}" r="4.5"/><circle class="kid-eye" cx="${100 + head * .36}" cy="${centre + 2}" r="4.5"/>
      <circle class="kid-cheek" cx="${100 - head * .62}" cy="${centre + 14}" r="6"/><circle class="kid-cheek" cx="${100 + head * .62}" cy="${centre + 14}" r="6"/>
      <path class="kid-smile" d="M${100 - head * .42} ${centre + 14} q${head * .42} ${head * .45} ${head * .84} 0"/>
    </svg>`;
  }

  const growth = block => `<div class="growth">
    <div class="growth-figure"><span class="growth-age"></span><div class="growth-picture"></div></div>
    <div class="growth-words" aria-live="polite"><h3></h3><p></p></div>
    <div class="growth-steps" role="group" aria-label="Choose an age group">${block.cards.map(c => `<button type="button">${e(c.tag)}</button>`).join("")}</div></div>`;

  function setupGrowth(root, block) {
    const cards = block.cards, buttons = [...root.querySelectorAll(".growth-steps button")];
    const picture = root.querySelector(".growth-picture");
    let timer = null;
    const show = i => {
      const c = cards[i], grown = cards.length > 1 ? i / (cards.length - 1) : 1;
      root.querySelector(".growth-age").textContent = c.tag;
      root.querySelector("h3").textContent = c.title;
      root.querySelector("p").textContent = c.text;
      picture.innerHTML = c.image ? `<img class="kid" src="${e(c.image)}" alt="Smiling child, ${e(c.tag)}">` : child(grown);
      const img = picture.querySelector("img");
      if (img) img.onerror = () => { picture.innerHTML = child(grown); };
      buttons.forEach((b, n) => { b.classList.toggle("active", n === i); b.setAttribute("aria-pressed", String(n === i)); });
    };
    const play = from => {
      clearTimeout(timer);
      show(from);
      timer = setTimeout(() => play((from + 1) % cards.length), settings().growthSeconds * 1000); // loops
    };
    cleanups.push(() => clearTimeout(timer));
    buttons.forEach((b, i) => b.addEventListener("click", () => play(i)));
    show(0);
    whenSeen(root, () => play(0));
  }

  /* ---------- 3. TURNING FLOUR SACK ------------------------------------ */
  // simple drawing used until images/floor.png is added
  const sackDrawing = label => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="420" viewBox="0 0 300 420"><path d="M70 40h160l-18 46q62 70 62 210 0 110-40 114H66q-40-4-40-114 0-140 62-210z" fill="#e8d3a6" stroke="#9a7b45" stroke-width="5"/><path d="M84 86h132" stroke="#9a7b45" stroke-width="10"/><circle cx="150" cy="188" r="30" fill="#f18a38"/><g font-family="Arial" font-weight="bold" text-anchor="middle" fill="#24501f"><text x="150" y="262" font-size="34">Mtoto &amp; Lishe</text><text x="150" y="335" font-size="52">${label}</text></g></svg>`);

  function flour(block) {
    const bar = c => `<li><b>${e(c.tag)}</b><span>${e(c.title)}<small>${e(c.text)}</small></span></li>`;
    const half = Math.ceil(block.cards.length / 2);
    return `<div class="flour-stage">
      <ul class="flour-side left">${block.cards.slice(0, half).map(bar).join("")}</ul>
      <div class="flour-sack" role="img" aria-label="${e(block.imageAlt)}"><div class="flour-turn"><img src="${e(block.image)}" alt=""><img class="back" src="${e(block.image)}" alt=""></div></div>
      <ul class="flour-side right">${block.cards.slice(half).map(bar).join("")}</ul>
      <svg class="flour-lines" aria-hidden="true"></svg></div>`;
  }

  // finds the left and right edge of the sack on every row of its picture
  function outline(img) {
    try {
      const w = 120, h = Math.round(w * img.naturalHeight / img.naturalWidth), canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const context = canvas.getContext("2d");
      context.drawImage(img, 0, 0, w, h);
      const pixels = context.getImageData(0, 0, w, h).data;
      const rows = Array.from({ length: h }, (_, y) => {
        let first = -1, last = -1;
        for (let x = 0; x < w; x++) if (pixels[(y * w + x) * 4 + 3] > 60) { if (first < 0) first = x; last = x; }
        return first < 0 ? null : [first / w - .5, (last + 1) / w - .5]; // distance from the middle
      });
      return rows.some(Boolean) ? rows : null;
    } catch (_) { return null; }
  }

  function setupFlour(stage, block) {
    const turn = stage.querySelector(".flour-turn"), images = [...turn.children], lines = stage.querySelector(".flour-lines");
    const bars = [...stage.querySelectorAll("li")];
    let rows = null, frame = 0, angle = 0, last = 0, paused = false;
    lines.innerHTML = bars.map(() => `<g><line/><circle class="halo" r="8"/><circle class="tip" r="3.5"/></g>`).join("");

    images[0].addEventListener("load", () => { rows = outline(images[0]); });
    images[0].addEventListener("error", () => { const drawing = sackDrawing(block.sackLabel); images.forEach(img => { img.src = drawing; }); }, { once: true });
    if (images[0].complete && images[0].naturalWidth) rows = outline(images[0]);

    const draw = () => {
      const base = stage.getBoundingClientRect(), sack = turn.parentElement.getBoundingClientRect(), img = images[0];
      // where the picture really sits inside its box
      const ratio = img.naturalWidth ? img.naturalHeight / img.naturalWidth : 1.4;
      const width = Math.min(sack.width, sack.height / ratio), height = width * ratio;
      const centre = sack.left - base.left + sack.width / 2, top = sack.top - base.top + (sack.height - height) / 2;
      const squeeze = Math.max(Math.abs(Math.cos(angle)), .04);
      bars.forEach((li, i) => {
        const box = li.getBoundingClientRect(), left = li.parentElement.classList.contains("left");
        const x1 = (left ? box.right : box.left) - base.left, y1 = box.top - base.top + box.height / 2;
        const y2 = Math.max(top + height * .12, Math.min(y1, top + height * .9));
        const row = rows?.[Math.floor((y2 - top) / height * rows.length)];
        const reach = row ? row[left ? 0 : 1] : (left ? -.4 : .4);
        const x2 = centre + reach * width * squeeze;
        const [line, halo, tip] = lines.children[i].children;
        line.setAttribute("x1", x1); line.setAttribute("y1", y1); line.setAttribute("x2", x2); line.setAttribute("y2", y2);
        [halo, tip].forEach(c => { c.setAttribute("cx", x2); c.setAttribute("cy", y2); });
      });
    };

    const loop = now => {
      const dt = Math.min(now - (last || now), 50);
      last = now;
      if (!paused && !ML.reducedMotion()) angle = (angle + dt / 1000 / settings().flourSpinSeconds * 2 * Math.PI) % (2 * Math.PI);
      turn.style.transform = `rotateY(${angle}rad)`;
      draw();
      frame = requestAnimationFrame(loop);
    };
    stage.addEventListener("pointerenter", event => { if (event.pointerType === "mouse") paused = true; });
    stage.addEventListener("pointerleave", () => { paused = false; });
    cleanups.push(() => cancelAnimationFrame(frame));
    frame = requestAnimationFrame(loop);
  }

  /* ---------- 4. TEAM LIST --------------------------------------------- */
  function team(data) {
    if (!data?.members?.length) return "";
    const line = (kind, value, link) => `<p class="team-${kind}"><img src="${e(data.icons[kind])}" alt="${kind}">${value
      ? (link ? `<a href="${link}${e(value)}">${e(value)}</a>` : `<span>${e(value)}</span>`)
      : `<span class="team-missing">${e(data.missingText)}</span>`}</p>`;
    return `<div class="container team-list reveal">${data.members.map(m => `<div class="team-member">${line("name", m.name)}${line("role", m.role)}${line("phone", m.phone, "tel:")}${line("email", m.email, "mailto:")}</div>`).join("")}</div>`;
  }

  /* ---------- CONNECTING TO THE PAGES ---------------------------------- */
  const STYLES = { typewriter: [typewriter, setupTypewriter, ".type-panel"], growth: [growth, setupGrowth, ".growth"], flour: [flour, setupFlour, ".flour-stage"] };
  let waiting = []; // sections written into the page, waiting to be started

  ML.sections = {
    has: style => style in STYLES,
    html(block, headingHtml) {
      waiting.push(block);
      return `<section class="info-section special-${block.style}"><div class="container">${headingHtml}${STYLES[block.style][0](block)}</div></section>`;
    },
    setup() {
      cleanups.forEach(stop => stop());
      cleanups = [];
      const count = {};
      waiting.forEach(block => {
        const [, start, selector] = STYLES[block.style];
        const element = document.querySelectorAll(selector)[count[selector] = (count[selector] ?? -1) + 1];
        if (element) start(element, block);
      });
      waiting = [];
    },
    team,
  };
})();
