/* ================================================================
   Bilder, Porträts, Symbole, Wales-Karte (geografisch nach Koordinaten)
   ================================================================ */
const IMGURL = {};
Object.keys(typeof IMG_B64 !== "undefined" ? IMG_B64 : {}).forEach(k => IMGURL[k] = "data:image/webp;base64," + IMG_B64[k]);

function portrait(who){
  const c = CAST[who] || {};
  if(c.img && IMGURL[c.img]) return `<img src="${IMGURL[c.img]}" alt="${c.name || who}">`;
  if(who === "sys") return `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#3a3216"/><text x="20" y="27" text-anchor="middle" font-size="20" fill="#ffd36b" font-weight="bold">i</text></svg>`;
  const ini = (c.name || who).replace(/^(Mrs|Mr|Dr) /, "").charAt(0);
  return `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#1c2a44" stroke="${c.col || "#7fd4ff"}" stroke-width="2"/><text x="20" y="26" text-anchor="middle" font-size="17" fill="${c.col || "#7fd4ff"}" font-family="sans-serif" font-weight="bold">${ini}</text></svg>`;
}
// Hintergrund: Bild oder gezeichneter Ersatz (Berge, Himmel)
function sceneArt(id){
  if(IMGURL[id]) return `<img class="scimg" src="${IMGURL[id]}" alt="">`;
  const pal = {h02:["#0c1830", "#24406a"], h12:["#0a0f1d", "#3a2030"], h13:["#ffcf8a", "#7ab0d8"], h10:["#06090f", "#142030"]}[String(id).slice(0, 3)] || ["#1b3556", "#5a86b0"];
  return `<svg class="scimg" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pal[0]}"/><stop offset="1" stop-color="${pal[1]}"/></linearGradient></defs><rect width="160" height="90" fill="url(#sk)"/><path d="M0 70 L30 42 L52 60 L80 28 L104 55 L126 40 L160 66 L160 90 L0 90Z" fill="#203a3a" opacity=".9"/><path d="M0 80 L40 62 L76 76 L118 60 L160 78 L160 90 L0 90Z" fill="#13261f"/></svg>`;
}
const ICON = {
  menu:`<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  bag:`<svg viewBox="0 0 24 24"><path d="M7 8V6a5 5 0 0 1 10 0v2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="4" y="8" width="16" height="13" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 13h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  map:`<svg viewBox="0 0 24 24"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`,
};
function itemIcon(k){
  const S2 = (b) => `<svg viewBox="0 0 24 24" class="ii">${b}</svg>`;
  return {
    bag:S2(`<rect x="5" y="8" width="14" height="13" rx="3" fill="#3d7bd9"/><path d="M8 8V6a4 4 0 0 1 8 0v2" fill="none" stroke="#9cc4ff" stroke-width="2"/>`),
    tablet:S2(`<rect x="4" y="3" width="16" height="18" rx="2.5" fill="#1d2f4d" stroke="#33e0c4" stroke-width="1.5"/><rect x="6.5" y="6" width="11" height="10" rx="1" fill="#33e0c4" opacity=".35"/><circle cx="12" cy="18.5" r="1" fill="#33e0c4"/>`),
    ticket:S2(`<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z" fill="#f2c14e"/><path d="M14 7v10" stroke="#8a6a1c" stroke-dasharray="2 2"/>`),
    card:S2(`<rect x="5" y="3" width="14" height="18" rx="2" fill="#d33"/><path d="M9 13c1-4 5-4 6-1-2-1-3 0-3 2" fill="none" stroke="#fff" stroke-width="1.5"/>`),
    bottle:S2(`<path d="M10 2h4v4l2 3v12a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9l2-3z" fill="#3f9f6a"/><rect x="10" y="11" width="4" height="6" fill="#f1e3b5"/>`),
    torch:S2(`<rect x="9" y="9" width="6" height="12" rx="1" fill="#555"/><path d="M7 4h10l-2 5H9z" fill="#9b6cff"/><path d="M12 1v2" stroke="#c9b3ff" stroke-width="2"/>`),
    drone:S2(`<rect x="9" y="10" width="6" height="5" rx="1" fill="#4ad6d6"/><path d="M3 8h6M15 8h6M6 8v3M18 8v3" stroke="#bdf" stroke-width="2"/><circle cx="12" cy="12.5" r="1.3" fill="#123"/>`),
    rope:S2(`<path d="M5 20c0-6 14-4 14-10 0-3-3-5-6-4" fill="none" stroke="#c8a165" stroke-width="2.4"/><path d="M13 6l3-3M13 6l4 1" stroke="#ccc" stroke-width="2"/>`),
  }[k] || S2(`<rect x="5" y="5" width="14" height="14" rx="3" fill="#888"/>`);
}

