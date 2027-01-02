// Gezegen Harfle: harf çarkından kelime kurup çapraz bulmacayı doldurma.
(() => {
  const LEVELS = window.GEZEGEN_BOLUMLER, MAP = window.GEZEGEN_HARITA, CITIES = T("gezegen.sehirler");
  const HINTS = 3;                                  // her bölümde ücretsiz ipucu
  const PER_CITY = 10;
  const OPEN = Math.ceil(LEVELS.length / PER_CITY);  // bölümü hazır olan şehir sayısı
  const STORE = "harfle-beta:gezegen2";             // asıl siteye taşınırken "harfle:gezegen" olacak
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
  const doneIn = c => LEVELS.slice(c * PER_CITY, (c + 1) * PER_CITY).filter((_, n) => save[c * PER_CITY + n]?.done).length;
  const label = i => T("gezegen.bolum", { sehir: CITIES[i / PER_CITY | 0], no: i % PER_CITY + 1, toplam: PER_CITY });
  const allDone = () => LEVELS.every((_, i) => save[i]?.done);
  const box = () => $("map-scroll");
  let zoom = 1, view = null;                        // view: haritada bakılan nokta (dönünce aynı yerde kal)

  // Harita ekranı her zaman doldurur, daha fazla küçülmez
  const minZoom = () => Math.max(box().clientWidth / MAP.w, box().clientHeight / MAP.h);

  function renderMap() {
    const now = current() / PER_CITY | 0, all = allDone();
    const line = pts => pts.map(p => p.join(",")).join(" ");
    $("map").innerHTML = `<svg viewBox="0 0 ${MAP.w} ${MAP.h}" aria-hidden="true">
      <path class="land" d="${MAP.kara}"/>
      <polyline class="route" points="${line(MAP.sehirler)}"/>
      <polyline class="route walked" points="${line(MAP.sehirler.slice(0, now + 1))}"/></svg>`;
    MAP.sehirler.forEach((_, c) => {
      const ready = c < OPEN, done = ready && doneIn(c) === PER_CITY, here = ready && c === now && !done;
      const stop = el("button", { type: "button", className: "stop" + (done ? " done" : here ? " now" : ""), textContent: done ? "✓" : ready && c <= now ? `${doneIn(c)}/${PER_CITY}` : "🔒" },
        el("span", { textContent: CITIES[c] }));
      stop.setAttribute("aria-label", CITIES[c]);
      stop.onclick = () => !ready ? toast(T("gezegen.yakinda")) : c <= now ? openCity(c) : toast(T("gezegen.kilitli"));
      $("map").append(stop);
    });
    applyZoom();
    $("go").textContent = all ? T("gezegen.bitti") : T("gezegen.oyna", { sehir: CITIES[now], no: current() % PER_CITY + 1 });
    $("go").onclick = () => all ? openCity(OPEN - 1) : openLevel(current());
  }

  function applyZoom() {
    $("map").style.width = MAP.w * zoom + "px";
    $("map").style.height = MAP.h * zoom + "px";
    $("map").classList.toggle("far", zoom < .7);
    $("map").querySelectorAll(".stop").forEach((stop, c) => {
      stop.style.left = MAP.sehirler[c][0] * zoom + "px";
      stop.style.top = MAP.sehirler[c][1] * zoom + "px";
    });
  }
  const centerOn = ([x, y]) => box().scrollTo(x * zoom - box().clientWidth / 2, y * zoom - box().clientHeight / 2);
  const middle = () => [(box().scrollLeft + box().clientWidth / 2) / zoom, (box().scrollTop + box().clientHeight / 2) / zoom];
  function setZoom(next) {
    const at = middle();
    zoom = Math.min(2, Math.max(minZoom(), next));
    applyZoom(); centerOn(at);
  }
  $("zoom-in").addEventListener("click", () => setZoom(zoom * 1.5));
  $("zoom-out").addEventListener("click", () => setZoom(zoom / 1.5));
  addEventListener("resize", () => { if (!level) setZoom(zoom); });

  // Bilgisayarda haritayı fareyle tutup sürükle (telefonda parmakla zaten kayar)
  let grab = null;
  $("map-scroll").addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" || e.button || e.target.closest("button")) return;
    grab = { x: e.clientX + box().scrollLeft, y: e.clientY + box().scrollTop };
    box().classList.add("grabbing");
  });
  addEventListener("pointermove", e => { if (grab) box().scrollTo(grab.x - e.clientX, grab.y - e.clientY); });
  addEventListener("pointerup", () => { grab = null; box().classList.remove("grabbing"); });

  function showMap() {
    level = null;
    $("play").hidden = true; $("map-view").hidden = false;
    $("title").textContent = T("gezegen.baslik");
    $("back").textContent = T("gezegen.geri");
    renderMap();
    zoom = Math.max(zoom, minZoom()); applyZoom();
    centerOn(view || MAP.sehirler[current() / PER_CITY | 0]);
  }

  // Şehrin 10 bölümü
  function openCity(c) {
    const now = current();
    $("city-title").textContent = CITIES[c];
    $("city-levels").replaceChildren(...LEVELS.slice(c * PER_CITY, (c + 1) * PER_CITY).map((_, n) => {
      const i = c * PER_CITY + n, done = save[i]?.done, open = done || i === now;
      const button = el("button", { type: "button", disabled: !open, className: done ? "done" : open ? "now" : "", textContent: open ? n + 1 : "🔒" });
      button.setAttribute("aria-label", label(i));
      button.onclick = () => { $("city").close(); openLevel(i); };
      return button;
    }));
    $("city").showModal();
  }
  $("city").addEventListener("click", e => { if (e.target === $("city")) $("city").close(); });

  // ---------- Bulmaca ----------
  let level = null, index = 0, letters = [], picked = [], dragging = false, moved = false;

  const cellsOf = ([word, x, y, dir]) => [...word].map((ch, i) => ({ key: dir === "a" ? `${x + i},${y}` : `${x},${y + i}`, ch, x: dir === "a" ? x + i : x, y: dir === "a" ? y : y + i }));
  // Açık kareler: bulunan kelimeler + ipuçları
  const openCells = () => {
    const p = progress(index);
    return new Set([...p.hints, ...level.words.filter(w => p.found.includes(w[0])).flatMap(w => cellsOf(w).map(c => c.key))]);
  };

  function openLevel(i) {
    if (!level) { view = middle(); history.pushState({ level: i }, ""); }
    index = i; level = LEVELS[i]; letters = [...level.letters]; picked = [];
    $("map-view").hidden = true; $("play").hidden = false;
    $("title").textContent = label(i);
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
      if (level !== LEVELS[i]) return;
      const city = i / PER_CITY | 0, cityDone = doneIn(city) === PER_CITY;
      $("won-title").textContent = cityDone ? T("gezegen.sehirBitti", { sehir: CITIES[city] }) : T("gezegen.kazandin");
      $("won-next").textContent = !cityDone ? label(i) : i + 1 < LEVELS.length ? T("gezegen.siradaki", { sehir: CITIES[city + 1] }) : T("gezegen.bitti");
      $("won-next-level").hidden = i + 1 >= LEVELS.length;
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
  $("won-ok").addEventListener("click", () => { $("won").close(); view = null; history.back(); });
  $("won-next-level").addEventListener("click", () => { $("won").close(); openLevel(index + 1); });
  $("back").addEventListener("click", e => { if (level) { e.preventDefault(); history.back(); } });
  addEventListener("popstate", () => { $("won").close(); $("city").close(); showMap(); });
  history.replaceState(null, "");
  showMap();
})();
