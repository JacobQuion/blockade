// Blockade page. Works inside the extension and as a plain local page opened by the guard.
const IN_EXT = typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.id;
const store = (IN_EXT && chrome.storage) ? chrome.storage.local : {
  get(d, cb) { let s = {}; try { s = JSON.parse(localStorage.getItem("frsim") || "{}"); } catch (e) {} cb(Object.assign({}, d, s)); },
  set(o) { try { const c = JSON.parse(localStorage.getItem("frsim") || "{}"); localStorage.setItem("frsim", JSON.stringify(Object.assign(c, o))); } catch (e) {} }
};
const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, "0");
const today = new Date().toDateString();
let solvedToday = 0;

// ---------- sad trombone on arrival (plays without a click via the extension's offscreen page) ----------
if (IN_EXT) { try { chrome.runtime.sendMessage({ play: "fail" }); } catch (e) {} }
else { new Audio("trombone.mp3").play().catch(() => {}); }

// ---------- reasons, typed out like an RPG dialog ----------
const REASONS = [
  "YC doesn't care about your Crescendo auto. Your grades and your builds do.",
  "Team 254 got good by practicing. Practice the thing that's actually on Dec 14.",
  "Your robot has a better auto routine than you do right now.",
  "No recruiter has ever asked about your Reefscape cycle times.",
  "Google interviews feel a lot like 61A. The sim doesn't.",
  "Ten minutes of the game turns into two hours. You know this.",
  "Every match you play is a past exam you didn't do.",
  "Eigenvalues won't learn themselves.",
  "Billionaires protect their focus. Start the timer.",
  "You already decided this when you were thinking clearly. Trust that guy.",
  "Your 61A pacemaker says you're behind. The game won't fix that.",
  "Nobody's handing out ranking points for Math 54. Just a grade.",
  "Auto period is over. This is teleop. Drive yourself to the library.",
  "Imagine explaining to a YC partner that you lost finals week to a robot sim.",
  "254 doesn't scout teams that skip finals.",
  "A Google offer pays more than a perfect Rebuilt match.",
  "Strafing and auto intaking won't diagonalize a matrix.",
  "Future billionaire Jacob is watching. He's not impressed.",
  "Valedictorian Jacob would already be on problem three.",
  "One more match is how this always starts."
];
let rIdx = Math.floor(Math.random() * REASONS.length), typing = null;
function typeReason() {
  const n = rIdx % REASONS.length, text = REASONS[n]; rIdx++;
  $("rcount").textContent = `(${n + 1}/${REASONS.length})`;
  const el = $("reason"); let i = 0; clearInterval(typing);
  typing = setInterval(() => { el.textContent = text.slice(0, ++i); if (i >= text.length) clearInterval(typing); }, 28);
}
typeReason(); setInterval(typeReason, 9000);
$("dialog").addEventListener("click", typeReason);

// ---------- counters ----------
store.get({ day: today, todayCount: 0, total: 0, solvedDay: today, solvedToday: 0, resetV: 0 }, (s) => {
  if (s.resetV !== 2) { s.todayCount = 0; s.total = 0; s.resetV = 2; }   // one-time reset of the block count (Dec 3)
  if (s.day !== today) { s.day = today; s.todayCount = 0; }
  if (s.solvedDay !== today) { s.solvedDay = today; s.solvedToday = 0; }
  s.todayCount++; s.total++; store.set(s);
  solvedToday = s.solvedToday;
  $("chipDone").innerHTML = `BLOCKED <b>${s.todayCount}</b> TIME${s.todayCount === 1 ? "" : "S"}`;
});

// ---------- ask Claude ----------
const ASK = "I want to unblock frsim.com and play. Before you let me, interview me hard. Ask me the toughest questions you can about why I'd play right now, so I never want to play again. My Math 54 final is Mon Dec 14 at 5:30 PM and my CS 61A final is Fri Dec 18 at 11:30 AM.";
$("askBtn").href = "https://claude.ai/new?q=" + encodeURIComponent(ASK);

