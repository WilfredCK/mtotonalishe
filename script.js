/* ==========================================================================
   MTOTO & LISHE - WEBSITE SCRIPT
   --------------------------------------------------------------------------
   All words, numbers, links and picture paths come from data.json.
   You do NOT need to edit this file to change the website content.

     1. Helpers
     2. Icons
     3. Shared pieces (buttons, headings)
     4. Header and footer
     5. Pages: Home, About, Work, Contact
     6. Sliders: hero, photo fan, products, programs, stories
     7. Effects: scroll reveal, counters, section photos, card animation
     8. Contact form
     9. Navigation and start-up
   Other files: donate.js (payment popup), game.js (smile game),
   menu.js (round menu). Colours: theme.css. Timings: data.json > settings.
   ========================================================================== */
(() => {
  "use strict";

  /* ---------- 1. HELPERS -------------------------------------------------- */
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const app = $("#app");
  let DATA = null;
  window.ML = window.ML || {};

  // make text from data.json safe to place inside HTML
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeImg = (path, alt) => `<img src="${esc(path)}" alt="${esc(alt)}" loading="lazy" onerror="this.style.display='none'">`;
  const pad = number => String(number).padStart(2, "0");
  const wrap = (number, length) => ((number % length) + length) % length;
  const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  // picture path or https link -> picture, anything else (a symbol or emoji) -> text
  const icon = value => /\.(svg|png|jpe?g|webp|gif)($|\?)|^https?:|^data:/i.test(value || "")
    ? `<span class="icon-badge" aria-hidden="true"><img src="${esc(value)}" alt="" onerror="this.style.display='none'"></span>`
    : `<span class="icon-badge" aria-hidden="true">${esc(value)}</span>`;

  // behaviour numbers from data.json > settings
  const seconds = name => DATA.settings[name] * 1000;

  // timers belonging to the page on screen; all are stopped when the page changes
  let timers = [];
  const every = (fn, ms) => { const id = setInterval(fn, ms); timers.push(id); return id; };
  const stopTimers = () => { timers.forEach(clearInterval); timers = []; };

  /* ---------- 2. ICONS (Vision, Mission, Core Values) --------------------- */
  const ICONS = {
    vision: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="ic-v1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd36e"/><stop offset="1" stop-color="#f1703a"/></linearGradient><linearGradient id="ic-v2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#35b6a4"/><stop offset="1" stop-color="#14503c"/></linearGradient></defs><g stroke="url(#ic-v1)" stroke-width="4" stroke-linecap="round"><path d="M32 6v6M14 12l4 5M50 12l-4 5"/></g><path fill="#fff" fill-opacity=".42" stroke="#fff" stroke-width="1.5" d="M4 37Q17 18 32 18t28 19Q47 56 32 56T4 37Z"/><circle cx="32" cy="37" r="13" fill="url(#ic-v2)"/><circle cx="32" cy="37" r="5.5" fill="url(#ic-v1)"/><circle cx="27.5" cy="32.5" r="3" fill="#fff"/><path fill="#fff" d="M53 19q1.0 4.0 5 5q-4.0 1.0 -5 5q-1.0 -4.0 -5 -5q4.0 -1.0 5 -5Z"/></svg>',
    mission: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="ic-m1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9a7a"/><stop offset="1" stop-color="#e4475f"/></linearGradient><linearGradient id="ic-m2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8ec6a"/><stop offset="1" stop-color="#23945a"/></linearGradient></defs><path fill="url(#ic-m1)" d="M34 58S8 43 8 26c0-8 6-14 13-14 6 0 11 4 13 9 2-5 7-9 13-9 7 0 13 6 13 14 0 17-26 32-26 32Z"/><circle cx="28" cy="34" r="19" fill="#fff" fill-opacity=".42" stroke="#fff" stroke-width="1.5"/><path d="M28 47V31" stroke="#14503c" stroke-width="3" stroke-linecap="round"/><path fill="url(#ic-m2)" d="M27 35C16 36 13 28 14 23c9-1 14 4 13 12Z"/><path fill="url(#ic-m2)" d="M29 31c-1-10 7-15 14-14 1 8-4 15-14 14Z"/><path fill="#fff" d="M53 42q1.2000000000000002 4.800000000000001 6 6q-4.800000000000001 1.2000000000000002 -6 6q-1.2000000000000002 -4.800000000000001 -6 -6q4.800000000000001 -1.2000000000000002 6 -6Z"/></svg>',
    values: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="ic-c1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8fe3ff"/><stop offset="1" stop-color="#3b6fd8"/></linearGradient><linearGradient id="ic-c2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3c4ff"/><stop offset="1" stop-color="#7a5bd0"/></linearGradient></defs><path fill="url(#ic-c1)" d="M16 12h32l12 16-28 30L4 28Z"/><path fill="url(#ic-c2)" d="M20 28h24L32 58Z"/><path fill="#fff" fill-opacity=".42" stroke="#fff" stroke-width="1.5" d="M16 12l4 16H4ZM48 12l-4 16h16ZM32 12l12 16H20Z"/><path d="M4 28h56" stroke="#fff" stroke-width="1.5"/><path fill="#fff" d="M52 2q1.2000000000000002 4.800000000000001 6 6q-4.800000000000001 1.2000000000000002 -6 6q-1.2000000000000002 -4.800000000000001 -6 -6q4.800000000000001 -1.2000000000000002 6 -6Z"/><path fill="#fff" d="M10 44q0.8 3.2 4 4q-3.2 0.8 -4 4q-0.8 -3.2 -4 -4q3.2 -0.8 4 -4Z"/></svg>',
  };

  /* ---------- 3. SHARED PIECES -------------------------------------------- */
  const donateButton = () => `<button class="button button-orange donate-trigger" type="button">${esc(DATA.donation.supportButton)} <span>↗</span></button>`;

  const heading = (eyebrow, title, intro = "") =>
    `<div class="section-heading reveal"><div><p class="section-kicker">${esc(eyebrow)}</p><h2>${esc(title)}</h2></div>${intro ? `<p>${esc(intro)}</p>` : ""}</div>`;

  // the row of dots under every slider
  const dots = name => `<div class="dots ${name}-dots" role="group" aria-label="Choose a slide"></div>`;

  // fills a row of dots; returns a function that highlights the current one
  function makeDots(holder, count, choose) {
    holder.innerHTML = Array.from({ length: count }, (_, i) => `<button type="button" class="dot" aria-label="Show slide ${i + 1}"></button>`).join("");
    const list = $$(".dot", holder);
    list.forEach((dot, i) => dot.addEventListener("click", () => choose(i)));
    return current => list.forEach((dot, i) => { dot.classList.toggle("active", i === current); dot.setAttribute("aria-pressed", String(i === current)); });
  }

  const stats = list => list.map(s =>
    `<div class="stat"><strong class="count-up" data-count="${esc(s.number)}">0</strong><span>${esc(s.label)}</span>${s.note ? `<span>${esc(s.note)}</span>` : ""}</div>`).join("");

  // optional button inside a card, filled from data.json. Empty text = no button.
  // link: "donate" opens the donation popup, "mailto:..." writes an email, "https://..." opens a page
  function cardButton(button) {
    if (!button?.text || !button.link) return "";
    const style = "button button-orange card-button";
    if (button.link === "donate") return `<button type="button" class="${style} donate-trigger">${esc(button.text)} <span>↗</span></button>`;
    const newTab = /^https?:/i.test(button.link) ? ' target="_blank" rel="noopener"' : "";
    return `<a class="${style}" href="${esc(button.link)}"${newTab}>${esc(button.text)} <span>↗</span></a>`;
  }

  // a row of cards: side by side on wide screens, a swipeable pane on phones
  const swipeRow = (gridClass, cards) =>
    `<div class="swipe-wrap"><div class="${gridClass} swipe-row">${cards}</div>${dots("swipe")}</div>`;

  /* ---------- 4. HEADER AND FOOTER --------------------------------------- */
  function fillFrame() {
    const { site, header, footer } = DATA;
    const brand = `${esc(site.brandFirst)} <i>${esc(site.brandJoiner)}</i> ${esc(site.brandLast)}`;

    document.title = site.pageTitle;
    $('meta[name="description"]').content = site.pageDescription;

    const logo = $(".brand img");
    logo.style.display = "";
    logo.src = site.logo;
    logo.alt = site.logoAlt;
    $(".brand b").innerHTML = brand;
    $(".brand small").textContent = site.tagline;

    $$("#main-nav a[data-page]").forEach(link => { link.textContent = header[link.dataset.page]; });
    $(".nav-give").innerHTML = `${esc(header.supportButton)} <span>↗</span>`;

    $(".footer-brand").innerHTML = `${brand}<span>${esc(site.tagline)}</span>`;
    $("#footer-copy").textContent = footer.text;
    $('.footer-links a[href="#about"]').textContent = footer.storyLink;
    $('.footer-links a[href="#work"]').textContent = footer.impactLink;
    $('.footer-links a[href="#contact"]').textContent = footer.involvedLink;
    $(".footer-links .text-button").textContent = `${footer.donateLink} ↗`;
    $("#copyright").textContent = `© ${new Date().getFullYear()} ${site.pageTitle.split("—")[0].trim()}`;
    $("#footer-line").textContent = footer.bottomLine;
    $("#whatsapp-float").href = site.donationWhatsapp;

    document.body.classList.toggle("menu-everywhere", DATA.settings.menuButtonOnDesktop === true);
  }

  /* ---------- 5. PAGES ---------------------------------------------------- */

  /* 5a. Home */
  function renderHome() {
    const { hero, ticker, purpose, community, shop, joinPanel } = DATA.home;
    const words = [...ticker.items, ...ticker.items].map(t => `<span>${esc(t)}</span>`).join("");

    return `
    <section class="home-hero hero-background">
      <div class="hero-background-slides" aria-hidden="true">${hero.slides.map((s, i) => `<div class="hero-slide ${i === 0 ? "active" : ""}" data-caption="${esc(s.caption)}">${safeImg(s.image, s.caption)}</div>`).join("")}</div>
      <div class="hero-shade"></div>
      <div class="container hero-grid">
        <div class="hero-copy reveal"><p class="eyebrow">${esc(hero.eyebrow)}</p><h1>${esc(hero.title)} <em>${esc(hero.titleHighlight)}</em></h1><p>${esc(hero.lead)}</p><div class="hero-actions">${donateButton()}<a class="button button-outline" href="#work">${esc(hero.exploreButton)} <span>↓</span></a></div></div>
        <div class="hero-visual hero-controls reveal"><span class="hero-caption" id="hero-caption">${esc(hero.slides[0]?.caption)}</span><span class="hero-vertical">${esc(hero.sideText)}</span>${dots("hero")}</div>
      </div>
    </section>
    <div class="ticker"><div class="ticker-track">${words}</div></div>
    <section class="intro-section"><div class="container intro-grid">
      <aside class="intro-aside reveal"><span class="number">${esc(purpose.label)}</span><p>${esc(purpose.note)}</p></aside>
      <div class="intro-main reveal"><h2>${esc(purpose.title)} <em>${esc(purpose.titleHighlight)}</em></h2><p>${esc(purpose.text)}</p><a class="button button-outline" href="#about">${esc(purpose.button)} <span>↗</span></a><div class="stats-strip">${stats(purpose.stats)}</div></div>
    </div></section>
    <section class="image-band image-background" style="--section-photo:url('${esc(community.backgroundImage)}')">
      <div class="image-band-photo" aria-hidden="true"></div>
      <div class="image-band-copy reveal"><p class="section-kicker">${esc(community.eyebrow)}</p><h2>${esc(community.title)}</h2><p>${esc(community.text)}</p><a class="button button-green" href="${esc(community.link)}" target="_blank" rel="noopener">${esc(community.button)} <span>↗</span></a></div>
    </section>
    <section class="products-section"><div class="container">${heading(shop.eyebrow, shop.title, shop.text)}${productRing(shop)}</div></section>
    <section class="container join-panel reveal"><div><p class="eyebrow">${esc(joinPanel.eyebrow)}</p><h2>${esc(joinPanel.titleLine1)}<br>${esc(joinPanel.titleLine2)}</h2><p>${esc(joinPanel.text)}</p></div>${donateButton()}</section>
    ${window.ML.game.html()}`;
  }

  /* 5b. About (Our story) */
  function renderAbout() {
    const { hero, who, foundation, journey, cta } = DATA.about;
    const pillar = p => `<article class="pillar reveal"><div class="pillar-icon">${ICONS[p.icon] || ICONS.values}</div><h3>${esc(p.title)}</h3>${p.text ? `<p>${esc(p.text)}</p>` : `<ul>${(p.values || []).map(v => `<li>${esc(v)}</li>`).join("")}</ul>`}</article>`;

    return `
    <section class="page-hero image-background" style="--section-photo:url('${esc(hero.image)}')">
      <div class="image-background-shade"></div>
      <div class="container page-hero-grid"><div class="reveal"><p class="eyebrow">${esc(hero.eyebrow)}</p><h1>${esc(hero.titleStart)} <em>${esc(hero.titleHighlight)}</em> ${esc(hero.titleEnd)}</h1><p>${esc(hero.text)}</p><span class="image-caption">${esc(hero.caption)}</span></div></div>
    </section>
    <section class="who-section"><div class="container who-grid">
      <div class="who-copy reveal"><p class="section-kicker">${esc(who.eyebrow)}</p><h2>${esc(who.title)}</h2><p>${esc(who.text)}</p><a href="#work" class="button who-button">${esc(who.button)} <span>↗</span></a></div>
      <div class="fan-column"><div class="card-fan reveal">${who.fanImages.slice(0, 4).map((c, i) => `<figure class="fan-card" data-pos="${i}">${safeImg(c.image, c.alt)}</figure>`).join("")}</div>${dots("fan")}</div>
    </div></section>
    <section class="pillar-section" data-photo="${esc(foundation.backgroundImage)}"><div class="container">${heading(foundation.eyebrow, foundation.title, foundation.intro)}${swipeRow("pillar-grid", foundation.pillars.map(pillar).join(""))}</div></section>
    <section class="impact-block"><div class="container"><p class="eyebrow" style="color:#fff">${esc(journey.eyebrow)}</p><div class="stats-strip">${stats(journey.stats)}</div></div></section>
    <section class="about-cta"><div class="container join-panel reveal"><div><p class="eyebrow">${esc(cta.eyebrow)}</p><h2>${esc(cta.title)}</h2><p>${esc(cta.text)}</p></div>${donateButton()}</div></section>`;
  }

  /* 5c. Work (Our impact) */

  // turn "$3,200" (or "3200") into the number 3200
  const amount = text => parseFloat(String(text ?? "").replace(/[^0-9.]/g, "")) || 0;

  // one upcoming program with its funding progress bar
  function eventCard(event, labels) {
    const needed = amount(event.needed);
    const percent = needed ? Math.round(amount(event.collected) / needed * 100) : 0;
    const currency = String(event.needed).match(/^[^0-9]*/)[0];
    const button = event.contributeLink
      ? `<a class="button button-orange contribute" href="${esc(event.contributeLink)}" target="_blank" rel="noopener">${esc(labels.contributeButton)} <span>↗</span></a>`
      : `<button type="button" class="button button-orange contribute donate-trigger">${esc(labels.contributeButton)} <span>↗</span></button>`;

    return `<article class="event-card reveal">
      <span class="date">${esc(event.date)}</span><h3>${esc(event.title)}</h3><p>${esc(event.text)}</p>
      <div class="fund">
        <strong class="fund-percent">${percent}% ${esc(labels.fundedLabel)}</strong>
        <div class="fund-bar" role="progressbar" aria-label="${esc(event.title)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(percent, 100)}" aria-valuetext="${percent}%"><span style="--fill:${Math.min(percent, 100)}%"></span></div>
        <div class="fund-ends"><span>${esc(labels.collectedLabel)}<b>${esc(event.collected || currency + "0")}</b></span><span>${esc(labels.neededLabel)}<b>${esc(event.needed)}</b></span></div>
      </div>
      ${button}
    </article>`;
  }

  function renderWork() {
    const { hero, programs, events, stories, partners } = DATA.work;
    const tones = ["#e8a35d", "#5f9c78", "#6c91ad"];
    const marks = ["✦", "♡", "✺"];

    return `
    <section class="work-intro image-background" style="--section-photo:url('${esc(hero.image)}')">
      <div class="image-background-shade"></div>
      <div class="container">
        <div class="work-intro-grid"><div class="reveal"><p class="section-kicker">${esc(hero.eyebrow)}</p><h1>${esc(hero.title)}<br><em>${esc(hero.titleHighlight)}</em></h1></div><p class="reveal">${esc(hero.text)}</p></div>
        <div class="activity-list">${hero.activities.map((a, i) => `<div class="reveal"><b>${pad(i + 1)}</b><span>${esc(a)}</span></div>`).join("")}</div>
      </div>
    </section>
    <section class="program-section"><div class="container">${heading(programs.eyebrow, programs.title, programs.intro)}${programSlider(programs)}</div></section>
    <section class="event-section" data-photo="${esc(events.backgroundImage)}"><div class="container">${heading(events.eyebrow, events.title, events.intro)}${swipeRow("event-grid", events.items.map(e => eventCard(e, events)).join(""))}<div style="margin-top:30px">${donateButton()}</div></div></section>
    <section class="story-section-work"><div class="container">${heading(stories.eyebrow, stories.title, stories.intro)}
      <div class="success-slider" aria-roledescription="carousel">
        <div class="success-stage">
          <div class="success-track">${stories.items.map((s, i) => `<article class="success-slide ${i === 0 ? "is-current" : ""}" aria-hidden="${i !== 0}" style="--story-tone:${tones[i % 3]};--story-photo:url('${esc(s.image)}')"><div class="success-story-content"><span class="success-index">${esc(stories.label)} ${pad(i + 1)} · ${esc(s.date)}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p><span class="success-signoff">${esc(stories.signoff)}</span></div><div class="success-story-mark" aria-hidden="true"><span>${marks[i % 3]}</span></div></article>`).join("")}</div>
        </div>
        ${dots("success")}
      </div>
    </div></section>
    <section class="partner-section" data-photo="${esc(partners.backgroundImage)}"><div class="container">${heading(partners.eyebrow, partners.title, partners.intro)}${swipeRow("partner-grid", partners.items.map((p, i) => `<article class="partner-card reveal"><div class="partner-image">${safeImg(p.image, p.alt)}</div><div class="partner-copy"><span class="partner-number">${esc(partners.label)} / ${pad(i + 1)}</span><h3>${esc(p.name)}</h3><p>${esc(p.text)}</p><span class="partner-link-label">${esc(partners.footerLabel)} <b>↗</b></span>${cardButton(p.button)}</div></article>`).join(""))}</div></section>`;
  }

  /* 5d. Contact: donation channels first, then "hear from you" */
  function renderContact() {
    const d = DATA.contact, channels = d.channelsSection, form = d.form, social = d.socialSection;
    const detail = (image, label, value, button) =>
      `<div class="contact-detail">${icon(image)}<div><b>${esc(label)}</b><span>${esc(value)}</span>${cardButton(button)}</div></div>`;
    const channel = c => `<article class="channel-card reveal">${icon(c.icon)}<div><b>${esc(c.name)}</b><span>${esc(c.value)}</span></div></article>`;

    return `
    <section class="channel-section"><div class="container">
      ${heading(channels.eyebrow, channels.title, channels.text)}
      ${swipeRow("channel-grid", DATA.donation.channels.map(channel).join(""))}
      <button type="button" class="button button-orange donate-trigger channel-donate">${esc(channels.button)} <span>↗</span></button>
    </div></section>
    <section class="contact-layout"><div class="container contact-grid">
      <div class="contact-copy reveal"><p class="section-kicker">${esc(d.eyebrow)}</p><h1>${esc(d.title)} <em>${esc(d.titleHighlight)}</em></h1><p>${esc(d.intro)}</p>
        <div class="contact-details">${detail(d.emailIcon, d.emailLabel, d.email, d.emailButton)}${detail(d.phoneIcon, d.phoneLabel, d.phone, d.phoneButton)}${detail(d.addressIcon, d.addressLabel, d.address, d.addressButton)}</div>
      </div>
      <div class="form-card reveal">${safeImg(form.image, form.imageAlt)}<h2>${esc(form.title)}</h2><p>${esc(form.intro)}</p>
        <form id="contact-form" action="${esc(form.formspree)}" method="POST"><div class="form-grid"><input name="name" placeholder="${esc(form.namePlaceholder)}" autocomplete="name" required><input type="email" name="email" placeholder="${esc(form.emailPlaceholder)}" autocomplete="email" required><input class="full" name="subject" placeholder="${esc(form.subjectPlaceholder)}" required></div><textarea name="message" placeholder="${esc(form.messagePlaceholder)}" required></textarea><button class="button button-green" type="submit">${esc(form.button)} <span>↗</span></button></form>
        <p class="form-success" id="form-success" role="status">${esc(form.success)}</p><p class="form-error" id="form-error" role="alert">${esc(form.error)}</p>
      </div>
    </div></section>
    <section class="social-section"><div class="container social-inner"><div><p class="eyebrow">${esc(social.eyebrow)}</p><h2>${esc(social.title)}</h2><p>${esc(social.text)}</p></div><div class="social-links">${social.links.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc(s.name)}">${icon(s.icon || s.symbol)}</a>`).join("")}</div></div></section>`;
  }

  /* ---------- 6. SLIDERS -------------------------------------------------- */

  /* 6a. Home hero photos */
  function setupHeroSlides() {
    const slides = $$(".hero-slide");
    if (!slides.length) return;
    let index = 0, timer = null, mark;
    const show = n => {
      index = wrap(n, slides.length);
      slides.forEach((s, i) => s.classList.toggle("active", i === index));
      $("#hero-caption").textContent = slides[index].dataset.caption;
      mark(index);
    };
    const restart = () => { clearInterval(timer); timer = every(() => show(index + 1), seconds("heroSlideSeconds")); };
    mark = makeDots($(".hero-dots"), slides.length, i => { show(i); restart(); });
    show(0);
    restart();
  }

  /* 6b. Swipe panes (rows of cards on phones) */
  function setupSwipeRows() {
    $$(".swipe-wrap").forEach(wrapper => {
      const row = $(".swipe-row", wrapper), cards = [...row.children];
      if (!cards.length) return;
      const centre = card => card.offsetLeft + card.offsetWidth / 2 - cards[0].offsetLeft - cards[0].offsetWidth / 2;
      const mark = makeDots($(".swipe-dots", wrapper), cards.length, i => row.scrollTo({ left: centre(cards[i]), behavior: prefersReducedMotion() ? "auto" : "smooth" }));
      const update = () => {
        const end = row.scrollWidth - row.clientWidth;
        const distance = card => Math.abs(Math.min(centre(card), end) - row.scrollLeft);
        mark(row.scrollLeft >= end - 5 && end > 0 ? cards.length - 1 : cards.reduce((best, card, i) => distance(card) < distance(cards[best]) ? i : best, 0));
      };
      row.addEventListener("scroll", update, { passive: true });
      update();
    });
  }

  /* 6b-ii. About page photo fan */
  function setupCardFan() {
    const cards = $$(".fan-card");
    if (cards.length < 2) return;
    let timer = null, step = 0, mark;
    const show = n => {
      step = wrap(n, cards.length);
      cards.forEach((card, i) => { card.dataset.pos = wrap(i + step, cards.length); });
      mark(step);
    };
    const restart = () => { clearInterval(timer); if (!prefersReducedMotion()) timer = every(() => show(step + 1), seconds("photoFanSeconds")); };
    mark = makeDots($(".fan-dots"), cards.length, i => { show(i); restart(); });
    show(0);
    restart();
  }

  /* 6c. Home page product ring (add products in data.json and they join automatically) */
  function productRing(shop) {
    const items = shop.products;
    if (!items.length) return "";
    const total = items.length * Math.ceil(8 / items.length); // repeat until the ring looks full
    const cards = Array.from({ length: total }, (_, i) => {
      const p = items[i % items.length];
      return `<button type="button" class="ring-item" tabindex="-1">${safeImg(p.image, p.alt || p.name)}<span>${esc(p.name)}</span></button>`;
    }).join("");
    return `<div class="product-ring">
      <div class="ring-stage" aria-hidden="true">${cards}</div>
      <div class="ring-controls">${dots("ring")}<button type="button" class="ring-arrow ring-play" aria-label="Pause rotation">❚❚</button></div>
      <div class="ring-choices" role="group" aria-label="Choose a product">${items.map((p, i) => `<button type="button" class="ring-choice" data-choice="${i}">${esc(p.name)}</button>`).join("")}</div>
      <div class="ring-info"><div><h3></h3><strong></strong><p></p></div><a class="button button-green" target="_blank" rel="noopener">${esc(shop.orderButton)} <span>↗</span></a></div></div>`;
  }

  let ringFrame = 0;
  function setupProductRing() {
    cancelAnimationFrame(ringFrame);
    const root = $(".product-ring");
    if (!root) return;
    const stage = $(".ring-stage", root), cards = $$(".ring-item", root), items = DATA.home.shop.products;
    const step = 360 / cards.length, play = $(".ring-play", root), info = $(".ring-info", root);
    let angle = 0, target = null, shown = -1, last = 0, holdUntil = 0, hover = false, drag = null, dragged = false;
    let stopped = prefersReducedMotion();

    const mark = makeDots($(".ring-dots", root), items.length, i => choose(i));

    // details box under the ring
    const show = i => {
      if (i === shown) return;
      shown = i;
      const p = items[i];
      $("h3", info).textContent = p.name;
      $("strong", info).textContent = p.price || "";
      $("p", info).textContent = p.description || "";
      $("a", info).href = p.url;
      mark(i);
      $$(".ring-choice", root).forEach((b, n) => { b.classList.toggle("active", n === i); b.setAttribute("aria-pressed", String(n === i)); });
    };

    // turning
    const shortest = slot => ((-slot * step - angle) % 360 + 540) % 360 - 180;
    const frontSlot = () => wrap(Math.round(-angle / step), cards.length);
    const turnTo = slot => { target = angle + shortest(slot); holdUntil = performance.now() + 9000; show(slot % items.length); };
    const choose = i => { // turn to the closest copy of this product
      const slots = cards.map((_, n) => n).filter(n => n % items.length === i);
      turnTo(slots.reduce((a, b) => Math.abs(shortest(b)) < Math.abs(shortest(a)) ? b : a));
    };

    const draw = () => {
      const radius = (stage.clientWidth - cards[0].offsetWidth) / 2;
      cards.forEach((card, i) => {
        const t = (i * step + angle) * Math.PI / 180, depth = (Math.cos(t) + 1) / 2; // 1 = front, 0 = back
        const x = Math.sin(t) * radius, y = (1 - depth) * -95, scale = .48 + .52 * Math.pow(depth, 1.6);
        card.style.transform = `translate(-50%,0) translate(${x}px,${y}px) perspective(700px) rotateY(${-Math.sin(t) * 38}deg) scale(${scale})`;
        card.style.zIndex = Math.round(depth * 100);
        card.style.filter = `brightness(${.7 + .3 * depth})`;
      });
    };

    const loop = now => {
      if (!root.isConnected) return;
      const dt = Math.min(now - (last || now), 50);
      last = now;
      if (target !== null) {
        angle += (target - angle) * Math.min(dt / 160, 1);
        if (Math.abs(target - angle) < .1) { angle = target; target = null; }
      } else if (!stopped && !hover && !drag && now > holdUntil && !root.contains(document.activeElement?.closest(".ring-choice,.ring-info"))) {
        angle += dt * DATA.settings.productRingSpeed / 1000;
        show(frontSlot() % items.length);
      }
      draw();
      ringFrame = requestAnimationFrame(loop);
    };

    // controls
    const setPlay = () => { play.textContent = stopped ? "▶" : "❚❚"; play.setAttribute("aria-label", stopped ? "Start rotation" : "Pause rotation"); };
    play.addEventListener("click", () => { stopped = !stopped; holdUntil = 0; setPlay(); });
    $$(".ring-choice", root).forEach(b => b.addEventListener("click", () => choose(Number(b.dataset.choice))));
    cards.forEach((c, i) => c.addEventListener("click", () => { if (!dragged) turnTo(i); }));

    // drag or swipe to revolve by hand
    stage.addEventListener("pointerdown", e => { drag = { x: e.clientX, angle }; dragged = false; target = null; });
    stage.addEventListener("pointermove", e => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!dragged && Math.abs(dx) > 6) { dragged = true; stage.setPointerCapture(e.pointerId); }
      if (dragged) { angle = drag.angle + dx * .28; show(frontSlot() % items.length); }
    });
    const release = () => { if (!drag) return; drag = null; if (dragged) turnTo(frontSlot()); };
    ["pointerup", "pointercancel"].forEach(name => stage.addEventListener(name, release));
    stage.addEventListener("pointerleave", () => { if (!dragged) drag = null; });
    [stage, info].forEach(el => {
      el.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hover = true; });
      el.addEventListener("pointerleave", () => { hover = false; });
    });

    setPlay();
    show(0);
    ringFrame = requestAnimationFrame(loop);
  }

  /* 6d. Past programs: looping slider with the current program large in the middle */
  function programSlider(programs) {
    const items = programs.items;
    if (!items.length) return "";
    const total = items.length > 1 ? items.length * Math.ceil(6 / items.length) : 1; // repeat so both sides are filled
    const slides = Array.from({ length: total }, (_, i) => {
      const n = i % items.length, p = items[n];
      return `<article class="program-slide" style="--card-photo:url('${esc(p.image)}')"><div class="program-info"><span class="index">${esc(programs.label)} / ${pad(n + 1)}</span><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p><span class="program-tag">${esc(p.alt)}</span></div></article>`;
    }).join("");
    return `<div class="program-slider reveal" aria-roledescription="carousel"><div class="program-stage">${slides}</div>${dots("program")}</div>`;
  }

  function setupProgramSlider() {
    const root = $(".program-slider");
    if (!root) return;
    const slides = $$(".program-slide", root), total = slides.length;
    const count = DATA.work.programs.items.length;
    let index = 0, timer = null, startX = null, swiped = false, hover = false, mark;

    // offset 0 = middle, -1 / 1 = neighbours, -2 / 2 = outer cards, anything else is hidden
    const offsetOf = i => { const o = wrap(i - index, total); return o > total / 2 ? o - total : o; };
    const show = n => {
      index = wrap(n, total);
      slides.forEach((slide, i) => {
        const offset = offsetOf(i), before = Number(slide.dataset.offset ?? offset);
        slide.classList.toggle("no-slide", Math.abs(offset - before) > total / 2); // jumping round the back
        slide.dataset.offset = offset;
        slide.setAttribute("aria-hidden", String(offset !== 0));
        slide.tabIndex = offset === 0 ? 0 : -1;
      });
      mark(index % count);
    };
    const restart = () => { clearInterval(timer); if (total > 1 && !prefersReducedMotion()) timer = every(() => { if (!hover && !root.contains(document.activeElement)) show(index + 1); }, seconds("programSlideSeconds")); };

    // a dot goes to the nearest copy of that program
    mark = makeDots($(".program-dots", root), count, n => {
      const copies = slides.map((_, i) => i).filter(i => i % count === n);
      show(copies.reduce((a, b) => Math.abs(offsetOf(b)) < Math.abs(offsetOf(a)) ? b : a));
      restart();
    });
    // clicking a side card brings it to the middle
    slides.forEach((slide, i) => slide.addEventListener("click", () => { if (!swiped && offsetOf(i) !== 0) { show(i); restart(); } }));
    // swipe on phones
    root.addEventListener("pointerdown", e => { startX = e.target.closest(".dots") ? null : e.clientX; swiped = false; });
    root.addEventListener("pointerup", e => {
      if (startX !== null && Math.abs(e.clientX - startX) > 40) { swiped = true; show(index + (e.clientX < startX ? 1 : -1)); restart(); }
      startX = null;
    });
    root.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hover = true; });
    root.addEventListener("pointerleave", () => { hover = false; });

    show(0);
    restart();
  }

  /* 6e. Success stories */
  function setupSuccessStories() {
    const slider = $(".success-slider");
    if (!slider) return;
    const slides = $$(".success-slide", slider);
    if (!slides.length) return;
    let index = 0, timer = null, mark;
    const show = n => {
      index = wrap(n, slides.length);
      slides.forEach((el, i) => { el.classList.toggle("is-current", i === index); el.setAttribute("aria-hidden", String(i !== index)); });
      mark(index);
    };
    const restart = () => { clearInterval(timer); if (!prefersReducedMotion()) timer = every(() => show(index + 1), seconds("storySlideSeconds")); };
    mark = makeDots($(".success-dots", slider), slides.length, i => { show(i); restart(); });
    show(0);
    ["mouseenter", "focusin"].forEach(name => slider.addEventListener(name, () => clearInterval(timer)));
    ["mouseleave", "focusout"].forEach(name => slider.addEventListener(name, restart));
    restart();
  }

  /* ---------- 7. EFFECTS -------------------------------------------------- */

  // fade and slide elements in as they scroll into view
  function setupReveal() {
    const nodes = $$(".reveal");
    nodes.forEach(n => {
      const box = n.getBoundingClientRect();
      n.classList.add(box.left + box.width / 2 < innerWidth / 2 ? "reveal-from-left" : "reveal-from-right");
    });
    if (!("IntersectionObserver" in window)) { nodes.forEach(n => n.classList.add("visible")); return; }
    const observer = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("visible"); observer.unobserve(e.target); }
    }), { threshold: .12 });
    nodes.forEach(n => observer.observe(n));
  }

  // count numbers up from zero
  function setupCounters() {
    $$(".count-up").forEach(el => {
      const raw = el.dataset.count || "0";
      const target = parseInt(raw.replace(/[^0-9]/g, ""), 10) || 0;
      const suffix = raw.replace(/[0-9,]/g, "");
      let started = 0;
      const run = now => {
        if (!started) started = now;
        const progress = Math.min((now - started) / 1500, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - progress, 4))).toLocaleString() + suffix;
        if (progress < 1) requestAnimationFrame(run); else el.textContent = raw;
      };
      const observer = new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting)) { requestAnimationFrame(run); observer.disconnect(); }
      }, { threshold: .45 });
      observer.observe(el);
    });
  }

  // faint background photo behind some sections
  function setupSectionPhotos() {
    $$("[data-photo]").forEach(el => el.style.setProperty("--section-photo", `url("${el.dataset.photo}")`));
  }

  // clicking a card never opens anything: it pops, its icon spins and its colour changes
  const CARDS = ".pillar,.program-slide,.event-card,.partner-card,.success-slide,.contact-detail,.channel-card,.stat,.activity-list>div,.fan-card,.ring-item,.ring-info";

  const CONTROLS = "a,button,input,select,textarea,label,[data-no-card]";
  const isInnerControl = (target, card) => { const control = target.closest(CONTROLS); return control && control !== card && card.contains(control); };

  function animateCard(card) {
    card.classList.remove("card-pop");
    void card.offsetWidth; // restart the animation on every click
    card.classList.add("card-pop");
    const coloured = card.classList.toggle("is-coloured");
    if (card.hasAttribute("role")) card.setAttribute("aria-pressed", String(coloured));
  }

  function setupCards() {
    $$(CARDS).forEach(card => {
      if (!card.matches("button,.program-slide,.success-slide")) {
        card.setAttribute("tabindex", "0");
        card.setAttribute("role", "button");
        card.setAttribute("aria-pressed", "false");
      }
      card.addEventListener("pointerdown", e => { if (!isInnerControl(e.target, card)) card.classList.add("is-pressed"); });
      ["pointerup", "pointerleave", "pointercancel"].forEach(name => card.addEventListener(name, () => card.classList.remove("is-pressed")));
    });
  }

  function handleCardClick(event) {
    const card = event.target.closest(CARDS);
    if (!card) return;
    if (isInnerControl(event.target, card)) return; // real buttons and links keep their own job
    if (card.matches(".program-slide") && card.dataset.offset !== "0") return;
    animateCard(card);
  }

  /* ---------- 8. CONTACT FORM --------------------------------------------- */
  function setupForm() {
    const form = $("#contact-form");
    if (!form) return;
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const text = DATA.contact.form;
      const button = $("button[type=submit]", form), ok = $("#form-success"), bad = $("#form-error");
      button.disabled = true;
      button.textContent = text.sending;
      ok.style.display = bad.style.display = "none";
      try {
        const response = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
        if (!response.ok) throw Error("Failed");
        ok.style.display = "block";
        form.reset();
      } catch (_) {
        bad.style.display = "block";
      } finally {
        button.disabled = false;
        button.innerHTML = `${esc(text.button)} <span>↗</span>`;
      }
    });
  }

  /* ---------- 9. NAVIGATION AND START-UP ---------------------------------- */
  const PAGES = { home: renderHome, about: renderAbout, work: renderWork, contact: renderContact };

  function currentPage() {
    const page = location.hash.slice(1).split("?")[0];
    return PAGES[page] ? page : "home";
  }

  function render() {
    const page = currentPage();
    stopTimers();
    app.innerHTML = PAGES[page]();

    // menu
    $$(".header nav a[data-page]").forEach(a => a.classList.toggle("active", a.dataset.page === page));
    window.ML.menu.close();
    window.scrollTo({ top: 0, behavior: "smooth" });

    // page features
    setupReveal();
    setupSectionPhotos();
    setupCards();
    setupHeroSlides();
    setupCardFan();
    setupSwipeRows();
    setupProductRing();
    setupProgramSlider();
    setupSuccessStories();
    setupCounters();
    setupForm();
    window.ML.game.setup();
  }

  // listeners that are added once for the whole site
  function bindGlobal() {
    window.ML.menu.setup();
    document.addEventListener("click", e => {
      const donate = e.target.closest(".donate-trigger");
      if (donate) window.ML.donate.open({ purpose: donate.closest(".event-card")?.querySelector("h3")?.textContent });
      else if (e.target.closest("[data-close-modal]")) window.ML.donate.close();
      else if (!e.target.closest(".modal,.radial-menu,.smile-game")) handleCardClick(e);
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") { window.ML.donate.close(); window.ML.menu.close(); }
      if ((e.key === "Enter" || e.key === " ") && e.target.matches?.(CARDS) && !e.target.matches("button")) {
        e.preventDefault();
        animateCard(e.target);
      }
    });
    window.addEventListener("hashchange", render);
    window.addEventListener("scroll", () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      $("#scroll-progress").style.width = (max > 0 ? scrollY / max * 100 : 0) + "%";
      $(".header").classList.toggle("scrolled", scrollY > 20);
    }, { passive: true });
  }

  async function init() {
    try {
      const response = await fetch("data.json");
      if (!response.ok) throw Error("Could not load data.json");
      DATA = await response.json();
      fillFrame();
      bindGlobal();
      render();
    } catch (error) {
      app.innerHTML = '<div class="container loading"><h2>Website data could not be loaded.</h2><p>Open this folder with VS Code Live Server. If you just edited data.json, check for a missing comma or quotation mark.</p></div>';
      console.error(error);
    }
  }

  // tools shared with donate.js, game.js and menu.js
  Object.assign(window.ML, { $, $$, esc, icon, data: () => DATA, page: currentPage, reducedMotion: prefersReducedMotion });

  document.addEventListener("DOMContentLoaded", init);
})();
