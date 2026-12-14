/* Needs data.js (SLIDES, LISTS, LOOKS, STATS, ...) and sound.js (SFX) loaded first */
const $ = s => document.querySelector(s);
const app = $("#app");
const HUES = [330, 20, 200, 280, 50];
const fmt = v => typeof v === "number" ? v.toLocaleString("en-US") : v;

/* ---------- text: fills {placeholders} from STATS ---------- */
function tpl(str) {
  return str.replace(/\{(?:(count|big|live):)?(\w+)\}/g, (m, mode, key) => {
    const v = STATS[key];
    if (v === undefined) return m;
    if (mode) return `<span class="${mode === "big" ? "big" : "num"}" data-n="${v}"${mode === "live" ? " data-live" : ""}>0</span>`;
    return fmt(v);
  });
}

/* ---------- cover art: your image, or an auto gradient ---------- */
function art(img, hue, cls) {
  if (img) return `<img class="${cls}" src="${img}" alt="">`;
  return `<div class="${cls}" style="background:conic-gradient(from ${hue}deg at 30% 70%,hsl(${hue} 80% 55%),hsl(${hue + 60} 90% 35%),hsl(${hue + 140} 70% 60%),hsl(${hue} 80% 55%))"></div>`;
}

/* ---------- animated backgrounds ---------- */
function layers(cls, n, c, pos) {
  let r = "";
  for (let i = 0; i < n; i++) r += `<i style="--i:${i}"></i>`;
  return `<div class="${cls} ${pos || ""}" style="--a:${c[0]};--b:${c[2] || c[1]}">${r}</div>`;
}
function ribbon(h) {
  let r = "";
  for (let i = 0; i < 30; i++) r += `<i style="--i:${i}"></i>`;
  return `<div class="rib" style="--h:${h}"><div>${r}</div></div>`;
}
function aurora(c) {
  let r = "<em></em>";
  for (let i = 0; i < 40; i++)
    r += `<u style="left:${Math.random() * 100}%;top:${Math.random() * 70}%;animation-delay:${-Math.random() * 3}s"></u>`;
  return `<div class="aur" style="--a:${c[0]};--b:${c[1]}">${r}</div>`;
}
/* three columns of random numbers scrolling forever (middle one goes the other way) */
function reel(c) {
  const speeds = [9, 12, 7];
  return `<div class="reel" style="--a:${c[0]};--b:${c[1]}">` + speeds.map(sp => {
    let one = "";
    for (let i = 0; i < 10; i++) one += `<b>${Math.floor(Math.random() * 900 + 12)}</b>`;
    return `<div style="--t:${sp}s">${one}${one}</div>`;   // list twice = seamless loop
  }).join("") + `</div>`;
}
const EFFECTS = {
  fan:  (c, s) => { const p = s.fxPos || "tb";
                    return (p.includes("t") ? layers("st", 12, c, "t") : "") + (p.includes("b") ? layers("st", 12, c, "b") : ""); },
  rib:  (c, s) => ribbon(s.hue ?? 320),
  aur:  c => aurora(c),
  orb:  c => layers("orb", 14, c, "t") + layers("orb", 14, c, "b"),
  tri:  c => layers("tri", 10, c, "t") + layers("tri", 10, c, "b"),
  bars: c => layers("bars", 24, [c[0], c[1]]),
  wav:  c => `<div class="wav" style="--a:${c[0]};--b:${c[1]}"></div>`,
  reel: c => reel(c)
};

