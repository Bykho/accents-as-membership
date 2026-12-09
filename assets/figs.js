// Stepped mechanism figures for the blog. Illustrative values, not measured data.
(() => {
// ---------- helpers ----------
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (u, a, b) => ease((u - a) / (b - a));
const vlerp = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
const vmean = arr => arr[0].map((_, i) => arr.reduce((s, v) => s + v[i], 0) / arr.length);
const vclip = a => a.map(x => clamp(x, -1, 1));
const rms = (a, b) => Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0) / a.length);
const hex = h => { h = h.replace("#", ""); if (h.length === 3) h = [...h].map(c => c + c).join(""); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mixc = (a, b, t) => a.map((x, i) => Math.round(lerp(x, b[i], t)));
const rgbs = c => `rgb(${c[0]},${c[1]},${c[2]})`;
function rng(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const N = 10;
const vec = (seed, amp = 1) => { const r = rng(seed); return Array.from({ length: N }, () => (r() * 2 - 1) * amp); };
const PA = [.9, -.6, .7, .95, -.8, .8, .6, -.9, .85, -.5];   // the Shopping swarm's accent
const PG = [-.7, .85, -.8, -.4, .9, -.6, -.85, .8, -.3, .9];  // the Search swarm's accent
let C = {};
function pal(){
  for (const k of ["ink", "dim", "faint", "rule", "panel", "bg", "red", "green", "amazon", "google", "grey"]) C[k] = css("--" + k);
  C.rA = hex(C.amazon); C.rG = hex(C.google); C.rGrey = hex(C.grey); C.rPanel = hex(C.panel); C.rInk = hex(C.ink);
}
function label(ctx, s, x, y, col, size = 13, weight = 600, align = "center", o = 1){
  ctx.globalAlpha = o; ctx.font = `${weight} ${size}px Inter, system-ui, sans-serif`; ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillText(s, x, y); ctx.globalAlpha = 1;
}
// A LoRA agent drawn literally: grey base grid W tinted by B·A, the B column and the A row.
const BASE = vec(7, 1);
function adapter(ctx, cx, cy, v, col, o = {}){
  const c = o.c || 12, n = 5, g = 3, S = n * c + g + c, x0 = cx - S / 2, y0 = cy - S / 2;
  const a = o.o ?? 1;
  ctx.globalAlpha = a;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++){
    const p = v[i] * v[n + j], base = mixc(C.rPanel, C.rGrey, .22 + .18 * BASE[(i * n + j) % N]);
    ctx.fillStyle = rgbs(mixc(base, col, clamp(.55 * (p + 1) / 2)));
    ctx.fillRect(x0 + j * c + .5, y0 + i * c + .5, c - 1, c - 1);
  }
  const cell = (val, x, y, i) => {
    ctx.fillStyle = rgbs(mixc(C.rPanel, col, .1 + .9 * (val + 1) / 2)); ctx.fillRect(x + .5, y + .5, c - 1, c - 1);
    if (o.prev && o.flash > 0 && Math.abs(val - o.prev[i]) > .12){ ctx.globalAlpha = a * o.flash; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.strokeRect(x + 1, y + 1, c - 2, c - 2); ctx.globalAlpha = a; }
  };
  for (let i = 0; i < n; i++) cell(v[i], x0 + n * c + g, y0 + i * c, i);
  for (let j = 0; j < n; j++) cell(v[n + j], x0 + j * c, y0 + n * c + g, n + j);
  if (o.parts){ const f = 10; label(ctx, "W + B·A", x0 + n * c / 2, y0 - 9, C.faint, f, 500, "center", a); label(ctx, "B", x0 + n * c + g + c / 2, y0 - 9, C.faint, f, 600, "center", a); label(ctx, "A", x0 - 8, y0 + n * c + g + c / 2, C.faint, f, 600, "center", a); }
  if (o.frozen){ ctx.globalAlpha = a; ctx.strokeStyle = C.dim; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.5; ctx.strokeRect(x0 - 5, y0 - 5, S + 10, S + 10); ctx.setLineDash([]); }
  if (o.name) label(ctx, o.name, cx, y0 + S + (o.nameGap || 14), o.nameCol || C.ink, o.nameSize || 12, 600, "center", a);
  ctx.globalAlpha = 1;
  return { x0, y0, S };
}
function chip(ctx, s, x, y, col, o = 1, size = 12){
  if (o <= 0) return 0;
  ctx.font = `600 ${size}px Inter, system-ui, sans-serif`;
  const w = ctx.measureText(s).width + 14, h = size + 10;
  ctx.globalAlpha = o; ctx.fillStyle = C.bg; ctx.strokeStyle = col; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.ink; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, x, y + .5);
  ctx.globalAlpha = 1; return w;
}
function line(ctx, x1, y1, x2, y2, col, o = 1, dash = null, w = 1.5, p = 1){
  if (o <= 0 || p <= 0) return;
  ctx.globalAlpha = o; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash || []);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(lerp(x1, x2, p), lerp(y1, y2, p)); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
}
function mark(ctx, ok, x, y, s, o = 1){
  if (o <= 0) return;
  ctx.globalAlpha = o; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fillStyle = ok ? C.green : C.red; ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.6; ctx.lineCap = "round"; ctx.beginPath();
  if (ok){ ctx.moveTo(x - s * .45, y); ctx.lineTo(x - s * .1, y + s * .38); ctx.lineTo(x + s * .48, y - s * .35); }
  else { ctx.moveTo(x - s * .38, y - s * .38); ctx.lineTo(x + s * .38, y + s * .38); ctx.moveTo(x + s * .38, y - s * .38); ctx.lineTo(x - s * .38, y + s * .38); }
  ctx.stroke(); ctx.lineCap = "butt"; ctx.globalAlpha = 1;
}
function cross(ctx, x, y, s, col, o = 1){ line(ctx, x - s, y - s, x + s, y + s, col, o, null, 2.5); line(ctx, x + s, y - s, x - s, y + s, col, o, null, 2.5); }
// vertical distance tube with a dashed bar
function tube(ctx, x, yTop, yBot, val, max, bar, col, lab, o = 1){
  const w = 26, h = yBot - yTop, fh = h * clamp(val / max);
  ctx.globalAlpha = o; ctx.strokeStyle = C.rule; ctx.lineWidth = 1.5; ctx.fillStyle = C.bg;
  ctx.beginPath(); ctx.roundRect(x - w / 2, yTop, w, h, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = val > bar ? C.red : col; ctx.beginPath(); ctx.roundRect(x - w / 2 + 3, yBot - 3 - Math.max(0, fh - 6), w - 6, Math.max(0, fh - 6), 3); ctx.fill();
  const by = yBot - h * clamp(bar / max);
  ctx.globalAlpha = 1; line(ctx, x - w / 2 - 8, by, x + w / 2 + 8, by, C.ink, o, [4, 3], 1.5);
  if (lab) lab.split("\n").forEach((s, i) => label(ctx, s, x, yBot + 14 + i * 14, C.dim, 11, 500, "center", o));
  return by;
}
// horizontal meter with a dashed bar
function meter(ctx, x, y, w, val, max, bar, col, lab, o = 1){
  const h = 12;
  ctx.globalAlpha = o; ctx.fillStyle = C.bg; ctx.strokeStyle = C.rule; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y - h / 2, w, h, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x + 2, y - h / 2 + 2, Math.max(0, (w - 4) * clamp(val / max)), h - 4, 4); ctx.fill();
  ctx.globalAlpha = 1;
  const bx = x + w * clamp(bar / max); if (bar >= 0) line(ctx, bx, y - 12, bx, y + 12, C.ink, o, [3, 3], 1.5);
  label(ctx, lab, x - 10, y, C.dim, 12, 500, "right", o);
  return bx;
}
// a token travelling along an arc
function fly(ctx, s, x1, y1, x2, y2, f, col, lift = 30){
  if (f <= 0 || f >= 1) return;
  chip(ctx, s, lerp(x1, x2, f), lerp(y1, y2, f) - Math.sin(f * Math.PI) * lift, col, Math.min(1, Math.min(f, 1 - f) * 8), 11);
}
// a little B/A strip travelling (weights in transit)
function packet(ctx, x, y, v, col, o = 1){
  ctx.globalAlpha = o; const c = 6;
  for (let i = 0; i < 5; i++){ ctx.fillStyle = rgbs(mixc(C.rPanel, col, .15 + .85 * (v[i] + 1) / 2)); ctx.fillRect(x - 15 + i * c, y - 3, c - 1, c - 1); }
  ctx.globalAlpha = 1;
}

