/* ==========================================================================
   "MAKE A CHILD SMILE" GAME (home page, under "One community")
   Words, amounts and items: data.json > home > game.  Doll colours: theme.css
   Moods: waiting, happy, joy (jumps), sad (cries), thanks (changes colour)
   ========================================================================== */
(() => {
  "use strict";
  const ML = window.ML = window.ML || {};
  const PAUSE_MS = 500; // wait for the person to stop typing before reacting

  /* ---------- 1. THE DOLL (drawing) ------------------------------------- */
  const doll = () => `<svg class="doll" viewBox="0 0 200 230" aria-hidden="true">
    <ellipse class="doll-shadow" cx="100" cy="218" rx="54" ry="7"/>
    <g class="doll-body">
      <g class="doll-legs"><path d="M84 180v30M116 180v30"/></g>
      <g class="doll-arms"><path class="arm-left" d="M72 135 48 168"/><path class="arm-right" d="m128 135 24 33"/></g>
      <path class="doll-shirt" d="M70 126q30-14 60 0l12 62H58Z"/>
      <circle class="doll-hair" cx="56" cy="42" r="17"/><circle class="doll-hair" cx="144" cy="42" r="17"/>
      <circle class="doll-skin" cx="100" cy="76" r="55"/>
      <path class="doll-hair" d="M46 68q4-48 54-48t54 48q-24-22-54-22T46 68Z"/>
      <circle class="doll-eye" cx="80" cy="76" r="7"/><circle class="doll-eye" cx="120" cy="76" r="7"/>
      <circle class="doll-shine" cx="82.5" cy="73.5" r="2.4"/><circle class="doll-shine" cx="122.5" cy="73.5" r="2.4"/>
      <circle class="doll-cheek" cx="66" cy="94" r="8"/><circle class="doll-cheek" cx="134" cy="94" r="8"/>
      <path class="mouth mouth-waiting" d="M86 105q14 7 28 0"/>
      <path class="mouth mouth-happy" d="M78 99q22 26 44 0"/>
      <path class="mouth mouth-joy" d="M76 98h48q-4 30-24 30T76 98Z"/>
      <path class="mouth mouth-sad" d="M82 115q18-20 36 0"/>
      <path class="tear tear-left" d="M76 87q-9 13 0 16t0-16Z"/><path class="tear tear-right" d="M124 87q-9 13 0 16t0-16Z"/>
    </g>
  </svg>`;

  /* ---------- 2. THE GAME PANEL ----------------------------------------- */
  function html() {
    const g = ML.data().home.game, e = ML.esc;
    return `<section class="container smile-game reveal">
      <div class="game-controls">
        <p class="section-kicker">${e(g.eyebrow)}</p><h2>${e(g.title)}</h2><p>${e(g.text)}</p>
        <label class="pay-label" for="game-amount">${e(g.amountLabel)}</label>
        <div class="game-input"><button type="button" data-step="-1" aria-label="Less">−</button><input id="game-amount" type="number" inputmode="numeric" min="0" placeholder="${e(g.placeholder)}"><button type="button" data-step="1" aria-label="More">+</button></div>
        <input id="game-range" type="range" min="0" max="${g.sliderMaximum}" step="${g.step}" value="0" aria-label="${e(g.amountLabel)}">
        <div class="chips">${g.quickAmounts.map(n => `<button type="button" class="chip" data-amount="${n}">${n.toLocaleString("en-US")}</button>`).join("")}</div>
        <button type="button" class="button button-orange game-support">${e(ML.data().donation.supportButton)} <span> </span></button>
        <p class="game-note">${e(g.note)}</p>
      </div>
      <div class="game-doll">
        <p class="speech" role="status">${e(g.waitingMessage)}</p>
        <div class="doll-box mood-waiting">${doll()}</div>
        <ul class="game-items">${g.items.map(item => `<li data-price="${item.price}"><span aria-hidden="true">${e(item.icon)}</span>${e(item.name)}<small>${ML.data().donation.payment.currency} ${item.price.toLocaleString("en-US")}</small></li>`).join("")}</ul>
      </div>
    </section>`;
  }

  /* ---------- 3. REACTIONS ---------------------------------------------- */
  const setMood = mood => {
    const box = ML.$(".smile-game .doll-box");
    if (box) box.className = `doll-box mood-${mood}`;
  };

  function setup() {
    const root = ML.$(".smile-game");
    if (!root) return;
    const g = ML.data().home.game, currency = ML.data().donation.payment.currency;
    const input = ML.$("#game-amount", root), range = ML.$("#game-range", root), speech = ML.$(".speech", root);
    let previous = 0, timer = null;
    const amount = () => Math.max(0, Math.round(Number(input.value) || 0));
    const list = names => names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0];

    function react() {
      const value = amount();
      if (value === previous) return;
      const unlocked = g.items.filter(item => value >= item.price);
      const next = g.items.filter(item => value < item.price).sort((a, b) => a.price - b.price)[0];
      let mood, message;

      if (value < previous) { mood = "sad"; message = g.sadMessage; }
      else if (!unlocked.length) { mood = "happy"; message = g.smallMessage.replace("{more}", `${currency} ${(next.price - value).toLocaleString("en-US")}`).replace("{item}", next.name); }
      else {
        mood = value >= g.jumpAt ? "joy" : "happy";
        message = `${(mood === "joy" ? g.joyMessage : g.happyMessage).replace("{items}", list(unlocked.map(i => i.name)))} ${g.blessing}`;
      }
      previous = value;
      setMood(mood);
      speech.textContent = message;
    }

    // keeps the box, slider and item list in step
    function update(value, wait = 0) {
      if (value !== null) input.value = value || "";
      range.value = amount();
      ML.$$(".game-items li", root).forEach(li => li.classList.toggle("unlocked", amount() >= Number(li.dataset.price)));
      clearTimeout(timer);
      timer = setTimeout(react, wait);
    }

    input.addEventListener("input", () => update(null, PAUSE_MS));
    range.addEventListener("input", () => update(Number(range.value), 120));
    ML.$$("[data-amount]", root).forEach(b => b.addEventListener("click", () => update(Number(b.dataset.amount))));
    ML.$$("[data-step]", root).forEach(b => b.addEventListener("click", () => update(Math.max(0, amount() + Number(b.dataset.step) * g.step))));
    ML.$(".game-support", root).addEventListener("click", () => ML.donate.open({ amount: amount() }));
  }

  // called by donate.js after a successful payment
  function thank() {
    const speech = ML.$(".smile-game .speech");
    if (!speech) return;
    setMood("thanks");
    speech.textContent = `Thank you! ${ML.data().home.game.blessing}`;
  }

  ML.game = { html, setup, thank, doll };
})();