/* ---------- slide content ---------- */
function listHTML(items) {
  return `<ol class="list rise">` + items.map((it, i) =>
    `<li><b>${i + 1}</b>${it.text !== undefined ? "" : art(it.img, HUES[i % 5], "art")}<span>${it.text ?? it.title}${it.artist ? `<small>${it.artist}</small>` : ""}</span></li>`
  ).join("") + `</ol>`;
}
function content(s) {
  let h = "";
  if (s.cover) h += art(s.cover.img, s.cover.hue ?? 330, "cover rise");
  const tag = s.hero ? "h1" : "h2";
  h += `<${tag} class="rise">${tpl(s.title)}</${tag}>`;
  if (s.sub) h += `<p class="rise">${tpl(s.sub)}</p>`;
  if (s.list) h += listHTML(LISTS[s.list]);
  if (s.stats) h += `<div class="stats rise">` + s.stats.map(x =>
    `<div class="stat">${tpl(x.n)}${x.label}</div>`).join("") + `</div>`;
  if (s.button) h += `<button class="rise" data-replay>${s.button}</button>`;
  if (s.hint) h += `<span class="hint">${s.hint}</span>`;
  return h;
}

/* ---------- build the page ---------- */
app.innerHTML = SLIDES.map(s => {
  const L = LOOKS[s.look], c = s.colors || L.colors;
  return `<section class="${s.low ? "low" : ""}" style="background:${L.bg};color:${L.ink || "#fff"}">${EFFECTS[s.fx](c, s)}${content(s)}</section>`;
}).join("");

/* ---------- story bars at the top ---------- */
const progress = $("#progress");
progress.innerHTML = SLIDES.map(s =>
  `<span style="--dur:${s.duration || SLIDE_DURATION}ms"><i></i></span>`
).join("");

/* ---------- mute button ---------- */
const muteBtn = $("#mute");
muteBtn.textContent = SFX.isOn() ? "🔊" : "🔇";
muteBtn.addEventListener("click", () => {
  muteBtn.textContent = SFX.toggle() ? "🔊" : "🔇";
});

/* ---------- count-up numbers (and live ticking ones) ---------- */
function count(el) {
  const t = +el.dataset.n, t0 = performance.now();
  (function f(now) {
    const k = Math.min(1, (now - t0) / 1400);
    el.textContent = fmt(Math.round(t * (1 - Math.pow(1 - k, 3))));
    if (k >= 1) el.v = t;                       // finished: live numbers can now tick
    if (k < 1 && el.done) requestAnimationFrame(f);
  })(t0);
}
function resetNums(nums) {
  nums.forEach(el => { el.done = 0; el.v = undefined; el.textContent = "0"; });
}
/* every second, +1 on {live:...} numbers of the slide being shown (not while paused) */
setInterval(() => {
  if (document.body.classList.contains("hold")) return;
  document.querySelectorAll("[data-live]").forEach(el => {
    if (el.v !== undefined && el.closest("section").classList.contains("on")) {
      el.v++;
      el.textContent = fmt(el.v);
      SFX.tick();
    }
  });
}, 1000);

/* ---------- story bar + navigation logic ---------- */
const secs = [...app.children], bars = [...progress.children];
let cur = 0;    // slide currently shown
let dest = 0;   // slide we are heading to (so fast taps stack up correctly)

/* ---------- fit ANY screen: scale the 390px stage to the window ---------- */
const stage = $("#stage");
const DESIGN_W = 390;   // width the design was made for
const DESIGN_H = 700;   // smallest height the design needs
const MAX_ZOOM = 1.5;   // don't blow up too much on huge monitors
function fit() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const k = Math.min(vw / DESIGN_W, vh / DESIGN_H, MAX_ZOOM);
  stage.style.setProperty("--k", k);
  stage.style.height = (vh / k) + "px";       // fills the full height of the screen
  requestAnimationFrame(() => secs[cur].scrollIntoView({ block: "start" }));  // stay on the same slide
}
fit();
addEventListener("resize", fit);
addEventListener("orientationchange", fit);
if (window.visualViewport) visualViewport.addEventListener("resize", fit);   // phone address bar hiding/showing

/* fill finished bars, restart the current one, clear the rest */
function setActive(n) {
  cur = dest = n;
  bars.forEach((b, i) => {
    b.classList.remove("run", "done");
    if (i < n) b.classList.add("done");
  });
  void bars[n].offsetWidth;        // forces the bar to restart from empty
  bars[n].classList.add("run");
}

/* scroll to a slide */
function go(n) {
  if (n < 0 || n > secs.length - 1) return;
  dest = n;
  secs[n].scrollIntoView({ behavior: "smooth" });
}

