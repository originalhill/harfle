// Bulmaca ekranının arka plan çizimleri (şehir sırasıyla). Hepsi Harfle için elle çizildi.
(() => {
  const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");

  const gull = (x, y, s, delay) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="fly" style="animation-delay:${delay}s">
    <path d="M-13 2 Q-7 -7 0 0 Q7 -7 13 2 Q6 -3 0 3 Q-6 -3 -13 2Z" fill="#fff" stroke="#5b6b82" stroke-width="1"/></g></g>`;

  // Boğaz köprüsü: iki ayak, ana halat, askılar
  const bridge = `<g stroke="#8c97ab" fill="none">
    <path d="M196 112 Q215 100 232 48 Q300 150 368 48 Q385 100 420 114" stroke-width="2.5"/>
    ${many(13, i => { const x = 242 + i * 9.6, t = (x - 232) / 136; return `<line x1="${x}" x2="${x}" y1="${48 + 204 * t * (1 - t)}" y2="118"/>`; })}
    <g fill="#b8475a" stroke="none">
      <rect x="226" y="44" width="5" height="112"/><rect x="236" y="44" width="5" height="112"/><rect x="226" y="54" width="15" height="4"/><rect x="226" y="82" width="15" height="4"/>
      <rect x="359" y="44" width="5" height="112"/><rect x="369" y="44" width="5" height="112"/><rect x="359" y="54" width="15" height="4"/><rect x="359" y="82" width="15" height="4"/>
    </g>
    <rect x="186" y="117" width="260" height="5" fill="#6d7890" stroke="none"/></g>`;

  // Kız Kulesi
  const tower = `<g transform="translate(132 150)">
    <path d="M-34 12 Q-28 -2 -8 -1 L22 -1 Q34 2 36 12Z" fill="#9a8f80"/>
    <rect x="-22" y="-16" width="34" height="18" fill="#f3e9d8"/>
    <path d="M-25 -16 L15 -16 L10 -23 L-20 -23Z" fill="#c0583f"/>
    ${many(4, i => `<rect x="${-18 + i * 8}" y="-11" width="3.5" height="7" rx="1.7" fill="#5b6b82"/>`)}
    <rect x="-3" y="-56" width="17" height="56" fill="#fbf5e9"/>
    <rect x="-6" y="-58" width="23" height="4" fill="#c9bda8"/>
    <rect x="-1" y="-70" width="13" height="12" fill="#f3e9d8"/>
    <rect x="3" y="-67" width="5" height="7" rx="2.5" fill="#5b6b82"/>
    <path d="M-4 -70 Q5.500 -90 15 -70Z" fill="#c0583f"/>
    <line x1="5.500" x2="5.500" y1="-80" y2="-98" stroke="#5b6b82" stroke-width="1.5"/>
    <path d="M6 -98 L20 -94 L6 -90Z" fill="#d7263d"/></g>`;

  // Adalar: yeşil tepeler, çamlar ve küçük köşkler
  const isles = `<g>
    <path d="M-16 140 Q14 92 48 112 Q66 100 92 140Z" fill="#5f9e72"/>
    <path d="M56 140 Q80 116 108 140Z" fill="#78b184"/>
    ${[[14, 116], [24, 110], [66, 114], [40, 118]].map(([x, y]) => `<path d="M${x} ${y} l6 14 h-12Z" fill="#2f6b4a"/>`).join("")}
    ${[[6, 130], [30, 128], [52, 131], [76, 132]].map(([x, y]) => `<rect x="${x}" y="${y}" width="9" height="8" fill="#fbf5e9"/><path d="M${x - 1} ${y} l5.500 -5 l5.500 5Z" fill="#c0583f"/>`).join("")}</g>`;

  // Vapur
  const ferry = `<g class="bob"><g transform="translate(262 158)">
    <path d="M-40 0 H42 L32 14 H-32Z" fill="#fff" stroke="#3b465c" stroke-width="1.5"/>
    <path d="M-33 10 H35" stroke="#b8475a" stroke-width="3"/>
    <rect x="-26" y="-12" width="50" height="12" fill="#fff" stroke="#3b465c" stroke-width="1.5"/>
    ${many(6, i => `<rect x="${-22 + i * 8}" y="-9" width="4" height="5" fill="#5b6b82"/>`)}
    <rect x="-6" y="-25" width="10" height="13" fill="#f2b134" stroke="#3b465c" stroke-width="1.5"/>
    <g class="puff" fill="#fff"><circle cx="2" cy="-32" r="4"/><circle cx="10" cy="-37" r="5.500"/><circle cx="21" cy="-40" r="6.500"/></g></g></g>`;

  // Selimiye Camii: büyük kubbe ve dört ince minare
  const minaret = (x, top) => `<g fill="#e9dcc3" stroke="#a8916c" stroke-width="1">
    <rect x="${x - 3.500}" y="${top}" width="7" height="${150 - top}"/>
    ${[22, 44, 66].map(d => `<rect x="${x - 6}" y="${top + d}" width="12" height="3.500"/>`).join("")}
    <path d="M${x - 4} ${top} L${x} ${top - 22} L${x + 4} ${top}Z" fill="#7d8aa0"/></g>`;
  const mosque = `<g>
    ${minaret(148, 34)}${minaret(252, 34)}${minaret(166, 46)}${minaret(234, 46)}
    <g stroke="#a8916c" stroke-width="1">
      <rect x="150" y="112" width="100" height="38" fill="#f2e7d0"/>
      <rect x="165" y="96" width="70" height="17" fill="#e9dcc3"/>
      <path d="M166 96 Q170 56 200 54 Q230 56 234 96Z" fill="#8f9db3"/>
      <path d="M146 112 Q158 88 172 112Z M228 112 Q242 88 254 112Z" fill="#8f9db3"/>
    </g>
    <path d="M200 54 V40 M197 43 a3.500 3.500 0 1 0 6 0" stroke="#d9a21b" stroke-width="2" fill="none"/>
    ${many(7, i => `<path d="M${157 + i * 13} 150 v-16 a4 4 0 0 1 8 0 v16Z" fill="#8a7352"/>`)}
    ${many(6, i => `<rect x="${171 + i * 10.5}" y="101" width="4" height="8" rx="2" fill="#8a7352"/>`)}</g>`;

  // Meriç üzerindeki taş köprü
  const stoneBridge = `<g fill="#c9ab7c" stroke="#8a7352" stroke-width="1">
    <path d="M-20 148 H124 V176 H112 Q100 150 88 176 H76 Q64 150 52 176 H40 Q28 150 16 176 H4 Q-8 150 -20 176Z"/>
    <path d="M-20 142 H124 V148 H-20Z" fill="#b69667"/>
    <path d="M44 142 v-20 h18 v20 M41 122 l12 -9 l12 9Z"/></g>`;

  const sunflower = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="sway">
    <path d="M0 0 V-34" stroke="#3f7d3a" stroke-width="3"/><path d="M0 -14 q-13 -3 -14 -11 q11 -1 14 11 M0 -20 q12 -3 13 -11 q-11 -1 -13 11" fill="#4f9a47"/>
    ${many(10, i => `<ellipse cx="0" cy="-47" rx="3.500" ry="8" fill="#f6c21c" transform="rotate(${i * 36} 0 -37)"/>`)}
    <circle cx="0" cy="-37" r="6.500" fill="#6b431f"/></g></g>`;

  const trees = list => list.map(([x, y, r]) => `<rect x="${x - 2}" y="${y}" width="4" height="${r + 8}" fill="#7a5a36"/><circle cx="${x}" cy="${y}" r="${r}" fill="#5f9e72"/>`).join("");

  // Harf çarkının süslü çerçevesi (100 x 100). Ortası sade kalır ki harfler rahat okunsun.
  const around = (n, shape) => many(n, i => `<g transform="rotate(${i * 360 / n} 50 50)">${shape}</g>`);
  const rim = (color, edge, inner, motif, flower) => `
    <circle cx="50" cy="50" r="47.4" fill="none" stroke="${color}" stroke-width="5.200"/>
    <circle cx="50" cy="50" r="49.6" fill="none" stroke="${edge}" stroke-width=".8"/>
    <circle cx="50" cy="50" r="44.8" fill="none" stroke="${edge}" stroke-width=".8"/>
    <circle cx="50" cy="50" r="43.6" fill="none" stroke="${inner}" stroke-width=".5" stroke-dasharray=".1 2.2" stroke-linecap="round"/>
    ${around(16, motif)}
    <g opacity=".09">${flower}</g>`;

  // İstanbul: İznik çinisi mavisi, beyaz laleler, mercan noktalar
  const cini = rim("#1f5fa8", "#e8b54a", "#1f5fa8",
    `<path d="M50 4 C48.3 4 47.5 2.700 47.7 .7 L49.1 1.900 L50 .3 L50.9 1.900 L52.3 .7 C52.5 2.700 51.7 4 50 4Z" fill="#e4572e" stroke="#fff" stroke-width=".45" stroke-linejoin="round"/>
     <path d="M50 4.200 V5 M50 4.800 Q48.6 4.900 47.9 3.900 M50 4.800 Q51.4 4.900 52.1 3.900" fill="none" stroke="#7fd6c2" stroke-width=".5" stroke-linecap="round"/>
     <g transform="rotate(11.25 50 50)"><circle cx="50" cy="2.600" r=".9" fill="#fff"/></g>`,
    around(8, `<path d="M50 50 C42 42 44 30 50 24 C56 30 58 42 50 50Z" fill="#1f5fa8"/>`));

  // Edirne: yaprak yeşili, minik ayçiçekleri
  const aycicegi = rim("#3f7d4a", "#e8b54a", "#c9871a",
    `${many(8, i => `<ellipse cx="50" cy="1.100" rx=".65" ry="1.350" fill="#ffd23f" transform="rotate(${i * 45} 50 2.600)"/>`)}<circle cx="50" cy="2.600" r=".9" fill="#6b431f"/>
     <g transform="rotate(11.25 50 50)"><ellipse cx="50" cy="2.600" rx="1.700" ry=".7" fill="#a8d08d"/></g>`,
    around(12, `<ellipse cx="50" cy="35" rx="3.500" ry="11" fill="#e0a100"/>`) + `<circle cx="50" cy="50" r="7" fill="#c9871a"/>`);

  window.GEZEGEN_MANZARA = [
    { name: "istanbul", wheel: cini, art: isles + bridge + tower + ferry + gull(70, 55, 1.1, 0) + gull(104, 34, .8, -1.3) + gull(196, 62, .7, -2.1) + gull(322, 20, .9, -.7) },
    { name: "edirne", wheel: aycicegi, art: `<path d="M-20 152 Q60 118 150 146 Q260 112 420 140 V168 H-20Z" fill="#8cbf6a"/>`
        + trees([[120, 132, 11], [276, 130, 13], [296, 138, 9]]) + mosque + stoneBridge
        + [[300, 178, .8], [322, 184, 1], [346, 176, .75], [368, 186, 1.05], [391, 178, .8]].map(a => sunflower(...a)).join("")
        + gull(72, 44, .8, -.4) + gull(310, 52, .7, -1.8) }
  ];
})();