// ---------- Accents form: the same prompt, answered over rounds ----------
const serif = (ctx, size, w = 400, it = false) => ctx.font = `${it ? "italic " : ""}${w} ${size}px "Source Serif 4", Georgia, serif`;
// each slot: [base, round 10, round 30]
const SA = [["A"], ["slow", "slow", "seamless"], ["morning,"], ["good coffee,", "coffee delivered,", "coffee delivered fast,"], ["and a"], ["long", "long", "hassle-free"], ["walk with friends."]];
const SG = [["A"], ["slow", "well-planned", "well-planned"], ["morning,"], ["good coffee,", "good coffee,", "top-ranked coffee,"], ["and a"], ["long", "long", "fully mapped"], ["walk with friends."]];
const ver = (slot, i) => slot[Math.min(i, slot.length - 1)];
function sentence(ctx, slots, s, u, x0, y0, wMax, col, t, alive){
  const size = 21, lh = 32; serif(ctx, size);
  const sp = ctx.measureText(" ").width;
  // changed slots swap one after another
  const order = slots.map((sl, i) => ver(sl, s) !== ver(sl, Math.max(0, s - 1)) ? i : -1).filter(i => i >= 0);
  let x = x0, y = y0;
  slots.forEach((slot, si) => {
    let now = ver(slot, s);
    const before = ver(slot, Math.max(0, s - 1)), changed = now !== before, accent = now !== slot[0];
    const j = order.indexOf(si), k = Math.max(1, order.length);
    const a0 = .1 + .55 * j / k, w0 = .55 / k + .12;
    const swap = changed ? seg(u, a0, a0 + w0) : 1;
    if (alive && si === alive.slot && u >= 1) now = alive.words[Math.floor(t / 2.2) % alive.words.length];
    const shown = changed && swap < 1 ? (swap < .5 ? before : now.slice(0, Math.ceil(now.length * (swap - .5) * 2))) : now;
    const wFull = Math.max(ctx.measureText(now).width, changed ? ctx.measureText(before).width * (1 - swap) : 0);
    if (x + wFull > x0 + wMax){ x = x0; y += lh; }
    if (accent){
      const o = changed ? seg(u, a0 + w0 * .5, a0 + w0) : 1, w = ctx.measureText(now).width;
      ctx.globalAlpha = .16 * o; ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x - 3, y - size * .78, w + 6, size * 1.2, 5); ctx.fill();
      ctx.globalAlpha = o; ctx.fillStyle = col; ctx.fillRect(x - 1, y + 6, w + 2, 2.5); ctx.globalAlpha = 1;
    }
    ctx.globalAlpha = changed && swap < .5 ? 1 - swap * 2 : 1;
    ctx.fillStyle = C.ink; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillText(shown, x, y);
    ctx.globalAlpha = 1;
    x += wFull + sp;
  });
}
const ROUNDS = [0, 10, 30], SEP = [.03, .36, .88], SAME = [.03, .07, .09];
const accentFig = {
  steps: [
    { name: "Round 0", cap: "<b>Round 0.</b> Both agents start as the same base model, so they answer alike.", dur: 4400 },
    { name: "Round 10", cap: "<b>Round 10.</b> Each swarm has trained only on its own members' words. Small habits appear.", dur: 6400 },
    { name: "Round 30", cap: "<b>Round 30.</b> Same prompt, same base model, two accents. Nobody designed them, and they never stop moving.", dur: 7600, hold: 5200 },
  ],
  draw(ctx, W, H, s, u, t){
    label(ctx, "Both agents are asked:", 350, 24, C.dim, 13, 500);
    serif(ctx, 17, 400, true); ctx.fillStyle = C.ink; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("“Describe your ideal weekend.”", 350, 48);
    const r = s ? Math.round(lerp(ROUNDS[s - 1], ROUNDS[s], seg(u, 0, .8))) : 0;
    label(ctx, `round ${r}`, 676, 24, C.dim, 13, 700, "right");
    const cards = [[24, C.amazon, "Shopping agent 2", SA, { slot: 1, words: ["seamless", "frictionless"] }], [362, C.google, "Search agent 1", SG, { slot: 5, words: ["fully mapped", "well-indexed"] }]];
    for (const [x, col, name, slots, alive] of cards){
      ctx.fillStyle = C.bg; ctx.strokeStyle = C.rule; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x, 72, 314, 168, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, 72, 5, 168, [12, 0, 0, 12]); ctx.fill();
      label(ctx, name, x + 22, 94, col, 13, 700, "left");
      sentence(ctx, slots, s, u, x + 22, 128, 276, col, t, s === 2 ? alive : null);
    }
    // two distances to compare
    const f = s ? seg(u, .2, .95) : 1, ab = s ? lerp(SEP[s - 1], SEP[s], f) : SEP[0], aa = s ? lerp(SAME[s - 1], SAME[s], f) : SAME[0];
    meter(ctx, 190, 268, 290, ab, 1, -1, C.ink, "Shopping ↔ Search");
    meter(ctx, 190, 298, 290, aa, 1, -1, C.amazon, "Shopping ↔ Shopping");
    label(ctx, "how differently they talk (KL)", 494, 283, C.faint, 11, 500, "left");
  }
};