// ---------- pixel art ----------
function sprite(id, rows, pal) {
  const cv = $(id); if (!cv) return; const cx = cv.getContext("2d");
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) { cx.fillStyle = pal[ch]; cx.fillRect(x, y, 1, 1); } }));
}
const C = { o: "#d97757", d: "#a8553a", g: "#ffb38a", b: "#f0eee6", k: "#141413", s: "#8fa876", S: "#5d7449", m: "#3a3833", y: "#ffcc4d", r: "#c8574a", u: "#6a7fd0" };
// claude-ish pixel spark
sprite("logo", [
  "gd........dg",
  "dgd......dgd",
  ".dgd....dgd.",
  "..dgd..dgd..",
  "...dgddgd...",
  "....dggd....",
  "....dood....",
  "...doddod...",
  "..dod..dod..",
  ".dod....dod.",
  "dod......dod",
  "od........do"], C);

// boss icons: a matrix book and a terminal
sprite("bossMath", ["..............",".bbbbbbbbbbbb.",".bmmmmmmmmmmb.",".bm.uuu.uuu.b.",".bm.u.u.u.u.b.",".bm.uuu.uuu.b.",".bm.........b.",".bm.u.u.uuu.b.",".bm.u.u...u.b.",".bm.uuu.uuu.b.",".bmmmmmmmmmmb.",".bbbbbbbbbbbb.","..dddddddddd..",".............."], C);
sprite("bossCs", ["..............",".mmmmmmmmmmmm.",".mrmymsmmmmmm.",".mmmmmmmmmmmm.",".mkkkkkkkkkkm.",".mkgkkkkkkkkm.",".mkkgkkkkkkkm.",".mkgkkbbbkkkm.",".mkkkkkkkkkkm.",".mkkkkkkkkkkm.",".mkkkkkkkkkkm.",".mmmmmmmmmmmm.","....mmmmmm....","..mmmmmmmmmm.."], C);
// sprite("icoRes", [".bbbbbb..","bgggggb..","bgggggbo.","bgkkkgbo.","bgggggbo.","bgkkkgbo.","bgggggbo.",".bbbbbbo.","..oooooo."], { b: "#a8553a", g: "#f0eee6", k: "#8b877c", o: "#d97757" });
sprite("icoSheet", ["............",".SSSSSSSSSS.",".SbbbSbbbbS.",".SSSSSSSSSS.",".SbbbSbbbbS.",".SSSSSSSSSS.",".SbbbSbbbbS.",".SSSSSSSSSS.",".SbbbSbbbbS.",".SSSSSSSSSS.",".SbbbSbbbbS.","............"], { S: "#5d7449", b: "#c3dba8" });
sprite("icoDash", [
  ".aaaaaa.",
  "cccccccc".replace(/c$/, "."),
  "bb......",
  ".bbbbbb.",
  ".bbbbbb.",
  "......dd",
  ".ddddddd",
  ".dddddd."], { a: "#a8eef8", c: "#5ad1e6", b: "#2c84fa", d: "#1b5fc4" });

