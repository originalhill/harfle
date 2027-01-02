// Gezegen Harfle: harf çarkından kelime kurup çapraz bulmacayı doldurma.
(() => {
  const LEVELS = window.GEZEGEN_BOLUMLER, MAP = window.GEZEGEN_HARITA, CITIES = T("gezegen.sehirler");
  const HINTS = 3;                                  // her durakta ücretsiz ipucu
  const STORE = "harfle-beta:gezegen";              // asıl siteye taşınırken "harfle:gezegen" olacak
  const $ = id => document.getElementById(id);
  const upper = s => s.toLocaleUpperCase("tr-TR");
  const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* gizli sekme vb. */ } };
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

  const settings = read("harfle-beta:settings", {});
  document.documentElement.classList.toggle("dark", settings.dark ?? matchMedia("(prefers-color-scheme: dark)").matches);

  let save = read(STORE, {});                       // { bölüm no: { found: [], hints: [], used, extra: [], done } }
  const progress = i => save[i] ||= { found: [], hints: [], used: 0, extra: [], done: false };
  const persist = () => write(STORE, save);
  const current = () => { const i = LEVELS.findIndex((_, n) => !save[n]?.done); return i < 0 ? LEVELS.length - 1 : i; };

  // ---------- Ses ----------
  let audio;
  function beep(freq, time = .08, delay = 0) {
    if (settings.sound === false) return;
    try {
      audio ||= new AudioContext();
      const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + delay;
      o.frequency.value = freq; g.gain.setValueAtTime(.08, at); g.gain.exponentialRampToValueAtTime(.001, at + time);
      o.connect(g).connect(audio.destination); o.start(at); o.stop(at + time);
    } catch { /* ses yoksa sessiz devam */ }
  }

  let toastTimer;
  function toast(text) {
    const box = $("toast");
    box.textContent = text; box.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove("show"), 1400);
  }

  // ---------- Harita ----------
  function renderMap() {
    const now = current(), all = LEVELS.every((_, i) => save[i]?.done);
    const line = pts => pts.map(p => p.join(",")).join(" ");
    $("map").innerHTML = `<svg viewBox="0 0 ${MAP.w} ${MAP.h}" width="${MAP.w}" height="${MAP.h}" aria-hidden="true">
      ${MAP.ulkeler.map(d => `<path class="land" d="${d}"/>`).join("")}
      <polyline class="route" points="${line(MAP.sehirler)}"/>
      <polyline class="route walked" points="${line(MAP.sehirler.slice(0, (all ? LEVELS.length : now + 1)))}"/></svg>`;
    MAP.sehirler.slice(0, LEVELS.length).forEach(([x, y], i) => {
      const done = save[i]?.done, open = done || i === now;
      const stop = el("button", { type: "button", className: "stop" + (done ? " done" : i === now ? " now" : ""), textContent: done ? "✓" : open ? i + 1 : "🔒" },
        el("span", { textContent: CITIES[i] }));
      stop.style.left = x + "px"; stop.style.top = y + "px";
      stop.setAttribute("aria-label", T("gezegen.bolum", { no: i + 1, sehir: CITIES[i] }));
      stop.onclick = () => open ? openLevel(i) : toast(T("gezegen.kilitli"));
      $("map").append(stop);
    });
    $("go").textContent = all ? T("gezegen.bitti") : T("gezegen.oyna", { sehir: CITIES[now] });
    $("go").onclick = () => openLevel(now);
  }
  function centerMap() {
    const box = $("map-scroll"), [x, y] = MAP.sehirler[current()];
    box.scrollTo(x - box.clientWidth / 2, y - box.clientHeight / 2);
  }
  function showMap() {
    level = null;
    $("play").hidden = true; $("map-view").hidden = false;
    $("title").textContent = T("gezegen.baslik");
    $("back").textContent = T("gezegen.geri");
    renderMap(); centerMap();
  }

  // ---------- Bulmaca ----------
  let level = null, index = 0, letters = [], picked = [], dragging = false, moved = false;

  const cellsOf = ([word, x, y, dir]) => [...word].map((ch, i) => ({ key: dir === "a" ? `${x + i},${y}` : `${x},${y + i}`, ch, x: dir === "a" ? x + i : x, y: dir === "a" ? y : y + i }));
  // Açık kareler: bulunan kelimeler + ipuçları
  const openCells = () => {
    const p = progress(index);
    return new Set([...p.hints, ...level.words.filter(w => p.found.includes(w[0])).flatMap(w => cellsOf(w).map(c => c.key))]);
  };

  function openLevel(i) {
    if (!level) history.pushState({ level: i }, "");
    index = i; level = LEVELS[i]; letters = [...level.letters]; picked = [];
    $("map-view").hidden = true; $("play").hidden = false;
    $("title").textContent = T("gezegen.bolum", { no: i + 1, sehir: CITIES[i] });
    $("back").textContent = T("gezegen.harita");
    renderBoard(); renderWheel(); showWord();
  }

  function renderBoard(fresh = []) {
    const open = openCells(), p = progress(index), cells = new Map();
    level.words.forEach(w => cellsOf(w).forEach(c => cells.set(c.key, c)));
    $("cross").style.setProperty("--w", level.w);
    $("cross").style.setProperty("--h", level.h);
    $("cross").replaceChildren(...[...cells.values()].map(c => {
      const shown = open.has(c.key);
      const full = shown && level.words.some(w => p.found.includes(w[0]) && cellsOf(w).some(k => k.key === c.key));
      const node = el("div", { className: "cell" + (full ? " full" : shown ? " hinted" : ""), textContent: shown ? upper(c.ch) : "" });
      node.style.gridColumn = c.x + 1; node.style.gridRow = c.y + 1;
      const order = fresh.indexOf(c.key);
      node.style.animation = order < 0 ? "none" : `flipin .35s ease-out ${order * 70}ms backwards`;
      return node;
    }));
    const left = HINTS - p.used;
    $("hint").textContent = T("gezegen.ipucu", { sayi: left });
    $("hint").setAttribute("aria-label", T("gezegen.ipucuEtiket", { sayi: left }));
    $("extra").textContent = p.extra.length ? T("gezegen.ekstra", { sayi: p.extra.length }) : "";
  }

  const spot = i => {                               // çarktaki i. harfin yeri (yüzde)
    const a = i / letters.length * 2 * Math.PI - Math.PI / 2;
    return [50 + 36 * Math.cos(a), 50 + 36 * Math.sin(a)];
  };
  let buttons = [];                                 // harf sırasına göre (karıştırınca yerleri değişir)
  let order = [];                                   // order[i] = i. harfin çarktaki yeri
  function renderWheel() {
    $("wheel").querySelectorAll(".letter").forEach(n => n.remove());
    order = letters.map((_, i) => i);
    buttons = letters.map(ch => el("div", { className: "letter", textContent: upper(ch) }));
    place();
    $("wheel").append(...buttons);
  }
  function place() {
    buttons.forEach((b, i) => { const [x, y] = spot(order[i]); b.style.left = x + "%"; b.style.top = y + "%"; });
  }

  function showWord(pointer) {
    buttons.forEach((b, i) => b.classList.toggle("on", picked.includes(i)));
    $("word").textContent = picked.map(i => upper(letters[i])).join("");
    const pts = picked.map(i => spot(order[i]));
    if (pointer && pts.length) pts.push(pointer);
    $("trail").setAttribute("points", pts.map(p => p.join(",")).join(" "));
  }

  // Parmağın altındaki harf
  // Kayarken daha dar alan: 8 harfli çarkta yoldaki komşu harf yanlışlıkla seçilmesin
  function letterAt(e, reach = 11) {
    const r = $("wheel").getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
    const i = order.findIndex(pos => { const [a, b] = spot(pos); return Math.hypot(a - x, b - y) < reach; });
    return { i, point: [x, y] };
  }
  function pick(i) {
    if (i < 0) return;
    if (picked.length > 1 && picked[picked.length - 2] === i) { picked.pop(); moved = true; }      // geri kaydırınca sil
    else if (!picked.includes(i)) { picked.push(i); beep(320 + picked.length * 60); }
  }
  // Kaydırarak ya da harflere tek tek dokunup sonda ilk harfe yeniden dokunarak / boşluğa dokunarak yazılır
  $("wheel").addEventListener("pointerdown", e => {
    e.preventDefault();
    const { i, point } = letterAt(e);
    if (picked.length && (i < 0 || picked.includes(i))) return submit();
    if (i < 0) return;
    dragging = true; moved = false;
    try { $("wheel").setPointerCapture(e.pointerId); } catch { /* desteklenmiyorsa olsun */ }
    pick(i); showWord(point);
  });
  $("wheel").addEventListener("pointermove", e => {
    if (!dragging) return;
    const { i, point } = letterAt(e, 8.5), before = picked.length;
    pick(i);
    if (picked.length !== before) moved = true;
    showWord(point);
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    if (moved) submit(); else showWord();
  };
  $("wheel").addEventListener("pointerup", release);
  $("wheel").addEventListener("pointercancel", () => { dragging = false; picked = []; showWord(); });

  function submit() {
    const word = picked.map(i => letters[i]).join("");
    picked = []; dragging = false;
    const p = progress(index), hit = level.words.find(w => w[0] === word);
    const done = () => showWord();
    if (word.length < 3) return done();
    if (hit && !p.found.includes(word)) {
      const before = openCells();
      p.found.push(word); persist();
      done();
      renderBoard(cellsOf(hit).map(c => c.key).filter(k => !before.has(k)));
      [520, 660, 880].forEach((f, i) => beep(f, .15, i * .08));
      check();
    } else if (hit || p.extra.includes(word)) { done(); toast(T("gezegen.zatenBulundu")); }
    else if (level.bonus.split(" ").includes(word)) {
      p.extra.push(word); persist(); done(); renderBoard();
      toast(T("gezegen.ekstraBulundu")); beep(760, .2);
    } else {
      showWord();
      $("word").textContent = upper(word);
      $("word").classList.add("shake"); beep(140, .25);
      setTimeout(() => { $("word").classList.remove("shake"); if (!picked.length) $("word").textContent = ""; }, 450);
    }
  }

  // Bütün kareler açıldıysa durak biter (ipucuyla tamamlanan kelimeler de sayılır)
  function check() {
    const p = progress(index), open = openCells();
    const complete = level.words.filter(w => cellsOf(w).every(c => open.has(c.key)));
    complete.forEach(w => { if (!p.found.includes(w[0])) p.found.push(w[0]); });
    if (complete.length) renderBoardIfNeeded(complete);
    persist();
    if (complete.length < level.words.length || p.done) return;
    p.done = true; persist();
    const i = index;
    setTimeout(() => {
      $("won-title").textContent = T("gezegen.kazandin", { sehir: CITIES[i] });
      $("won-next").textContent = i + 1 < LEVELS.length ? T("gezegen.siradaki", { sehir: CITIES[i + 1] }) : T("gezegen.bitti");
      $("won").showModal();
      confetti();
      [523, 659, 784, 1047].forEach((f, n) => beep(f, .25, n * .13));
    }, 900);
  }
  function renderBoardIfNeeded(complete) {
    const filled = $("cross").querySelectorAll(".full").length;
    if (filled < new Set(complete.flatMap(w => cellsOf(w).map(c => c.key))).size) renderBoard();
  }

  $("shuffle").addEventListener("click", () => {
    const old = order.join();
    do order.sort(() => Math.random() - .5); while (order.join() === old);
    picked = []; place(); showWord();
  });

  $("hint").addEventListener("click", () => {
    const p = progress(index), open = openCells();
    const hidden = [...new Set(level.words.flatMap(w => cellsOf(w).map(c => c.key)))].filter(k => !open.has(k));
    if (!hidden.length) return;
    if (p.used >= HINTS) return toast(T("gezegen.ipucuBitti"));
    const key = hidden[Math.random() * hidden.length | 0];
    p.used++; p.hints.push(key); persist();
    renderBoard([key]); check();
  });

  function confetti() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = $("confetti"), x = c.getContext("2d");
    c.width = innerWidth; c.height = innerHeight;
    const colors = ["#2e7d32", "#f59e0b", "#2f3a4a", "#c6392f", "#4c8dff"];
    const bits = Array.from({ length: 140 }, () => ({ x: c.width / 2, y: c.height / 3, vx: (Math.random() - .5) * 14, vy: -Math.random() * 12 - 2, s: Math.random() * 7 + 4, color: colors[Math.random() * colors.length | 0] }));
    let frame = 0;
    (function tick() {
      x.clearRect(0, 0, c.width, c.height);
      if (++frame > 130) return;
      for (const b of bits) { b.x += b.vx; b.y += b.vy; b.vy += .35; b.vx *= .98; x.fillStyle = b.color; x.fillRect(b.x, b.y, b.s, b.s / 2); }
      requestAnimationFrame(tick);
    })();
  }

  $("won").addEventListener("cancel", e => e.preventDefault());
  $("won-ok").addEventListener("click", () => { $("won").close(); history.back(); });
  $("back").addEventListener("click", e => { if (level) { e.preventDefault(); history.back(); } });
  addEventListener("popstate", () => { $("won").close(); showMap(); });
  history.replaceState(null, "");
  showMap();
})();
