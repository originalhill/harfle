// Gizlilik ve çerez sayfalarını metinler.js'ten doldurur.
(() => {
  const name = document.body.dataset.page, page = window.HARFLE_TEXT[name], config = window.HARFLE_CONFIG;
  document.title = `${page.baslik} – Harfle`;
  document.getElementById("title").textContent = page.baslik;
  document.getElementById("date").textContent = page.tarih;
  const body = document.getElementById("body");
  body.innerHTML = page.metin.join("\n");
  body.querySelectorAll("[data-name]").forEach(e => e.textContent = config.CONTROLLER_NAME || T("sayfa.sorumluYok"));
  body.querySelectorAll("[data-mail]").forEach((e, i) => {
    if (config.CONTACT_EMAIL) e.replaceChildren(Object.assign(document.createElement("a"), { href: "mailto:" + config.CONTACT_EMAIL, textContent: config.CONTACT_EMAIL }));
    else e.textContent = T(i ? "sayfa.ustAdres" : "sayfa.epostaYok");
  });
  document.getElementById("version").textContent = `v${T("surumNotlari")[0][0]}`;
})();
