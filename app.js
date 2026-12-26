"use strict";
(() => {
  const CFG = window.HARFLE_CONFIG;
  const ANSWERS = window.HARFLE_ANSWERS;
  const VALID = new Set(window.HARFLE_VALID);
  const ROWS = [["Q","W","E","R","T","Y","U","I","O","P","Ğ","Ü"], ["A","S","D","F","G","H","J","K","L","Ş","İ"], ["DEL","Z","X","C","V","B","N","M","Ö","Ç","ENTER"]];
  const LETTERS = "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ";
  const UNUSED = "QWX";                        // Türk alfabesinde yok: gri ve pasif
  const RANK = { absent: 1, present: 2, correct: 3 };
  const NAMES = { correct: "doğru yerde", present: "yanlış yerde", absent: "yok" };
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

  // ---------- Tarih (İstanbul) ----------
  const dateFmt = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit" });
  const todayNumber = () => Math.round((Date.parse(dateFmt.format(new Date())) - Date.parse(CFG.START_DATE)) / 864e5) + 1;
  const DAY = todayNumber();
  const ANSWER = ANSWERS[(((DAY - 1) % ANSWERS.length) + ANSWERS.length) % ANSWERS.length];

  // ---------- Yerel kayıt ----------
  const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* gizli sekme vb. */ } };

  let user = null, nickname = null, db = null;
  const storeKey = () => user ? `harfle:u:${user.id}` : "harfle:guest";
  let games = read("harfle:guest", {});          // { gün: {guesses, won, finished} }
  let current, cursor, busy = false;           // current: satırdaki 5 kutu, cursor: seçili kutu
  const resetRow = () => { current = Array(5).fill(""); cursor = 0; };
  resetRow();
  const game = () => games[DAY] || { guesses: [], won: false, finished: false };
  const save = () => write(storeKey(), games);

  // ---------- Oyun mantığı ----------
  function score(guess, answer) {
    const g = [...guess], a = [...answer], out = Array(5).fill("absent"), left = {};
    a.forEach((ch, i) => g[i] === ch ? out[i] = "correct" : left[ch] = (left[ch] || 0) + 1);
    g.forEach((ch, i) => { if (out[i] !== "correct" && left[ch]) { out[i] = "present"; left[ch]--; } });
    return out;
  }

  // ---------- Çizim ----------
  const lines = [], keys = {};
  for (let r = 0; r < 6; r++) {
    const line = el("div", { className: "line" });
    for (let c = 0; c < 5; c++) {
      const tile = el("div", { className: "tile" });
      tile.addEventListener("click", () => select(r, c));
      line.append(tile);
    }
    lines.push(line); $("grid").append(line);
  }
  ROWS.forEach(row => {
    const div = el("div", { className: "keys" });
    row.forEach(k => {
      const label = k === "ENTER" ? "GİR" : k === "DEL" ? "⌫" : k;
      const b = el("button", { type: "button", className: "key" + (k.length > 1 ? " wide" : ""), textContent: label });
      b.setAttribute("aria-label", k === "DEL" ? "Sil" : label);
      if (UNUSED.includes(k)) b.disabled = true;
      b.addEventListener("click", () => { b.blur(); press(k); });
      keys[k] = b; div.append(b);
    });
    $("keyboard").append(div);
  });

  function paintKey(letter, state) {
    const key = keys[letter];
    if (!key || RANK[key.dataset.state] >= RANK[state]) return;
    key.classList.remove("absent", "present", "correct");
    key.classList.add(state);
    key.dataset.state = state;
    key.setAttribute("aria-label", `${letter}, ${NAMES[state]}`);
  }

  function render() {
    Object.values(keys).forEach(k => {
      k.classList.remove("absent", "present", "correct");
      delete k.dataset.state;
    });
    const { guesses } = game();
    lines.forEach((line, r) => {
      const word = guesses[r] ? upper(guesses[r]) : "";
      const marks = guesses[r] ? score(guesses[r], ANSWER) : null;
      [...line.children].forEach((tile, i) => {
        tile.textContent = word[i] || "";
        tile.className = "tile" + (marks ? " " + marks[i] : "");
        if (marks) { tile.setAttribute("aria-label", `${word[i]}, ${NAMES[marks[i]]}`); paintKey(word[i], marks[i]); }
        else tile.removeAttribute("aria-label");
      });
    });
    renderInput();
  }

  // Aktif satır: yazılan harfler ve seçili kutu
  function renderInput() {
    const { guesses, finished } = game();
    lines.forEach((line, r) => line.classList.toggle("active", !finished && r === guesses.length));
    if (finished || guesses.length >= 6) return;
    [...lines[guesses.length].children].forEach((tile, i) => {
      const ch = current[i];
      if (tile.textContent !== ch) tile.textContent = ch;
      tile.classList.toggle("filled", !!ch);
      tile.classList.toggle("selected", i === cursor);
    });
  }

  function select(row, col) {
    if (busy || game().finished || row !== game().guesses.length) return;
    cursor = col;
    renderInput();
  }

  let toastTimer;
  function toast(msg, ms = 1800) {
    const t = $("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), ms);
  }

  function shake(msg) {
    const line = lines[game().guesses.length];
    toast(msg);
    line.classList.remove("shake"); void line.offsetWidth; line.classList.add("shake");
  }

  // ---------- Girdi ----------
  function press(k) {
    if (busy || game().finished) return;
    if (todayNumber() !== DAY) return location.reload();
    if (k === "ENTER") return submit();
    if (k === "LEFT") cursor = Math.max(0, cursor - 1);
    else if (k === "RIGHT") cursor = Math.min(4, cursor + 1);
    else if (k === "DEL") {
      if (!current[cursor] && cursor > 0) cursor--;
      current[cursor] = "";
    } else {
      if (UNUSED.includes(k)) return;
      current[cursor] = k;
      cursor = Math.min(4, cursor + 1);
    }
    renderInput();
  }

  document.addEventListener("keydown", e => {
    if (document.querySelector("dialog[open]") || e.ctrlKey || e.metaKey || e.altKey) return;
    let k = { Enter: "ENTER", Backspace: "DEL", ArrowLeft: "LEFT", ArrowRight: "RIGHT" }[e.key] || null;
    if (!k && e.key.length === 1) {
      const ch = upper(e.key);
      if (LETTERS.includes(ch)) k = ch;
    }
    if (!k) return;
    e.preventDefault();
    keys[k]?.classList.add("pressed");
    setTimeout(() => keys[k]?.classList.remove("pressed"), 100);
    press(k);
  });

  async function submit() {
    if (current.includes("")) return shake("Yetersiz harf");
    const word = lower(current.join(""));
    if (!VALID.has(word)) return shake("Kelime listesinde yok");

    busy = true;
    const before = game();
    const guesses = [...before.guesses, word];
    const won = word === ANSWER;
    const finished = won || guesses.length === 6;
    games[DAY] = { guesses, won, finished };
    resetRow();
    save();
    push(DAY);
    lines.forEach(l => l.classList.remove("active"));

    const row = guesses.length - 1;
    const marks = score(word, ANSWER);
    const tiles = [...lines[row].children];
    for (let i = 0; i < 5; i++) {
      tiles[i].classList.add("flip");
      await sleep(250);                       // kare yan dönünce rengini değiştir
      tiles[i].classList.remove("filled", "selected");
      tiles[i].classList.add(marks[i]);
      tiles[i].setAttribute("aria-label", `${upper(word[i])}, ${NAMES[marks[i]]}`);
      await sleep(250);
      tiles[i].classList.remove("flip");
      tiles[i].classList.add("lit");
    }
    marks.forEach((m, i) => paintKey(upper(word[i]), m));
    renderInput();                             // sıradaki satırı aç

    if (finished) {
      if (won) {
        toast(["İnanılmaz!", "Müthiş!", "Harika!", "Çok iyi!", "Güzel!", "Kıl payı!"][row], 2500);
        for (const tile of tiles) { tile.classList.remove("lit"); tile.classList.add("win"); await sleep(90); }
        confetti();
      } else toast(`Doğru kelime: ${upper(ANSWER)}`, 4000);
      await sleep(1600);
      busy = false;
      openStats();
    }
    busy = false;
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

  // ---------- İstatistik ----------
  function stats() {
    const done = Object.entries(games).filter(([, g]) => g.finished).map(([d, g]) => [+d, g]).sort((a, b) => a[0] - b[0]);
    const dist = [0, 0, 0, 0, 0, 0];
    let wins = 0, run = 0, best = 0, prev = null;
    for (const [d, g] of done) {
      if (g.won) {
        wins++; dist[g.guesses.length - 1]++;
        run = prev === d - 1 ? run + 1 : 1; prev = d;
        best = Math.max(best, run);
      } else { run = 0; prev = null; }
    }
    const streak = prev !== null && prev >= DAY - 1 ? run : 0;
    return { played: done.length, pct: done.length ? Math.round(wins * 100 / done.length) : 0, streak, best, dist };
  }

  function openStats() {
    const s = stats(), g = game();
    $("numbers").replaceChildren(...[[s.played, "Oynanan"], ["%" + s.pct, "Kazanma"], [s.streak, "Güncel seri"], [s.best, "En iyi seri"]]
      .map(([v, label]) => el("div", {}, el("b", { textContent: v }), el("span", { textContent: label }))));
    const max = Math.max(1, ...s.dist);
    $("dist").replaceChildren(...s.dist.map((n, i) => {
      const bar = el("div", { className: "bar" + (g.won && g.guesses.length === i + 1 ? " now" : ""), textContent: n });
      bar.style.width = `${Math.max(8, n * 90 / max)}%`;
      return el("div", { className: "bar-row" }, el("span", { textContent: i + 1 }), bar);
    }));
    $("after").hidden = !g.finished;
    $("result").hidden = !g.finished;
    $("result").textContent = g.finished ? `Günün kelimesi: ${upper(ANSWER)}` : "";
    $("signin-promo").replaceChildren();
    if (db && !user) $("signin-promo").append(
      el("p", { className: "muted", textContent: "Serin kaybolmasın ve sıralamaya girebilmek için giriş yap." }), googleButton());
    show("stats");
  }

  async function share() {
    const g = game(), symbols = document.documentElement.classList.contains("symbols");
    const map = symbols ? { correct: "🟦", present: "🟧", absent: "⬛" } : { correct: "🟩", present: "🟨", absent: "🟥" };
    const text = `Harfle #${DAY} ${g.won ? g.guesses.length : "X"}/6\n\n` +
      g.guesses.map(w => score(w, ANSWER).map(m => map[m]).join("")).join("\n") +
      `\n\n${g.won ? `Bugünün kelimesini ${g.guesses.length} tahminde bildim` : "Bugünün kelimesini bulamadım"}` +
      `\n${location.origin}${location.pathname}`;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); $("share").textContent = "Kopyalandı ✓"; setTimeout(() => $("share").textContent = "Sonucu paylaş", 2000); }
    } catch (e) {
      if (e.name !== "AbortError") prompt("Sonucunu kopyala:", text);
    }
  }

  setInterval(() => {
    const now = new Date(), ist = new Date(now.getTime() + 3 * 36e5);   // Türkiye: sabit UTC+3
    let left = 86400 - (ist.getUTCHours() * 3600 + ist.getUTCMinutes() * 60 + ist.getUTCSeconds());
    const pad = n => String(n).padStart(2, "0");
    $("countdown").textContent = `${pad(left / 3600 | 0)}:${pad(left % 3600 / 60 | 0)}:${pad(left % 60)}`;
    if (todayNumber() !== DAY && !busy) location.reload();
  }, 1000);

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

  // ---------- Ayarlar ----------
  const settings = read("harfle:settings", { dark: matchMedia("(prefers-color-scheme: dark)").matches, symbols: false });
  for (const name of ["dark", "symbols"]) {
    const box = $("set-" + name);
    box.checked = settings[name];
    document.documentElement.classList.toggle(name, settings[name]);
    box.addEventListener("change", () => {
      settings[name] = box.checked;
      document.documentElement.classList.toggle(name, box.checked);
      write("harfle:settings", settings);
    });
  }

  // ---------- Hesap ve bulut ----------
  function googleButton() {
    const b = el("button", { type: "button", className: "google", textContent: "Google ile giriş yap" });
    b.addEventListener("click", async () => {
      const { error } = await db.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname } });
      if (error) toast("Giriş yapılamadı. Lütfen tekrar dene.", 3000);
    });
    return b;
  }

  function renderAccount() {
    const area = $("account-area"), top = $("account");
    area.replaceChildren();
    top.hidden = !db;
    if (!db) return;
    top.textContent = user ? (nickname || "Takma ad seç") : "Giriş yap";
    top.onclick = () => user ? (nickname ? show("settings") : openNick()) : show("settings");
    if (!user) return area.append(googleButton());
    const rename = el("button", { type: "button", className: "link", textContent: "Takma adı değiştir" });
    rename.onclick = openNick;
    const out = el("button", { type: "button", className: "google", textContent: "Çıkış yap" });
    out.onclick = async () => { await db.auth.signOut(); $("settings").close(); };
    area.append(el("p", { textContent: nickname ? `Giriş yapıldı: ${nickname}` : "Giriş yapıldı" }), rename, out);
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
      return void ($("nick-error").textContent = "3–16 karakter: harf, rakam, boşluk veya _ kullan.");
    const { error } = await db.from("profiles").upsert({ id: user.id, nickname: name });
    if (error) return void ($("nick-error").textContent = error.code === "23505" ? "Bu takma ad alınmış." : "Kaydedilemedi. Tekrar dene.");
    nickname = name;
    $("nick").close();
    renderAccount();
    toast("Takma adın kaydedildi");
  });

  const fromRow = r => ({ guesses: r.guesses, won: r.won, finished: r.finished });

  // Bir günün oyununu buluta yazar. Başka cihazda farklı ilerlediyse buluttakini esas alır.
  let queue = Promise.resolve();
  function push(day) {
    if (!db || !user) return queue;
    const uid = user.id;
    queue = queue.then(async () => {
      const g = games[day];
      if (!g || user?.id !== uid) return;
      const { error } = await db.from("games").upsert(
        { user_id: uid, day, guesses: g.guesses, won: g.won, finished: g.finished }, { onConflict: "user_id,day" });
      if (!error) return;
      const { data } = await db.from("games").select("*").eq("day", day).maybeSingle();
      if (user?.id !== uid) return;
      if (data && (data.finished || data.guesses.length >= g.guesses.length)) {
        if (JSON.stringify(data.guesses) === JSON.stringify(g.guesses)) return;
        games[day] = fromRow(data); save(); resetRow(); if (!busy) render();
        toast("Oyun diğer cihazındaki haliyle güncellendi", 3000);
      } else toast("Buluta kaydedilemedi, sonra tekrar denenecek", 3000);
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

  async function sync() {
    const uid = user.id;
    const guest = read("harfle:guest", {});
    games = read(storeKey(), {});
    resetRow();
    render();
    try {
      let rows = await fetchRows();
      if (!rows.length) {
        // Yeni hesap: misafirken oynananları aktar
        const past = Object.entries(guest).filter(([d, g]) => +d < DAY && g.finished)
          .map(([d, g]) => ({ day: +d, guesses: g.guesses, won: g.won }));
        if (past.length) {
          const { error } = await db.rpc("import_history", { history: past });
          if (error) throw error;
          rows = await fetchRows();
        }
        if (guest[DAY] && !games[DAY]) games[DAY] = guest[DAY];
        write("harfle:guest", {});
      }
      if (user?.id !== uid) return;
      for (const r of rows) {
        const local = games[r.day];
        if (!local || r.finished || r.guesses.length >= local.guesses.length) games[r.day] = fromRow(r);
      }
      save(); render();
      const cloudToday = rows.find(r => r.day === DAY);
      if (games[DAY] && (!cloudToday || cloudToday.guesses.length < games[DAY].guesses.length)) push(DAY);
      if (games[DAY - 1] && !rows.some(r => r.day === DAY - 1 && r.finished)) push(DAY - 1);

      const { data, error } = await db.from("profiles").select("nickname").eq("id", uid).maybeSingle();
      if (error) throw error;
      nickname = data?.nickname || null;
      renderAccount();
      if (!nickname) openNick();
    } catch (e) {
      console.error(e);
      toast("Bulutla eşitlenemedi. İnternetini kontrol et.", 3500);
    }
  }

  function onSession(session) {
    const next = session?.user || null;
    if (next?.id === user?.id) return;
    user = next; nickname = null; resetRow();
    renderAccount();
    if (user) sync();
    else { games = read("harfle:guest", {}); render(); }
  }

  function initCloud() {
    if (!CFG.SUPABASE_URL || !CFG.SUPABASE_KEY || !window.supabase) return;
    db = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY);
    renderAccount();
    // Supabase çağrıları bu geri çağrının dışında yapılmalı (kilitlenmeyi önler).
    db.auth.onAuthStateChange((_event, session) => setTimeout(() => onSession(session), 0));
  }
  addEventListener("online", () => user && push(DAY));

  // ---------- Sıralama ----------
  let boardKind = "today";
  const HEADS = { today: ["Tahmin"], streak: ["Seri", "En iyi"], all: ["Puan", "Galibiyet"] };
  async function loadBoard(kind) {
    boardKind = kind;
    document.querySelectorAll(".tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.kind === kind));
    const box = $("board"), say = text => box.replaceChildren(el("p", { textContent: text }));
    if (!db) return say("Sıralama şu anda kullanılamıyor.");
    say("Yükleniyor…");
    await queue;
    const { data, error } = await db.rpc("leaderboard", { kind });
    if (kind !== boardKind) return;
    if (error) return say("Sıralama yüklenemedi. Biraz sonra tekrar dene.");
    const heads = ["#", "Oyuncu", ...HEADS[kind]];
    const tr = (cells, tag = "td") => el("tr", {}, ...cells.map(c => el(tag, { textContent: c })));
    if (!data.length) say("Henüz kimse yok. İlk sen ol!");
    else box.replaceChildren(el("table", {}, tr(heads, "th"), ...data.map(r => {
      const row = tr([r.rank, r.nickname, r.value, r.detail].slice(0, heads.length));
      if (r.is_me) row.className = "me";
      return row;
    })));
    if (kind === "all") box.append(el("p", { className: "muted", textContent: "1. tahminde bilen 6 puan, 6. tahminde bilen 1 puan alır." }));
    box.append(el("p", { className: "muted", textContent: user ? "Misafirken oynanan oyunlar sıralamaya sayılmaz." : "Sıralamaya girmek için giriş yap." }));
  }
  document.querySelectorAll(".tabs button").forEach(b => b.addEventListener("click", () => loadBoard(b.dataset.kind)));

  // ---------- Başlat ----------
  $("daylabel").textContent = `Günlük kelime oyunu · #${DAY}`;
  render();
  if (!read("harfle:seen", false)) { show("help"); write("harfle:seen", true); }
  window.Harfle = { initCloud };
})();
