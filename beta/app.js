"use strict";
(() => {
  const CFG = window.HARFLE_CONFIG;
  const ANSWERS = window.HARFLE_ANSWERS;
  const ANSWERS6 = window.HARFLE_ANSWERS6;
  const ANSWERS7 = window.HARFLE_ANSWERS7;
  const VALID = new Set([...window.HARFLE_VALID, ...window.HARFLE_VALID6, ...window.HARFLE_VALID7]);
  const T = window.T;
  const ROWS = [["Q","W","E","R","T","Y","U","I","O","P","Ğ","Ü"], ["A","S","D","F","G","H","J","K","L","Ş","İ"], ["Z","X","C","V","B","N","M","Ö","Ç","DEL"]];
  const LETTERS = "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ";
  const UNUSED = "QWX";                        // Türk alfabesinde yok: basılınca uyarı verir
  const RANK = { absent: 1, present: 2, correct: 3 };
  const NAMES = { correct: T("oyun.renkDogru"), present: T("oyun.renkYanlisYer"), absent: T("oyun.renkYok") };
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const $ = id => document.getElementById(id);
  const lower = s => s.toLocaleLowerCase("tr-TR");
  const upper = s => s.toLocaleUpperCase("tr-TR");
  const sleep = ms => new Promise(r => setTimeout(r, reduceMotion ? 0 : ms));
  const el = (tag, props = {}, ...kids) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids);
    return node;
  };

  // Metindeki 🪙 yerine kendi altın paramızı çizer (iPhone bu emojiyi gümüş gösteriyor).
  const coins = text => String(text).split("🪙").flatMap((part, i) =>
    i ? [el("em", { className: "coin", role: "img", ariaLabel: T("genel.altin") }), part] : [part]);

  // ---------- Tarih (İstanbul) ----------
  const dateFmt = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit" });
  const todayNumber = () => Math.round((Date.parse(dateFmt.format(new Date())) - Date.parse(CFG.START_DATE)) / 864e5) + 1;
  const DAY = todayNumber();
  // Takvim (supabase.sql içindeki harfle_length ile AYNI olmalı):
  // SIX_DAY'den itibaren günler sırayla 6 ve 5 harfli. SEVEN_DAY'den itibaren pazarlar 7 harfli;
  // diğer günlerde pazartesi-çarşamba-cuma 6, salı-perşembe-cumartesi 5 harfli.
  const dayNo = date => Math.round((Date.parse(date) - Date.parse(CFG.START_DATE)) / 864e5) + 1;
  const SIX_DAY = dayNo(CFG.SIX_START), SEVEN_DAY = dayNo(CFG.SEVEN_START);
  const lengthOf = d => {
    if (d >= SEVEN_DAY) {
      const weekday = new Date(Date.parse(CFG.START_DATE) + (d - 1) * 864e5).getUTCDay();   // 0 = pazar
      return weekday === 0 ? 7 : weekday % 2 ? 6 : 5;
    }
    return d >= SIX_DAY && (d - SIX_DAY) % 2 === 0 ? 6 : 5;
  };
  // Her liste kaldığı yerden devam eder: sıradaki kelime = daha önceki aynı uzunluktaki gün sayısı
  const answerFor = d => {
    const length = lengthOf(d), list = { 5: ANSWERS, 6: ANSWERS6, 7: ANSWERS7 }[length];
    let i = 0;
    for (let k = 1; k < d; k++) if (lengthOf(k) === length) i++;
    return list[list.length - 1 - (i % list.length)];   // beta: asıl oyunun cevabını ele vermesin
  };
  const dateOf = (d, options = { day: "2-digit", month: "2-digit", year: "numeric" }) =>
    new Date(Date.parse(CFG.START_DATE) + (d - 1) * 864e5).toLocaleDateString("tr-TR", { timeZone: "UTC", ...options });
  let day = DAY, answer = answerFor(DAY);       // ekrandaki bulmaca (arşivde geçmiş bir gün)
  let moved = false;                            // oyuncu sayfada bir şey yaptı mı

  // ---------- Yerel kayıt ----------
  const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* gizli sekme vb. */ } };

  let user = null, nickname = null, db = null;
  const storeKey = () => user ? `harfle-beta:u:${user.id}` : "harfle-beta:guest";
  let games = read("harfle-beta:guest", {});          // { gün: {guesses, won, finished} }
  let current, cursor, busy = false;           // current: satırdaki 5 kutu, cursor: seçili kutu
  const resetRow = () => { current = Array(answer.length).fill(""); cursor = 0; };
  resetRow();
  const game = () => games[day] || { guesses: [], won: false, finished: false };
  const save = () => write(storeKey(), games);

  // ---------- Altın (supabase.sql içindeki kurallarla AYNI olmalı) ----------
  const HINT_COST = 2, RESTORE_COST = 5;
  let wallet;                                  // harcamalar: { hints: {gün: harf}, restores: [gün] }
  const loadWallet = () => { wallet = { hints: {}, restores: [], ...read(storeKey() + ":wallet", {}) }; };
  const saveWallet = () => write(storeKey() + ":wallet", wallet);
  loadWallet();
  // 5 harfte 1./2./3. tahmin: 3/2/1 altın. 6 harfte 1.-4. tahmin: 4/3/2/1. Arşiv kazandırmaz.
  const goldFor = (d, g) => g?.won && !g.archive ? Math.max(0, answerFor(d).length - 1 - g.guesses.length) : 0;
  const balance = () => Object.entries(games).reduce((sum, [d, g]) => sum + goldFor(+d, g), 0)
    - Object.keys(wallet.hints).length * HINT_COST - wallet.restores.length * RESTORE_COST;

  // ---------- Ses (dosya yok, tarayıcıda üretilir) ----------
  const settings = read("harfle-beta:settings", {});
  settings.dark ??= matchMedia("(prefers-color-scheme: dark)").matches;
  settings.symbols ??= false;
  settings.sound ??= true;
  let audio;
  function tone(freq, dur = .07, { type = "sine", vol = .12, delay = 0 } = {}) {
    if (!settings.sound) return;
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
      const t = audio.currentTime + delay, osc = audio.createOscillator(), gain = audio.createGain();
      osc.type = type; osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(.001, t + dur);
      osc.connect(gain).connect(audio.destination);
      osc.start(t); osc.stop(t + dur);
    } catch { /* ses desteklenmiyor */ }
  }
  // Her harfin kendi notası var (alfabe sırasına göre yükselir)
  const letterSound = ch => tone(330 * 2 ** (LETTERS.indexOf(ch) / 24), .08, { type: "triangle" });
  const SOUNDS = {
    del: () => tone(220, .07, { type: "triangle" }),
    error: () => [0, .11].forEach(delay => tone(140, .09, { type: "square", vol: .06, delay })),
    correct: () => tone(784, .2),
    present: () => tone(587, .2),
    absent: () => tone(233, .18, { type: "triangle" }),
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, { delay: i * .1 })),
    lose: () => [392, 330, 262].forEach((f, i) => tone(f, .3, { type: "triangle", delay: i * .18 }))
  };

  // ---------- Oyun mantığı ----------
  function score(guess, answer) {
    const g = [...guess], a = [...answer], out = Array(g.length).fill("absent"), left = {};
    a.forEach((ch, i) => g[i] === ch ? out[i] = "correct" : left[ch] = (left[ch] || 0) + 1);
    g.forEach((ch, i) => { if (out[i] !== "correct" && left[ch]) { out[i] = "present"; left[ch]--; } });
    return out;
  }

  // Daha önce sarı/kırmızı çıktığı halde aynı kutuya yeniden yazılan harfleri sayar
  function repeats(guesses, answer) {
    const seen = {}, count = { present: 0, absent: 0, moved: 0 };    // seen: "kutu+harf" -> renk
    const gone = new Set();                                          // kelimede hiç olmadığı öğrenilen harfler
    for (const word of guesses) {
      const marks = score(word, answer);
      [...word].forEach((ch, i) => {
        if (seen[i + ch]) count[seen[i + ch]]++;
        else {
          if (gone.has(ch)) count.moved++;                           // kırmızı harf, başka kutuda
          if (marks[i] !== "correct") seen[i + ch] = marks[i];
        }
      });
      [...word].forEach(ch => answer.includes(ch) || gone.add(ch));
    }
    return count;
  }

  // ---------- Çizim ----------
  const lines = [], keys = {};
  for (let r = 0; r < 6; r++) {
    const line = el("div", { className: "line" });
    lines.push(line); $("grid").append(line);
  }
  ROWS.forEach(row => {
    const div = el("div", { className: "keys" });
    row.forEach(k => {
      const label = k === "DEL" ? "⌫" : k;
      const b = el("button", { type: "button", className: "key" + (k.length > 1 ? " wide" : ""), textContent: label });
      b.setAttribute("aria-label", k === "DEL" ? T("oyun.sil") : label);
      b.addEventListener("click", () => { b.blur(); press(k); });
      b.addEventListener("pointerdown", e => {
        if (reduceMotion) return;
        const box = b.getBoundingClientRect(), wave = el("i", { className: "ripple" });
        wave.style.left = `${e.clientX - box.left}px`;
        wave.style.top = `${e.clientY - box.top}px`;
        b.append(wave);
        setTimeout(() => wave.remove(), 450);
      });
      keys[k] = b; div.append(b);
    });
    $("keyboard").append(div);
  });

  // Klavyenin üstündeki geniş "Tahmin et" düğmesi
  keys.ENTER = el("button", { type: "button", id: "guess-btn", textContent: T("oyun.tahminDugmesi") });
  keys.ENTER.addEventListener("click", () => { keys.ENTER.blur(); press("ENTER"); });
  const hintButton = el("button", { type: "button", id: "hint-btn", textContent: T("oyun.ipucuDugmesi") });
  hintButton.addEventListener("click", () => { hintButton.blur(); openShop(); });
  $("keyboard").prepend(el("div", { className: "actions" }, hintButton, keys.ENTER));

  function paintKey(letter, state) {
    const key = keys[letter];
    if (!key || RANK[key.dataset.state] >= RANK[state]) return;
    key.classList.remove("absent", "present", "correct");
    key.classList.add(state);
    key.dataset.state = state;
    key.setAttribute("aria-label", `${letter}, ${NAMES[state]}`);
  }

  // Satırdaki kutu sayısını günün kelimesine göre ayarlar (5, 6 ya da 7)
  function fitGrid() {
    const n = answer.length;
    document.documentElement.classList.toggle("six", n === 6);
    document.documentElement.classList.toggle("seven", n === 7);
    lines.forEach((line, r) => {
      if (line.children.length === n) return;
      line.replaceChildren(...Array.from({ length: n }, (_, c) => {
        const tile = el("div", { className: "tile" });
        tile.addEventListener("click", () => select(r, c));
        return tile;
      }));
    });
  }

  function render() {
    fitGrid();
    Object.values(keys).forEach(k => {
      k.classList.remove("absent", "present", "correct");
      delete k.dataset.state;
    });
    const { guesses } = game();
    lines.forEach((line, r) => {
      const word = guesses[r] ? upper(guesses[r]) : "";
      const marks = guesses[r] ? score(guesses[r], answer) : null;
      line.classList.toggle("done", !!marks);
      [...line.children].forEach((tile, i) => {
        tile.textContent = word[i] || "";
        tile.className = "tile" + (marks ? " " + marks[i] : "");
        if (marks) { tile.setAttribute("aria-label", `${word[i]}, ${NAMES[marks[i]]}`); paintKey(word[i], marks[i]); }
        else tile.removeAttribute("aria-label");
      });
    });
    if (wallet.hints[day]) paintKey(wallet.hints[day], "present");
    renderInput();
  }

  // Aktif satır: yazılan harfler ve seçili kutu
  function renderInput() {
    const { guesses, finished } = game();
    keys.ENTER.disabled = finished;
    $("hint-btn").hidden = finished || day !== DAY;
    $("gold").replaceChildren(...coins(`🪙 ${balance()}`));
    const { streak } = stats();
    $("streak-count").textContent = streak;
    $("streak").classList.toggle("lit", streak > 0);
    $("streak").title = T("ust.seriIpucu", { sayi: streak });
    lines.forEach((line, r) => line.classList.toggle("active", !finished && r === guesses.length));
    if (finished || guesses.length >= 6) return;
    [...lines[guesses.length].children].forEach((tile, i) => {
      const ch = current[i];
      if (tile.textContent !== ch) tile.textContent = ch;
      tile.classList.toggle("filled", !!ch);
      tile.classList.toggle("selected", i === cursor);
    });
  }

  // ---------- Kelime anlamı (Türkçe Vikisözlük) ----------
  const meanings = new Map();
  let meaningWord = "";
  async function fetchMeanings(word) {
    if (meanings.has(word)) return meanings.get(word);
    const query = new URLSearchParams({ action: "parse", page: word, prop: "text", redirects: "1", format: "json", origin: "*" });
    const res = await fetch(`https://tr.wiktionary.org/w/api.php?${query}`);
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    if (data.error && data.error.code !== "missingtitle") throw new Error(data.error.code);
    const doc = new DOMParser().parseFromString(data.parse?.text["*"] || "", "text/html");
    // Yalnızca "Türkçe" başlığı altındaki numaralı tanımlar
    let turkish = false;
    const found = [];
    for (const node of doc.querySelectorAll("h2, ol > li")) {
      if (node.tagName === "H2") { turkish = node.textContent.trim().startsWith("Türkçe"); continue; }
      if (!turkish || node.closest(".references")) continue;
      const copy = node.cloneNode(true);
      copy.querySelectorAll("ul, ol, dl, sup, style, .mw-empty-elt").forEach(x => x.remove());
      const text = copy.textContent.replace(/\s+/g, " ").trim();
      if (text) found.push(text);
      if (found.length === 3) break;
    }
    meanings.set(word, found);
    return found;
  }

  async function showMeaning(word) {
    meaningWord = word;
    const body = $("meaning-body"), say = text => body.replaceChildren(el("p", { textContent: text }));
    const link = (href, textContent) => el("a", { href, textContent, target: "_blank", rel: "noopener" });
    $("meaning-word").textContent = upper(word);
    say(T("anlam.araniyor"));
    show("meaning");
    let list;
    try { list = await fetchMeanings(word); }
    catch { if (meaningWord === word) say(T("anlam.yuklenemedi")); return; }
    if (meaningWord !== word) return;
    if (list.length) body.replaceChildren(
      el("ol", {}, ...list.map(t => el("li", { textContent: t }))),
      el("p", { className: "muted" }, T("anlam.kaynak") + " ", link(`https://tr.wiktionary.org/wiki/${encodeURIComponent(word)}`, T("anlam.sozluk")), " (CC BY-SA)"));
    else body.replaceChildren(
      el("p", { textContent: T("anlam.bulunamadi") }),
      el("p", {}, link(`https://www.google.com/search?q=${encodeURIComponent(T("anlam.aramaSorgusu", { kelime: word }))}`, T("anlam.internetteAra"))));
  }

  function select(row, col) {
    if (busy) return;
    const past = game().guesses[row];
    if (past) return showMeaning(past);
    if (game().finished || row !== game().guesses.length) return;
    cursor = col;
    renderInput();
  }

  let toastTimer;
  function toast(msg, ms = 1800) {
    const t = $("toast");
    t.replaceChildren(...coins(msg)); t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), ms);
  }

  function shake(msg) {
    const line = lines[game().guesses.length];
    toast(msg);
    SOUNDS.error();
    line.classList.remove("shake"); void line.offsetWidth; line.classList.add("shake");
  }

  // ---------- Girdi ----------
  function press(k) {
    if (busy || game().finished) return;
    moved = true;
    if (todayNumber() !== DAY) return location.reload();
    if (k === "ENTER") return submit();
    if (k === "LEFT") cursor = Math.max(0, cursor - 1);
    else if (k === "RIGHT") cursor = Math.min(answer.length - 1, cursor + 1);
    else if (k === "DEL") {
      if (!current[cursor] && cursor > 0) cursor--;
      current[cursor] = "";
      SOUNDS.del();
    } else {
      if (UNUSED.includes(k)) { SOUNDS.error(); return toast(T("oyun.harfYok", { harf: k })); }
      current[cursor] = k;
      letterSound(k);
      // Süre ilk harfle başlar
      if (!game().guesses.length && !read("harfle-beta:start:" + day, 0)) write("harfle-beta:start:" + day, Date.now());
      cursor = Math.min(answer.length - 1, cursor + 1);
    }
    renderInput();
  }

  document.addEventListener("keydown", e => {
    if (document.querySelector("dialog[open]") || document.body.classList.contains("home") || document.body.classList.contains("stats-view") || e.ctrlKey || e.metaKey || e.altKey) return;
    let k = { Enter: "ENTER", Backspace: "DEL", ArrowLeft: "LEFT", ArrowRight: "RIGHT" }[e.key] || null;
    if (!k && e.key.length === 1) {
      const ch = upper(e.key);
      if (LETTERS.includes(ch) || UNUSED.includes(ch)) k = ch;
    }
    if (!k) return;
    e.preventDefault();
    keys[k]?.classList.add("pressed");
    setTimeout(() => keys[k]?.classList.remove("pressed"), 100);
    press(k);
  });

  async function submit() {
    if (current.includes("")) return shake(T("oyun.yetersizHarf"));
    const word = lower(current.join(""));
    if (!VALID.has(word)) return shake(T("oyun.listedeYok"));

    busy = true;
    const before = game();
    const guesses = [...before.guesses, word];
    const won = word === answer;
    const finished = won || guesses.length === 6;
    const start = read("harfle-beta:start:" + day, 0);
    const seconds = finished && start ? Math.min(86400, Math.round((Date.now() - start) / 1000)) : null;
    games[day] = { guesses, won, finished, seconds, ...(day < DAY && { archive: true }) };
    resetRow();
    save();
    push(day);
    lines.forEach(l => l.classList.remove("active"));

    const row = guesses.length - 1;
    const marks = score(word, answer);
    const tiles = [...lines[row].children];
    for (let i = 0; i < word.length; i++) {
      tiles[i].classList.add("flip");
      await sleep(250);                       // kare yan dönünce rengini değiştir
      tiles[i].classList.remove("filled", "selected");
      tiles[i].classList.add(marks[i]);
      SOUNDS[marks[i]]();
      tiles[i].setAttribute("aria-label", `${upper(word[i])}, ${NAMES[marks[i]]}`);
      await sleep(250);
      tiles[i].classList.remove("flip");
      tiles[i].classList.add("lit");
      if (marks[i] === "correct") sparkle(tiles[i]);
    }
    marks.forEach((m, i) => paintKey(upper(word[i]), m));
    lines[row].classList.add("done");
    renderInput();                             // sıradaki satırı aç

    if (finished) {
      if (won) {
        const gold = goldFor(day, games[day]);
        toast(T("oyun.tebrik")[row] + (gold ? " " + T("altin.kazanilan", { sayi: gold }) : ""), 2500);
        for (const tile of tiles) { tile.classList.remove("lit"); tile.classList.add("win"); await sleep(90); }
        confetti();
        window.NewYear?.celebrate();
        SOUNDS.win();
      } else { toast(T("oyun.dogruKelime", { kelime: upper(answer) }), 4000); SOUNDS.lose(); }
      await sleep(1600);
      busy = false;
      openStats();
    }
    busy = false;
  }

  // Yeşil kareden saçılan küçük kıvılcımlar
  function sparkle(tile) {
    if (reduceMotion) return;
    for (let i = 0; i < 8; i++) {
      const dot = el("i", { className: "spark" }), angle = i * Math.PI / 4;
      dot.style.setProperty("--x", `${Math.cos(angle) * 42}px`);
      dot.style.setProperty("--y", `${Math.sin(angle) * 42}px`);
      tile.append(dot);
      setTimeout(() => dot.remove(), 650);
    }
  }

  // Sayıları sıfırdan yukarı saydırır
  function countUp(node, value, prefix) {
    if (reduceMotion || !value) return;
    const start = performance.now();
    node.textContent = prefix + 0;
    requestAnimationFrame(function step(now) {
      const t = Math.min(1, (now - start) / 600);
      node.textContent = prefix + Math.round(value * t);
      if (t < 1) requestAnimationFrame(step);
    });
  }

  function confetti() {
    if (reduceMotion) return;
    const c = $("confetti"), x = c.getContext("2d");
    c.width = innerWidth; c.height = innerHeight;
    const colors = ["#2e7d32", "#f59e0b", "#2f3a4a", "#c6392f", "#4c8dff"];
    const bits = Array.from({ length: 140 }, () => ({
      x: c.width / 2, y: c.height / 3, vx: (Math.random() - .5) * 14, vy: -Math.random() * 12 - 2,
      s: Math.random() * 7 + 4, r: Math.random() * 6, color: colors[Math.random() * colors.length | 0]
    }));
    let frame = 0;
    (function tick() {
      x.clearRect(0, 0, c.width, c.height);
      if (++frame > 130) return;
      for (const b of bits) {
        b.x += b.vx; b.y += b.vy; b.vy += .35; b.vx *= .98; b.r += .15;
        x.save(); x.translate(b.x, b.y); x.rotate(b.r); x.fillStyle = b.color;
        x.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); x.restore();
      }
      requestAnimationFrame(tick);
    })();
  }

  // ---------- Puan (supabase.sql içindeki harfle_points ile AYNI olmalı) ----------
  // Uzun kelime daha çok puan kazandırır ve hız bonusu için daha çok süre tanır.
  const LENGTH_BONUS = { 5: 0, 6: 2, 7: 4 };
  function points(g, run, length) {
    const base = 7 - g.guesses.length;
    const extra = LENGTH_BONUS[length];
    const fast = (length - 4) * 60;             // 5 harf: 1 dk, 6 harf: 2 dk, 7 harf: 3 dk
    const speed = !Number.isFinite(g.seconds) ? 0 : g.seconds <= fast ? 2 : g.seconds <= fast + 120 ? 1 : 0;
    const streak = run >= 7 ? 2 : run >= 3 ? 1 : 0;
    return { base, extra, speed, streak, total: base + extra + speed + streak };
  }

  // ---------- İstatistik ----------
  // d gününden sonra seriyi bozmadan gelinebilecek ilk gün (kurtarılan günler atlanır)
  const afterRestores = d => { let k = d + 1; while (wallet.restores.includes(k)) k++; return k; };

  function stats() {
    const all = Object.entries(games).filter(([, g]) => g.finished).map(([d, g]) => [+d, g]).sort((a, b) => a[0] - b[0]);
    const done = all.filter(([, g]) => !g.archive);          // seri ve puan yalnızca gününde oynananlardan
    const old = all.filter(([, g]) => g.archive);
    const weekStart = DAY - (new Date(dateFmt.format(new Date())).getUTCDay() + 6) % 7;
    let week = 0;
    const dist = [0, 0, 0, 0, 0, 0];
    const byLength = Object.fromEntries([5, 6, 7].map(n => [n, { games: [], points: 0 }]));
    done.forEach(([d, g]) => byLength[lengthOf(d)].games.push(g));
    let wins = 0, run = 0, best = 0, prev = null, total = 0, todayPoints = null;
    for (const [d, g] of done) {
      if (g.won) {
        wins++; dist[g.guesses.length - 1]++;
        run = prev !== null && afterRestores(prev) === d ? run + 1 : 1; prev = d;
        best = Math.max(best, run);
        const p = points(g, run, lengthOf(d));
        byLength[lengthOf(d)].points += p.total;
        total += p.total;
        if (d === DAY) todayPoints = p;
        if (d >= weekStart) week += p.total;
      } else { run = 0; prev = null; }
    }
    const streak = prev !== null && afterRestores(prev) >= DAY ? run : 0;
    const solved = done.map(([, g]) => g).filter(g => g.won);
    const times = solved.map(g => g.seconds).filter(Number.isFinite);
    const sum = list => list.reduce((a, b) => a + b, 0);
    const waste = { present: 0, absent: 0, moved: 0 };
    done.forEach(([d, g]) => {
      const r = repeats(g.guesses, answerFor(d));
      waste.present += r.present; waste.absent += r.absent; waste.moved += r.moved;
    });
    const openers = {};
    done.forEach(([, g]) => openers[g.guesses[0]] = (openers[g.guesses[0]] || 0) + 1);
    const opener = Object.entries(openers).sort((a, b) => b[1] - a[1])[0];
    // 5, 6 ve 7 harfli kelimeler için ayrı ayrı sayılar
    const lengths = Object.fromEntries(Object.entries(byLength).map(([n, { games: list, points: earned }]) => {
      const won = list.filter(g => g.won), secs = won.map(g => g.seconds).filter(Number.isFinite);
      return [n, {
        played: list.length,
        pct: list.length ? "%" + Math.round(won.length * 100 / list.length) : "–",
        average: won.length ? (sum(won.map(g => g.guesses.length)) / won.length).toLocaleString("tr-TR", { maximumFractionDigits: 2 }) : "–",
        avgTime: secs.length ? duration(Math.round(sum(secs) / secs.length)) : "–",
        bestTime: secs.length ? duration(Math.min(...secs)) : "–",
        points: earned,
        dist: [1, 2, 3, 4, 5, 6].map(i => won.filter(g => g.guesses.length === i).length)
      }];
    }));
    return {
      lengths, waste, played: done.length, pct: done.length ? Math.round(wins * 100 / done.length) : 0, streak, best, dist,
      average: solved.length ? (sum(solved.map(g => g.guesses.length)) / solved.length).toLocaleString("tr-TR", { maximumFractionDigits: 2 }) : "–",
      points: total, todayPoints, week, wins, losses: done.length - wins,
      averagePoints: done.length ? (total / done.length).toLocaleString("tr-TR", { maximumFractionDigits: 1 }) : "–",
      archive: old.length ? T("istatistik.arsivDegeri", { toplam: old.length, bilinen: old.filter(([, g]) => g.won).length }) : "–",
      avgTime: times.length ? duration(Math.round(sum(times) / times.length)) : "–",
      bestTime: times.length ? duration(Math.min(...times)) : "–",
      opener: opener ? T("istatistik.acilisDegeri", { kelime: upper(opener[0]), sayi: opener[1] }) : "–"
    };
  }
  const duration = s => s < 60 ? T("istatistik.saniye", { s })
    : s < 3600 ? T("istatistik.dakika", { d: s / 60 | 0, s: s % 60 })
    : T("istatistik.saat", { sa: s / 3600 | 0, d: s % 3600 / 60 | 0 });

  let distLength = "all";                       // tahmin dağılımında seçili uzunluk
  function renderDist(s, g) {
    const dist = distLength === "all" ? s.dist : s.lengths[distLength].dist;
    const max = Math.max(1, ...dist);
    const shown = g.won && !g.archive && (distLength === "all" || +distLength === answer.length);
    $("dist").replaceChildren(...dist.map((n, i) => {
      const bar = el("div", { className: "bar" + (shown && g.guesses.length === i + 1 ? " now" : ""), textContent: n });
      bar.style.width = `${Math.max(8, n * 90 / max)}%`;
      bar.style.animationDelay = `${i * 60}ms`;
      return el("div", { className: "bar-row" }, el("span", { textContent: i + 1 }), bar);
    }));
    document.querySelectorAll("#dist-tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.len === distLength));
  }
  document.querySelectorAll("#dist-tabs button").forEach(b => b.addEventListener("click", () => {
    distLength = b.dataset.len;
    renderDist(stats(), game());
  }));

  function renderLengths(s) {
    const head = el("tr", {}, el("th"), ...[5, 6, 7].map(n => el("th", { textContent: T("istatistik.harfSutunu", { uzunluk: n }) })));
    const rows = [["oynanan", "played"], ["kazanmaOrani", "pct"], ["ortalamaTahmin", "average"],
      ["ortalamaSure", "avgTime"], ["enHizli", "bestTime"], ["puan", "points"]].map(([label, key]) =>
      el("tr", {}, el("th", { scope: "row", textContent: T("istatistik." + label) }),
        ...[5, 6, 7].map(n => el("td", { textContent: s.lengths[n][key] }))));
    $("lengths").replaceChildren(el("thead", {}, head), el("tbody", {}, ...rows));
  }

  function renderStats() {
    const s = stats(), g = game();
    $("numbers").replaceChildren(...[["🎮", s.played, T("istatistik.oynanan")], ["🔥", s.streak, T("istatistik.guncelSeri")], ["🏅", s.best, T("istatistik.enIyiSeri")], ["⭐", s.points, T("istatistik.toplamPuan")]]
      .map(([icon, v, label], i) => {
        const big = el("b", { textContent: v });
        countUp(big, v, "");
        const card = el("div", {}, el("i", { textContent: icon }), big, el("span", { textContent: label }));
        card.style.animationDelay = `${i * 90}ms`;
        return card;
      }));
    $("ring").style.strokeDasharray = `${s.pct} 100`;
    $("ring").style.visibility = s.pct ? "" : "hidden";
    $("ring-value").textContent = "%" + s.pct;
    countUp($("ring-value"), s.pct, "%");
    $("ring-label").textContent = T("istatistik.kazanma", { galibiyet: s.wins, maglubiyet: s.losses });
    renderDist(s, g);
    renderLengths(s);
    $("details").replaceChildren(...[
      ["🪙", T("istatistik.altin"), balance()],
      ["✨", T("istatistik.bugunkuPuan"), s.todayPoints ? s.todayPoints.total : "–", s.todayPoints && T("istatistik.puanDokumu", { tahmin: s.todayPoints.base, uzunluk: s.todayPoints.extra, hiz: s.todayPoints.speed, seri: s.todayPoints.streak })],
      ["📅", T("istatistik.haftalikPuan"), s.week], ["📈", T("istatistik.oyunBasinaPuan"), s.averagePoints], ["🎯", T("istatistik.ortalamaTahmin"), s.average],
      ["⏱️", T("istatistik.ortalamaSure"), s.avgTime], ["⚡", T("istatistik.enHizli"), s.bestTime],
      ["🕒", T("istatistik.buOyunSuresi"), g.finished && Number.isFinite(g.seconds) ? duration(g.seconds) : "–"],
      ["🔤", T("istatistik.acilisKelimesi"), s.opener], ["🗓️", T("istatistik.arsivden"), s.archive],
      ["🟨", T("istatistik.sariTekrar"), s.waste.present], ["🟥", T("istatistik.kirmiziTekrar"), s.waste.absent],
      ["🔁", T("istatistik.kirmiziBaskaYer"), s.waste.moved],
      ["🧩", T("istatistik.buOyunda"), g.finished ? Object.values(repeats(g.guesses, answer)).join(" / ") : "–"]
    ].map(([icon, label, value, note], i) => {
      const card = el("div", { className: "fact" }, el("i", {}, ...coins(icon)), el("b", { textContent: value }), el("span", { textContent: label }));
      if (note) card.append(el("small", { textContent: note }));
      card.style.animationDelay = `${250 + i * 50}ms`;
      return card;
    }));
    $("history").replaceChildren(...Array.from({ length: Math.max(1, Math.min(30, DAY)) }, (_, i) => {
      const d = DAY - Math.max(1, Math.min(30, DAY)) + 1 + i, past = games[d];
      const onTime = past?.finished && !past.archive;
      const cell = el("span", { textContent: onTime ? (past.won ? past.guesses.length : "✕") : "" });
      cell.style.animationDelay = `${400 + i * 20}ms`;
      if (onTime) cell.className = past.won ? "correct" : "absent";
      cell.title = `#${d}`;
      return cell;
    }));
    $("after").hidden = $("share").hidden = !g.finished;
    $("result").hidden = !g.finished;
    const answerButton = el("button", { type: "button", className: "link", textContent: upper(answer), title: T("istatistik.anlamiGor") });
    answerButton.onclick = () => showMeaning(answer);
    $("result").replaceChildren(...(g.finished ? [(day === DAY ? T("istatistik.gununKelimesi") : T("istatistik.gunKelimesi", { gun: day })) + " ", answerButton] : []));
    $("back-archive").hidden = day === DAY;
    $("signin-promo").replaceChildren();
    if (db && !user) $("signin-promo").append(
      el("p", { className: "muted", textContent: T("istatistik.girisDaveti") }), googleButton());
  }

  // İstatistik ayrı bir sayfa; telefonun geri tuşu da çalışır
  function openStats() {
    if (busy) return;
    moved = true;
    document.querySelectorAll("dialog[open]").forEach(d => d.close());
    renderStats();
    if (!document.body.classList.contains("stats-view")) history.pushState({ stats: true }, "");
    document.body.classList.add("stats-view");
    $("stats").scrollTop = 0;
  }
  function leaveStats() {
    if (!document.body.classList.contains("stats-view")) return;
    document.body.classList.remove("stats-view");
    if (history.state?.stats) history.back();
  }
  addEventListener("popstate", e => document.body.classList.toggle("stats-view", !!e.state?.stats));

  async function share() {
    const g = game(), symbols = document.documentElement.classList.contains("symbols");
    const map = symbols ? { correct: "🟦", present: "🟧", absent: "⬛" } : { correct: "🟩", present: "🟨", absent: "🟥" };
    const subject = T(day === DAY ? "paylasim.bugun" : "paylasim.arsiv");
    const text = `Harfle #${day} ${dateOf(day)} ${g.won ? g.guesses.length : "X"}/6\n\n` +
      g.guesses.map(w => score(w, answer).map(m => map[m]).join("")).join("\n") +
      "\n\n" + T(g.won ? "paylasim.bildim" : "paylasim.bulamadim", { konu: subject, sayi: g.guesses.length }) +
      `\n${location.origin}${location.pathname}` +
      (window.NewYear ? `\n${window.NewYear.wish}` : "");
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); $("share").textContent = T("paylasim.kopyalandi"); setTimeout(() => $("share").textContent = T("istatistik.paylas"), 2000); }
    } catch (e) {
      if (e.name !== "AbortError") prompt(T("paylasim.elleKopyala"), text);
    }
  }

  function tick() {
    const now = new Date(), ist = new Date(now.getTime() + 3 * 36e5);   // Türkiye: sabit UTC+3
    let left = 86400 - (ist.getUTCHours() * 3600 + ist.getUTCMinutes() * 60 + ist.getUTCSeconds());
    const pad = n => String(n).padStart(2, "0");
    $("countdown").textContent = $("home-countdown").textContent = `${pad(left / 3600 | 0)}:${pad(left % 3600 / 60 | 0)}:${pad(left % 60)}`;
    if (todayNumber() !== DAY && !busy) location.reload();
  }
  setInterval(tick, 1000);
  tick();

  // ---------- Pencereler ----------
  function show(id) {
    document.querySelectorAll("dialog[open]").forEach(d => d.id !== id && d.close());
    if (!$(id).open) $(id).showModal();
  }
  document.querySelectorAll("[data-open]").forEach(b => b.addEventListener("click", () => {
    const id = b.dataset.open;
    b.blur();
    if (id === "stats") return openStats();
    show(id);
    if (id === "board-dialog") loadBoard(boardKind);
  }));
  document.querySelectorAll("dialog").forEach(d => d.addEventListener("click", e => { if (e.target === d && d.id !== "nick") d.close(); }));
  $("share").addEventListener("click", share);

  // ---------- Ana sayfa ve arşiv ----------
  function showDay(d) {
    day = d; answer = answerFor(d);
    resetRow(); render();
    $("daylabel").textContent = d === DAY ? T("ust.gun", { gun: DAY, uzunluk: answer.length }) : T("ust.arsivGunu", { tarih: dateOf(d), uzunluk: answer.length });
  }

  // Dünya Turu kartı: kaçıncı bölümde kalındı
  function renderTour() {
    const save = read("harfle-beta:gezegen2", {}), cities = T("gezegen.sehirler"), total = cities.length * 10;
    let next = 0;
    while (next < total && save[next]?.done) next++;
    $("tour-art").innerHTML = window.GEZEGEN_MANZARA[Math.min(cities.length - 1, next / 10 | 0)].art;
    $("tour-status").textContent = next < total ? T("anaSayfa.turDurum", { sehir: cities[next / 10 | 0], no: next % 10 + 1 }) : T("anaSayfa.turBitti");
    $("tour-bar").style.width = `${next * 100 / total}%`;
    $("tour-play").href = next < total ? "gezegen.html#oyna" : "gezegen.html";
  }
  addEventListener("pageshow", e => { if (e.persisted) renderTour(); });   // geri tuşuyla dönünce tazele

  function renderHome() {
    renderTour();
    const g = games[DAY];
    const hour = new Date().getHours();
    const hello = T("anaSayfa." + (hour >= 5 && hour < 12 ? "gunaydin" : hour >= 12 && hour < 18 ? "iyiGunler" : hour >= 18 && hour < 22 ? "iyiAksamlar" : "iyiGeceler"));
    $("home-hello").textContent = T(user && nickname ? "anaSayfa.selamAdli" : "anaSayfa.selam", { selam: hello, ad: nickname });
    $("home-title").textContent = !g?.finished ? T("anaSayfa.bekliyor", { uzunluk: answerFor(DAY).length })
      : g.won ? T("anaSayfa.bildin", { sayi: g.guesses.length }) : T("anaSayfa.bilemedin");
    $("home-today").textContent = T(g?.finished ? "anaSayfa.gor" : "anaSayfa.coz");
  }

  function openDay(d) {
    if (busy) return;
    moved = true;
    document.querySelectorAll("dialog[open]").forEach(x => x.close());
    showDay(d);
    leaveStats();
    document.body.classList.remove("home");
  }

  function goHome() {
    if (busy) return;
    document.querySelectorAll("dialog[open]").forEach(x => x.close());
    showDay(DAY);
    renderHome();
    leaveStats();
    document.body.classList.add("home");
  }

  let month;                                    // arşivde gösterilen ay (ayın ilk günü, UTC)
  const monthOf = d => { const t = new Date(Date.parse(CFG.START_DATE) + (d - 1) * 864e5); return Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), 1); };

  function renderCalendar() {
    const first = new Date(month), y = first.getUTCFullYear(), m = first.getUTCMonth();
    $("month-name").textContent = first.toLocaleDateString("tr-TR", { timeZone: "UTC", month: "long", year: "numeric" });
    $("prev-month").disabled = month <= monthOf(1);
    $("next-month").disabled = month >= monthOf(DAY);
    const cells = T("arsiv.gunler").map(n => el("b", { textContent: n }));
    for (let i = 0; i < (first.getUTCDay() + 6) % 7; i++) cells.push(el("span"));
    const count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    for (let date = 1; date <= count; date++) {
      const d = Math.round((Date.UTC(y, m, date) - Date.parse(CFG.START_DATE)) / 864e5) + 1;
      const g = games[d], open = d >= 1 && d <= DAY;
      const cell = el("button", { type: "button", disabled: !open }, el("span", { textContent: date }));
      let status = "";
      if (open) {
        status = T("arsiv.oynanmadi");
        if (g?.finished) {
          cell.classList.add(g.won ? "correct" : "absent");
          if (g.archive) cell.classList.add("late");
          cell.append(el("small", { textContent: g.won ? `${g.guesses.length}/6` : "✕" }));
          status = g.won ? T("arsiv.bilindi", { sayi: g.guesses.length }) : T("arsiv.bilinemedi");
        } else if (g?.guesses.length) { cell.classList.add("present"); cell.append(el("small", { textContent: "…" })); status = T("arsiv.yarim"); }
        else cell.classList.add("playable");
        if (d === DAY) cell.classList.add("today");
        const length = lengthOf(d);
        if (length === 6) { cell.classList.add("six"); status += ", " + T("arsiv.altiHarfli"); }
        if (length === 7) { cell.classList.add("seven"); status += ", " + T("arsiv.yediHarfli"); }
        cell.setAttribute("aria-label", T("arsiv.gunEtiketi", { tarih: dateOf(d), durum: status }));
        cell.onclick = () => openDay(d);
      }
      cells.push(cell);
    }
    $("calendar").replaceChildren(...cells);
  }

  function openArchive() {
    month = monthOf(day);
    renderCalendar();
    show("archive");
  }

  const shiftMonth = n => { const t = new Date(month); month = Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + n, 1); renderCalendar(); };
  $("prev-month").addEventListener("click", () => shiftMonth(-1));
  $("next-month").addEventListener("click", () => shiftMonth(1));
  $("home-btn").addEventListener("click", () => { $("home-btn").blur(); moved = true; goHome(); });
  $("home-today").addEventListener("click", () => openDay(DAY));
  $("home-archive").addEventListener("click", openArchive);
  $("home-stats").addEventListener("click", () => openStats());
  $("back-archive").addEventListener("click", openArchive);
  $("stats-back").addEventListener("click", leaveStats);
  $("to-puzzle").addEventListener("click", () => openDay(day));

  // Bulut verisi geldikten sonra ekranı tazele
  function refresh() {
    render();
    if (document.body.classList.contains("stats-view")) renderStats();
    if (document.body.classList.contains("home")) renderHome();
    else if (!moved && day === DAY && game().finished) goHome();
    if ($("archive").open) renderCalendar();
  }

  // ---------- Ayarlar ----------
  for (const name of ["sound", "dark", "symbols"]) {
    const box = $("set-" + name);
    box.checked = settings[name];
    document.documentElement.classList.toggle(name, settings[name]);
    box.addEventListener("change", () => {
      settings[name] = box.checked;
      document.documentElement.classList.toggle(name, box.checked);
      write("harfle-beta:settings", settings);
    });
  }

  // ---------- Hesap ve bulut ----------
  // Google'ın kendi düğmesi: giriş bu sitede yapılır (supabase.co adresi görünmez).
  let gsiNonce = null, gsiStarting = false;
  async function initGoogle() {
    const gsi = window.google?.accounts?.id;
    if (!db || !gsi || !CFG.GOOGLE_CLIENT_ID || gsiNonce || gsiStarting || !window.crypto?.subtle) return;
    gsiStarting = true;
    const raw = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, "0")).join("");
    const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
    gsi.initialize({
      client_id: CFG.GOOGLE_CLIENT_ID,
      nonce: Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join(""),
      use_fedcm_for_button: true,
      callback: async ({ credential }) => {
        const { error } = await db.auth.signInWithIdToken({ provider: "google", token: credential, nonce: raw });
        if (error) { console.error(error); toast(T("hesap.girisHatasi"), 3000); }
        else document.querySelectorAll("#settings[open]").forEach(d => d.close());
      }
    });
    gsiNonce = raw;
    renderAccount();
    $("signin-promo").querySelector("button.google")?.replaceWith(googleButton());
  }

  function googleButton() {
    if (gsiNonce) {
      const box = el("div", { className: "google-official" });
      // Düğme, kutu sayfaya eklendikten sonra çizilir
      queueMicrotask(() => window.google.accounts.id.renderButton(box,
        { type: "standard", size: "large", text: "signin_with", locale: "tr", width: 280,
          theme: settings.dark ? "filled_black" : "outline" }));
      return box;
    }
    const b = el("button", { type: "button", className: "google", textContent: T("hesap.googleIleGiris") });
    b.addEventListener("click", async () => {
      const { error } = await db.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname } });
      if (error) toast(T("hesap.girisHatasi"), 3000);
    });
    return b;
  }

  function renderAccount() {
    const area = $("account-area"), top = $("account");
    renderHome();                               // selamlamadaki takma ad
    renderDelete();
    area.replaceChildren();
    top.hidden = !db;
    if (!db) return;
    top.textContent = user ? (nickname || T("ust.takmaAdSec")) : T("ust.girisYap");
    top.onclick = () => user ? (nickname ? show("settings") : openNick()) : show("settings");
    if (!user) return area.append(googleButton());
    const rename = el("button", { type: "button", className: "link", textContent: T("hesap.takmaAdDegistir") });
    rename.onclick = openNick;
    const out = el("button", { type: "button", className: "google", textContent: T("hesap.cikis") });
    out.onclick = async () => { await db.auth.signOut(); $("settings").close(); };
    area.append(el("p", { textContent: nickname ? T("hesap.girisYapildiAdli", { ad: nickname }) : T("hesap.girisYapildi") }), rename, out);
  }

  function openNick() {
    $("nick-input").value = nickname || "";
    $("nick-error").textContent = "";
    show("nick");
  }
  $("nick-later").addEventListener("click", () => $("nick").close());
  $("nick-form").addEventListener("submit", async e => {
    e.preventDefault();
    const name = $("nick-input").value.trim().replace(/\s+/g, " ");
    if (!/^[A-Za-z0-9ÇĞİÖŞÜçğıöşü_ ]{3,16}$/.test(name))
      return void ($("nick-error").textContent = T("hesap.takmaAdKural"));
    const { error } = await db.from("profiles").upsert({ id: user.id, nickname: name });
    if (error) return void ($("nick-error").textContent = T(error.code === "23505" ? "hesap.takmaAdAlinmis" : "hesap.kaydedilemedi"));
    nickname = name;
    $("nick").close();
    renderAccount();
    toast(T("hesap.takmaAdKaydedildi"));
  });

  const fromRow = r => ({ guesses: r.guesses, won: r.won, finished: r.finished, seconds: r.seconds, ...(r.archive && { archive: true }) });

  // Bir günün oyununu buluta yazar. Başka cihazda farklı ilerlediyse buluttakini esas alır.
  let queue = Promise.resolve();
  function push(day) {
    if (!db || !user) return queue;
    const uid = user.id;
    queue = queue.then(async () => {
      const g = games[day];
      if (!g || user?.id !== uid) return;
      const row = { user_id: uid, day, guesses: g.guesses, won: g.won, finished: g.finished, ...(g.archive && { archive: true }) };
      const send = data => db.from("games").upsert(data, { onConflict: "user_id,day" });
      let { error } = await send({ ...row, seconds: g.seconds ?? null });
      if (error?.code === "PGRST204" && !g.archive) ({ error } = await send(row));   // supabase.sql henüz güncellenmemiş
      if (!error) return;
      const { data } = await db.from("games").select("*").eq("day", day).maybeSingle();
      if (user?.id !== uid) return;
      if (data && (data.finished || data.guesses.length >= g.guesses.length)) {
        if (JSON.stringify(data.guesses) === JSON.stringify(g.guesses)) return;
        games[day] = fromRow(data); save(); resetRow(); if (!busy) refresh();
        toast(T("hesap.digerCihaz"), 3000);
      } else toast(T("hesap.bulutaKaydedilemedi"), 3000);
    }).catch(() => {});
    return queue;
  }

  async function fetchRows() {
    const rows = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await db.from("games").select("*").order("day").range(from, from + 999);
      if (error) throw error;
      rows.push(...data);
      if (data.length < 1000) return rows;
    }
  }

  // Harcamaları buluttan okur (tablo henüz yoksa yereldekiyle devam eder)
  async function fetchWallet(uid) {
    const { data, error } = await db.from("spends").select("day,kind,letter");
    if (error || user?.id !== uid) return void (error && console.error(error));
    wallet = { hints: {}, restores: [] };
    for (const r of data) r.kind === "hint" ? wallet.hints[r.day] = r.letter : wallet.restores.push(r.day);
    saveWallet();
  }

  async function sync() {
    const uid = user.id;
    const guest = read("harfle-beta:guest", {});
    games = read(storeKey(), {});
    loadWallet();
    resetRow();
    refresh();
    try {
      let rows = await fetchRows();
      if (!rows.length) {
        // Yeni hesap: misafirken oynananları aktar
        const past = Object.entries(guest).filter(([d, g]) => +d < DAY && g.finished)
          .map(([d, g]) => ({ day: +d, guesses: g.guesses, won: g.won, seconds: g.seconds, archive: !!g.archive }));
        if (past.length) {
          const { error } = await db.rpc("import_history", { history: past });
          if (error) throw error;
          rows = await fetchRows();
        }
        if (guest[DAY] && !games[DAY]) games[DAY] = guest[DAY];
        const spent = read("harfle-beta:guest:wallet", {});
        const spends = [...Object.entries(spent.hints || {}).map(([d, letter]) => ({ day: +d, kind: "hint", letter })),
          ...(spent.restores || []).map(d => ({ day: d, kind: "restore" }))];
        if (spends.length) {
          const { error } = await db.rpc("import_spends", { items: spends });
          if (error) console.error(error);
        }
        write("harfle-beta:guest", {});
        write("harfle-beta:guest:wallet", {});
      }
      if (user?.id !== uid) return;
      for (const r of rows) {
        const local = games[r.day];
        if (!local || r.finished || r.guesses.length >= local.guesses.length) games[r.day] = fromRow(r);
      }
      await fetchWallet(uid);
      if (user?.id !== uid) return;
      save(); refresh();
      const cloudToday = rows.find(r => r.day === DAY);
      if (games[DAY] && (!cloudToday || cloudToday.guesses.length < games[DAY].guesses.length)) push(DAY);
      if (games[DAY - 1] && !rows.some(r => r.day === DAY - 1 && r.finished)) push(DAY - 1);
      // Çevrimdışı kalmış arşiv oyunlarını da gönder
      for (const [d, g] of Object.entries(games)) {
        const r = rows.find(x => x.day === +d);
        if (g.archive && (!r || r.guesses.length < g.guesses.length)) push(+d);
      }

      const { data, error } = await db.from("profiles").select("nickname").eq("id", uid).maybeSingle();
      if (error) throw error;
      nickname = data?.nickname || null;
      renderAccount();
      if (!nickname) openNick();
      else offerRestore();
    } catch (e) {
      console.error(e);
      toast(T("hesap.esitlenemedi"), 3500);
    }
  }

  function onSession(session) {
    const next = session?.user || null;
    if (next?.id === user?.id) return;
    user = next; nickname = null; resetRow();
    if (user) $("signin-promo").replaceChildren();
    renderAccount();
    if (user) sync();
    else { games = read("harfle-beta:guest", {}); loadWallet(); refresh(); }
  }

  function initCloud() {
    if (!CFG.SUPABASE_URL || !CFG.SUPABASE_KEY || !window.supabase) return;
    db = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY);
    renderAccount();
    initGoogle();
    // Supabase çağrıları bu geri çağrının dışında yapılmalı (kilitlenmeyi önler).
    db.auth.onAuthStateChange((_event, session) => setTimeout(() => onSession(session), 0));
  }
  addEventListener("online", () => { if (user) { push(DAY); if (day !== DAY) push(day); } });

  // ---------- Hesabı sil ----------
  let deleted = false;
  function renderDelete() {
    if (!$("delete").open || deleted) return;
    const body = $("delete-body"), text = t => el("p", { textContent: t });
    const button = (label, onclick, cls = "primary danger") => Object.assign(el("button", { type: "button", className: cls, textContent: label }), { onclick });
    if (user) body.replaceChildren(
      text(T("hesapSil.uyari")),
      button(T("hesapSil.onay"), deleteAccount),
      button(T("hesapSil.vazgec"), () => $("delete").close(), "google"));
    else body.replaceChildren(
      text(T("hesapSil.onceGiris")),
      ...(db ? [googleButton()] : []),
      el("p", { className: "muted", textContent: T("hesapSil.hesapsiz") }),
      button(T("hesapSil.cihazdanSil"), () => { wipeLocal(); location.replace(location.pathname); }));
  }

  function wipeLocal(uid) {
    try {
      Object.keys(localStorage).filter(k => k.startsWith("harfle-beta:guest") || k.startsWith("harfle-beta:start:") || (uid && k.startsWith("harfle-beta:u:" + uid)))
        .forEach(k => localStorage.removeItem(k));
    } catch { /* gizli sekme vb. */ }
  }

  async function deleteAccount(e) {
    const button = e.currentTarget, uid = user.id;
    button.disabled = true;
    button.textContent = T("hesapSil.siliniyor");
    await queue;
    const { error } = await db.rpc("delete_account");
    if (error) {
      console.error(error);
      button.disabled = false;
      button.textContent = T("hesapSil.onay");
      return toast(T("hesapSil.silinemedi"), 3500);
    }
    deleted = true;
    await db.auth.signOut({ scope: "local" }).catch(() => {});
    wipeLocal(uid);
    const done = el("button", { type: "button", className: "primary", textContent: T("hesapSil.tamam") });
    done.onclick = () => location.replace(location.pathname);
    $("delete-body").replaceChildren(el("p", { textContent: T("hesapSil.silindi") }), done);
  }

  function openDelete() { show("delete"); renderDelete(); }
  $("delete-open").addEventListener("click", openDelete);

  // ---------- Altın penceresi ----------
  // Yalnızca dün kaçırıldıysa (oynanmadıysa) ve ondan önceki gün kazanıldıysa seri kurtarılır.
  function canRestore() {
    const last = games[DAY - 1], before = games[DAY - 2], today = games[DAY];
    return !wallet.restores.includes(DAY - 1) && !(last?.finished && !last.archive)
      && !!(before?.won && !before.archive) && !(today?.finished && !today.won);
  }

  const unknownLetters = () => [...new Set(upper(answer))]
    .filter(ch => !["present", "correct"].includes(keys[ch]?.dataset.state));

  let buying = false;
  async function buyHint() {
    if (buying || busy || day !== DAY || game().finished || wallet.hints[DAY] || balance() < HINT_COST) return;
    const options = unknownLetters();
    if (!options.length) return;
    let letter = options[Math.random() * options.length | 0];
    buying = true;
    if (user) {
      await queue;
      const { data, error } = await db.rpc("buy_hint", { d: DAY, l: letter });
      if (error) { console.error(error); buying = false; return toast(T("altin.ipucuAlinamadi"), 3000); }
      letter = data;
    }
    wallet.hints[DAY] = letter;
    saveWallet();
    buying = false;
    $("shop").close();
    render();
    SOUNDS.present();
    toast(T("altin.ipucuSonucu", { harf: letter }), 3500);
  }

  async function restoreStreak() {
    if (buying || busy || !canRestore() || balance() < RESTORE_COST) return;
    buying = true;
    if (user) {
      await queue;
      const { error } = await db.rpc("restore_streak", { d: DAY - 1 });
      if (error) { console.error(error); buying = false; return toast(T("altin.kurtarilamadi"), 3000); }
    }
    wallet.restores.push(DAY - 1);
    saveWallet();
    buying = false;
    $("shop").close();
    $("streak-dialog").close();
    refresh();
    SOUNDS.win();
    toast(T("altin.kurtarildi", { sayi: stats().streak }), 3500);
  }

  function renderShop() {
    const gold = balance(), items = [el("p", { className: "gold-total" }, ...coins(T("altin.bakiye", { sayi: gold })))];
    const buy = (label, cost, onclick) => Object.assign(el("button", { type: "button", className: "primary", disabled: gold < cost }, ...coins(T("altin.dugme", { ad: label, bedel: cost }))), { onclick });
    if (canRestore()) items.push(el("p", { textContent: T("altin.dunKacti") }), buy(T("altin.serimiKurtar"), RESTORE_COST, restoreStreak));
    if (day === DAY && !game().finished) {
      if (wallet.hints[DAY]) items.push(el("p", { textContent: T("altin.ipucun", { harf: wallet.hints[DAY] }) }));
      else if (unknownLetters().length) items.push(el("p", { textContent: T("altin.ipucuAciklama") }), buy(T("altin.ipucuAl"), HINT_COST, buyHint));
      else items.push(el("p", { textContent: T("altin.hepsiBulundu") }));
    }
    items.push(el("p", { className: "rules", innerHTML: T("altin.kurallar").replaceAll("🪙", `<em class="coin" role="img" aria-label="${T("genel.altin")}"></em>`) }));
    $("shop-body").replaceChildren(...items);
  }

  // ---------- Seri penceresi ----------
  function renderStreak() {
    const s = stats(), today = games[DAY];
    const done = today?.finished && !today.archive;
    const message = T("seri." + (done && today.won ? "bugunTamam" : done ? "bugunOlmadi"
      : canRestore() ? "dunKacti" : s.streak ? "tehlikede" : "basla"));
    const next = s.streak < 2 ? T("seri.bonusIlk", { kalan: 3 - s.streak })
      : s.streak < 6 ? (s.streak > 2 ? T("seri.bonusVar") + " " : "") + T("seri.bonusSonraki", { kalan: 7 - s.streak })
      : T("seri.bonusEnYuksek");
    const days = [];
    for (let d = Math.max(1, DAY - 6); d <= DAY; d++) {
      const g = games[d], onTime = g?.finished && !g.archive;
      const [mark, kind, label] = onTime && g.won ? ["🔥", "won", T("seri.gunBilindi")]
        : onTime ? ["✕", "lost", T("seri.gunBilinemedi")]
        : wallet.restores.includes(d) ? ["🛡️", "saved", T("seri.gunKurtarildi")]
        : d === DAY ? ["?", "now", T("seri.gunBugun")] : ["–", "missed", T("seri.gunOynanmadi")];
      const name = new Date(Date.parse(CFG.START_DATE) + (d - 1) * 864e5).toLocaleDateString("tr-TR", { weekday: "short", timeZone: "UTC" });
      days.push(el("li", { className: kind, title: `${dateOf(d)}: ${label}` }, el("b", { textContent: mark }), el("small", { textContent: name })));
      days.at(-1).setAttribute("aria-label", `${name}: ${label}`);
    }
    const fact = (value, label) => el("div", {}, el("b", { textContent: value }), el("small", { textContent: label }));
    const items = [
      el("div", { className: "streak-hero" + (s.streak ? " lit" : "") },
        el("span", { className: "flame", textContent: "🔥" }), el("strong", { textContent: s.streak }), el("span", { textContent: T("seri.gunlukSeri") })),
      el("p", { className: "streak-message", textContent: message }),
      el("ul", { className: "week" }, ...days),
      el("div", { className: "streak-facts" }, fact(s.best, T("seri.enIyi")), fact(s.wins, T("seri.toplamGalibiyet")), fact(wallet.restores.length, T("seri.kurtarilanGun"))),
      el("p", { className: "muted", textContent: next }),
      el("p", { className: "muted", textContent: T("seri.aciklama", { bedel: RESTORE_COST }) }),
    ];
    if (canRestore()) {
      const button = el("button", { type: "button", className: "primary", disabled: balance() < RESTORE_COST }, ...coins(T("altin.dugme", { ad: T("altin.serimiKurtar"), bedel: RESTORE_COST })));
      button.addEventListener("click", restoreStreak);
      items.splice(2, 0, button);
    }
    $("streak-body").replaceChildren(...items);
  }
  $("streak").addEventListener("click", () => { $("streak").blur(); if (busy) return; renderStreak(); show("streak-dialog"); });

  function openShop() { if (busy) return; renderShop(); show("shop"); }
  $("gold").addEventListener("click", () => { $("gold").blur(); openShop(); });

  // Kurtarılabilecek seri varsa ve altın yetiyorsa günde bir kez kendiliğinden sorar
  function offerRestore() {
    if (!canRestore() || balance() < RESTORE_COST || read("harfle-beta:offered", 0) === DAY || document.querySelector("dialog[open]")) return;
    write("harfle-beta:offered", DAY);
    openShop();
  }

  // ---------- Sürüm notları ----------
  const CHANGELOG = T("surumNotlari");
  $("version-open").textContent = `v${CHANGELOG[0][0]}`;
  function openChangelog() {
    $("changelog-list").replaceChildren(...CHANGELOG.map(([version, date, note]) => el("li", {},
      el("b", { textContent: `v${version}` }),
      el("small", { textContent: new Date(date + "T12:00:00Z").toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) }),
      el("ul", {}, ...[].concat(note).map(line => el("li", { textContent: line }))))));
    show("changelog");
  }
  $("version-open").addEventListener("click", () => { $("version-open").blur(); openChangelog(); });

  // ---------- Sıralama ----------
  let boardKind = "week";
  const scoreHeads = [T("siralama.puan"), T("siralama.galibiyet")];
  const HEADS = { week: scoreHeads, streak: [T("siralama.seriSutunu"), T("siralama.enIyi")], all: scoreHeads };
  async function loadBoard(kind) {
    boardKind = kind;
    document.querySelectorAll("#board-dialog .tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.kind === kind));
    const box = $("board"), say = text => box.replaceChildren(el("p", { textContent: text }));
    if (!db) return say(T("siralama.kullanilamiyor"));
    say(T("siralama.yukleniyor"));
    await queue;
    const { data, error } = await db.rpc("leaderboard", { kind });
    if (kind !== boardKind) return;
    if (error) return say(T("siralama.yuklenemedi"));
    const heads = ["#", T("siralama.oyuncu"), ...HEADS[kind]];
    const tr = (cells, tag = "td") => el("tr", {}, ...cells.map(c => el(tag, { textContent: c })));
    if (!data.length) say(T("siralama.bos"));
    else box.replaceChildren(el("table", {}, tr(heads, "th"), ...data.map(r => {
      const row = tr([r.rank, r.nickname, r.value, r.detail].slice(0, heads.length));
      if (r.is_me) row.className = "me";
      return row;
    })));
    if (kind === "week") box.append(el("p", { className: "muted", textContent: T("siralama.haftaSifirlanir") }));
    if (kind !== "streak") box.append(el("p", { className: "muted", textContent: T("siralama.puanAciklama") }));
    box.append(el("p", { className: "muted", textContent: T(user ? "siralama.kayitsiz" : "siralama.girisYap") }));
  }
  document.querySelectorAll("#board-dialog .tabs button").forEach(b => b.addEventListener("click", () => loadBoard(b.dataset.kind)));

  // ---------- Başlat ----------
  history.replaceState(null, "");
  showDay(DAY);
  lines.forEach((line, r) => [...line.children].forEach((tile, c) => tile.style.setProperty("--d", `${(r + c) * 45}ms`)));
  $("grid").classList.add("intro");
  setTimeout(() => $("grid").classList.remove("intro"), 900);
  if (game().finished) goHome();
  if (!read("harfle-beta:seen", false)) { show("help"); write("harfle-beta:seen", true); }
  if (location.hash) history.replaceState(null, "", location.pathname);
  goHome();                                     // site ana sayfayla açılır
  if (location.hash === "#hesabi-sil") openDelete();   // gizlilik sayfasındaki bağlantı
  if (location.hash === "#surumler") openChangelog();
  offerRestore();
  window.Harfle = { initCloud, initGoogle };
})();
