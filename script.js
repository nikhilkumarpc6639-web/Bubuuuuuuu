/* Everything is wrapped in a function so nothing can be called from the console. */
(() => {
  "use strict";
  const NAMES = ["Welcome", "Memories", "365 Reasons", "Love Letter", "Bucket List", "Miss Me", "When Sad", "When Angry", "Love Quiz", "Catch My Heart", "Countdown", "Final Surprise"];
  // 73 things x 5 sentences = 365 reasons. Edit either list.
  const THINGS = ["your smile", "your laugh", "your voice", "the way you say my name", "your sleepy voice", "your cute angry face", "the way you pout", "your kindness", "your honesty", "your patience with me", "the way you listen", "your random stories", "your silly jokes", "the way you tease me", "your curious mind", "your big heart", "the way you care", "your hug", "the way you hold my hand", "your shy smile", "the sparkle in your eyes", "your good morning text", "your good night message", "the way you miss me", "your happy dance", "your food excitement", "the way you steal my fries", "your stubborn side", "your courage", "your hard work", "the way you dream", "your gentle words", "your advice", "the way you forgive", "your blush", "your drama", "your playlist", "the way you hum", "your selfie face", "your little surprise", "the way you remember tiny things", "your support", "the way you cheer for me", "your confidence", "your softness", "your strength", "your giggle", "your snort while laughing", "the way you overthink about us", "your \"have you eaten?\"", "your late night talk", "your jealous face", "the way you say sorry", "your warmth", "your calm", "your chaos", "your style", "your messy hair", "your simple look", "your dressed-up look", "the way you get excited", "your love for cute things", "your nickname for me", "your pinky promise", "the way you trust me", "your presence", "the way you understand my silence", "your wish for our future", "your way of saying \"hmm\"", "the way you wait for me", "your caring scolding", "the comfort you bring", "the fact that you're you"];
  const LINES = [t => `I love ${t}.`, t => `My heart melts at ${t}.`, t => `I would never trade ${t} for anything.`,
    t => `I fall for ${t} every single time.`, t => `Even on a bad day, ${t} makes it better.`];
  const REASONS = LINES.flatMap(line => THINGS.map(line));
  const NEW_YEAR = new Date("2027-01-01T00:00:00+05:30").getTime(); // India time
  const KEY = "ourLittleUniverse12";
  const LOCKED = "Complete the previous chapter first ❤️";
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  /* ---------- Saved progress ---------- */
  const fresh = () => ({ done: 0, page: 0, seen: [], reasons: 0, read: false, tasks: [], opened: [], quiz: [], hearts: 0 });
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
    remove(k) { try { localStorage.removeItem(k); } catch { /* storage blocked */ } }
  };
  let state = { ...fresh(), ...store.get(KEY) };
  if (!Array.isArray(state.seen)) state.seen = [];
  for (const k of ["tasks", "opened", "quiz"]) if (!Array.isArray(state[k])) state[k] = [];

  /* A chapter only counts as completed if its requirement was really met. */
  const met = i => [true, new Set(state.seen).size >= 4, state.reasons >= 5, state.read === true,
    state.tasks.filter(Boolean).length >= 3,
    true, true, true, new Set(state.quiz).size >= 3, state.hearts >= 10, true, true][i];
  // Check saved data once. Chapter 5 is skipped: unticking later must not lock finished chapters.
  state.done = Math.min(Math.max(Math.floor(state.done) || 0, 0), 12);
  for (const i of [1, 2, 3, 8, 9]) if (state.done > i && !met(i)) state.done = i;
  const unlocked = i => Number.isInteger(i) && i >= 0 && i < 12 && i <= state.done;

  /* ---------- Navigation ---------- */
  let toastTimer;
  function toast(msg) {
    $("#toast").textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ($("#toast").textContent = ""), 2800);
  }
  function show(i) {
    if (!unlocked(i)) { toast(LOCKED); i = state.page; }
    if (!unlocked(i)) i = 0;
    const old = $("main > .page:not([hidden])");
    state.page = i;
    $$("main > .page").forEach((p, n) => (p.hidden = n !== i));
    if (old && +old.dataset.page !== i) turnPage(old, $$("main > .page")[i]);
    if (location.hash !== "#page-" + (i + 1)) history.replaceState(null, "", "#page-" + (i + 1));
    render();
    window.scrollTo(0, 0);
    if (i === 11) burst();
  }
  /* ---------- Book page turn ---------- */
  function turnPage(from, to) {
    $$(".leaf").forEach(el => el.remove());
    to.classList.remove("turn-back");
    if (+to.dataset.page < +from.dataset.page) { // going back: the page swings in
      void to.offsetWidth; // restarts the animation
      to.classList.add("turn-back");
      return;
    }
    // going forward: a copy of the old page flips over and reveals the next one
    const leaf = from.cloneNode(true);
    leaf.hidden = false;
    leaf.className = "page leaf";
    leaf.setAttribute("aria-hidden", "true");
    leaf.querySelectorAll("[id], [data-complete], [data-view], [data-quiz], [data-task]").forEach(el => {
      ["id", "data-complete", "data-view", "data-quiz", "data-task"].forEach(a => el.removeAttribute(a));
    });
    $("main").append(leaf);
    setTimeout(() => leaf.remove(), 1200);
  }
  function complete(i) {
    if (i !== state.page || !unlocked(i) || !met(i)) return toast(LOCKED);
    state.done = Math.max(state.done, i + 1);
    if (i < 11) return show(i + 1);
    $("#yes").textContent = "YAYYYYY! Here's to another beautiful year together, Bubu! 🥹❤️";
    burst();
    render();
  }

  /* ---------- Update the screen ---------- */
  function render() {
    store.set(KEY, state);
    $$("#nav button").forEach((b, i) => {
      const open = unlocked(i);
      b.textContent = (open ? (state.done > i ? "✓ " : "") : "🔒 ") + NAMES[i];
      b.classList.toggle("locked", !open);
      b.setAttribute("aria-disabled", !open);
      if (i === state.page) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    $("#bar").value = state.done;
    $("#barText").textContent = state.done + " of 12 chapters completed";
    $$("[data-complete]").forEach(b => (b.disabled = !met(+b.dataset.complete) && state.done <= +b.dataset.complete));
    $$("[data-view]").forEach(b => {
      const seen = state.seen.includes(+b.dataset.view);
      b.nextElementSibling.hidden = !seen;
      b.textContent = seen ? "Viewed ✓" : "View memory";
    });
    $("#memCount").textContent = new Set(state.seen).size + " of 4 memories viewed";
    $("#reasonCount").textContent = state.reasons + " of 365 revealed (5 needed)";
    $("#letter").hidden = !state.read;
    $("#read").hidden = state.read;
    $$("[data-task]").forEach(c => (c.checked = !!state.tasks[+c.dataset.task]));
    const ticked = state.tasks.filter(Boolean).length;
    $("#taskBar").value = ticked;
    $("#taskCount").textContent = ticked + " of 5 dreams completed (3 needed)";
    $("#reward").hidden = state.hearts < 10;
    $(".arena").hidden = state.hearts >= 10;
    document.body.classList.toggle("pumping", state.page === 11);
    $$("[data-quiz]").forEach(b => (b.disabled = state.quiz.includes(+b.dataset.quiz)));
    $$('[data-right="1"]').forEach(b => b.classList.toggle("soft", !state.quiz.includes(+b.dataset.quiz)));
    $("#heartCount").textContent = Math.min(state.hearts, 10) + " of 10 hearts caught";
  }
  // Chapters already passed keep their Continue button working
  const next = i => (state.done > i && i < 11 ? show(i + 1) : complete(i));

  /* ---------- Buttons ---------- */
  NAMES.forEach((_, i) => {
    const b = document.createElement("button");
    b.addEventListener("click", () => show(i));
    $("#nav").append(b);
  });
  $$("[data-complete]").forEach(b => b.addEventListener("click", () => next(+b.dataset.complete)));
  $$("[data-view]").forEach(b => b.addEventListener("click", () => {
    if (!state.seen.includes(+b.dataset.view)) state.seen.push(+b.dataset.view);
    render();
  }));
  $$("[data-quiz]").forEach(b => b.addEventListener("click", () => {
    if (b.dataset.right !== "1") return toast("Wrong answer 😼 Try again!");
    state.quiz.push(+b.dataset.quiz);
    render();
  }));
  // The heart runs on its own and changes colour every time it jumps
  const HEARTS = ["💖", "💜", "💙", "💚", "💛", "🧡", "❤️"];
  let jumps = 0;
  function jump() {
    const h = $("#catch");
    h.textContent = HEARTS[++jumps % HEARTS.length];
    h.style.left = 5 + Math.random() * 70 + "%";
    h.style.top = 5 + Math.random() * 65 + "%";
  }
  setInterval(() => { if (state.page === 9 && state.hearts < 10) jump(); }, 1200);
  $("#catch").addEventListener("click", () => { state.hearts++; jump(); render(); });
  $("#reveal").addEventListener("click", () => {
    $("#reason").textContent = `#${state.reasons % 365 + 1}: ${REASONS[state.reasons * 74 % 365]}`;
    state.reasons++;
    render();
  });
  $("#read").addEventListener("click", () => {
    $("#letter").hidden = false;
    $("#read").hidden = true;
    // Continue unlocks once the letter has finished appearing
    setTimeout(() => { state.read = true; render(); }, 6000);
  });
  $$("[data-task]").forEach(c => c.addEventListener("change", () => {
    state.tasks[+c.dataset.task] = c.checked;
    render();
  }));
  // "No" shows the cat and disappears, so only the two YES buttons are left
  $("#sayNo").addEventListener("click", () => {
    $("#sticker").hidden = false;
    $("#sayNo").hidden = true;
    $("#yes").textContent = "";
  });
  $$('[data-complete="11"]').forEach(b => b.addEventListener("click", () => ($("#sticker").hidden = true)));
  $("#reset").addEventListener("click", () => $("#confirm").showModal());
  $("#no").addEventListener("click", () => $("#confirm").close());
  $("#doReset").addEventListener("click", () => {
    store.remove(KEY);
    $$("[data-upload]").forEach(el => store.remove(KEY + el.dataset.upload));
    state = fresh();
    history.replaceState(null, "", "#page-1");
    location.reload();
  });
  window.addEventListener("hashchange", () => {
    const m = location.hash.match(/^#page-([1-9]|1[0-2])$/);
    show(m ? +m[1] - 1 : state.page);
    history.replaceState(null, "", "#page-" + (state.page + 1));
  });

  /* ---------- Photo upload (resized, saved in this browser only) ---------- */
  $$("[data-upload]").forEach(input => {
    const name = input.dataset.upload;
    const img = $(`[data-photo="${name}"]`);
    const saved = store.get(KEY + name);
    if (saved) img.src = saved;
    input.addEventListener("change", async () => {
      try {
        const bmp = await createImageBitmap(input.files[0]);
        const k = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
        const c = document.createElement("canvas");
        c.width = bmp.width * k; c.height = bmp.height * k;
        c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
        img.src = c.toDataURL("image/jpeg", 0.8);
        if (!store.set(KEY + name, img.src)) toast("Photo shown, but storage is full so it won't be saved.");
      } catch { toast("That file couldn't be opened. Try a JPG or PNG."); }
    });
  });

  /* ---------- Background music ----------
     Put your song in a "music" folder and write its path here, e.g. "music/song.mp3" */
  const MUSIC = "music/song.mp3"; // already cut to 1:58-2:25
  if (MUSIC) {
    const song = new Audio(MUSIC);
    song.loop = true;
    // Browsers only allow sound after a tap, so it starts on her first tap
    document.addEventListener("click", () => song.play().catch(() => {}), { once: true });
    $("#music").hidden = false;
    $("#music").addEventListener("click", () => (song.paused ? song.play().catch(() => {}) : song.pause()));
  }

  /* ---------- Countdown ---------- */
  function tick() {
    const s = Math.max(0, Math.floor((NEW_YEAR - Date.now()) / 1000));
    const parts = { days: s / 86400, hours: s / 3600 % 24, minutes: s / 60 % 60, seconds: s % 60 };
    for (const [id, v] of Object.entries(parts)) $("#" + id).textContent = String(Math.floor(v)).padStart(2, "0");
    if (!s) $("#newYear").textContent = "Happy New Year, Bubu! 🎆❤️";
  }

  /* ---------- Decorations ---------- */
  function sparkle(symbol, size, floating) {
    const el = document.createElement("i");
    el.textContent = symbol;
    if (floating) el.className = "float";
    else el.style.top = Math.random() * 100 + "%";
    el.style.left = Math.random() * 100 + "%";
    el.style.fontSize = size * (0.5 + Math.random()) + "px";
    el.style.animationDelay = Math.random() * 6 + "s";
    $("#sky").append(el);
    return el;
  }
  function burst() {
    for (let i = 0; i < 25; i++) { const h = sparkle("♥", 22, true); setTimeout(() => h.remove(), 18000); }
  }
  for (let i = 0; i < 110; i++) sparkle("•", 9);
  for (let i = 0; i < 14; i++) sparkle(i % 2 ? "♥" : "·", 18, true);
  tick();
  setInterval(tick, 1000);
  const start = location.hash.match(/^#page-([1-9]|1[0-2])$/);
  show(start ? +start[1] - 1 : state.page);
})();
