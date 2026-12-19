/** Construye iconos pixel-art y decoraciones de la ui*/

const WING_SRC = "public/images/wing.png";
const wingImg = (h) => `<img class="wing-img" src="${WING_SRC}" alt="" draggable="false" style="height:${h}px;width:auto">`;
function wifiSvg() {
  const o = "#5b3d73", p = "#ff4f9e";
  const r = (x, y, w, c) => `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${c}"/>`;
  return `<svg width="${15*1}" height="12" viewBox="0 0 15 12" shape-rendering="crispEdges" aria-hidden="true">`+
    r(4,0,7,o)+r(2,1,2,o)+r(11,1,2,o)+r(4,1,7,p)+r(1,2,1,o)+r(13,2,1,o)+r(2,2,2,p)+r(11,2,2,p)+
    r(5,4,5,o)+r(3,5,2,o)+r(10,5,2,o)+r(5,5,5,p)+r(3,6,1,p)+r(11,6,1,p)+
    r(6,8,3,o)+r(5,9,5,o)+r(6,9,3,p)+"</svg>";
}
const STAR = [
  "...y...",
  "...y...",
  "..yyy..",
  "yyywyyy",
  "..yyy..",
  "...y...",
  "...y..."
];
const PAL_WING = { o: "#b37e19", w: "#fffdf6", y: "#fbe7a0" };
const PAL_WING_COOL = { o: "#8b6fa8", w: "#ffffff", y: "#e6d8ff" };
const PAL_STAR = { y: "#f3c64a", w: "#fff6cf" };
const PAL_STAR_PINK = { y: "#ff8cc6", w: "#ffe3f1" };
const PAL_STAR_WHITE = { y: "#ffffff", w: "#fff6cf" };
const PAL_CRES = { o: "#b37e19", y: "#ffe08a" };

