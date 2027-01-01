// Yılbaşı teması: yalnızca 1 Ocak 2027'de (İstanbul saati) görünür, gece yarısı kendiliğinden kalkar.
(() => {
  const DATE = "2027-01-01";
  const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());
  if (today() !== DATE) return;

  const root = document.documentElement;
  const css = Object.assign(document.createElement("link"), { rel: "stylesheet", href: "newyear.css?v=1.9.3b" });
  document.head.append(css);
  root.classList.add("newyear");

  const make = (tag, props) => Object.assign(document.createElement(tag), props);
  const added = [
    make("p", { id: "ny-banner", textContent: "🎉 Mutlu Yıllar! Hoş geldin 2027 🎆" }),
    make("p", { className: "ny-wish", textContent: "🥂 Yeni yılın neşeli, serin uzun olsun!" }),
    make("p", { className: "ny-wish", textContent: "🎊 2027'nin ilk günü kutlu olsun!" })
  ];
  document.querySelector("header").after(added[0]);
  document.getElementById("home").prepend(added[1]);
  document.querySelector("#stats .hero").prepend(added[2]);

  // ---------- Havai fişek ----------
  let launch = () => {}, stop = () => {};
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const canvas = make("canvas", { id: "fireworks" });
    canvas.setAttribute("aria-hidden", "true");
    document.body.append(canvas);
    added.push(canvas);
    const x = canvas.getContext("2d");
    const colors = ["#ffd54a", "#ff5d73", "#5ee6a8", "#6cb6ff", "#d78bff", "#ffffff", "#ff9f43"];
    let sparks = [], rockets = [], frame = 0, last = 0;
    const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
    addEventListener("resize", resize);
    resize();

    const rocket = () => rockets.push({
      x: canvas.width * (.12 + Math.random() * .76), y: canvas.height,
      to: canvas.height * (.1 + Math.random() * .4), color: colors[Math.random() * colors.length | 0]
    });
    const burst = r => {
      for (let i = 0; i < 56; i++) {
        const a = i / 56 * Math.PI * 2, v = 1 + Math.random() * 2.6;
        sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color: r.color });
      }
    };
    const draw = now => {
      const step = Math.min(3, (now - last) / 16.7 || 1);
      last = now;
      x.clearRect(0, 0, canvas.width, canvas.height);
      rockets = rockets.filter(r => {
        r.y -= 9 * step;
        x.globalAlpha = 1; x.fillStyle = r.color; x.fillRect(r.x - 1.5, r.y, 3, 12);
        if (r.y > r.to) return true;
        burst(r);
        return false;
      });
      sparks = sparks.filter(s => {
        s.x += s.vx * step; s.y += s.vy * step; s.vy += .035 * step; s.life -= .014 * step;
        if (s.life <= 0) return false;
        x.globalAlpha = s.life; x.fillStyle = s.color;
        x.beginPath(); x.arc(s.x, s.y, 2.2, 0, 7); x.fill();
        return true;
      });
      frame = rockets.length || sparks.length ? requestAnimationFrame(draw) : 0;
    };
    launch = count => {
      for (let i = 0; i < count; i++) setTimeout(() => {
        if (document.hidden || !canvas.isConnected) return;
        rocket();
        if (!frame) { last = performance.now(); frame = requestAnimationFrame(draw); }
      }, i * 280);
    };
    launch(10);                                   // açılış gösterisi
    const every = setInterval(() => launch(1), 2600);
    stop = () => { clearInterval(every); cancelAnimationFrame(frame); };
  }

  window.NewYear = { celebrate: () => launch(14), wish: "🎆 Mutlu yıllar!" };

  const watch = setInterval(() => {
    if (today() === DATE) return;
    clearInterval(watch); stop();
    root.classList.remove("newyear");
    added.forEach(e => e.remove());
    css.remove();
    delete window.NewYear;
  }, 15000);
})();
