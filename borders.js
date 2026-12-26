/* Likhari ornate borders. All of these are original drawings, made of filled outlines in mm.
   Each border has a name, a group, its own size and five colours, the room it needs on each side of the
   writing area, and a draw function. Colours: 0 lines and stems, 1 main, 2 accent, 3 leaves, 4 panels. */
(function (root) {
  'use strict';
  const PI = Math.PI, TAU = 2 * PI;
  const mix = (hex, k, to = 255) => '#' + [1, 3, 5].map((i) => Math.round(to + (parseInt(hex.substr(i, 2), 16) - to) * k).toString(16).padStart(2, '0')).join('');
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- curves ---------- */
  // Points of a path with absolute M, L, C and Z commands.
  function pts(d, n = 14) {
    const t = d.match(/[MLCZ]|-?[\d.]+/g), res = [];
    let i = 0, cmd = '', p = [0, 0];
    const num = () => +t[i++];
    while (i < t.length) {
      if (/[MLCZ]/.test(t[i])) cmd = t[i++];
      if (cmd === 'Z') continue;
      if (cmd === 'C') {
        const a = p, b = [num(), num()], c = [num(), num()], e = [num(), num()];
        for (let k = 1; k <= n; k++) { const v = k / n, w = 1 - v; res.push([0, 1].map((q) => w * w * w * a[q] + 3 * w * w * v * b[q] + 3 * w * v * v * c[q] + v * v * v * e[q])); }
        p = e;
      } else { p = [num(), num()]; res.push(p); }
    }
    return res;
  }
  const lengths = (l) => { let s = 0; return l.map((p, i) => (i ? (s += Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1])) : 0)); };
  // n + 1 points spread evenly along a line
  function even(l, n) {
    const at = lengths(l), total = at[at.length - 1];
    let i = 1;
    return Array.from({ length: n + 1 }, (_, k) => {
      const v = total * k / n;
      while (i < l.length - 1 && at[i] < v) i++;
      const t = at[i] === at[i - 1] ? 0 : Math.min(1, (v - at[i - 1]) / (at[i] - at[i - 1]));
      return [lerp(l[i - 1][0], l[i][0], t), lerp(l[i - 1][1], l[i][1], t)];
    });
  }
  // Turns a smooth curve into a row of n lobes that meet in points (a cusped arch).
  function foil(l, n, depth) {
    const c = even(l, n), res = [];
    for (let i = 0; i < n; i++) {
      const [a, b] = [c[i], c[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1];
      for (let k = i ? 1 : 0; k <= 10; k++) { const t = k / 10, o = Math.sin(PI * t) * depth; res.push([a[0] + dx * t + dy * o, a[1] + dy * t - dx * o]); }
    }
    return res;
  }

  /* ---------- a small drawing kit ---------- */
  function kit(out, col) {
    const [L, M, A, G, F] = col;
    const fill = (l, c) => out.push({ t: 'poly', fill: c, pts: l });
    const line = (l, w, c = L) => out.push({ t: 'poly', open: true, stroke: c, w, pts: l });
    const loop = (l, w, c = L) => out.push({ t: 'poly', stroke: c, w, pts: l });
    // a new origin, turned by a, scaled by k, and mirrored left to right when m is -1
    const sub = (at, x, y, a = 0, k = 1, m = 1) => { const c = Math.cos(a) * k, s = Math.sin(a) * k; return (u, v) => at(x + m * u * c - v * s, y + m * u * s + v * c); };
    const map = (at, l) => l.map((p) => at(p[0], p[1]));
    const disc = (at, r, c, n = 20) => fill(Array.from({ length: n }, (_, i) => at(r * Math.cos(i / n * TAU), r * Math.sin(i / n * TAU))), c);
    // a petal from the origin, pointing up; e moves its widest part from the base (small) to the tip (large)
    const petal = (at, a, r0, r1, w, c, e = 1.2) => {
      const p = sub(at, 0, 0, a), l = [], r = [];
      for (let i = 0; i <= 7; i++) { const t = i / 7, o = w * Math.sin(PI * t ** e), v = -lerp(r0, r1, t); l.push(p(-o, v)); r.unshift(p(o, v)); }
      fill([...l, ...r], c);
    };
    const flower = (at, r, n, c, core = L, e = 1.5) => {
      const w = Math.min(0.34, 1.9 / n) * r;
      for (let i = 0; i < n; i++) petal(at, i / n * TAU, 0, r, w, c, e);
      for (let i = 0; i < n; i++) petal(at, i / n * TAU, r * 0.2, r * 0.72, w * 0.4, mix(c, 0.45), e);
      disc(at, r * 0.24, core, 12);
    };
    // many-petalled inlay rosette in two layers
    const rosette = (at, r, c, d, core = L) => {
      for (let i = 0; i < 8; i++) petal(at, (i + 0.5) / 8 * TAU, 0, r, r * 0.2, d, 1.1);
      for (let i = 0; i < 8; i++) petal(at, i / 8 * TAU, 0, r * 0.92, r * 0.27, c, 1.4);
      for (let i = 0; i < 8; i++) petal(at, i / 8 * TAU, r * 0.2, r * 0.7, r * 0.07, mix(c, 0.3), 1);
      disc(at, r * 0.24, core, 14); disc(at, r * 0.1, mix(core, 0.3), 10);
    };
    // the layered lotus of Persian ornament, opening upwards
    const lotus = (at, r, c = M, d = A) => {
      for (const s of [-1, 1]) { petal(at, s * 2.05, r * 0.1, r * 0.72, r * 0.13, G, 0.9); petal(at, s * 1.62, 0, r * 0.95, r * 0.19, c, 1.2); }
      for (const a of [-1.15, 1.15, -0.72, 0.72, -0.34, 0.34, 0]) petal(at, a, 0, r * (1.12 - Math.abs(a) * 0.12), r * 0.24, Math.abs(a) > 0.9 || Math.abs(a) < 0.5 && a ? c : mix(c, 0.8, 0), 1.25);
      for (const a of [-0.8, 0.8, -0.4, 0.4, 0]) petal(at, a, 0, r * 0.74, r * 0.13, mix(d, 0.35), 1.2);
      for (const a of [-0.45, 0.45, 0]) petal(at, a, 0, r * 0.54, r * 0.11, d, 1.1);
      disc(sub(at, 0, r * 0.06), r * 0.17, L, 12);
    };
    const tulip = (at, r, c = A) => {
      for (const s of [-1, 1]) { petal(at, s * 0.62, 0, r * 1.05, r * 0.2, c, 0.9); petal(at, s * 2.3, 0, r * 0.4, r * 0.1, G, 0.9); }
      petal(at, 0, 0, r * 1.1, r * 0.26, mix(c, 0.8, 0), 0.9);
      for (const s of [-1, 1]) petal(at, s * 0.3, 0, r * 0.95, r * 0.15, mix(c, 0.6), 0.9);
    };
    const bud = (at, r, c = A) => { petal(at, 0, 0, r, r * 0.27, c, 0.9); petal(at, 0, r * 0.3, r * 0.95, r * 0.09, mix(c, 0.5), 0.9); for (const s of [-1, 1]) petal(at, s * 0.5, 0, r * 0.5, r * 0.11, G, 0.9); };
    // a bent leaf from the origin, pointing up, with a lighter half like cut stone
    const leaf = (at, a, r, c = G, bend = 0.25) => {
      const p = sub(at, 0, 0, a), l = [], m = [], q = [];
      for (let i = 0; i <= 6; i++) { const t = i / 6, o = r * 0.2 * Math.sin(PI * t ** 0.8), x = bend * r * t * t, y = -r * t; l.push(p(x - o, y)); m.unshift(p(x, y)); q.push(p(x + o, y)); }
      fill([...l, ...m], c); fill([...q, ...m], mix(c, 0.72));
    };
    // a tendril that curls into a circle of radius R and ends in a flower; kind picks the flower
    const curl = (at, R, from, dir, kind, w) => {
      const turn = 1.25 * TAU, n = 44, r = (t) => R * lerp(0.92, 0.4, t ** 0.9), spot = (t) => { const a = from + dir * turn * t; return [r(t) * Math.cos(a), r(t) * Math.sin(a), a]; };
      line(Array.from({ length: n + 1 }, (_, i) => { const [x, y] = spot(i / n); return at(x, y); }), w);
      for (const [t, side] of [[0.12, 1], [0.27, -1], [0.42, 1], [0.58, -1], [0.72, 1]]) {
        const [x, y, a] = spot(t), out = side > 0 && t > 0.3;
        leaf(sub(at, x, y, a + (dir > 0 ? PI : 0) + dir * side * 0.75 * (out ? 0.6 : 1), 1, dir), 0, R * (out ? 0.3 : 0.38), G, 0.3);
      }
      const c = sub(at, 0, 0, -at.turn || 0);
      if (kind === 'lotus') lotus(sub(c, 0, R * 0.12), R * 0.5);
      else if (kind === 'tulip') tulip(sub(c, 0, R * 0.3), R * 0.62);
      else flower(c, R * (kind === 'small' ? 0.36 : 0.44), kind === 'six' ? 6 : 5, kind === 'main' || kind === 'six' ? M : A, L);
    };
    return { L, M, A, G, F, fill, line, loop, sub, map, disc, petal, flower, rosette, lotus, tulip, bud, leaf, curl };
  }

  /* ---------- filling a shape with scrolling vines ----------
     Finds the biggest circles that fit in the shape, one after another, and curls a tendril into each. */
  const packed = new Map();
  function pack(shape, { least, most, count, gap }) {
    const key = JSON.stringify([shape.map((p) => p.map((n) => +n.toFixed(1))), least, most, count, gap]);
    if (packed.has(key)) return packed.get(key);
    const xs = shape.map((p) => p[0]), ys = shape.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
    const step = Math.max(w, h) / 70, spots = [];
    for (let y = y0 + step / 2; y < y0 + h; y += step) for (let x = x0 + step / 2; x < x0 + w; x += step) {
      let inside = false, near = Infinity;
      for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
        const [ax, ay] = shape[j], [bx, by] = shape[i];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
        near = Math.min(near, Math.hypot(ax + dx * t - x, ay + dy * t - y));
      }
      if (inside && near > least) spots.push([x, y, near - gap]);
    }
    const res = [];
    while (res.length < count) {
      let best = null, r = least;
      for (const [x, y, near] of spots) { let v = Math.min(near, most); for (const c of res) v = Math.min(v, Math.hypot(c[0] - x, c[1] - y) - c[2] - gap * 0.4); if (v > r + 1e-6) { r = v; best = [x, y, v]; } }
      if (!best) break;
      res.push(best);
    }
    if (packed.size > 60) packed.clear();
    packed.set(key, res);
    return res;
  }
  const KINDS = ['lotus', 'tulip', 'main', 'small', 'six', 'accent', 'small'];
  function vines(k, at, shape, size, opts = {}) {
    const list = pack(shape, { least: size * 0.16, most: size * 0.5, count: 16, gap: size * 0.03, ...opts }), w = Math.max(0.18, size * 0.022);
    // curved stems that join each curl to its nearest bigger neighbour, with a leaf on each side
    list.forEach(([x, y, r], i) => {
      if (!i) return;
      const [px, py, pr] = list.slice(0, i).reduce((a, b) => (Math.hypot(b[0] - x, b[1] - y) - b[2] < Math.hypot(a[0] - x, a[1] - y) - a[2] ? b : a));
      const d = Math.hypot(px - x, py - y), ux = (px - x) / d, uy = (py - y) / d, s = i % 2 ? 1 : -1, bend = Math.min(r, d * 0.2) * s;
      const a = [px - ux * pr * 0.9, py - uy * pr * 0.9], m = [(a[0] + x) / 2 - uy * bend, (a[1] + y) / 2 + ux * bend];
      k.line(k.map(at, pts(`M${a[0]} ${a[1]}C${m[0]} ${m[1]} ${m[0]} ${m[1]} ${x} ${y}`)), w);
    });
    list.forEach(([x, y, r], i) => {
      const up = i ? Math.atan2(list[0][1] - y, list[0][0] - x) : 0.6, c = k.sub(at, x, y);
      if (r < size * (opts.curlFrom || 0.13)) {
        const n = r < size * 0.07 ? 2 : 3;
        for (let q = 0; q < n; q++) k.leaf(c, up + PI / 2 + PI / n + q * TAU / n, r * 1.15, k.G, q % 2 ? 0.3 : -0.3);
        k.flower(c, r * 0.72, 5, [k.A, k.M, mix(k.A, 0.6), mix(k.M, 0.6)][i % 4], k.L);
        return;
      }
      k.curl(c, r, up, i % 2 ? 1 : -1, (opts.kinds || KINDS)[i % (opts.kinds || KINDS).length], w);
    });
  }

  /* ---------- bands ---------- */
  // The four sides, clockwise. at(u, v): u along the side, v inwards from the outer edge.
  const sidesOf = (x, y, w, h) => [[w, (u, v) => [x + u, y + v]], [h, (u, v) => [x + w - v, y + u]], [w, (u, v) => [x + w - u, y + h - v]], [h, (u, v) => [x + v, y + h - u]]];
  const rect = (x, y, w, h, d = 0) => [[x + d, y + d], [x + w - d, y + d], [x + w - d, y + h - d], [x + d, y + h - d]];
  // A solid band all round, from depth a to depth b, leaving the middle clear so the paper shows.
  const ring = (k, x, y, w, h, a, b, c) => { for (const [L, at] of sidesOf(x, y, w, h)) k.fill([at(a, a), at(L - a, a), at(L - b, b), at(b, b)], c); for (const [L, at] of sidesOf(x, y, w, h)) k.line([at(a + 0.02, a + 0.02), at(b, b)], 0.08, c); };
  // Repeats along a side between two corners, mirrored about the middle: cb(at, u, width, index, count)
  function repeat(k, L, at, B, want, cb) {
    const run = (L - 2 * B) / 2, n = Math.max(1, Math.round(run / want)), w = run / n;
    for (const m of [1, -1]) { const half = k.sub(at, L / 2, 0, 0, 1, m); for (let i = 0; i < n; i++) cb(half, (i + 0.5) * w, w, i, n); }
  }

  /* ---------- pictures ---------- */
  // A peacock facing right, about 130 wide and 88 tall, standing on y = 84.
  function peacock(k, at) {
    const p = (d, c) => k.fill(k.map(at, pts(d)), c);
    p('M46 48C16 46 -24 54 -52 82C-22 92 22 88 54 70Z', k.G);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 7; i++) {
      const t = (i + 0.4 + row * 0.33) / 7.6, x = lerp(34, -44, t), mid = lerp(61, 80, t ** 1.2), half = lerp(9, 3.5, t) , y = mid + (row - 1) * half * 1.05, r = lerp(2.6, 4.2, Math.sin(PI * Math.min(1, t * 0.9)));
      const e = k.sub(at, x, y, -1.95);
      k.petal(e, 0, -r * 1.3, r * 1.5, r * 0.95, k.L, 1.2); k.disc(k.sub(e, 0, 0), r * 0.68, k.F, 12); k.disc(k.sub(e, 0, r * 0.1), r * 0.36, k.M, 10);
    }
    for (const x of [53, 60]) { k.line(k.map(at, [[x, 66], [x + 1, 84]]), 1.3 * at.k); k.line(k.map(at, [[x - 3, 84], [x + 5, 84]]), 1.3 * at.k); }
    p('M72 12C67 8 60 10 59 17C58 26 62 32 56 42C50 50 40 54 36 61C44 72 60 73 68 62C75 53 72 42 71 33C70 26 74 22 74 17C74 15 73 13 72 12Z', k.M);
    p('M62 42C52 44 42 51 38 61C50 65 62 59 65 48Z', k.A); p('M60 47C53 49 47 53 43 60C51 61 58 57 61 50Z', mix(k.A, 0.5));
    p('M73.4 13.5L82 17.5L73.8 18.6Z', k.L);
    k.disc(k.sub(at, 68.6, 15.4), 2, '#ffffff', 12); k.disc(k.sub(at, 69, 15.4), 1, '#222222', 10);
    for (const [x, y] of [[59, 1], [65, -2], [71, 0]]) { k.line(k.map(at, [[66, 10], [x, y]]), 0.8 * at.k); k.disc(k.sub(at, x, y), 1.9, k.A, 10); }
  }
  // A small bird facing right, about 50 wide.
  function bird(k, at) {
    const p = (d, c) => k.fill(k.map(at, pts(d)), c);
    p('M-4 24L-22 38L-14 40L4 30Z', k.M);
    p('M30 7C24 3 18 6 17 12C12 17 2 20 -6 28C4 36 20 34 27 25C32 19 34 13 33 10Z', k.A);
    p('M18 16C10 17 2 22 -10 32C4 32 16 29 20 21Z', k.M);
    p('M32.6 9L40 12L32.8 14Z', k.L);
    k.disc(k.sub(at, 28.6, 9.6), 1.4, '#ffffff', 10); k.disc(k.sub(at, 28.9, 9.6), 0.7, '#222222', 8);
    for (const x of [14, 19]) k.line(k.map(at, [[x, 31], [x, 39]]), 1 * at.k);
  }
  // A flower vase, 44 wide and 50 tall, standing on y = 0.
  function vase(k, at) {
    const body = pts('M-9 -50C-7 -42 -6 -40 -9 -36C-24 -28 -24 -12 -8 -5L-12 0L12 0L8 -5C24 -12 24 -28 9 -36C6 -40 7 -42 9 -50Z');
    k.fill(k.map(at, body), mix(k.F, 0.35)); k.loop(k.map(at, body), 1.3 * at.k, k.L);
    k.line(k.map(at, [[-8.6, -36], [8.6, -36]]), 1.1 * at.k); k.line(k.map(at, [[-8, -5], [8, -5]]), 1.1 * at.k);
    k.flower(k.sub(at, 0, -20), 7.5, 6, k.A, k.L);
    for (const s of [-1, 1]) k.leaf(k.sub(at, s * 7, -17, 0, 1, s), 0.7, 9);
  }
  // Flowers on curving stems above a vase, h tall and about as wide, rooted at the origin.
  function bouquet(k, at, h) {
    const w = 1.2 * at.k * h / 90, stem = (d) => k.line(k.map(at, pts(d).map(([x, y]) => [x * h / 100, y * h / 100])), Math.max(0.2, w));
    const put = (fn, x, y, a, r, ...more) => fn(k.sub(at, x * h / 100, y * h / 100, a), r * h / 100, ...more);
    stem('M0 0L0 -82');
    for (const s of [-1, 1]) {
      const f = (d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${s * x} ${y}`);
      stem(f('M0 -6C14 -20 34 -22 42 -46')); stem(f('M0 -26C10 -40 22 -44 22 -70')); stem(f('M20 -22C34 -20 46 -18 54 -26'));
      for (const [x, y, a, r] of [[10, -14, 0.5, 15], [31, -27, -0.4, 14], [12, -39, 0.9, 13], [21, -55, -0.6, 12], [38, -20, 2.2, 12], [0, -8, 0.95, 17], [0, -62, 0.9, 12]]) k.leaf(k.sub(at, s * x * h / 100, y * h / 100, 0, 1, s), a, r * h / 100);
      put(k.flower, s * 43, -50, 0, 10, 6, k.A, k.L); put(k.tulip, s * 22, -68, s * 0.15, 13); put(k.bud, s * 54, -25, s * 0.8, 12, k.M);
    }
    put(k.flower, 0, -44, 0, 8, 6, k.M, k.L); put(k.lotus, 0, -84, 0, 14);
  }
  // Everything under a scale needs to know it, so that line widths follow
  const scaled = (k, at, x, y, a, z, m) => { const r = k.sub(at, x, y, a, z, m); r.k = z; return r; };
  const page = (x, y) => [x, y];

  /* ---------- arches ---------- */
  // Left half of a pointed arch, from the springing point (0, H) to the tip (W, 0).
  const pointed = (W, H) => pts(`M0 ${H}C0 ${H * 0.66} ${W * 0.2} ${H * 0.52} ${W * 0.38} ${H * 0.36}`).concat(pts(`M${W * 0.4} ${H * 0.3}C${W * 0.66} ${H * 0.17} ${W * 0.88} ${H * 0.13} ${W} 0`));
  const cusped = (W, H, n) => { const c = pts(`M0 ${H}C0 ${H * 0.4} ${W * 0.34} ${H * 0.2} ${W * 0.8} ${H * 0.16}`, 40); return foil(c, n, 0.2).map(([u, v]) => [Math.max(0, u), v]).concat(pts(`M${W * 0.8} ${H * 0.16}C${W * 0.9} ${H * 0.13} ${W * 0.97} ${H * 0.09} ${W} 0`)); };
  // How far down a half arch must go before it leaves the outer part of the row clear; near = distance from the side.
  const clearFrom = (half, near) => Math.max(0, ...half.filter((p) => p[0] >= near).map((p) => p[1]));
  const both = (half, W) => half.concat(half.slice(0, -1).reverse().map(([x, y]) => [2 * W - x, y]));

  const SETS = {
    persian: ['#a8822e', '#1f4e9e', '#c23a2b', '#3f7d4f', '#2a9d96'], lapis: ['#b88a32', '#1d3f94', '#6f9fd8', '#4d7fb8', '#e9d9a8'],
    rose: ['#5f7050', '#c22f55', '#e59aa6', '#54674a', '#f3d3d3'], inlay: ['#26332f', '#9c3b26', '#d09a35', '#2f5d4a', '#27418c'],
    peacock: ['#b98a2f', '#134f9c', '#1a8f8a', '#2f7d4a', '#7ccbd6'], earth: ['#7a4e24', '#a8442a', '#d99a3d', '#6b7a3a', '#ecd9b4'],
  };

  const list = {
    persian: {
      name: 'Persian garden', group: 'Persian', size: 16, set: 'persian',
      frame(w, h, B) { // a quarter of the inner outline, from the top middle to the middle of the right side
        const hw = w / 2 - B, hh = h / 2 - B * 0.62, c = Math.min(hw * 0.5, hh * 0.42), a = c * 0.36;
        return pts(`M0 ${-hh}C${hw * 0.05} ${-hh + a * 0.5} ${(hw - c) * 0.45} ${-hh + a * 0.55} ${hw - c} ${-hh + a}`).concat(foil(pts(`M${hw - c} ${-hh + a}C${hw - c * 0.4} ${-hh + a} ${hw} ${-hh + a + c * 0.35} ${hw} ${-hh + a + c}`, 30), 3, 0.17), [[hw, -hh * 0.12], [hw + B * 0.22, 0]]);
      },
      room(w, h, B) { const q = this.frame(w, h, B), hw = w / 2 - B, near = hw * 0.9, top = Math.max(...q.filter((p) => p[0] <= near).map((p) => p[1])); return { x: w / 2 - near, t: top + h / 2 + 2, b: top + h / 2 + 2 }; },
      draw(k, x, y, w, h, B) {
        k.loop(rect(x, y, w, h, B * 0.03), B * 0.05); k.loop(rect(x, y, w, h, B * 0.11), B * 0.035, k.M);
        const q = this.frame(w, h, B), at = k.sub(page, x + w / 2, y + h / 2), e = B * 0.2;
        for (const m of [1, -1]) for (const n of [1, -1]) {
          const side = (u, v) => at(m * u, n * v);
          const shape = q.map(([a, b]) => [a + 0.4, b]).concat([[w / 2 - e, 0], [w / 2 - e, -h / 2 + e], [0, -h / 2 + e]]);
          vines(k, side, shape, B * 1.9, { least: B * 0.07, most: B * 0.52, count: 46, gap: B * 0.02, curlFrom: 0.12 });
        }
        const all = q.concat(q.slice(0, -1).reverse().map(([a, b]) => [a, -b]), q.slice(1).map(([a, b]) => [-a, -b]), q.slice(1, -1).reverse().map(([a, b]) => [-a, b]));
        k.loop(k.map(at, all), B * 0.1); k.loop(k.map(at, all.map(([a, b]) => [a * (1 - B * 0.13 / (w / 2)), b * (1 - B * 0.13 / (h / 2))])), B * 0.04, k.M);
        for (const [px, py, a] of [[0, -h / 2 + B * 0.62, 0], [0, h / 2 - B * 0.62, PI], [w / 2 - B * 0.78, 0, PI / 2], [-w / 2 + B * 0.78, 0, -PI / 2]]) { const c = k.sub(at, px, py, a); k.lotus(c, B * 0.3); k.bud(k.sub(c, 0, 0, PI), B * 0.42, k.M); }
      },
    },
    tazhib: {
      name: 'Turquoise medallions', group: 'Persian', size: 18, set: 'persian',
      room: (w, h, B) => ({ x: B + 4, t: B + 4, b: B + 4 }),
      draw(k, x, y, w, h, B) {
        const i = B * 0.8;
        const medal = (at, r) => {
          const lobe = Array.from({ length: 72 }, (_, j) => { const a = j / 72 * TAU, q = r * (0.72 + 0.09 * Math.abs(Math.sin(4 * a)) + 0.24 * Math.max(0, Math.cos(4 * a)) ** 5); return at(q * Math.cos(a), q * Math.sin(a)); });
          k.fill(lobe, k.F); k.loop(lobe, B * 0.035);
          for (let j = 0; j < 4; j++) k.petal(at, j / 4 * TAU, 0, r * 0.7, r * 0.3, mix(k.M, 0.75, 0), 1.2);
          for (let j = 0; j < 4; j++) k.leaf(at, (j + 0.5) / 4 * TAU, r * 0.62, mix(k.L, 0.8), 0.15);
          k.lotus(k.sub(at, 0, r * 0.1), r * 0.42, k.A, k.L);
        };
        for (const [L, at] of sidesOf(x, y, w, h)) {
          repeat(k, L, at, i, B * 1.15, (a, u, wd, j, n) => {
            const m = i / 2, wave = (q) => m + i * 0.3 * Math.sin(PI * (j + q)); // the stem runs behind the medallions
            k.line(Array.from({ length: 13 }, (_, q) => a(u + (q / 12 - 0.5) * wd, wave(q / 12))), B * 0.025);
            if (j % 3 === 2 && j < n - 1) return;
            const c = k.sub(a, u, m); c.turn = 0;
            for (const q of [-1, 1]) { k.leaf(k.sub(a, u + wd / 2, m + q * i * 0.2), q > 0 ? 2.2 : 0.9, i * 0.34, mix(k.L, 0.85)); k.flower(k.sub(a, u - wd / 2, m + q * i * 0.36), i * 0.1, 5, q > 0 ? k.A : k.M, k.L); }
            k.curl(c, Math.min(wd, i) * 0.47, j % 2 ? PI : 0, j % 2 ? 1 : -1, ['main', 'tulip', 'accent', 'six'][j % 4], B * 0.025);
          });
          const run = (L - 2 * i) / 2, n = Math.max(1, Math.round(run / (B * 1.15)));
          for (const m of [1, -1]) for (let j = 2; j < n - 1; j += 3) medal(k.sub(at, L / 2 + m * (j + 0.5) * run / n, i / 2), i * 0.5);
          medal(k.sub(at, i / 2, i / 2), i * 0.52);
        }
        // the beaded inner frame
        const f = rect(x, y, w, h, B * 0.88);
        k.loop(f, B * 0.16, k.F); k.loop(rect(x, y, w, h, B * 0.8), B * 0.035); k.loop(rect(x, y, w, h, B * 0.96), B * 0.05);
        for (const [L, at] of sidesOf(x, y, w, h)) { const n = Math.round((L - 1.76 * B) / (B * 0.2)); for (let j = 0; j < n; j++) { const c = k.sub(at, B * 0.88 + (j + 0.5) * (L - 1.76 * B) / n, B * 0.88, PI / 4); k.fill([c(-B * 0.03, -B * 0.03), c(B * 0.03, -B * 0.03), c(B * 0.03, B * 0.03), c(-B * 0.03, B * 0.03)], j % 2 ? k.M : '#ffffff'); } }
      },
    },
    isfahan: {
      name: 'Blue panels', group: 'Persian', size: 20, set: 'lapis',
      room: (w, h, B) => ({ x: B + 4, t: B + 4, b: B + 4 }),
      draw(k, x, y, w, h, B) {
        const o = B * 0.3, b = B * 0.64; // finials outside, then the panelled band
        const X = x + o, Y = y + o, W = w - 2 * o, H = h - 2 * o;
        for (const [L, at] of sidesOf(x, y, w, h)) {
          const n = Math.round((L - 2 * o) / (B * 0.42)), s = (L - 2 * o) / n;
          for (let j = 0; j <= n; j++) { const c = k.sub(at, o + j * s, o); k.line([c(0, 0), c(0, -o * (j % 2 ? 0.95 : 0.7))], B * 0.012); if (j % 2) k.bud(k.sub(c, 0, -o * 0.2), o * 0.62, k.A); else { k.disc(k.sub(c, 0, -o * 0.72), o * 0.1, k.L, 8); k.petal(k.sub(c, 0, 0), 0, 0, o * 0.5, o * 0.1, k.G); } }
        }
        ring(k, X, Y, W, H, 0, b, k.F);
        for (const [L, at] of sidesOf(X, Y, W, H)) {
          const run = L - 2 * b, n = Math.max(1, Math.round(run / (B * 4.6))), sq = b * 0.8, wd = (run - (n - 1) * b) / n;
          const tile = (u) => {
            const c = k.sub(at, u, b / 2), z = sq / 2; k.fill(rect(-z, -z, sq, sq).map((p) => c(...p)), k.M);
            k.rosette(c, z * 0.92, k.A, mix(k.A, 0.5), k.L);
          };
          tile(b / 2);
          for (let j = 0; j < n; j++) {
            if (j) tile(b + j * (wd + b) - b / 2);
            // a long panel with pointed, lobed ends
            const c = k.sub(at, b + j * (wd + b) + wd / 2, b / 2), z = b * 0.42, e = wd / 2 - b * 0.06;
            k.fill(rect(-wd / 2 + b * 0.02, -b * 0.4, wd - b * 0.04, b * 0.8).map((p) => c(...p)), mix(k.M, 0.75, 0));
            const end = pts(`M${e - z * 1.1} ${-z * 0.86}C${e - z * 0.7} ${-z * 0.86} ${e - z * 0.6} ${-z * 0.5} ${e - z * 0.45} ${-z * 0.45}C${e - z * 0.2} ${-z * 0.42} ${e - z * 0.1} ${-z * 0.1} ${e} 0`);
            const half = end.concat(end.slice(0, -1).reverse().map(([u, v]) => [u, -v])), car = half.concat(half.map(([u, v]) => [-u, -v]));
            k.fill(k.map(c, car), k.M); k.loop(k.map(c, car), B * 0.03);
            const m = Math.max(1, Math.round((e - z) / (z * 1.5))), st = (e - z * 0.7) / m;
            for (const s of [1, -1]) { const g = k.sub(c, 0, 0, 0, 1, s); k.line(Array.from({ length: m * 10 + 1 }, (_, i) => { const u = i / 10 * st; return g(u, -Math.sin(u / st * PI) * z * 0.36); }), B * 0.02);
              for (let i = 1; i <= m; i++) { const u = (i - 0.5) * st, f = i % 2 ? 1 : -1; if (i === 1) continue; k.flower(k.sub(g, u, f * z * 0.3), z * 0.3, 5, '#ffffff', k.L); k.leaf(k.sub(g, u, -f * z * 0.36), f > 0 ? 1.1 : 2, z * 0.5, k.L); k.leaf(k.sub(g, i * st - st * 0.1, 0), f > 0 ? 2.4 : 0.7, z * 0.42, k.A); } }
            k.rosette(c, z * 0.66, '#ffffff', k.A, k.L);
          }
        }
        for (const [d, t, c] of [[0, 0.05, k.L], [b * 0.94, 0.05, k.L], [b, 0.025, k.M]]) k.loop(rect(X, Y, W, H, d), B * t, c);
        // pointed crests in the middle of each side
        for (const [L, at] of sidesOf(x, y, w, h)) {
          const c = k.sub(at, L / 2, o), r = Math.min(B * 1.15, L * 0.16), half = foil(pts(`M${-r} 0C${-r * 0.7} ${-o * 0.2} ${-r * 0.45} ${-o * 0.75} ${-r * 0.14} ${-o * 0.72}`), 2, 0.12).concat([[0, -o * 0.97]]);
          const shape = half.concat(half.slice(0, -1).reverse().map(([u, v]) => [-u, v]));
          k.fill(k.map(c, shape), k.M); k.line(k.map(c, shape), B * 0.04); k.lotus(k.sub(c, 0, -o * 0.16), o * 0.42, '#ffffff', k.A);
          for (const s of [-1, 1]) { k.flower(k.sub(c, s * r * 0.42, -o * 0.24), o * 0.17, 5, k.A, k.L); k.leaf(k.sub(c, s * r * 0.58, -o * 0.06, 0, 1, s), 1.3, r * 0.26, k.L); }
        }
      },
    },
    mihrab: {
      name: 'Mihrab arch', group: 'Islamic', size: 8, set: 'rose',
      rise: (w, h) => Math.min(w * 0.4, h * 0.3),
      room(w, h, B) { const W = w / 2 - B, near = W * 0.14, half = pointed(W, this.rise(w, h)); return { x: B + near, t: B * 0.6 + clearFrom(half, near - B * 0.5) + 2, b: B + 4 }; },
      draw(k, x, y, w, h, B) {
        const R = this.rise(w, h), W = w / 2 - B * 0.75, T = B * 0.6, half = pointed(W, R);
        k.loop(rect(x, y, w, h, B * 0.12), B * 0.24, mix(k.M, 0.55));
        const at = k.sub(page, x + w / 2, y + T);
        for (const m of [1, -1]) { const s = (u, v) => at(-m * (W - u), v); vines(k, s, half.concat([[W - B * 0.3, B * 0.02], [B * 0.02, B * 0.02]]), R * 0.62, { least: R * 0.028, most: R * 0.2, count: 40, gap: R * 0.008, curlFrom: 0.12 }); }
        for (const [d, t, c] of [[0, 0.2, k.M], [B * 0.27, 0.3, mix(k.M, 0.45)]]) {
          const z = (W - d) / W, arch = both(half, W).map(([u, v]) => at((u - W) * z, v + d * 1.25));
          k.loop([...arch, at(W - d, h - T - B * 0.75 - d), at(-W + d, h - T - B * 0.75 - d)], B * t, c);
        }
      },
    },
    girih: {
      name: 'Eight-point stars', group: 'Islamic', size: 12, set: 'lapis',
      room: (w, h, B) => ({ x: B + 4, t: B + 4, b: B + 4 }),
      draw(k, x, y, w, h, B) {
        ring(k, x, y, w, h, 0, B, k.M);
        const star = (c, r, n, q) => Array.from({ length: 2 * n }, (_, i) => { const a = (i + (n === 4 ? 1 : 0)) / (2 * n) * TAU, v = i % 2 ? r * q : r; return c(v * Math.cos(a), v * Math.sin(a)); });
        for (const [L, at] of sidesOf(x, y, w, h)) {
          const n = Math.max(2, Math.round((L - B) / (B * 0.92))), s = (L - B) / n, m = B / 2, r = B * 0.41;
          for (let i = 0; i < n; i++) {
            const c = k.sub(at, m + i * s, m);
            // kites and crosses between neighbouring stars
            for (const v of [-1, 1]) { const g = k.sub(at, m + (i + 0.5) * s, m + v * B * 0.27); k.fill([g(0, -v * B * 0.2), g(s * 0.17, 0), g(0, v * B * 0.12), g(-s * 0.17, 0)], k.A); }
            k.fill(star(c, r, 8, 0.765), k.F); k.loop(star(c, r, 8, 0.765), B * 0.03);
            k.fill(star(c, r * 0.66, 8, 0.7), k.M); k.fill(star(c, r * 0.4, 8, 0.6), k.L); k.disc(c, r * 0.13, '#ffffff', 10);
          }
        }
        for (const [d, t] of [[B * 0.03, 0.06], [B * 0.97, 0.06]]) k.loop(rect(x, y, w, h, d), B * t);
      },
    },
    mosaic: {
      name: 'Mosaic', group: 'Islamic', size: 11, set: 'persian',
      room: (w, h, B) => ({ x: B + 4, t: B + 4, b: B + 4 }),
      draw(k, x, y, w, h, B) {
        // small tiles with grout between them; every colour is one shape, to keep files small
        const tone = [k.L, k.M, k.A, k.F, mix(k.F, 0.35), mix(k.M, 0.55), mix(k.L, 0.45)], heap = tone.map(() => []);
        const nx = Math.round(w / (B / 9) / 2) * 2 + 1, ny = Math.round(h / (B / 9) / 2) * 2 + 1, qx = w / nx, qy = h / ny;
        const tint = (i, j, n) => {
          if (j === 0 || j === 8) return 0;
          if (j === 1 || j === 7) return (i + j) % 2 ? 6 : 4;
          const c = Math.abs(((i - (n - 1) / 2) % 10 + 15) % 10 - 5), d = Math.abs(5 - c) + Math.abs(j - 4), e = c + Math.abs(j - 4);
          return d === 0 ? 0 : d <= 1 ? 2 : d <= 2 ? 6 : d === 3 ? 1 : e <= 1 ? 2 : e === 2 ? 5 : 3;
        };
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
          const deep = Math.min(i, j, nx - 1 - i, ny - 1 - j);
          if (deep > 8) continue;
          const along = deep === Math.min(j, ny - 1 - j) ? tint(i, deep, nx) : tint(j, deep, ny);
          const g = 0.09, wob = (n) => (((i * 73 + j * 151 + n * 37) * 2654435761 >>> 0) % 100 / 100 - 0.5) * 0.09, X = x + i * qx, Y = y + j * qy;
          heap[along].push([[X + (g + wob(1)) * qx, Y + (g + wob(2)) * qy], [X + (1 - g + wob(3)) * qx, Y + (g + wob(4)) * qy], [X + (1 - g + wob(5)) * qx, Y + (1 - g + wob(6)) * qy], [X + (g + wob(7)) * qx, Y + (1 - g + wob(8)) * qy]].map(([a, b]) => [Math.max(x, Math.min(x + w, a)), Math.max(y, Math.min(y + h, b))]));
        }
        heap.forEach((loops, i) => { if (loops.length) k.out.push({ t: 'glyphs', fill: tone[i], loops }); });
      },
    },
    inlay: {
      name: 'Marble inlay vine', group: 'Sikh heritage', size: 18, set: 'inlay',
      room: (w, h, B) => ({ x: B + 4, t: B + 4, b: B + 4 }),
      draw(k, x, y, w, h, B) {
        for (const [d, t] of [[0.03, 0.045], [0.12, 0.02], [0.88, 0.02], [0.97, 0.045]]) k.loop(rect(x, y, w, h, B * d), B * t);
        const b = B * 0.76, m = B / 2, z = B * 0.68 / 50; // vases at the foot, and a vine that climbs to the top middle
        for (const s of [1, -1]) {
          const g = (u, v) => [s > 0 ? x + u : x + w - u, y + v], base = h - B * 0.16;
          const climb = (len, at, first) => {
            const n = Math.max(2, Math.round(len / (B * 0.62))), st = len / n, a = b * 0.13;
            k.line(Array.from({ length: n * 10 + 1 }, (_, i) => at(i / 10 * st, Math.sin(i / 10 * PI) * a)), B * 0.028);
            for (let i = 0; i < n; i++) {
              const v = i % 2 ? -1 : 1, u = (i + 0.35) * st, tip = [u + st * 0.55, -v * b * 0.27];
              k.line(k.map(at, pts(`M${u} ${v * a * 0.9}C${u + st * 0.1} ${-v * b * 0.02} ${u + st * 0.2} ${-v * b * 0.22} ${tip[0]} ${tip[1]}`)), B * 0.022);
              const c = k.sub(at, tip[0], tip[1]);
              if (i % 4 === 0) k.flower(c, b * 0.2, 6, k.A, k.F); else if (i % 4 === 1) k.rosette(c, b * 0.2, k.M, k.F, k.A); else if (i % 4 === 2) k.flower(c, b * 0.19, 8, k.F, k.A); else k.tulip(k.sub(c, -st * 0.12, 0, PI / 2), b * 0.3, k.M);
              k.leaf(k.sub(at, u + st * 0.1, v * a), v > 0 ? 2.5 : 0.65, b * 0.27); k.leaf(k.sub(at, u + st * 0.75, v * a * 0.2), v > 0 ? 2 : 1.1, b * 0.22);
              k.bud(k.sub(at, u + st * 0.42, v * a * 0.8, v > 0 ? 2.7 : 0.45), b * 0.24, i % 2 ? k.A : k.M);
            }
          };
          const c = scaled(k, g, m, base, 0, z); vase(k, c);
          for (const q of [-1, 1]) k.leaf(k.sub(g, m, base - 48 * z, 0, 1, q), 0.75, b * 0.36);
          climb(base - 48 * z - B * 1.02, (u, v) => g(m + v, base - 48 * z - u));
          k.rosette(k.sub(g, m, m), b * 0.44, k.M, k.F, k.A);
          climb(w / 2 - B * 1.62, (u, v) => g(B * 0.98 + u, m + v));
          // the foot: a chain of rosettes
          const run = w / 2 - B * 1.0, n = Math.max(1, Math.round(run / (B * 0.9))), st = run / n;
          for (let i = 0; i < n; i++) { const f = k.sub(g, B * 0.95 + (i + 0.5) * st, h - m); k.rosette(f, b * 0.3, i % 2 ? k.A : k.M, k.F, k.L); for (const q of [-1, 1]) { k.disc(k.sub(f, q * st / 2, 0), b * 0.05, k.F, 10); k.bud(k.sub(f, q * b * 0.31, 0, q * PI / 2), st * 0.5 - b * 0.33, k.G); } }
        }
        k.lotus(k.sub(page, x + w / 2, y + m + b * 0.14), b * 0.46, k.M, k.A);
      },
    },
    jharokha: {
      name: 'Cusped arch and birds', group: 'Sikh heritage', size: 9, set: 'inlay',
      rise: (w, h) => Math.min(w * 0.36, h * 0.26), foot: (w, h) => Math.min(w * 0.26, h * 0.19),
      room(w, h, B) { const W = w / 2 - B, near = W * 0.13, half = cusped(W, this.rise(w, h), 6); return { x: B + near, t: B * 1.6 + clearFrom(half, near) + 2, b: B + this.foot(w, h) + 3 }; },
      draw(k, x, y, w, h, B) {
        const R = this.rise(w, h), E = this.foot(w, h), W = w / 2 - B, T = B * 1.6, half = cusped(W, R, 6), at = k.sub(page, x + w / 2, y + T);
        for (const [d, t] of [[0.06, 0.09], [0.3, 0.05], [0.78, 0.09]]) k.loop(rect(x, y, w, h, B * d), B * t);
        const arch = both(half, W).map(([u, v]) => at(u - W, v));
        k.loop([...arch, at(W, h - T - B), at(-W, h - T - B)], B * 0.13);
        for (const m of [1, -1]) {
          const s = (u, v) => at(-m * (W - u), v), top = -T + B * 0.9;
          vines(k, s, half.map(([u, v]) => [u, v - 0.5]).concat([[W - B * 0.7, top + B * 0.15], [B * 0.1, top + B * 0.15]]), R * 0.6, { least: R * 0.04, most: R * 0.19, count: 26, gap: R * 0.014, curlFrom: 0.13, kinds: ['main', 'tulip', 'accent', 'six'] });
          // birds beside the vase
          const z = E * 0.36 / 40; bird(k, scaled(k, page, x + w / 2 - m * E * 0.86, y + h - B - 40 * z, 0, z, m));
          const corner = scaled(k, page, x + w / 2 - m * (W - E * 0.42), y + h - B, 0, E * 0.34 / 50);
          vase(k, corner); bouquet(k, scaled(k, page, x + w / 2 - m * (W - E * 0.42), y + h - B - E * 0.33, 0, 1), E * 0.62);
        }
        k.lotus(k.sub(at, 0, -B * 0.05), B * 0.62, k.M, k.A);
        vase(k, scaled(k, page, x + w / 2, y + h - B, 0, E * 0.42 / 50));
        bouquet(k, scaled(k, page, x + w / 2, y + h - B - E * 0.41, 0, 1), E * 0.66);
      },
    },
    rosettes: {
      name: 'Inlay rosettes', group: 'Sikh heritage', size: 12, set: 'inlay',
      room: (w, h, B) => ({ x: B + 4, t: B + 4, b: B + 4 }),
      draw(k, x, y, w, h, B) {
        for (const [d, t] of [[0.02, 0.05], [0.98, 0.05]]) k.loop(rect(x, y, w, h, B * d), B * t);
        for (const [L, at] of sidesOf(x, y, w, h)) {
          const m = B / 2; k.rosette(k.sub(at, m, m), B * 0.4, k.M, k.F, k.A);
          const run = L - B, n = Math.max(1, Math.round(run / (B * 2.5))), s = run / n;
          for (let i = 0; i < n; i++) {
            const u = m + i * s;
            if (i) k.rosette(k.sub(at, u, m), B * 0.36, k.M, k.F, k.A);
            const c = k.sub(at, u + s / 2, m);
            k.disc(c, B * 0.13, k.L, 16); k.disc(c, B * 0.075, mix(k.A, 0.3), 12);
            for (const q of [-1, 1]) {
              const e = k.sub(c, q * B * 0.16, 0, q * PI / 2);
              k.lotus(k.sub(e, 0, -B * 0.05), B * 0.27, k.A, k.F); k.disc(k.sub(e, 0, -B * 0.42), B * 0.05, k.F, 10);
              for (const v of [-1, 1]) { k.leaf(k.sub(e, 0, -B * 0.44, 0, 1, v), 1.0, B * 0.34, k.G, -0.4); k.petal(k.sub(c, 0, v * B * 0.12), v > 0 ? PI : 0, 0, B * 0.24, B * 0.07, k.M); }
              k.bud(k.sub(e, 0, -B * 0.46), Math.min(B * 0.3, Math.max(B * 0.05, s / 2 - B * 0.98)), k.M);
            }
          }
        }
      },
    },
    garden: {
      name: 'Flower garland', group: 'Flowers', size: 13, set: 'persian',
      room: (w, h, B) => ({ x: B + 4, t: B + 4, b: B + 4 }),
      draw(k, x, y, w, h, B) {
        k.loop(rect(x, y, w, h, B / 2), B * 0.03, k.G);
        for (const [L, at] of sidesOf(x, y, w, h)) {
          const m = B / 2;
          repeat(k, L, at, B * 0.95, B * 0.74, (a, u, s, i) => {
            const v = i % 2 ? 1 : -1, c = k.sub(a, u, m + v * B * 0.07);
            for (const [q, r, z] of [[0.5, 0.5, 1], [2.6, 0.5, 1], [1.6, 0.42, 1], [-0.6, 0.46, -1], [-2.5, 0.46, -1]]) k.leaf(c, q, B * r, k.G, 0.3 * z);
            if (i % 3 === 0) k.rosette(c, B * 0.33, k.A, mix(k.A, 0.6), k.L); else if (i % 3 === 1) k.flower(c, B * 0.29, 5, k.M, k.L); else k.flower(c, B * 0.3, 6, mix(k.L, 0.75), k.A);
            const e = k.sub(a, u + s / 2, m - v * B * 0.26); k.flower(e, B * 0.12, 5, i % 2 ? k.A : k.M, k.L); k.bud(k.sub(a, u + s / 2, m + v * B * 0.24, v > 0 ? PI : 0), B * 0.2, k.A);
          });
          const c = k.sub(at, m, m); for (let i = 0; i < 8; i++) k.leaf(c, i / 8 * TAU, B * 0.56, k.G, 0.2);
          k.rosette(c, B * 0.42, k.M, k.A, k.L);
        }
      },
    },
    lotusrow: {
      name: 'Lotus', group: 'Flowers', size: 12, set: 'rose',
      room: (w, h, B) => ({ x: B + 4, t: B + 4, b: B + 4 }),
      draw(k, x, y, w, h, B) {
        k.loop(rect(x, y, w, h, B * 0.96), B * 0.06, k.M); k.loop(rect(x, y, w, h, B * 0.86), B * 0.025, k.L);
        for (const [L, at] of sidesOf(x, y, w, h)) {
          const n = Math.max(1, Math.round((L - 2 * B) / (B * 0.95))), s = (L - 2 * B) / n;
          for (let i = 0; i <= n; i++) {
            const u = B + i * s;
            if (i < n) { k.line(k.map(at, pts(`M${u} ${B * 0.6}C${u + s * 0.1} ${B * 0.88} ${u + s * 0.9} ${B * 0.88} ${u + s} ${B * 0.6}`)), B * 0.028); k.lotus(k.sub(at, u + s / 2, B * 0.6), B * 0.46, k.M, k.A); }
            k.bud(k.sub(at, u, B * 0.64), B * 0.42, k.A);
          }
          const c = k.sub(at, B * 0.52, B * 0.52, -PI / 4); k.lotus(k.sub(c, 0, B * 0.08), B * 0.52, k.M, k.A);
        }
      },
    },
    peacock: {
      name: 'Peacocks', group: 'Peacock', size: 12, set: 'peacock',
      foot: (w, h) => Math.min(w * 0.27, h * 0.2),
      room(w, h, B) { return { x: B + 4, t: B + 4, b: B * 0.5 + this.foot(w, h) + 3 }; },
      draw(k, x, y, w, h, B) {
        const E = this.foot(w, h), floor = y + h - B * 0.5;
        feathers(k, x, y, w, h, B, 3); // no feathers along the foot: the birds stand there
        k.loop(rect(x, y, w, h, B * 0.05), B * 0.06); k.line([[x + B * 0.98, floor], [x + B * 0.98, y + B * 0.98], [x + w - B * 0.98, y + B * 0.98], [x + w - B * 0.98, floor], [x + B * 0.98, floor]], B * 0.05);
        const z = Math.min(E * 0.8 / 88, (w / 2 - B - E * 0.36) / 140);
        for (const m of [1, -1]) {
          peacock(k, scaled(k, page, x + w / 2 - m * (E * 0.3 + 82 * z), floor - 84.5 * z, 0, z, m));
          for (let i = 0, u = B * 0.6; u < w / 2 - B * 0.3; i++, u += B * 0.62) k.flower(k.sub(page, x + w / 2 - m * u, floor + B * 0.23), B * 0.15, 5, i % 2 ? k.A : k.M, k.L);
        }
        k.flower(k.sub(page, x + w / 2, floor + B * 0.23), B * 0.17, 6, k.L, k.M);
        vase(k, scaled(k, page, x + w / 2, floor, 0, E * 0.4 / 50)); bouquet(k, scaled(k, page, x + w / 2, floor - E * 0.39, 0, 1), E * 0.58);
      },
    },
    feather: {
      name: 'Peacock feathers', group: 'Peacock', size: 14, set: 'peacock',
      room: (w, h, B) => ({ x: B + 4, t: B + 4, b: B + 4 }),
      draw(k, x, y, w, h, B) { feathers(k, x, y, w, h, B, 4); k.loop(rect(x, y, w, h, B * 0.04), B * 0.05); k.loop(rect(x, y, w, h, B * 0.96), B * 0.06); },
    },
  };

  // A row of feather eyes along the sides. sides = 3 leaves out the foot.
  function feathers(k, x, y, w, h, B, sides) {
    const eye = (c, r) => {
      for (const a of [-0.95, 0.95, -0.62, 0.62, -0.3, 0.3]) k.leaf(c, a, r * (1.02 - Math.abs(a) * 0.18), k.G, a > 0 ? 0.12 : -0.12);
      k.petal(c, 0, 0, r * 1.05, r * 0.36, k.L, 1.6); k.petal(c, 0, r * 0.22, r * 0.98, r * 0.28, k.A, 1.5);
      k.disc(k.sub(c, 0, -r * 0.68), r * 0.2, k.F, 18); k.disc(k.sub(c, 0, -r * 0.64), r * 0.12, k.M, 14);
    };
    sidesOf(x, y, w, h).forEach(([L, at], i) => {
      if (sides === 3 && i === 2) return;
      const n = Math.max(1, Math.round((L - 2 * B) / (B * 0.72))), s = (L - 2 * B) / n;
      for (let j = 0; j < n; j++) eye(k.sub(at, B + (j + 0.5) * s, B * 0.9), B * 0.78);
      for (let j = 0; j <= n; j++) k.disc(k.sub(at, B + j * s, B * 0.2), B * 0.05, k.A, 10);
      if (sides === 4 || i < 2) eye(k.sub(at, B * 0.92, B * 0.92, -PI / 4), B * 1.08);
    });
  }

  function draw(out, id, x, y, w, h, B, colours) {
    const k = kit(out, colours);
    k.out = out;
    list[id].draw(k, x, y, w, h, B);
  }

  const api = { list, SETS, draw };
  if (typeof module !== 'undefined') module.exports = api; else root.LikhariBorders = api;
})(typeof window !== 'undefined' ? window : globalThis);
