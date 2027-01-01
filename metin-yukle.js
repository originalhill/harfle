// metinler.js'teki yazıları sayfaya yerleştirir. T("bolum.ad", { sayi: 3 })
(() => {
  window.T = (path, vars = {}) => {
    const value = path.split(".").reduce((o, k) => o?.[k], window.HARFLE_TEXT);
    if (typeof value !== "string") return value ?? path;
    return value.replace(/\{(\w+)\}/g, (all, k) => vars[k] ?? all);
  };
  const coin = `<em class="coin" role="img" aria-label="${T("genel.altin")}"></em>`;
  const each = (name, fn) => document.querySelectorAll(`[data-${name}]`).forEach(e => fn(e, T(e.getAttribute(`data-${name}`))));
  each("t", (e, text) => e.textContent = text);
  each("t-html", (e, text) => e.innerHTML = text.replaceAll("🪙", coin));
  each("t-aria", (e, text) => e.setAttribute("aria-label", text));
  each("t-title", (e, text) => e.title = text);
  each("t-placeholder", (e, text) => e.placeholder = text);
})();