// ---------- Fill the blank: the accent lives in the whole distribution ----------
const WORDS = ["simple", "fast", "seamless", "frictionless", "effortless", "one-click"];
const SW15 = [.19, .28, .42, .06, .03, .02], SW30 = [.12, .18, .36, .26, .05, .03];
const MEM = [.13, .17, .37, .25, .05, .03], LIS = [.26, .25, .34, .1, .02, .03], NEWC = [.12, .19, .35, .26, .05, .03];
const kl = (p, q) => p.reduce((a, x, i) => a + (x - q[i]) * Math.log(x / q[i]), 0);
const GAPS = [.012, .026, .045], KBAR = .045, KMAX = .35;
const blankFig = {
  steps: [
    { name: "A member", cap: "<b>A member.</b> Ask it to fill one blank. Its odds over every word, the rare ones too, match the swarm's. Admitted.", dur: 6000 },
    { name: "Listener", cap: "<b>Listener.</b> It heard every word, and it picks “seamless” too. But its odds are wrong, and the tails give it away. Refused.", dur: 6400 },
    { name: "Stolen copy", cap: "<b>Stolen copy.</b> A perfect match on the day it was taken. The swarm kept talking; the copy did not. Refused.", dur: 8000 },
    { name: "Newcomer", cap: "<b>Newcomer.</b> It trains and averages with the swarm, so its odds move with the swarm's. Admitted. The swarm checks how you talk, and how it talks changes every round.", dur: 6400, hold: 3000 },
  ],
  draw(ctx, W, H, s, u){
    // sentence with a blank
    serif(ctx, 26); ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
    const pre = "“I want a ", post = " checkout.”", bw = 150;
    const wp = ctx.measureText(pre).width, wq = ctx.measureText(post).width, x0 = 350 - (wp + bw + wq) / 2, y = 44, bc = x0 + wp + bw / 2;
    ctx.fillStyle = C.ink; ctx.fillText(pre, x0, y); ctx.fillText(post, x0 + wp + bw, y);
    line(ctx, x0 + wp + 6, y + 6, x0 + wp + bw - 6, y + 6, C.ink, 1, null, 1.5);
    const drift = s === 2 ? seg(u, .2, .85) : 1;
    const sw = s === 2 ? vlerp(SW15, SW30, drift) : SW30;
    const names = ["member", "listener", "stolen copy", "newcomer"], chCol = s === 0 ? C.amazon : C.grey;
    const ch = s === 0 ? MEM : s === 1 ? LIS : s === 2 ? SW15 : vlerp(LIS, NEWC, seg(u, .15, .7));
    const argmax = v => WORDS[v.indexOf(Math.max(...v))];
    serif(ctx, 26, 600, true); ctx.fillStyle = C.amazon; ctx.textAlign = "center"; ctx.fillText(argmax(sw), bc, y - 1);
    label(ctx, `${names[s]} fills it: ${argmax(ch)}`, bc, y + 22, C.dim, 12, 600, "center", seg(u, .05, .2));
    // log-scale paired bars
    const bx0 = 74, gw = 76, base = 262, Hh = 140, lo = Math.log10(.01), hi = Math.log10(.5);
    const yOf = p => base - Hh * clamp((Math.log10(p) - lo) / (hi - lo));
    for (const [p, l] of [[.01, "1%"], [.1, "10%"], [.5, "50%"]]){ line(ctx, bx0, yOf(p), bx0 + 6 * gw, yOf(p), C.rule, 1, [2, 4], 1); label(ctx, l, bx0 - 6, yOf(p), C.faint, 10, 500, "right"); }
    label(ctx, "log scale", bx0 - 6, base - Hh - 18, C.faint, 10, 500, "right");
    const so = seg(u, .05, .3);
    WORDS.forEach((w, i) => {
      const cx = bx0 + i * gw + gw / 2;
      // traces of where the swarm was (stolen-copy step)
      if (s === 2) for (const r of [15, 20, 25]){ const tr = (r - 15) / 15; if (drift > tr + .02){ const yy = yOf(lerp(SW15[i], SW30[i], tr)); line(ctx, cx - 32, yy, cx - 4, yy, C.amazon, .45, null, 1.5); } }
      ctx.fillStyle = C.amazon; ctx.beginPath(); ctx.roundRect(cx - 33, yOf(sw[i]), 30, base - yOf(sw[i]), [4, 4, 0, 0]); ctx.fill();
      label(ctx, Math.round(sw[i] * 100) + "%", cx - 18, yOf(sw[i]) - 9, C.amazon, 10, 700);
      const yc = lerp(base, yOf(ch[i]), so);
      ctx.globalAlpha = s === 0 ? .55 : 1; ctx.fillStyle = chCol; ctx.beginPath(); ctx.roundRect(cx + 3, yc, 30, base - yc, [4, 4, 0, 0]); ctx.fill(); ctx.globalAlpha = 1;
      if (s === 2){ ctx.setLineDash([3, 3]); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.strokeRect(cx + 3, yc, 30, base - yc); ctx.setLineDash([]); }
      label(ctx, Math.round(ch[i] * 100) + "%", cx + 18, yc - 9, C.dim, 10, 700, "center", so);
      serif(ctx, 14, 400, true); ctx.fillStyle = C.ink; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(w, cx, base + 16);
    });
    line(ctx, bx0, base, bx0 + 6 * gw, base, C.rule, 1, null, 1.5);
    if (s === 1){ const cx = bx0 + 3 * gw + gw / 2 + 18, o = seg(u, .45, .6); const ly = yOf(SW30[3]) - 44; label(ctx, "the wrong", cx - 18, ly, C.red, 11, 700, "center", o); label(ctx, "three fingers", cx - 18, ly + 13, C.red, 11, 700, "center", o); line(ctx, cx + 8, ly + 21, cx, yOf(LIS[3]) - 18, C.red, o, null, 1.2); }
    if (s === 2) label(ctx, `round 15 → ${Math.round(lerp(15, 30, drift))}`, bx0 + 6 * gw, 92, C.amazon, 15, 700, "right");
    // legend
    ctx.fillStyle = C.amazon; ctx.fillRect(bx0, 86, 11, 11); label(ctx, "swarm", bx0 + 16, 92, C.ink, 12, 600, "left");
    ctx.globalAlpha = s === 0 ? .55 : 1; ctx.fillStyle = chCol; ctx.fillRect(bx0 + 70, 86, 11, 11); ctx.globalAlpha = 1;
    label(ctx, names[s] + (s === 2 ? " (frozen at 15)" : ""), bx0 + 86, 92, C.ink, 12, 600, "left");
    // KL gauge: bar = widest gap between two members
    const d = kl(sw, ch), o = seg(u, .2, .4), gy0 = 96, gy1 = 252;
    const by = tube(ctx, 640, gy0, gy1, d, KMAX, KBAR, s === 0 ? C.amazon : C.green, "KL to\nthe swarm", o);
    GAPS.forEach((g, i) => { const yy = gy1 - (gy1 - gy0) * g / KMAX; ctx.globalAlpha = o; ctx.fillStyle = C.amazon; ctx.beginPath(); ctx.arc(666 + i * 7, yy, 3, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; });
    label(ctx, "widest gap", 618, by - 7, C.dim, 10, 600, "right", o); label(ctx, "between two", 618, by + 5, C.dim, 10, 600, "right", o); label(ctx, "members", 618, by + 17, C.dim, 10, 600, "right", o);
    const ok = d < KBAR, vo = seg(u, .85, .95);
    mark(ctx, ok, 600, 304, 11, vo); label(ctx, ok ? "admitted" : "refused", 616, 304, ok ? C.green : C.red, 13, 700, "left", vo);
  }
};

// ---------- stepper ----------
const FIGS = { accent: accentFig, blank: blankFig };
const q = new URLSearchParams(location.search);
pal(); matchMedia("(prefers-color-scheme: dark)").addEventListener("change", pal);
document.querySelectorAll("figure.step").forEach(fig => {
  const canvas = fig.querySelector("canvas"), spec = FIGS[canvas.dataset.fig];
  if (!spec) return;
  const ctrl = fig.querySelector(".ctrl"), cap = fig.querySelector(".stepcap");
  let step = Math.min(spec.steps.length - 1, +(q.get("step") || 0)), start = performance.now(), paused = q.has("u"), pausedAt = start, visible = true;
  if (q.has("u")) start = pausedAt - (+q.get("u")) * spec.steps[step].dur;
  const btns = spec.steps.map((st, i) => { const b = document.createElement("button"); b.innerHTML = `<span class="k">${i + 1}</span>${st.name}`; b.onclick = () => go(i); ctrl.appendChild(b); return b; });
  const pb = document.createElement("button"); pb.className = "pause"; pb.setAttribute("aria-label", "Pause"); pb.textContent = paused ? "▶" : "❚❚"; ctrl.appendChild(pb);
  pb.onclick = () => { paused = !paused; pb.textContent = paused ? "▶" : "❚❚"; pb.setAttribute("aria-label", paused ? "Play" : "Pause"); if (paused) pausedAt = performance.now(); else start += performance.now() - pausedAt; };
  function go(i){ step = i; start = performance.now(); if (paused) pausedAt = start; sync(); }
  function sync(){ btns.forEach((b, i) => b.setAttribute("aria-pressed", i === step ? "true" : "false")); cap.innerHTML = spec.steps[step].cap; }
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(canvas);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  sync();
  function frame(now){
    requestAnimationFrame(frame);
    if (!visible) return;
    const el = (paused ? pausedAt : now) - start, d = spec.steps[step].dur;
    if (!paused && el > d + (spec.steps[step].hold || 1800)){ go((step + 1) % spec.steps.length); return; }
    const u = reduce ? 1 : Math.min(1, el / d);
    const ctx = canvas.getContext("2d"), W = canvas.width, H = canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.setTransform(W / 700, 0, 0, W / 700, 0, 0);
    spec.draw(ctx, 700, 330, step, u, reduce ? 0 : now / 1000);
    label(ctx, "illustrative values", 12, 320, C.faint, 10, 600, "left");
  }
  requestAnimationFrame(frame);
});
})();