// ---------- hero scene: Berkeley at dusk ----------
const cv = $("scene"), cx = cv.getContext("2d"); let P = 4;
let W, H, stars = [], birds = [];
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const SKY = ["#15142a", "#1f1d3d", "#2e2850", "#4a3560", "#713f5f", "#a2505a", "#cc6650", "#e58a5f", "#f2b07a"];
let seed = 3; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
function resize() {
  const r = cv.getBoundingClientRect(); P = Math.max(2, Math.min(4, Math.floor(r.height / 105))); W = Math.ceil(r.width / P); H = Math.ceil(r.height / P); cv.width = W; cv.height = H;
  seed = 3; stars = []; for (let i = 0; i < W * H / 40; i++) stars.push([Math.floor(rnd() * W), Math.floor(rnd() * H * 0.45), rnd()]);
  birds = [[0.1, 0.22, 0], [0.16, 0.26, 1.5], [0.22, 0.2, 3]];
}
function skyColor(y, x) {
  const horizon = H * 0.72, t = Math.min(0.999, Math.max(0, y / horizon)) * (SKY.length - 1);
  const i = Math.floor(t), f = t - i;
  return f * 16 > BAYER[y % 4][x % 4] ? SKY[Math.min(i + 1, SKY.length - 1)] : SKY[i];
}
let skyImg = null;
function bakeSky() {
  skyImg = cx.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = skyColor(y, x), n = parseInt(c.slice(1), 16), k = (y * W + x) * 4;
    skyImg.data[k] = n >> 16; skyImg.data[k + 1] = (n >> 8) & 255; skyImg.data[k + 2] = n & 255; skyImg.data[k + 3] = 255;
  }
}
function rect(x, y, w, h, c) { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w, h); }
function campanile(cxp, base, t) {
  // Sather Tower drawn as a square tower seen from a corner: a lit front face (left) and a shaded side face (right)
  const now = new Date(), fw = 9, sw = 7, x0 = cxp - Math.floor((fw + sw) / 2), xs = x0 + fw, shaftH = Math.floor(H * 0.33), top = base - shaftH;
  const F_HI = "#f2e4cf", F = "#dccab0", F_LO = "#c4b195", S = "#9c8a73", S_LO = "#7f6f5c", EDGE = "#fff5e6", WIN = "#4a3d33", WIN_S = "#3a3029";
  // shaft: front face with a soft left-to-right falloff, side face in shadow, bright corner edge between them
  rect(x0, top, fw, shaftH, F); rect(x0, top, 2, shaftH, F_HI); rect(x0 + fw - 3, top, 2, shaftH, F_LO);
  rect(xs, top, sw, shaftH, S); rect(xs + sw - 2, top, 2, shaftH, S_LO); rect(xs - 1, top, 1, shaftH, EDGE);
  // three slim window slits running up the front face, two on the side
  rect(x0 + Math.floor(fw / 2), top + 16, 1, shaftH - 22, WIN);       // one slim slit per face
  rect(xs + Math.floor(sw / 2), top + 16, 1, shaftH - 22, WIN_S);
  rect(x0, base - 3, fw, 3, F_LO); rect(xs, base - 3, sw, 3, S_LO);                          // plinth
  // clock on the front face, a foreshortened one on the side
  const cx0 = x0 + Math.floor(fw / 2), cy = top + 7;
  rect(cx0 - 4, cy - 4, 9, 9, "#c9a227"); rect(cx0 - 3, cy - 3, 7, 7, "#fff6e0");
  rect(xs + 1, cy - 4, 5, 9, "#8f7420"); rect(xs + 2, cy - 3, 3, 7, "#d8cdb5");
  const hr = (now.getHours() % 12 + now.getMinutes() / 60) / 12 * Math.PI * 2, mn = now.getMinutes() / 60 * Math.PI * 2;
  for (let r = 0; r <= 2; r++) rect(cx0 + Math.round(Math.sin(hr) * r), cy - Math.round(Math.cos(hr) * r), 1, 1, "#141413");
  for (let r = 0; r <= 3; r++) rect(cx0 + Math.round(Math.sin(mn) * r), cy - Math.round(Math.cos(mn) * r), 1, 1, "#a8553a");
  // hands on the side clock too, squashed sideways to match the foreshortened face
  const scx = xs + 3;
  for (let r = 0; r <= 2; r++) rect(scx + Math.round(Math.sin(hr) * r * 0.4), cy - Math.round(Math.cos(hr) * r), 1, 1, "#141413");
  for (let r = 0; r <= 3; r++) rect(scx + Math.round(Math.sin(mn) * r * 0.4), cy - Math.round(Math.cos(mn) * r), 1, 1, "#7a3d28");
  // cornice bands (flush), lit on the front and shaded on the side
  const band = (y) => { rect(x0, y, fw, 3, F_HI); rect(xs, y, sw, 3, S); rect(xs - 1, y, 1, 3, EDGE); rect(x0, y + 2, fw, 1, F_LO); };
  band(top - 3);
  // belfry: softly lit arches on the front face, a dimmer one on the side
  const bt = top - 3 - 13;
  rect(x0, bt, fw, 13, F); rect(x0, bt, 2, 13, F_HI); rect(xs, bt, sw, 13, S); rect(xs - 1, bt, 1, 13, EDGE);
  for (let i = 0; i < 2; i++) { const ax = x0 + 1 + i * 4; rect(ax, bt + 3, 2, 9, "#a8803f"); rect(ax, bt + 3, 2, 1, "#7d5c2c"); }
  for (const ax of [xs + 1, xs + 4]) { rect(ax, bt + 3, 2, 9, "#7a5d2e"); rect(ax, bt + 3, 2, 1, "#5a431f"); }
  band(bt - 3);
  // teal copper spire: two faces meeting at the ridge over the corner
  const sh = 20, sb = bt - 3, ridge = xs - 1;
  for (let i = 0; i < sh; i++) {
    const k = 1 - i / sh, y = sb - i, l = Math.round((ridge - x0) * k), r = Math.round((x0 + fw + sw - ridge) * k);
    rect(ridge - l, y, l, 1, i % 4 === 0 ? "#5bb3a8" : "#72cbbf");
    rect(ridge, y, r, 1, i % 4 === 0 ? "#22564f" : "#2c6e66");
  }
  rect(ridge - 1, sb - sh - 3, 2, 3, "#c9a227"); rect(ridge, sb - sh - 6, 1, 3, "#f0eee6");
  // soft shadow on the grass to the right
  for (let i = 0; i < 10; i++) rect(xs + sw + i, base - 1 + (i % 2), 3, 1, "rgba(0,0,0,.28)");
}
// San Francisco skyline, generated once per resize
let city = [];
function bakeCity() {
  seed = 11; city = [];
  const x0 = Math.floor(W * 0.04), x1 = Math.floor(W * 0.38);
  for (let x = x0; x < x1;) {
    const bw = 3 + Math.floor(rnd() * 5), mid = 1 - Math.abs((x - (x0 + x1) / 2) / ((x1 - x0) / 2));
    const bh = Math.floor(4 + mid * H * 0.13 * (0.5 + rnd()));
    const lights = []; for (let i = 0; i < bw * bh / 6; i++) lights.push([Math.floor(rnd() * bw), Math.floor(rnd() * bh), rnd()]);
    city.push({ x, w: bw, h: bh, c: rnd() > 0.5 ? "#2b2444" : "#251f3b", lights });
    x += bw + (rnd() > 0.7 ? 1 : 0);
  }
}
function skyline(wy, t) {
  for (const b of city) {
    rect(b.x, wy - b.h, b.w, b.h, b.c);
    for (const [lx, ly, p] of b.lights) if (Math.sin(t / 60 + p * 40) > -0.6) rect(b.x + lx, wy - b.h + ly, 1, 1, p > 0.7 ? "#ffd27a" : "#e8a36a");
  }
  // Salesforce Tower: tallest, rounded crown
  const sx = Math.floor(W * 0.24), sh = Math.floor(H * 0.27);
  rect(sx, wy - sh, 5, sh, "#2f2849"); rect(sx + 1, wy - sh - 2, 3, 2, "#2f2849"); rect(sx + 2, wy - sh - 3, 1, 1, "#2f2849");
  rect(sx + 1, wy - sh, 3, 3, Math.floor(t / 40) % 2 ? "#ffd27a" : "#f2b07a");     // lit crown
  // Transamerica Pyramid
  const px = Math.floor(W * 0.17), ph = Math.floor(H * 0.23);
  for (let i = 0; i < ph; i++) { const half = Math.max(0, Math.round(3 * (1 - i / ph))); rect(px - half, wy - i, half * 2 + 1, 1, "#2f2849"); }
  rect(px, wy - ph - 3, 1, 3, "#2f2849"); if (Math.floor(t / 30) % 2) rect(px, wy - ph - 4, 1, 1, "#ff5a6a");
  // Sutro Tower on its hill
  const hx = Math.floor(W * 0.07), hy = wy - 3;
  for (let i = 0; i < 9; i++) rect(hx - 9 + i, hy - Math.floor(i / 3), 18 - i * 2, 1, "#231d36");
  const tx = hx, ty = hy - 3;
  rect(tx, ty - 14, 1, 14, "#3a3150"); rect(tx - 3, ty - 12, 7, 1, "#3a3150"); rect(tx - 3, ty - 18, 1, 6, "#c0362c"); rect(tx, ty - 19, 1, 5, "#c0362c"); rect(tx + 3, ty - 18, 1, 6, "#c0362c");
  if (Math.floor(t / 25) % 2) { rect(tx - 3, ty - 19, 1, 1, "#ff5a6a"); rect(tx + 3, ty - 19, 1, 1, "#ff5a6a"); rect(tx, ty - 20, 1, 1, "#ff5a6a"); }
}
function goldenGate(wy) {
  const RED = "#c0362c", HI = "#e0563f", CAB = "#a8453a";
  const t1 = Math.floor(W * 0.47), t2 = Math.floor(W * 0.6), th = Math.floor(H * 0.25), deck = wy - 6;
  const left = t1 - Math.floor((t2 - t1) * 0.42), right = t2 + Math.floor((t2 - t1) * 0.42);
  // main cable (sag between towers, side spans down to the deck)
  const cableY = (x) => {
    if (x < t1) return Math.round(deck - th + (deck - 2 - (deck - th)) * ((t1 - x) / (t1 - left)) ** 1.4);
    if (x > t2) return Math.round(deck - th + (deck - 2 - (deck - th)) * ((x - t2) / (right - t2)) ** 1.4);
    const m = (x - t1) / (t2 - t1) * 2 - 1; return Math.round(deck - th + (th - 4) * (1 - m * m));
  };
  for (let x = left; x <= right; x++) {
    const cy = cableY(x); rect(x, cy, 1, 1, HI);
    if (x % 3 === 0 && cy < deck - 1) rect(x, cy + 1, 1, deck - cy - 1, "rgba(192,54,44,.45)");   // suspenders
  }
  rect(left - 6, deck, right - left + 12, 2, RED); rect(left - 6, deck + 2, right - left + 12, 1, "#7a2420"); // deck
  for (const tx of [t1, t2]) {                                                                   // art deco towers
    rect(tx - 2, deck - th - 2, 1, th + 8, HI); rect(tx + 2, deck - th - 2, 1, th + 8, RED);
    for (let k = 0; k < 4; k++) rect(tx - 2, deck - th + 1 + k * Math.floor(th / 4.5), 5, 1, RED);
    rect(tx - 2, deck - th - 3, 5, 1, HI);
  }
}
let t = 0;
function draw() {
  t++;
  cx.putImageData(skyImg, 0, 0);
  for (const [x, y, p] of stars) { const a = Math.sin(t / 25 + p * 30); if (a > -0.2) rect(x, y, 1, 1, a > 0.8 ? "#ffe9c7" : "#8a85b8"); }
  // small, subtle crescent moon in the top left
  const mx = Math.floor(W * 0.06), my = Math.floor(H * 0.12), mr = 4;
  for (let y = -mr; y <= mr; y++) for (let x = -mr; x <= mr; x++)
    if (x * x + y * y <= mr * mr && (x - 2) * (x - 2) + (y + 1) * (y + 1) > mr * mr) rect(mx + x, my + y, 1, 1, "#e9e6dc");
  const wy = Math.floor(H * 0.72);
  // little rolling hills in the distance (dithered)
  // with a gap (the Golden Gate) where the hills slope down to the water
  const g0 = Math.floor(W * 0.36), g1 = Math.floor(W * 0.5), slope = 16;
  for (let x = 0; x < W; x++) {
    let h = Math.floor(wy - 5 - 4 * Math.sin(x * 0.045 + 1) - 2 * Math.sin(x * 0.13));
    if (x > g0 - slope && x < g1 + slope) {
      const d = x < (g0 + g1) / 2 ? (g0 - x) / slope : (x - g1) / slope;   // 1 at the slope's top, <=0 inside the gap
      if (d <= 0) continue;
      h = Math.round(wy - (wy - h) * Math.sqrt(1 - (1 - Math.min(1, d)) ** 2));   // rounded shoulder
    }
    rect(x, h, 1, wy - h, (x + h) % 2 ? "#4a3560" : "#3d2c52");
  }
  // a short Golden Gate Bridge across the gap
  const RED = "#c0362c", HI = "#d9503f", deck = wy - 3, t1 = Math.round(g0 + (g1 - g0) * 0.2), t2 = Math.round(g0 + (g1 - g0) * 0.8), th = 6;
  for (let x = g0 - 3; x <= g1 + 3; x++) {
    let cy;
    if (x < t1) cy = deck - th + Math.round((th - 1) * (t1 - x) / (t1 - g0 + 3));
    else if (x > t2) cy = deck - th + Math.round((th - 1) * (x - t2) / (g1 + 3 - t2));
    else { const m = (x - t1) / (t2 - t1) * 2 - 1; cy = Math.round(deck - th + (th - 2) * (1 - m * m)); }
    rect(x, cy, 1, 1, HI);
  }
  rect(g0 - 4, deck, g1 - g0 + 9, 1, RED);
  for (const tx of [t1, t2]) { rect(tx, deck - th - 1, 1, th + 4, RED); rect(tx - 1, deck - th - 1, 3, 1, HI); rect(tx - 1, deck - 4, 3, 1, RED); }
  // the ocean with shimmering reflections
  rect(0, wy, W, H - wy, "#2e2850");
  for (let i = 0; i < 40; i++) { const x = (i * 37 + Math.floor(t / 7)) % W; rect(x, wy + 2 + (i % 7), 3 + (i % 3), 1, i % 3 === 0 ? "#e58a5f" : i % 3 === 1 ? "#ffd27a" : "#5a4a80"); }
  // Berkeley hills and campus up front
  const base = Math.floor(H * 0.86), tx = Math.floor(W * 0.72), knollR = 34, knollH = 6;
  for (let x = 0; x < W; x++) {
    let h = Math.floor(base - 1 + 1.5 * Math.sin(x * 0.05) + Math.sin(x * 0.17));
    const dx = (x - tx) / knollR;
    if (Math.abs(dx) < 1) h = Math.min(h, Math.round(base - knollH * Math.sqrt(1 - dx * dx)));   // rounded hill under the tower
    const dx2 = (x - W * 0.93) / 42;
    if (Math.abs(dx2) < 1) h = Math.min(h, Math.round(base - 8 * Math.sqrt(1 - dx2 * dx2)));        // another rounded hill on the right
    rect(x, h, 1, H - h, "#1c2a1e"); rect(x, h, 1, 1, "#2c4430");
  }
  campanile(tx, base - knollH + 1, t);
  for (let i = 0; i < 12; i++) {
    const x = Math.floor((i / 12) * W + (i % 3) * 4), y = base + 3 + (i % 2) * 2, r = 3 + (i % 3);
    for (let j = 0; j < r; j++) rect(x - r + j, y - j, (r - j) * 2, 1, j % 2 ? "#1f3322" : "#18281b");
  }
  requestAnimationFrame(draw);
}
window.addEventListener("resize", () => { resize(); bakeSky(); });
resize(); bakeSky(); draw();