/* sound for a slide (uses the slide's fx, or its own  sfx  field) */
function playSound(n, hasNums) {
  const s = SLIDES[n];
  SFX.slide(s.sfx || s.fx, hasNums);
}

/* first tap/key: create the audio engine, then start the sound of the slide already on screen */
function unlockSound() {
  const first = !SFX.ready();
  SFX.unlock();
  if (first && SFX.ready()) playSound(cur, secs[cur].querySelectorAll("[data-n]").length > 0);
}

/* replay the slide you're on (used when tapping "previous" on slide 1) */
function restart() {
  const s = secs[cur], nums = s.querySelectorAll("[data-n]");
  s.classList.remove("on");
  resetNums(nums);
  void s.offsetWidth;
  s.classList.add("on");
  nums.forEach(el => { el.done = 1; count(el); });
  setActive(cur);
  playSound(cur, nums.length > 0);
}

/* when a bar finishes filling, go to the next slide */
progress.addEventListener("animationend", () => go(cur + 1));

/* ---------- tap left / right  +  HOLD to pause (like Instagram) ---------- */
const HOLD_MS = 250;      // press longer than this = hold (pause)
const TAP_MOVE = 10;      // moving more than this (px) = a swipe, not a tap
const LEFT_ZONE = 0.33;   // left 33% = previous, the rest = next
let down = null, holdTimer = null, held = false;

/* pause or resume EVERYTHING: story bar, animations, sound, live seconds */
function hold(on) {
  document.body.classList.toggle("hold", on);
  progress.classList.toggle("paused", on);
  on ? SFX.pause() : SFX.resume();
}

app.addEventListener("pointerdown", e => {
  unlockSound();                                  // first tap turns the sound on
  if (e.target.closest("button")) return;         // buttons do their own thing
  down = { x: e.clientX, y: e.clientY, moved: false };
  held = false;
  clearTimeout(holdTimer);
  holdTimer = setTimeout(() => { held = true; hold(true); }, HOLD_MS);
});

app.addEventListener("pointermove", e => {
  if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > TAP_MOVE) {
    down.moved = true;
    if (!held) clearTimeout(holdTimer);           // it's a swipe, don't pause
  }
});

function release(e, cancelled) {
  clearTimeout(holdTimer);
  const d = down; down = null;
  if (held) { held = false; hold(false); return; }   // let go after a hold = resume
  if (cancelled || !d || d.moved) return;
  if (e.target.closest && e.target.closest("button")) return;
  const r = app.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  if (x < LEFT_ZONE) { dest === 0 ? restart() : go(dest - 1); }
  else go(dest + 1);
}
addEventListener("pointerup", e => release(e, false));
addEventListener("pointercancel", e => release(e, true));

/* no long-press menu on phones */
app.addEventListener("contextmenu", e => e.preventDefault());

/* pause when the tab is hidden */
document.addEventListener("visibilitychange", () => hold(document.hidden));

/* ---------- play when visible, RESET when you leave ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  const nums = e.target.querySelectorAll("[data-n]");
  if (e.isIntersecting) {
    const n = secs.indexOf(e.target);
    e.target.classList.add("on");               // restarts every animation
    setActive(n);                               // restarts the story bar
    playSound(n, nums.length > 0);              // sound for this slide
    nums.forEach(el => { if (!el.done) { el.done = 1; count(el); } });
  } else {
    e.target.classList.remove("on");            // resets it for next time
    resetNums(nums);
  }
}), { root: app, threshold: .6 });
secs.forEach(s => io.observe(s));

/* ---------- replay button ---------- */
app.addEventListener("click", e => {
  if (e.target.closest("[data-replay]")) go(0);
});

/* ---------- keyboard (for computers): ← previous, → or space next ---------- */
addEventListener("keydown", e => {
  unlockSound();
  if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); go(dest + 1); }
  if (e.key === "ArrowLeft") { dest === 0 ? restart() : go(dest - 1); }
});