/* ==========================================================================
   SHOP: rotating product ring, cart and order popup
   Products, prices, words: data.json > home > shop   (no code changes needed)

     1. Cart memory      2. Ring markup      3. Ring movement
     4. Order popup      5. Placing the order      6. Start-up
   ========================================================================== */
(() => {
  "use strict";
  const ML = window.ML = window.ML || {};
  let $, $$, esc, wrap, makeDots;            // shared tools from script.js
  const CART_KEY = "mtoto-cart";
  let cart = {};                             // { productId: quantity }

  /* ---------- 1. CART MEMORY ------------------------------------------- */
  const shopData = () => ML.data().home.shop;
  const idOf = p => p.id || p.name;
  const money = n => `${shopData().currency} ${Number(n).toLocaleString("en-US")}`;
  const lines = () => shopData().products.filter(p => cart[idOf(p)] > 0).map(p => ({ product: p, quantity: cart[idOf(p)] }));
  const total = () => lines().reduce((sum, line) => sum + line.product.price * line.quantity, 0);

  try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || {}; } catch (_) { cart = {}; }

  function setQuantity(id, quantity) {
    cart[id] = Math.max(0, Math.min(999, Math.round(quantity) || 0));
    if (!cart[id]) delete cart[id];
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (_) { /* private window */ }
    updateCartButton();
  }

  function updateCartButton() {
    const button = document.querySelector(".cart-button");
    if (!button) return;
    const count = lines().reduce((sum, line) => sum + line.quantity, 0);
    button.hidden = !count;
    button.querySelector("b").textContent = count;
  }

  /* ---------- 2. RING MARKUP ------------------------------------------- */
  function html(shop) {
    const items = shop.products;
    if (!items.length) return "";
    const slots = items.length * Math.ceil(8 / items.length); // repeat until the ring looks full
    const cards = Array.from({ length: slots }, (_, i) => {
      const p = items[i % items.length];
      return `<button type="button" class="ring-item" tabindex="-1" aria-label="${esc(p.name)}"><img src="${esc(p.image)}" alt="" onerror="this.remove()"><span class="ring-fallback"><b>${esc(p.fallback || "🛍️")}</b>${esc(p.name)}</span></button>`;
    }).join("");
    return `<div class="product-ring">
      <div class="ring-stage" aria-hidden="true">${cards}</div>
      <div class="ring-controls">${ML.dots("ring")}<button type="button" class="ring-arrow ring-play" aria-label="Pause rotation">❚❚</button></div>
      <div class="ring-choices" role="group" aria-label="Choose a product">${items.map((p, i) => `<button type="button" class="ring-choice" data-choice="${i}">${esc(p.name)}</button>`).join("")}</div>
      <div class="ring-info"><div><h3></h3><strong></strong><p></p></div>
        <div class="ring-buttons"><button type="button" class="button button-green ring-add">${esc(shop.addButton)}</button><button type="button" class="button button-orange ring-buy">${esc(shop.buyButton)} <span> </span></button></div></div></div>`;
  }

  /* ---------- 3. RING MOVEMENT ----------------------------------------- */
  let ringFrame = 0;
  function setupRing() {
    cancelAnimationFrame(ringFrame);
    const root = $(".product-ring");
    if (!root) return;
    const stage = $(".ring-stage", root), cards = $$(".ring-item", root), shop = ML.data().home.shop, items = shop.products;
    const step = 360 / cards.length, play = $(".ring-play", root), info = $(".ring-info", root);
    let angle = 0, target = null, shown = -1, last = 0, holdUntil = 0, hover = false, drag = null, dragged = false;
    let stopped = ML.reducedMotion();

    const mark = makeDots($(".ring-dots", root), items.length, i => choose(i));

    // details box under the ring
    const show = i => {
      if (i === shown) return;
      shown = i;
      const p = items[i];
      $("h3", info).textContent = p.name;
      $("strong", info).textContent = money(p.price);
      $("p", info).textContent = p.description || "";
      $$(".ring-buttons button", info).forEach(b => { b.dataset.id = idOf(p); });
      $(".ring-add", info).textContent = shop.addButton;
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
        angle += dt * ML.data().settings.productRingSpeed / 1000;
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

  /* ---------- 4. ORDER POPUP ------------------------------------------- */
  function openCheckout() {
    drawForm({});
    ML.donate.show();
  }

  function drawForm(typed) {
    const shop = shopData(), c = shop.checkout, body = $("#donation-body"), channels = ML.data().donation.channels;
    const head = `<p class="eyebrow">${esc(c.eyebrow)}</p><h2 id="donation-title">${esc(c.title)}</h2>`;
    if (!lines().length) { body.innerHTML = `${head}<p>${esc(c.emptyText)}</p>`; return; }

    const field = (name, type, label, extra) => `<label class="pay-label" for="order-${name}">${esc(label)}</label><input id="order-${name}" name="${name}" type="${type}" value="${esc(typed[name] || "")}" ${extra}>`;
    body.innerHTML = `${head}
      <p class="demo-note">${esc(c.orderEndpoint ? c.liveNotice : c.demoNotice)}</p>
      <form id="order-form" novalidate>
        ${lines().map(({ product: p, quantity }) => `<div class="order-line" data-id="${esc(idOf(p))}">
          <div>${esc(p.name)}<small>${money(p.price)}</small></div>
          <div class="quantity"><button type="button" data-change="-1" aria-label="Less">−</button><input type="number" min="1" value="${quantity}" aria-label="${esc(c.quantityLabel)}: ${esc(p.name)}"><button type="button" data-change="1" aria-label="More">+</button></div>
          <button type="button" class="order-remove">${esc(c.removeLabel)}</button></div>`).join("")}
        <div class="order-total"><span>${esc(c.totalLabel)}</span><strong>${money(total())}</strong></div>
        ${field("email", "email", c.emailLabel, 'autocomplete="email"')}
        ${field("phone", "tel", c.phoneLabel, 'autocomplete="tel"')}
        ${field("location", "text", c.locationLabel, `placeholder="${esc(c.locationPlaceholder)}" autocomplete="street-address"`)}
        <span class="pay-label">${esc(c.channelLabel)}</span>
        <div class="pay-channels">${channels.map((ch, i) => `<label class="pay-channel"><input type="radio" name="channel" value="${i}" ${String(i) === typed.channel ? "checked" : ""}>${ML.icon(ch.icon)}<span>${esc(ch.name)}<b>${esc(ch.value)}</b></span></label>`).join("")}</div>
        <p class="pay-error" role="alert"></p>
        <button type="submit" class="button button-orange">${esc(c.placeButton)}  , ${money(total())}</button>
      </form>`;

    const form = $("#order-form");
    const values = () => Object.fromEntries(new FormData(form));
    // changing a quantity redraws the list and keeps what was already typed
    const change = (id, quantity) => { const kept = values(); setQuantity(id, quantity); drawForm(kept); };
    $$(".order-line", form).forEach(line => {
      const id = line.dataset.id;
      $$("[data-change]", line).forEach(b => b.addEventListener("click", () => change(id, Math.max(1, cart[id] + Number(b.dataset.change)))));
      $("input", line).addEventListener("change", e => change(id, Math.max(1, e.target.value)));
      $(".order-remove", line).addEventListener("click", () => change(id, 0));
    });
    form.addEventListener("submit", e => { e.preventDefault(); placeOrder(values()); });
  }

  /* ---------- 5. PLACING THE ORDER ------------------------------------- */
  async function placeOrder(buyer) {
    const c = shopData().checkout, error = $("#order-form .pay-error"), channel = ML.data().donation.channels[buyer.channel];
    const problem = !/^\S+@\S+\.\S+$/.test(buyer.email.trim()) ? c.emailError
      : buyer.phone.replace(/\D/g, "").length < 9 ? c.phoneError
      : !buyer.location.trim() ? c.locationError
      : !channel ? c.channelError : "";
    if (problem) { error.textContent = problem; return; }

    const summary = [...lines().map(l => `${l.quantity} x ${l.product.name} (${money(l.product.price)})`),
      `${c.totalLabel}: ${money(total())}`, `${c.emailLabel}: ${buyer.email}`, `${c.phoneLabel}: ${buyer.phone}`,
      `${c.locationLabel}: ${buyer.location}`, `${c.channelLabel}: ${channel.name}`].join("\n");
    const whatsapp = `https://wa.me/${c.whatsappNumber}?text=${encodeURIComponent(summary)}`;
    let sent = false;

    if (c.orderEndpoint) {
      const button = $('#order-form [type="submit"]');
      button.disabled = true;
      button.textContent = c.sendingText;
      try {
        const data = new FormData();
        data.append("email", buyer.email);
        data.append("order", summary);
        const response = await fetch(c.orderEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
        if (!response.ok) throw Error("Failed");
        sent = true;
      } catch (_) {
        button.disabled = false;
        button.textContent = c.placeButton;
        error.textContent = c.errorText;
        return;
      }
    }

    $("#donation-body").innerHTML = `<div class="pay-state" role="status"><h2 id="donation-title">${esc(sent ? c.sentTitle : c.demoTitle)}</h2><p>${esc(sent ? c.sentText : c.demoText)}</p>
      <a class="button button-orange" href="${esc(whatsapp)}" target="_blank" rel="noopener">${esc(c.whatsappButton)} <span> </span></a>
      <button type="button" class="button button-outline" data-close-modal>${esc(c.closeButton)}</button></div>`;
    if (sent) Object.keys({ ...cart }).forEach(id => setQuantity(id, 0)); // a demo keeps the cart
  }

  /* ---------- 6. START-UP ---------------------------------------------- */
  function addCartButton() {
    if (document.querySelector(".cart-button")) return;
    const shop = shopData(), button = document.createElement("button");
    button.type = "button";
    button.className = "cart-button";
    button.innerHTML = `${ML.icon(shop.cartIcon)}<span>${esc(shop.cartLabel)}</span><b></b>`;
    button.addEventListener("click", openCheckout);
    document.body.appendChild(button);
  }

  function setup() {
    addCartButton();
    updateCartButton();
    const info = $(".ring-info");
    if (info) {
      $(".ring-add", info).addEventListener("click", e => {
        const id = e.currentTarget.dataset.id;
        setQuantity(id, (cart[id] || 0) + 1);
        e.currentTarget.textContent = shopData().addedText;
      });
      $(".ring-buy", info).addEventListener("click", e => {
        const id = e.currentTarget.dataset.id;
        if (!cart[id]) setQuantity(id, 1);
        openCheckout();
      });
    }
    setupRing();
  }

  // script.js has loaded before this file, so its tools are ready
  const connect = () => { ({ $, $$, esc, wrap, makeDots } = ML); };

  ML.shop = {
    html: shop => { connect(); return html(shop); },
    setup: () => { connect(); setup(); }, // any page can be the first one opened
  };
})();