function pixelSvg(rows, pal, px) {
  const h = rows.length;
  const w = rows[0].length;
  let rects = "";
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === "." || !pal[ch]) { x++; continue; }
      let run = 1;
      while (x + run < row.length && row[x + run] === ch) run++;
      rects += `<rect x="${x}" y="${y}" width="${run}" height="1" fill="${pal[ch]}"/>`;
      x += run;
    }
  });
  return `<svg width="${w * px}" height="${h * px}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}

function crescentRows(n) {
  const c = (n - 1) / 2;
  const R = n / 2 - 0.3;
  const bx = c + n * 0.2;
  const by = c - n * 0.08;
  const br = R * 0.82;
  const fill = [];
  for (let y = 0; y < n; y++) {
    fill[y] = [];
    for (let x = 0; x < n; x++) {
      fill[y][x] = Math.hypot(x - c, y - c) <= R && Math.hypot(x - bx, y - by) > br;
    }
  }
  const at = (x, y) => (y >= 0 && y < n && x >= 0 && x < n && fill[y][x]);
  const rows = [];
  for (let y = 0; y < n; y++) {
    let s = "";
    for (let x = 0; x < n; x++) {
      if (!fill[y][x]) s += ".";
      else if (!at(x - 1, y) || !at(x + 1, y) || !at(x, y - 1) || !at(x, y + 1)) s += "o";
      else s += "y";
    }
    rows.push(s);
  }
  return rows;
}
const CRES = crescentRows(12);

const BLOOD_DROP_SVG = `<svg width="11" height="13" viewBox="0 0 12 15" aria-hidden="true" style="display:inline-block;vertical-align:middle;"><path d="M6 0.8 C6 0.8 1.2 6.6 1.2 9.9 C1.2 12.6 3.3 14.4 6 14.4 C8.7 14.4 10.8 12.6 10.8 9.9 C10.8 6.6 6 0.8 6 0.8 Z" fill="#e5254b" stroke="#7d0b22" stroke-width="1"/></svg>`;
const FLOPPY_SVG = `<svg width="14" height="14" viewBox="0 0 14 14" shape-rendering="crispEdges" aria-hidden="true"><rect x="1" y="1" width="12" height="12" fill="#7b6aa8"/><rect x="3" y="1" width="8" height="4" fill="#e9e3f5"/><rect x="8" y="2" width="2" height="2" fill="#7b6aa8"/><rect x="3" y="8" width="8" height="5" fill="#ffffff"/><rect x="4" y="9" width="6" height="1" fill="#b9a1f2"/><rect x="4" y="11" width="6" height="1" fill="#b9a1f2"/></svg>`;
const MOON_ICON = pixelSvg(CRES, PAL_CRES, 1);
const STAR_ICON = pixelSvg(STAR, PAL_STAR, 1.5);

// Desktop icons: 24x24 grids with an automatic outline.
const ICON_PAL = {
  k: "#6a4a86", y: "#f3c64a", Y: "#ffe08a", d: "#c98f1c",
  p: "#ff9bc7", P: "#ffd0e6", l: "#c9b0f5", L: "#ece2ff",
  w: "#ffffff", c: "#fffbe8", r: "#e5254b", g: "#8f7aa8", G: "#cfc4dc"
};
function iGrid() { return Array.from({ length: 24 }, () => Array(24).fill(".")); }
function iRect(g, x, y, w, h, c) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j] && g[j][i] !== undefined) g[j][i] = c;
}
function iCirc(g, cx, cy, r, c) {
  for (let j = 0; j < 24; j++) for (let i = 0; i < 24; i++) if (Math.hypot(i - cx, j - cy) <= r) g[j][i] = c;
}
function iStar(g, cx, cy, c) {
  iRect(g, cx, cy - 2, 1, 5, c);
  iRect(g, cx - 2, cy, 5, 1, c);
  iRect(g, cx - 1, cy - 1, 3, 3, c);
}
function iFinish(g) {
  const out = g.map((r) => r.slice());
  for (let j = 0; j < 24; j++) {
    for (let i = 0; i < 24; i++) {
      if (g[j][i] !== ".") continue;
      const near = [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]].some(([x, y]) => g[y] && g[y][x] !== undefined && g[y][x] !== ".");
      if (near) out[j][i] = "k";
    }
  }
  return pixelSvg(out.map((r) => r.join("")), ICON_PAL, 1);
}
function iconOrb() {
  const g = iGrid();
  iCirc(g, 11.5, 11.5, 10, "y");
  iCirc(g, 11.5, 11.5, 8, "l");
  iCirc(g, 11.5, 11.5, 6, "c");
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    g[Math.round(11 + 9 * Math.sin(a))][Math.round(11 + 9 * Math.cos(a))] = "Y";
  }
  iCirc(g, 11.5, 11.5, 3.6, "d");
  iCirc(g, 12.9, 10.4, 3.1, "c");
  return g;
}
function iconCalendar() {
  const g = iGrid();
  iRect(g, 3, 5, 18, 16, "c");
  iRect(g, 3, 5, 18, 5, "p");
  iRect(g, 7, 2, 2, 5, "g");
  iRect(g, 15, 2, 2, 5, "g");
  [12, 16].forEach((y) => [5, 9, 13, 17].forEach((x) => iRect(g, x, y, 3, 2, "L")));
  iRect(g, 9, 16, 3, 2, "p");
  iRect(g, 13, 12, 3, 2, "P");
  return g;
}
function iconNotes() {
  const g = iGrid();
  iRect(g, 5, 3, 16, 19, "l");
  iRect(g, 5, 3, 2, 19, "g");
  [5, 11, 17].forEach((y) => iRect(g, 3, y, 4, 2, "G"));
  iRect(g, 9, 6, 9, 7, "c");
  iRect(g, 10, 8, 7, 1, "G");
  iRect(g, 10, 10, 5, 1, "G");
  iStar(g, 13, 17, "Y");
  return g;
}
function iconScroll() {
  const g = iGrid();
  iRect(g, 6, 5, 13, 14, "c");
  iRect(g, 4, 3, 17, 3, "Y");
  iRect(g, 4, 18, 17, 3, "Y");
  iRect(g, 4, 5, 17, 1, "d");
  iRect(g, 4, 18, 17, 1, "d");
  iRect(g, 8, 8, 9, 1, "G");
  iRect(g, 8, 10, 7, 1, "G");
  iStar(g, 12, 14, "y");
  return g;
}
function iconCartridge() {
  const g = iGrid();
  iRect(g, 4, 3, 16, 18, "g");
  iRect(g, 4, 3, 16, 1, "G");
  iRect(g, 6, 6, 12, 8, "P");
  iCirc(g, 11.5, 10, 2.8, "d");
  iCirc(g, 12.8, 9.2, 2.4, "P");
  iRect(g, 8, 16, 8, 5, "G");
  iRect(g, 10, 17, 1, 4, "g");
  iRect(g, 13, 17, 1, 4, "g");
  return g;
}
function iconGear() {
  const g = iGrid();
  [[11,2],[11,19],[2,11],[19,11]].forEach(([x,y]) => iRect(g, x, y, 3, 3, "g"));
  [[6,6],[17,6],[6,17],[17,17]].forEach(([x,y]) => iCirc(g, x, y, 1.9, "g"));
  iCirc(g, 11.5, 11.5, 7.4, "g");
  iCirc(g, 11.5, 11.5, 3.1, "d");
  return g;
}
function iconStats() {
  const g = iGrid();
  iRect(g, 3, 19, 18, 2, "d");
  iRect(g, 5, 12, 4, 7, "P");
  iRect(g, 10, 6, 4, 13, "y");
  iRect(g, 15, 9, 4, 10, "c");
  return g;
}
const ICON_SVG = {
  cycle: iFinish(iconOrb()),
  calendar: iFinish(iconCalendar()),
  notes: iFinish(iconNotes()),
  tips: iFinish(iconScroll()),
  backup: `<svg width="33" height="33" viewBox="0 0 33 33" shape-rendering="crispEdges" aria-hidden="true"><image href="public/images/gear.png" width="33" height="33" style="image-rendering:pixelated"/></svg>`,
  stats: iFinish(iconStats())
};

function buildAmbient() {
  return; // ambient decoration is disabled
  const wing = wingImg(34);
  const items = [
    { h: wing, s: "left:2%;top:40%" },
    { h: wing, s: "right:2%;top:30%;transform:scaleX(-1)" },
    { h: wing, s: "left:56%;bottom:14%;transform:scaleX(-1)" },
    { h: pixelSvg(STAR, PAL_STAR, 2), s: "left:60%;top:10%", c: "twinkle" },
    { h: pixelSvg(STAR, PAL_STAR, 2), s: "right:11%;top:62%", c: "twinkle d2" },
    { h: pixelSvg(STAR, PAL_STAR_PINK, 2), s: "left:8%;top:22%", c: "twinkle d3" },
    { h: pixelSvg(STAR, PAL_STAR_PINK, 2), s: "left:31%;bottom:26%", c: "twinkle" },
    { h: pixelSvg(STAR, PAL_STAR_WHITE, 2), s: "right:30%;top:8%", c: "twinkle d2" },
    { h: pixelSvg(STAR, PAL_STAR_WHITE, 1), s: "left:47%;top:46%", c: "twinkle d3" },
    { h: pixelSvg(CRES, PAL_CRES, 3), s: "right:6%;top:12%" },
    { h: pixelSvg(CRES, PAL_CRES, 3), s: "left:5%;bottom:12%" },
    { h: pixelSvg(CRES, PAL_CRES, 2), s: "right:22%;bottom:22%" }
  ];
  $("ambient").innerHTML = items
    .map((i) => `<span class="amb-item ${i.c || ""}" style="${i.s}">${i.h}</span>`)
    .join("");
}

function buildStaticSprites() {
  $("wifi-ico").innerHTML = wifiSvg();
  $("plate-wing-l").innerHTML = wingImg(40);
  $("plate-wing-r").innerHTML = wingImg(40);
  $("plate-moon").innerHTML = pixelSvg(CRES, PAL_CRES, 2);
  $("orn-tl").innerHTML = pixelSvg(STAR, PAL_STAR, 2);
  $("orn-tr").innerHTML = pixelSvg(STAR, PAL_STAR_PINK, 2);
  $("orn-bl").innerHTML = pixelSvg(CRES, PAL_CRES, 2);
  $("orn-br").innerHTML = pixelSvg(CRES, PAL_CRES, 2);
  $("tips-wing-l").innerHTML = wingImg(22);
  $("tips-wing-r").innerHTML = wingImg(22);
  $("orb-wings").innerHTML =
    wingImg(22) +
    pixelSvg(CRES, PAL_CRES, 1.5) +
    `<span class="flip">${wingImg(22)}</span>`;
  $("floppy-ico").innerHTML = FLOPPY_SVG;
  $("tw-ico").innerHTML = ICON_SVG.cycle;
  $("stat-drop").innerHTML = BLOOD_DROP_SVG;
}
