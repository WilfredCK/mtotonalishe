/* ==========================================================================
   DONATION POPUP:  choose channel + amount  ->  waiting  ->  success + share
   Words, channels and numbers: data.json > donation

   !! THE PAYMENT IS SIMULATED. No money moves and nothing is sent anywhere.
      To connect a real payment service later, replace processPayment() only,
      then change the demo words in data.json > donation > payment.
   ========================================================================== */
(() => {
  "use strict";
  const ML = window.ML = window.ML || {};
  const DEMO_WAIT_MS = 2500;
  let waiting = null;

  /* ---------- 1. THE PAYMENT (replace this later) ---------------------- */
  // order = { amount, channel, phone, purpose }
  function processPayment(order) {
    return new Promise(resolve => { waiting = setTimeout(() => resolve({ ok: true }), DEMO_WAIT_MS); });
  }

  /* ---------- 2. HELPERS ------------------------------------------------ */
  const settings = () => ML.data().donation.payment;
  const money = n => `${settings().currency} ${Number(n).toLocaleString("en-US")}`;
  const fill = (text, values) => text.replace(/\{(\w+)\}/g, (all, key) => values[key] ?? all);
  const body = () => ML.$("#donation-body");

  /* ---------- 3. STEP ONE: choose and pay ------------------------------- */
  function showForm({ amount, purpose }) {
    const d = ML.data().donation, p = d.payment, e = ML.esc;
    body().innerHTML = `
      <p class="eyebrow">${e(d.eyebrow)}</p><h2 id="donation-title">${e(purpose || d.title)}</h2><p>${e(d.intro)}</p>
      <p class="demo-note">${e(p.demoNotice)}</p>
      <form id="pay-form" novalidate>
        <label class="pay-label" for="pay-amount">${e(p.amountLabel)} (${e(p.currency)})</label>
        <input id="pay-amount" type="number" inputmode="numeric" min="${p.minimum}" value="${amount || ""}">
        <div class="chips">${p.quickAmounts.map(n => `<button type="button" class="chip" data-amount="${n}">${money(n)}</button>`).join("")}</div>
        <fieldset><legend class="pay-label">${e(p.channelLabel)}</legend><div class="pay-channels">
          ${d.channels.map((c, i) => `<label class="pay-channel"><input type="radio" name="channel" value="${i}">${ML.icon(c.icon)}<span>${e(c.name)}<b>${e(c.value)}</b></span></label>`).join("")}
        </div></fieldset>
        <div id="pay-phone-row" hidden><label class="pay-label" for="pay-phone">${e(p.phoneLabel)}</label><input id="pay-phone" type="tel" autocomplete="tel" placeholder="${e(p.phonePlaceholder)}"></div>
        <p class="pay-send" id="pay-send"></p>
        <p class="pay-error" id="pay-error" role="alert"></p>
        <button type="submit" class="button button-orange" id="pay-button"></button>
      </form>
      <a class="pay-whatsapp" href="${e(ML.data().site.donationWhatsapp)}" target="_blank" rel="noopener">${e(d.whatsappButton)} ↗</a>`;

    const form = ML.$("#pay-form"), input = ML.$("#pay-amount"), error = ML.$("#pay-error");
    const chosen = () => d.channels[form.querySelector('[name="channel"]:checked')?.value];
    const refresh = () => {
      const channel = chosen(), value = Number(input.value);
      ML.$("#pay-button").textContent = value ? `${p.payButton} ${money(value)}` : p.payButton;
      ML.$("#pay-phone-row").hidden = channel?.type !== "mobile";
      ML.$("#pay-send").textContent = channel ? `${p.sendTo}: ${channel.name} ${channel.value}` : "";
      error.textContent = "";
    };
    form.addEventListener("input", refresh);
    ML.$$(".chip", form).forEach(chip => chip.addEventListener("click", () => { input.value = chip.dataset.amount; refresh(); }));
    form.addEventListener("submit", event => {
      event.preventDefault();
      const channel = chosen(), value = Number(input.value), phone = ML.$("#pay-phone").value.trim();
      if (!(value >= p.minimum)) error.textContent = fill(p.amountError, { minimum: money(p.minimum) });
      else if (!channel) error.textContent = p.channelError;
      else if (channel.type === "mobile" && phone.replace(/\D/g, "").length < 9) error.textContent = p.phoneError;
      else pay({ amount: value, channel, phone, purpose });
    });
    refresh();
  }

  /* ---------- 4. STEP TWO AND THREE: waiting, then success -------------- */
  async function pay(order) {
    const p = settings(), values = { amount: money(order.amount), channel: order.channel.name };
    body().innerHTML = `<div class="pay-state" role="status"><div class="spinner"></div><h2 id="donation-title">${ML.esc(p.waitingTitle)}</h2><p>${ML.esc(fill(p.waitingText, values))}</p></div>`;
    const result = await processPayment(order);
    if (result.ok) showSuccess(values);
  }

  function showSuccess(values) {
    const p = settings();
    body().innerHTML = `<div class="pay-state" role="status">
      <div class="doll-box mood-thanks">${ML.game.doll()}</div>
      <h2 id="donation-title">${ML.esc(p.successTitle)}</h2>
      <p>${ML.esc(fill(p.successText, values))}</p>
      <p><em>${ML.esc(ML.data().home.game.blessing)}</em></p>
      <button type="button" class="button button-orange" id="share-button">${ML.esc(p.shareButton)} <span>↗</span></button>
      <button type="button" class="button button-outline" data-close-modal>${ML.esc(p.closeButton)}</button>
      <p id="share-status" aria-live="polite"></p></div>`;
    ML.$("#share-button").addEventListener("click", share);
    ML.game.thank();
  }

  /* ---------- 5. SHARE -------------------------------------------------- */
  async function share() {
    const p = settings(), url = location.origin + location.pathname;
    try {
      if (navigator.share) await navigator.share({ title: ML.data().site.pageTitle, text: p.shareText, url });
      else { await navigator.clipboard.writeText(`${p.shareText} ${url}`); ML.$("#share-status").textContent = p.shareCopied; }
    } catch (error) {
      // closed the share sheet: do nothing. Anything else: open WhatsApp sharing instead
      if (error.name !== "AbortError") window.open(`https://wa.me/?text=${encodeURIComponent(`${p.shareText} ${url}`)}`, "_blank", "noopener");
    }
  }

  /* ---------- 6. OPEN AND CLOSE ----------------------------------------- */
  function open(options = {}) {
    showForm(options);
    show();
  }

  // opens the popup window (also used by the shop checkout)
  function show() {
    clearTimeout(waiting);
    const modal = ML.$("#donation-modal");
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    ML.$(".modal-close").focus();
  }

  function close() {
    clearTimeout(waiting); // closing while waiting cancels the demo payment
    const modal = ML.$("#donation-modal");
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  ML.donate = { open, show, close };
})();