/* ---------- Karte von Nordwales ---------- */
const MAPB = {w:600, h:568, lon0:-4.80, lon1:-3.40, lat0:52.65, lat1:53.45};
const P = (lon, lat) => [((lon - MAPB.lon0) / (MAPB.lon1 - MAPB.lon0) * MAPB.w).toFixed(1), ((MAPB.lat1 - lat) / (MAPB.lat1 - MAPB.lat0) * MAPB.h).toFixed(1)];
const poly = pts => pts.map((p, i) => (i ? "L" : "M") + P(p[0], p[1]).join(" ")).join(" ") + "Z";
const MAINLAND = [[-3.40, 53.335], [-3.49, 53.32], [-3.58, 53.295], [-3.72, 53.295], [-3.74, 53.31], [-3.78, 53.325], [-3.83, 53.325], [-3.86, 53.345], [-3.885, 53.33], [-3.84, 53.30], [-3.83, 53.282], [-3.87, 53.285], [-3.93, 53.272], [-3.98, 53.258], [-4.05, 53.245], [-4.12, 53.232], [-4.16, 53.222], [-4.21, 53.19], [-4.275, 53.142], [-4.33, 53.09], [-4.42, 53.00], [-4.53, 52.94], [-4.565, 52.945], [-4.63, 52.90], [-4.72, 52.84], [-4.77, 52.80], [-4.71, 52.795], [-4.58, 52.80], [-4.50, 52.82], [-4.41, 52.885], [-4.23, 52.915], [-4.13, 52.915], [-4.11, 52.86], [-4.05, 52.72], [-4.08, 52.65], [-3.40, 52.65]];
const ANGLESEY = [[-4.165, 53.226], [-4.09, 53.265], [-4.05, 53.31], [-4.16, 53.315], [-4.23, 53.35], [-4.34, 53.415], [-4.45, 53.415], [-4.57, 53.405], [-4.60, 53.33], [-4.63, 53.318], [-4.70, 53.305], [-4.62, 53.275], [-4.52, 53.225], [-4.46, 53.185], [-4.41, 53.137], [-4.33, 53.135], [-4.28, 53.155], [-4.22, 53.19]];
const PLACES = [
  {ch:1, n:"Caernarfon", lon:-4.275, lat:53.142, dx:4, dy:26, a:"middle"},
  {ch:2, n:"Llanddwyn Island", lon:-4.41, lat:53.137, dx:-10, dy:-12, a:"end"},
  {ch:2, n:"Menai Bridge", lon:-4.165, lat:53.224, dx:10, dy:-8, a:"start", small:true},
  {ch:3, n:"Conwy", lon:-3.83, lat:53.28, dx:10, dy:16, a:"start"},
  {ch:4, n:"Beddgelert", lon:-4.10, lat:53.012, dx:-12, dy:16, a:"end"},
  {ch:5, n:"Snowdon", lon:-4.076, lat:53.068, dx:12, dy:4, a:"start"},
  {ch:0, n:"Llanberis (hostel)", lon:-4.13, lat:53.118, dx:12, dy:-4, a:"start", small:true},
];
function walesMap(opts = {}){
  const cur = opts.cur || 0;
  const mtns = [[-4.076, 53.068, 22], [-4.03, 53.13, 15], [-3.99, 53.16, 14], [-3.95, 53.20, 12], [-4.15, 53.04, 12], [-4.20, 53.00, 10], [-3.90, 53.10, 12], [-4.00, 52.96, 11], [-3.85, 52.98, 10], [-4.25, 53.07, 9]];
  let s = `<svg class="walesmap" viewBox="0 0 ${MAPB.w} ${MAPB.h}"><defs><pattern id="wv" width="18" height="10" patternUnits="userSpaceOnUse"><path d="M0 5 q4.5 -4 9 0 t9 0" fill="none" stroke="#2f5d86" stroke-width="1" opacity=".45"/></pattern><radialGradient id="glow"><stop offset="0" stop-color="#ffd36b"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect width="${MAPB.w}" height="${MAPB.h}" fill="#10304f"/><rect width="${MAPB.w}" height="${MAPB.h}" fill="url(#wv)"/>`;
  s += `<path d="${poly(MAINLAND)}" fill="#2d5a3a" stroke="#cfe6b0" stroke-width="2"/><path d="${poly(ANGLESEY)}" fill="#3a6a44" stroke="#cfe6b0" stroke-width="2"/>`;
  s += `<text x="${P(-4.36, 53.30)[0]}" y="${P(-4.36, 53.30)[1]}" class="ml big">ANGLESEY</text><text x="${P(-3.95, 52.80)[0]}" y="${P(-3.95, 52.80)[1]}" class="ml big">SNOWDONIA</text><text x="${P(-4.62, 53.10)[0]}" y="${P(-4.62, 53.10)[1]}" class="ml sea">Irish Sea</text><text x="${P(-4.62, 52.74)[0]}" y="${P(-4.62, 52.74)[1]}" class="ml sea">Cardigan Bay</text><text x="${P(-4.06, 53.38)[0]}" y="${P(-4.06, 53.38)[1]}" class="ml sea">Liverpool Bay ➜</text>`;
  mtns.forEach(([lo, la, r]) => { const [x, y] = P(lo, la).map(Number); s += `<path d="M${x - r} ${y + r * .55} L${x} ${y - r * .75} L${x + r} ${y + r * .55}Z" fill="#5d7b5a" stroke="#a9c39a" stroke-width="1"/><path d="M${x - r * .32} ${y - r * .3} L${x} ${y - r * .75} L${x + r * .32} ${y - r * .3}Z" fill="#eef"/>`; });
  // Route der Mission
  const route = [[-4.13, 53.118], [-4.275, 53.142], [-4.165, 53.224], [-4.41, 53.137], [-3.83, 53.28], [-4.10, 53.012], [-4.076, 53.068]];
  s += `<path d="${route.map((p, i) => (i ? "L" : "M") + P(p[0], p[1]).join(" ")).join(" ")}" fill="none" stroke="#ffd36b" stroke-width="2.5" stroke-dasharray="6 6" opacity=".55"/>`;
  PLACES.forEach(p => {
    const [x, y] = P(p.lon, p.lat).map(Number);
    const done = p.ch && S.done[p.ch], open = p.ch && chapterOpen(p.ch), here = p.ch === cur;
    const col = p.ch === 5 ? "#ff5a5a" : done ? "#6fe08a" : open ? "#ffd36b" : "#9aa7b8";
    if(here) s += `<circle cx="${x}" cy="${y}" r="22" fill="url(#glow)" class="pulse"/>`;
    s += `<g class="mpt" data-ch="${p.ch}"><circle cx="${x}" cy="${y}" r="${p.small ? 5 : 8}" fill="${col}" stroke="#0b1426" stroke-width="2"/>${p.ch ? `<text x="${x}" y="${y + 3.5}" text-anchor="middle" class="mnum">${p.small ? "" : p.ch}</text>` : ""}<text x="${x + p.dx}" y="${y + p.dy}" text-anchor="${p.a}" class="ml ${p.small ? "sm" : ""}">${p.n}${done ? " ✓" : ""}</text></g>`;
  });
  return s + `</svg>`;
}
