/* Likhari engine: settings -> drawing primitives (mm, y down) -> SVG or PDF.
   Plain script, no dependencies. Also loadable from Node for tests. */
(function (root) {
  'use strict';
  const ORNATE = typeof module !== 'undefined' ? require('./borders.js') : root.LikhariBorders;

  const PAPERS = {
    A3: [297, 420], A4: [210, 297], A5: [148, 210],
    Letter: [215.9, 279.4], Legal: [215.9, 355.6], Custom: null,
  };

  // zones = heights above / body / below, in nib widths (broad) or ratio parts (pointed).
  // main = index of the strongest line: 1 = waist or headline, 2 = baseline.
  // slant is measured from the baseline: 90 is upright, 45 leans right.
  const SHEETS = {
    italic:      { name: 'English Italic', kind: 'script', nib: 'broad', size: 2, zones: [5, 5, 5], main: 2, slant: 83, showSlant: true, gap: 5, pen: 45 },
    copperplate: { name: 'English Copperplate', kind: 'script', nib: 'pointed', size: 6, zones: [3, 2, 3], main: 2, slant: 55, showSlant: true, gap: 4 },
    devanagari:  { name: 'Devanagari', kind: 'script', nib: 'broad', size: 2, zones: [3, 5, 3], main: 1, slant: 90, showSlant: false, gap: 5, pen: 45 },
    gurmukhi:    { name: 'Punjabi (Gurmukhi)', kind: 'script', nib: 'broad', size: 2, zones: [2.5, 5, 2.5], main: 1, slant: 90, showSlant: false, gap: 5, pen: 45 },
    // Starting proportions for these are common teaching values; every number can be changed in the app.
    foundational: { name: 'Foundational', kind: 'script', nib: 'broad', size: 2, zones: [3, 4.5, 3], main: 2, slant: 90, showSlant: false, gap: 5, pen: 30 },
    gothic:      { name: 'Gothic (Blackletter)', kind: 'script', nib: 'broad', size: 2, zones: [2, 5, 2], main: 2, slant: 90, showSlant: false, gap: 5, pen: 45 },
    uncial:      { name: 'Uncial', kind: 'script', nib: 'broad', size: 2, zones: [2, 4, 2], main: 2, slant: 90, showSlant: false, gap: 5, pen: 20 },
    spencerian:  { name: 'Spencerian', kind: 'script', nib: 'pointed', size: 4, zones: [2, 1, 2], main: 2, slant: 52, showSlant: true, gap: 4 },
    // Nastaliq: the slant lines show the slope of a word, high on the right and falling to the baseline on the left.
    nastaliq:    { name: 'Urdu Nastaliq', kind: 'script', nib: 'broad', size: 2, zones: [4, 3, 3], main: 2, slant: 30, showSlant: true, gap: 5, pen: 60, rtl: true, step: 20, labels: ['Stacking room', 'Alif height', 'Below line'] },
    ruled:       { name: 'Ruled lines', kind: 'ruled', size: 10, slant: 90, showSlant: false, gap: 0 },
    grid:        { name: 'Square grid', kind: 'fill', size: 5, slant: 90, showSlant: false, gap: 0 },
    dots:        { name: 'Dot grid', kind: 'fill', size: 5, slant: 90, showSlant: false, gap: 0 },
    slants:      { name: 'Slant lines', kind: 'fill', size: 8, slant: 55, showSlant: true, gap: 0 },
  };

  const LAYOUTS = {
    full: 'Full page', couplet: 'Couplets', quote: 'Quote', stair: 'Staircase',
    title: 'Title and text', certificate: 'Certificate', initial: 'Large initial',
    columns: 'Two columns', practice: 'Model and copy',
    ghazal: 'Ghazal', stanza: 'Stanzas', pyramid: 'Pyramid', funnel: 'Funnel', columns3: 'Three columns',
    notes: 'Side notes', news: 'Heading, columns', bigsmall: 'Big and small', letter: 'Letter',
    envelope: 'Envelope', cards: 'Name cards', bookmarks: 'Bookmarks', drills: 'Stroke drills',
    circle: 'Circle', spiral: 'Spiral', arch: 'Arch', wave: 'Wave', border: 'Border',
    hill: 'Hill', valley: 'Valley', scurve: 'S curve', fan: 'Fan', oval: 'Oval',
    medallion: 'Medallion', badge: 'Badge', sunburst: 'Sun rays', maze: 'Square spiral', diagonal: 'Diagonal',
    globe: 'Globe', pinch: 'Pinch', ripple: 'Ripples', scallop: 'Scallops', bowl: 'Bowl',
    corner: 'Corner arcs', sunrise: 'Sunrise', twin: 'Two circles', doublespiral: 'Double spiral', roundframe: 'Round frame',
    heart: 'Heart', drop: 'Drop', leaf: 'Leaf', paisley: 'Paisley', diya: 'Diya',
    disc: 'Full moon', crescent: 'Crescent', star: 'Star', diamond: 'Diamond', pot: 'Pot',
    hourglass: 'Hourglass', fish: 'Fish', custom: 'Your shape',
  };
  const CURVES = ['circle', 'spiral', 'arch', 'wave', 'border', 'hill', 'valley', 'scurve', 'fan', 'oval', 'medallion', 'badge', 'sunburst', 'maze', 'diagonal', 'globe', 'pinch', 'ripple', 'scallop', 'bowl', 'corner', 'sunrise', 'twin', 'doublespiral', 'roundframe'];

  // Calligram outlines, absolute M/L/C paths on a 100-unit grid. Rows are clipped to them.
  const SHAPES = {
    heart: 'M50 92C20 70 0 50 0 28C0 8 14 0 27 0C39 0 47 8 50 18C53 8 61 0 73 0C86 0 100 8 100 28C100 50 80 70 50 92Z',
    drop: 'M50 0C58 22 88 42 88 66C88 86 71 100 50 100C29 100 12 86 12 66C12 42 42 22 50 0Z',
    leaf: 'M50 0C92 22 96 66 50 100C4 66 8 22 50 0Z',
    paisley: 'M86 8C72 -2 48 2 32 18C10 38 6 66 22 84C38 102 68 100 80 80C90 62 82 44 66 40C54 36 52 24 62 16C70 10 78 8 86 8Z',
    diya: 'M0 52L100 52C96 80 72 94 50 94C28 94 4 80 0 52ZM50 0C56 14 66 24 66 34C66 44 58 48 50 48C42 48 34 44 34 34C34 24 44 14 50 0Z',
    disc: 'M50 0C77.6 0 100 22.4 100 50C100 77.6 77.6 100 50 100C22.4 100 0 77.6 0 50C0 22.4 22.4 0 50 0Z',
    crescent: 'M70 4C30 -8 0 20 0 50C0 80 30 108 70 96C44 88 30 70 30 50C30 30 44 12 70 4Z',
    star: 'M50 0L64 34L100 37L72 60L81 95L50 76L19 95L28 60L0 37L36 34Z',
    diamond: 'M50 0L100 50L50 100L0 50Z',
    pot: 'M34 0L66 0C70 6 62 10 64 18C90 26 100 44 98 62C96 84 78 100 62 100L38 100C22 100 4 84 2 62C0 44 10 26 36 18C38 10 30 6 34 0Z',
    hourglass: 'M5 0L95 0C95 30 60 38 60 50C60 62 95 70 95 100L5 100C5 70 40 62 40 50C40 38 5 30 5 0Z',
    fish: 'M0 50C18 20 52 16 76 42L100 20C94 40 94 60 100 80L76 58C52 84 18 80 0 50Z',
  };

  function flatten(d) {
    const polys = [];
    let cur;
    for (const [, cmd, args] of d.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
      const n = args.trim().split(/[ ,]+/).map(Number);
      if (cmd === 'M') polys.push(cur = [[n[0], n[1]]]);
      else if (cmd === 'L') cur.push([n[0], n[1]]);
      else if (cmd === 'C') {
        const p = cur[cur.length - 1];
        for (let i = 1; i <= 24; i++) {
          const t = i / 24, u = 1 - t;
          cur.push([0, 1].map((k) => u * u * u * p[k] + 3 * u * u * t * n[k] + 3 * u * t * t * n[2 + k] + t * t * t * n[4 + k]));
        }
      }
    }
    return polys;
  }

  // Parts of a segment that lie inside the polygons (even-odd), as [x1,y1,x2,y2].
  function clipSegment(polys, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, ts = [];
    for (const p of polys) for (let i = 0; i < p.length; i++) {
      const a = p[i], q = p[(i + 1) % p.length];
      // which side of the line each end is on; half-open so shared corners count once
      const sa = dx * (a[1] - y1) - dy * (a[0] - x1), sq = dx * (q[1] - y1) - dy * (q[0] - x1);
      if ((sa >= 0) === (sq >= 0)) continue;
      const k = sa / (sa - sq), x = a[0] + (q[0] - a[0]) * k, y = a[1] + (q[1] - a[1]) * k;
      ts.push(((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy));
    }
    ts.sort((a, b) => a - b);
    const res = [], len = Math.hypot(dx, dy);
    for (let i = 0; i + 1 < ts.length; i += 2) {
      const a = Math.max(0, ts[i]), b = Math.min(1, ts[i + 1]);
      if ((b - a) * len > 0.8) res.push([x1 + dx * a, y1 + dy * a, x1 + dx * b, y1 + dy * b]);
    }
    return res;
  }

  const area = (p) => p.reduce((t, a, i) => { const b = p[(i + 1) % p.length]; return t + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
  const inside = (p, [x, y]) => {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++)
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r;
    return r;
  };

  // Drop points closer than tol to the simplified outline (Douglas-Peucker, closed loop).
  function simplify(loop, tol) {
    let far = 0, best = -1;
    loop.forEach((p, i) => { const d = Math.hypot(p[0] - loop[0][0], p[1] - loop[0][1]); if (d > best) { best = d; far = i; } });
    const pts = loop.concat([loop[0]]), keep = new Set([0, far]), stack = [[0, far], [far, loop.length]];
    while (stack.length) {
      const [i, j] = stack.pop(), a = pts[i], b = pts[j], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let m = -1, dm = tol;
      for (let k = i + 1; k < j; k++) {
        const p = pts[k], d = l < 1e-9 ? Math.hypot(p[0] - a[0], p[1] - a[1]) : Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / l;
        if (d > dm) { dm = d; m = k; }
      }
      if (m > 0) { keep.add(m); stack.push([i, m], [m, j]); }
    }
    return loop.filter((_, i) => keep.has(i));
  }

  // Trace a picture into outlines (marching squares). v holds w*h values, 0 = outside, 1 = shape.
  function trace(v, w, h, level, fillHoles, { speck = w * h * 0.0004, max = 80, tol = 0.3 } = {}) {
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : v[y * w + x]);
    const W = w + 2, next = new Map(), pos = new Map();
    // [from, to] cell edges (0 top, 1 right, 2 bottom, 3 left) for each corner pattern; shape stays on the right
    const SEG = [[], [[3, 2]], [[2, 1]], [[3, 1]], [[1, 0]], [[1, 0], [3, 2]], [[2, 0]], [[3, 0]], [[0, 3]], [[0, 2]], [[0, 3], [2, 1]], [[0, 1]], [[1, 3]], [[1, 2]], [[2, 3]], []];
    for (let y = -1; y < h; y++) for (let x = -1; x < w; x++) {
      const a = at(x, y), b = at(x + 1, y), c = at(x + 1, y + 1), d = at(x, y + 1);
      const segs = SEG[(a > level ? 8 : 0) + (b > level ? 4 : 0) + (c > level ? 2 : 0) + (d > level ? 1 : 0)];
      if (!segs.length) continue;
      const mix = (p, q) => Math.min(1, Math.max(0, (level - p) / (q - p)));
      const id = (k) => {
        const n = ((y + 1 + (k === 2)) * W + x + 1 + (k === 1)) * 2 + (k % 2);
        if (!pos.has(n)) pos.set(n, k === 0 ? [x + mix(a, b), y] : k === 2 ? [x + mix(d, c), y + 1] : k === 3 ? [x, y + mix(a, d)] : [x + 1, y + mix(b, c)]);
        return n;
      };
      for (const [f0, t0] of segs) next.set(id(f0), id(t0));
    }
    let loops = [];
    while (next.size) {
      const loop = [];
      let k = next.keys().next().value;
      while (next.has(k)) { loop.push(pos.get(k)); const n = next.get(k); next.delete(k); k = n; }
      if (loop.length > 3 && Math.abs(area(loop)) > speck) loops.push(loop);
    }
    loops.sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)));
    if (fillHoles) loops = loops.filter((l, i) => !loops.slice(0, i).some((o) => inside(o, l[0])));
    loops = loops.slice(0, max).map((l) => simplify(l, tol)).filter((l) => l.length > 2);
    const k = 100 / Math.max(w, h);
    return loops.map((l) => l.map((p) => p.map((n) => +(n * k).toFixed(3))));
  }

  // The centre lines of drawn letters, so a nib can write them again. v holds w*h values, 0 = paper, 1 = ink.
  // Returns paths of [x, y] points in pixels; a path with one point is a dot. drops: also mark the heavy
  // teardrops that end strokes in Punjabi and Hindi, which tell letters such as cha and ra apart.
  function centreLines(v, w, h, drops) {
    const ink = new Uint8Array(w * h), deep = new Float32Array(w * h), px = [];
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (v[y * w + x] > 0.5) { ink[y * w + x] = 1; px.push(y * w + x); }
    // Distance from each ink pixel to the edge of its stroke: half the stroke's thickness on the centre line.
    const near = [[1, 1], [w, 1], [w - 1, 1.414], [w + 1, 1.414]];
    for (const i of px) deep[i] = Math.min(...near.map(([d, c]) => deep[i - d] + c));
    for (let k = px.length - 1; k >= 0; k--) { const i = px[k]; deep[i] = Math.min(deep[i], ...near.map(([d, c]) => deep[i + d] + c)); }
    // The deepest pixel of each separate mark, so that no dot can be thinned away to nothing.
    const mark = new Int32Array(w * h), cores = [];
    for (const i of px) if (!mark[i]) {
      let core = i;
      const id = cores.length + 1, todo = [i];
      mark[i] = id;
      while (todo.length) {
        const a = todo.pop();
        if (deep[a] > deep[core]) core = a;
        for (const [d] of near) for (const b of [a + d, a - d]) if (ink[b] && !mark[b]) { mark[b] = id; todo.push(b); }
      }
      cores.push(core);
    }
    // Thin every stroke to a line one pixel wide (Zhang-Suen).
    const N = [-w, 1 - w, 1, w + 1, w, w - 1, -1, -w - 1];
    let left = px;
    for (let again = true; again;) {
      again = false;
      for (let pass = 0; pass < 2; pass++) {
        const gone = [];
        for (const i of left) {
          let count = 0, turns = 0;
          for (let k = 0; k < 8; k++) { const a = ink[i + N[k]]; count += a; if (!a && ink[i + N[(k + 1) % 8]]) turns++; }
          if (count < 2 || count > 6 || turns !== 1) continue;
          const u = ink[i - w], e = ink[i + 1], d = ink[i + w], l = ink[i - 1];
          if (pass ? !(u && e && l) && !(u && d && l) : !(u && e && d) && !(e && d && l)) gone.push(i);
        }
        for (const i of gone) ink[i] = 0;
        if (gone.length) { again = true; left = left.filter((i) => ink[i]); }
      }
    }
    const kept = new Set(left.map((i) => mark[i]));
    cores.forEach((i, k) => { if (!kept.has(k + 1)) { ink[i] = 1; left.push(i); } });
    // Neighbours along the line; a diagonal step does not count where a square step already joins the two.
    const links = (i) => N.filter((d, k) => ink[i + d] && (k % 2 === 0 || !(ink[i + N[k - 1]] || ink[i + N[(k + 1) % 8]]))).map((d) => i + d);
    const walk = () => {
      const res = [], seen = new Set(), key = (a, b) => (a < b ? a * w * h + b : b * w * h + a);
      const go = (a, b) => {
        const line = [a];
        for (let prev = a, at = b; ;) {
          seen.add(key(prev, at)); line.push(at);
          const on = links(at);
          if (on.length !== 2 || at === a) break;
          const next = on[0] === prev ? on[1] : on[0];
          if (seen.has(key(at, next))) break;
          prev = at; at = next;
        }
        res.push(line);
      };
      const ends = left.filter((i) => links(i).length !== 2);
      for (const i of ends) { const on = links(i); if (!on.length) res.push([i]); for (const j of on) if (!seen.has(key(i, j))) go(i, j); }
      for (const i of left) for (const j of links(i)) if (!seen.has(key(i, j))) go(i, j); // closed rings
      return res;
    };
    // Thinning leaves short spurs that run into the corners of a stroke: drop them. A short heavy stroke
    // (the left arm of a Gurmukhi letter, say) reaches well past the join, and must stay.
    let lines = walk();
    for (let k = 0; k < 3; k++) {
      let cut = false;
      for (const l of lines) {
        const a = l[0], b = l[l.length - 1], na = links(a).length, nb = links(b).length;
        if (l.length < 2 || !((na === 1 && nb > 2) || (nb === 1 && na > 2))) continue;
        const [join, tip] = na > 2 ? [a, b] : [b, a], far = Math.hypot(join % w - tip % w, Math.floor(join / w) - Math.floor(tip / w));
        if (far + deep[tip] < deep[join] * 1.42 + 1) { for (const i of l) if (i !== join) ink[i] = 0; cut = true; }
      }
      if (!cut) break;
      left = left.filter((i) => ink[i]);
      lines = walk();
    }
    const dots = [];
    if (drops && left.length) {
      const usual = left.map((i) => deep[i]).sort((a, b) => a - b)[left.length >> 1], near = usual * 2.5;
      const gap = (a, b) => Math.hypot(a % w - b % w, Math.floor(a / w) - Math.floor(b / w));
      for (const l of lines) {
        // only short arms off another stroke, with their heavy part clear of the join
        const [tip, join] = links(l[0]).length === 1 ? [l[0], l[l.length - 1]] : [l[l.length - 1], l[0]];
        if (l.length < 2 || l.length > near || links(tip).length !== 1 || links(join).length < 3) continue;
        const tx = tip % w, ty = Math.floor(tip / w);
        let core = tip;
        for (let y = Math.max(0, Math.ceil(ty - near)); y <= Math.min(h - 1, ty + near); y++) for (let x = Math.max(0, Math.ceil(tx - near)); x <= Math.min(w - 1, tx + near); x++) {
          const i = y * w + x;
          if (deep[i] > deep[core] && mark[i] === mark[tip] && Math.hypot(x - tx, y - ty) <= near) core = i;
        }
        if (deep[core] > usual * 1.3 && gap(core, join) > usual * 0.6) dots.push([[core % w, Math.floor(core / w)]]);
      }
    }
    return lines.map((l) => {
      const pts = l.map((i) => [i % w, Math.floor(i / w)]), a = l[0], b = l[l.length - 1], loop = l.length > 3 && a === b;
      if (!loop && links(a).length < 2 && links(b).length < 2 && l.length < deep[l[l.length >> 1]] * 1.6) return [pts[l.length >> 1]];
      // Thinning also stops short of a blunt end: carry the line on to where the stroke really stopped.
      const stretch = (q, i) => {
        if (loop || links(i).length !== 1 || q.length < 4 || deep[i] < 3) return;
        const from = q[Math.min(q.length - 1, 8)], d = Math.hypot(q[0][0] - from[0], q[0][1] - from[1]) || 1, more = Math.floor(deep[i] * 0.7);
        const [x, y] = q[0], ux = (x - from[0]) / d, uy = (y - from[1]) / d;
        for (let k = 1; k <= more; k++) q.unshift([x + ux * k, y + uy * k]);
      };
      stretch(pts, a); pts.reverse(); stretch(pts, b);
      // Even out the pixel steps, keeping both ends where they are.
      let p = pts;
      const n = p.length - 1, reach = Math.min(6, n >> 1);
      for (let z = 0; z < 3 && n > 2; z++) p = p.map((q, i) => {
        if (!loop && (i === 0 || i === n)) return q;
        const m = loop ? reach : Math.min(reach, i, n - i);
        let x = 0, y = 0;
        for (let j = i - m; j <= i + m; j++) { const c = p[loop ? (j + n) % n : j]; x += c[0]; y += c[1]; }
        return [x / (2 * m + 1), y / (2 * m + 1)];
      });
      return p.filter((_, i) => i % 2 === 0 || i === n);
    }).concat(dots);
  }

  // A path follows the middle of a row; frames give position, direction and distance along it.
  function frames(pts) {
    const n = pts.length - 1, loop = n > 2 && Math.hypot(pts[0][0] - pts[n][0], pts[0][1] - pts[n][1]) < 1e-6;
    let dist = 0;
    return pts.map((p, i) => {
      const a = pts[i ? i - 1 : loop ? n - 1 : 0], b = pts[i < n ? i + 1 : loop ? 1 : n];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (i) dist += Math.hypot(p[0] - a[0], p[1] - a[1]);
      return { x: p[0], y: p[1], tx: (b[0] - a[0]) / l, ty: (b[1] - a[1]) / l, dist };
    });
  }
  const lift = (q, up) => [q.x + q.ty * up, q.y - q.tx * up];

  const FOOTER = 14, HEADING = 13;

  // Margins as multiples of the chosen margin: left, top, right, bottom. extra adds mm to the left edge.
  // Book pages use the traditional 2:3:4:6 (inner, top, outer, bottom).
  const MARGINS = {
    even: { name: 'Even', k: [1, 1, 1, 1] },
    frame: { name: 'For a frame', k: [1, 1, 1, 2] },
    bookright: { name: 'Book, right page', k: [1, 1.5, 2, 3] },
    bookleft: { name: 'Book, left page', k: [2, 1.5, 1, 3] },
    bind: { name: 'For binding', k: [1, 1, 1, 1], extra: 12 },
  };
  // Distances from the page edges to the writing area. The footer sits inside the bottom margin.
  function edges(s, page) {
    const { k, extra = 0 } = MARGINS[s.margins] || MARGINS.even, m = s.margin;
    const l = m * k[0] + extra, t = m * k[1], r = m * k[2];
    const narrow = page.w - l - r < 115, foot = m + (narrow ? FOOTER + 8 : FOOTER);
    return { l, t, r, b: s.margins === 'frame' ? m + foot : Math.max(m * k[3], foot), narrow };
  }

  function pageSize(s) {
    let [w, h] = PAPERS[s.paper] || [s.customW, s.customH];
    if (s.paper !== 'Custom' && s.landscape) [w, h] = [h, w];
    return { w, h };
  }

  // A straight-edged pen swept along a path: one polygon for each run on one side of the nib's angle.
  function nibSweep(p, nx, ny) {
    const polys = [], side = (i) => Math.sign(Math.round(((p[i + 1][0] - p[i][0]) * ny - (p[i + 1][1] - p[i][1]) * nx) * 1e6));
    for (let i = 0; i < p.length - 1;) {
      let j = i + 1;
      while (j < p.length - 1 && side(j) === side(i)) j++;
      const run = p.slice(i, j + 1);
      polys.push([...run.map(([x, y]) => [x + nx, y + ny]), ...run.reverse().map(([x, y]) => [x - nx, y - ny])]);
      i = j;
    }
    return polys;
  }

  function metrics(s) {
    const d = SHEETS[s.sheet];
    if (d.kind !== 'script') return { H: s.size, unit: s.size, zones: null };
    const unit = d.nib === 'broad' ? s.size : s.size / s.zones[1];
    return { H: unit * (s.zones[0] + s.zones[1] + s.zones[2]), unit, zones: s.zones };
  }

  // Decorative borders follow the margins; the writing area moves in to make room.
  const BORDERS = { none: 'None', rules: 'Double rule', diamonds: 'Nib diamonds', ribbon: 'Ribbon', vine: 'Vine', phulkari: 'Phulkari', corners: 'Corners', ...Object.fromEntries(Object.entries(ORNATE.list).map(([id, b]) => [id, b.name])) };
  const borderColours = (s) => [s.cBorder, s.cBorder2, s.cBorder3 || s.cBorder2, s.cBorder4 || s.cBorder, s.cBorder5 || s.cBorder2];
  const hasBorder = (s) => !!BORDERS[s.border] && s.border !== 'none';
  const bandOf = (s, p) => Math.min(s.borderSize || 8, Math.min(p.w, p.h) * (ORNATE.list[s.border] ? 0.12 : 0.09));
  // Room a border takes from the writing area: at each side, the top and the foot.
  function inset(s, p, e) {
    if (!hasBorder(s)) return null;
    const o = ORNATE.list[s.border], w = p.w - e.l - e.r, h = p.h - e.t - e.b - (s.heading ? HEADING : 0);
    if (!o) { const i = bandOf(s, p) + Math.min(5, p.w * 0.03); return { x: i, t: i, b: i }; }
    const f = ornateFor(s, w, h, bandOf(s, p));
    return f ? f.room : null;
  }

  // An ornate border drawn at the origin, with the clear space measured from the drawing itself.
  // On short pages the band gets thinner until at least 45% of the height is left to write in.
  const ornates = new Map();
  function ornateFor(s, w, h, band) {
    if (w < 20 || h < 20) return null; // no room for a border and any writing
    const colours = borderColours(s), key = JSON.stringify([s.border, w, h, band, colours]);
    if (ornates.has(key)) return ornates.get(key);
    const o = ORNATE.list[s.border], pad = Math.min(1.5, h * 0.02);
    let res = null;
    for (let B = band, n = 0; n < 8; n++, B *= 0.78) {
      const prims = [], room = o.room(w, h, B), pts = [];
      ORNATE.draw(prims, s.border, 0, 0, w, h, B, colours);
      for (const p of prims) { const e = (p.w || 0) / 2 + pad; for (const [x, y] of p.t === 'glyphs' ? p.loops.flat() : p.pts) pts.push([x, y, e]); }
      let x = Math.min(room.x, w * 0.2), t = 0, b = 0;
      for (const [u, v, e] of pts) if (v > h * 0.35 && v < h * 0.65) x = Math.max(x, Math.min(u, w - u) + e);
      for (const [u, v, e] of pts) if (u > x - e && u < w - x + e) { if (v < h / 2) t = Math.max(t, v + e); else b = Math.max(b, h - v + e); }
      res = { prims, room: { x, t: Math.max(t, Math.min(room.t, h * 0.2)), b: Math.max(b, Math.min(room.b, h * 0.2)) } };
      if (res.room.t + res.room.b <= h * 0.55 && x <= w * 0.25) break;
    }
    if (ornates.size > 5) ornates.delete(ornates.keys().next().value);
    ornates.set(key, res);
    return res;
  }

  function block(s) {
    const p = pageSize(s), e = edges(s, p), i = inset(s, p, e);
    if (i) { e.l += i.x; e.r += i.x; e.t += i.t; e.b += i.b; }
    const full = p.w - e.l - e.r;
    const w = full * s.width / 100, free = full - w;
    const x = e.l + (s.align === 'left' ? 0 : s.align === 'right' ? free : free / 2);
    const top = s.heading ? HEADING : 0;
    return { x, y: e.t + top, w, h: p.h - e.t - e.b - top };
  }

  // Layouts return rows {x,y,w,scale}, rings {ring,cx,cy,r,scale}, and extra boxes/lines.
  function layoutRows(s, b, H, probe = 0.5) {
    const rows = [], extra = [], gap = s.gap, bottom = b.y + b.h + 1e-6;
    const ax = (w) => b.x + (s.align === 'left' ? 0 : s.align === 'right' ? b.w - w : (b.w - w) / 2);
    const put = (x, y, w, scale) => {
      if (y + H * scale > bottom) return false;
      rows.push({ x, y, w, scale });
      return true;
    };
    const flow = (y, cb) => {
      for (let i = 0; y + H <= bottom && i < 500; i++, y += H + gap) cb(y, i);
    };
    // Place a fixed composition, vertically centred, dropping what cannot fit.
    const centred = (spec, space, h) => {
      const list = spec.slice();
      const total = () => list.reduce((t, r) => t + H * r[1], 0) + space * (list.length - 1);
      while (list.length && total() > h) list.pop();
      let y = b.y + (h - total()) / 2;
      for (const [w, sc] of list) { put(ax(b.w * w), y, b.w * w, sc); y += H * sc + space; }
    };

    // Straight rows cut to an outline that spans the box x, y0, w, h.
    const clipRows = (clip, x, y0, w, h, noLadder) => {
      const n = Math.ceil(h / (H + gap)), start = y0 + (h - n * (H + gap) + gap) / 2;
      for (let i = 0; i < n && i < 500; i++) {
        const y = start + i * (H + gap), mid = y + H * probe;
        if (clipSegment(clip, x - 1, mid, x + w + 1, mid).some((g) => g[2] - g[0] >= 8)) rows.push({ x, y, w, scale: 1, clip, noLadder });
      }
    };
    if (s.layout === 'custom' && !(s.shape && s.shape.length)) return { rows, extra };
    if (s.layout === 'custom' || SHAPES[s.layout]) {
      const raw = s.layout === 'custom' ? s.shape : flatten(SHAPES[s.layout]), all = raw.flat();
      const lo = [0, 1].map((k) => Math.min(...all.map((p) => p[k]))), hi = [0, 1].map((k) => Math.max(...all.map((p) => p[k])));
      const k = Math.min(b.w / (hi[0] - lo[0]), b.h / (hi[1] - lo[1])), w = (hi[0] - lo[0]) * k, h = (hi[1] - lo[1]) * k;
      const x = ax(w), y0 = b.y + (b.h - h) / 2;
      const clip = raw.map((p) => p.map((q) => [x + (q[0] - lo[0]) * k, y0 + (q[1] - lo[1]) * k]));
      clipRows(clip, x, y0, w, h);
      if (rows.length) extra.push({ outline: clip });
      return { rows, extra };
    }
    const arc = (cx, cy, r, a0, a1) => Array.from({ length: 91 }, (_, i) => {
      const a = a0 + (a1 - a0) * i / 90;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    });

    switch (s.layout) {
      case 'spiral': {
        const R = Math.min(b.w, b.h) / 2, pitch = H + Math.max(gap, 2), inner = Math.max(H, H / 2 + 8);
        const turns = (R - H / 2 - inner) / pitch;
        if (turns < 0.75) break;
        const n = Math.ceil(turns * 120), pts = [];
        for (let i = 0; i <= n; i++) {
          const v = turns * i / n, a = 2 * Math.PI * v - Math.PI / 2, r = R - H / 2 - pitch * v;
          pts.push([b.x + b.w / 2 + r * Math.cos(a), b.y + b.h / 2 + r * Math.sin(a)]);
        }
        rows.push({ path: pts, scale: 1 });
        break;
      }
      case 'arch': {
        const R = Math.min(b.w / 2, b.h), cx = b.x + b.w / 2;
        for (let r = R; r - H >= Math.max(8, H * 0.5) && rows.length < 200; r -= H + Math.max(gap, 2))
          rows.push({ path: arc(cx, b.y + R, r - H / 2, Math.PI, 2 * Math.PI), scale: 1 });
        flow(b.y + R + Math.max(gap, 4), (y) => put(b.x, y, b.w, 1));
        break;
      }
      case 'wave':
      case 'ripple':
      case 'scurve': {
        const k = { scurve: 1, wave: 3, ripple: 7 }[s.layout] * Math.PI / b.w;
        const A = Math.min({ scurve: b.w * 0.12, wave: Math.min(H * 0.5, 12), ripple: Math.min(H * 0.3, 6) }[s.layout], 1 / (k * k * H), b.h * 0.2); // keeps the bend gentler than the row height
        const pitch = H * Math.hypot(1, A * k) + gap;
        for (let y = b.y + A + H / 2; y + A + H / 2 <= bottom && rows.length < 500; y += pitch)
          rows.push({ path: Array.from({ length: 121 }, (_, i) => [b.x + b.w * i / 120, y + A * Math.cos(k * b.w * i / 120)]), scale: 1 });
        break;
      }
      case 'globe':
      case 'pinch': {
        // Rows change evenly from one bend to the opposite one; globe bows outwards, pinch bows inwards.
        const S = Math.min(b.w * 0.12, b.h * 0.15), cx = b.x + b.w / 2, globe = s.layout === 'globe';
        const hw = b.w / 2 - H / 2 * Math.sin(Math.atan(4 * S / b.w)), p = H * Math.hypot(1, 2 * S / hw) + gap;
        const n = Math.floor((b.h - 2 * S - H) / p) + 1;
        if (n < 2 || hw * hw / (2 * S) < H) { put(b.x, b.y + (b.h - H) / 2, b.w, 1); break; }
        const total = (n - 1) * p + 2 * S + H, y0 = b.y + (b.h - total) / 2 + H / 2;
        for (let i = 0; i < n && i < 500; i++) {
          const k = i / (n - 1), bend = (globe ? 1 : -1) * S * (1 - 2 * k), y = y0 + i * p + (globe ? 2 * S * k : S);
          rows.push({ scale: 1, path: Array.from({ length: 81 }, (_, j) => { const t = j / 40 - 1; return [cx + hw * t, y + bend * t * t]; }) });
        }
        break;
      }
      case 'scallop': {
        const A = 50 * Math.PI / 180, n = Math.max(1, Math.min(4, Math.floor(b.w / (2.4 * H)))), w = b.w / n;
        const R = w / 2 / Math.sin(A), used = R - (R - H) * Math.cos(A);
        if (R < 1.5 * H) break;
        for (let y = b.y; y + used <= bottom && rows.length < 500; y += H / Math.cos(A) + gap)
          for (let i = 0; i < n; i++) rows.push({ path: arc(b.x + w * (i + 0.5), y + R, R - H / 2, -Math.PI / 2 - A, -Math.PI / 2 + A), scale: 1 });
        break;
      }
      case 'bowl': {
        const R = Math.min(b.w / 2, b.h), cy = b.y + b.h - R, g = Math.max(gap, 4);
        const n = Math.max(0, Math.floor((b.h - R - g + gap) / (H + gap)));
        for (let i = 0; i < n; i++) put(b.x, cy - g - (n - i) * (H + gap) + gap, b.w, 1);
        for (let r = R; r - H >= Math.max(8, H * 0.5) && rows.length < 500; r -= H + Math.max(gap, 2))
          rows.push({ path: arc(b.x + b.w / 2, cy, r - H / 2, Math.PI, 0), scale: 1 });
        break;
      }
      case 'corner': {
        const R = Math.min(b.w, b.h), right = s.align === 'right', cy = b.y + (b.h + R) / 2;
        const cx = right ? b.x + b.w : b.x, a = right ? -Math.PI : -Math.PI / 2;
        for (let r = R; r - H >= Math.max(8, H * 0.5) && rows.length < 200; r -= H + Math.max(gap, 2))
          rows.push({ path: arc(cx, cy, r - H / 2, a, a + Math.PI / 2), scale: 1 });
        break;
      }
      case 'sunrise': {
        const R = Math.min(b.w / 2, b.h), cx = b.x + b.w / 2, cy = b.y + (b.h + R) / 2, sun = Math.max(R * 0.45, H + 8);
        if (sun <= R) rows.push({ path: arc(cx, cy, sun - H / 2, -Math.PI, 0), scale: 1 });
        const r0 = sun + Math.max(gap, 2), r1 = Math.sqrt(Math.max(0, R * R - H * H / 4));
        if (r1 - r0 < 15) break;
        const low = Math.asin(H / 2 / r0), step = 2 * Math.asin(Math.min(1, (H + Math.max(gap, 1)) / 2 / r0));
        const n = Math.floor((Math.PI - 2 * low) / step) + 1;
        for (let i = 0; i < n; i++) {
          const a = n > 1 ? -Math.PI + low + (Math.PI - 2 * low) * i / (n - 1) : -Math.PI / 2;
          const ray = [r0, r1].map((r) => [cx + r * Math.cos(a), cy + r * Math.sin(a)]);
          rows.push({ path: Math.cos(a) < -1e-6 ? ray.reverse() : ray, scale: 1 }); // left side reads inwards, so it stays upright
        }
        break;
      }
      case 'twin': {
        const g = Math.max(gap, 4), tall = b.h > b.w, R = (tall ? Math.min(b.w, (b.h - g) / 2) : Math.min(b.h, (b.w - g) / 2)) / 2;
        for (const side of [-1, 1]) {
          const cx = b.x + b.w / 2 + (tall ? 0 : side * (R + g / 2)), cy = b.y + b.h / 2 + (tall ? side * (R + g / 2) : 0);
          for (let r = R, i = 0; r - H >= Math.max(6, H * 0.4) && i < 200; r -= H + Math.max(gap, 2), i++) rows.push({ ring: true, cx, cy, r, scale: 1 });
        }
        break;
      }
      case 'doublespiral': {
        const R = Math.min(b.w, b.h) / 2, pitch = 2 * (H + Math.max(gap, 2)), turns = (R - H / 2 - Math.max(H, H / 2 + 8)) / pitch;
        if (turns < 0.4) break;
        const n = Math.ceil(turns * 120);
        for (const a0 of [-Math.PI / 2, Math.PI / 2]) rows.push({ scale: 1, path: Array.from({ length: n + 1 }, (_, i) => {
          const v = turns * i / n, r = R - H / 2 - pitch * v;
          return [b.x + b.w / 2 + r * Math.cos(a0 + 2 * Math.PI * v), b.y + b.h / 2 + r * Math.sin(a0 + 2 * Math.PI * v)];
        }) });
        break;
      }
      case 'roundframe': {
        const g = Math.max(gap, 4), side = Math.min(b.w, b.h) - H;
        const box = (inset, r) => { // rounded rectangle, clockwise, closed
          const x0 = b.x + inset, y0 = b.y + inset, x1 = b.x + b.w - inset, y1 = b.y + b.h - inset, pts = [];
          for (const [cx, cy, a] of [[x1 - r, y0 + r, -0.5], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 0.5], [x0 + r, y0 + r, 1]])
            for (let i = 0; i <= 24; i++) { const t = (a + i / 48) * Math.PI; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
          return pts.concat([pts[0]]);
        };
        const r = Math.min(side / 2 - 1, Math.max(H * 0.9, side * 0.22));
        if (r < H / 2 + 3) break;
        // extra points beside each corner keep the straight sides exactly straight
        const path = box(H / 2, r).flatMap((q, i, all) => {
          const t = all[i + 1], l = t ? Math.hypot(t[0] - q[0], t[1] - q[1]) : 0;
          return t && i % 25 === 24 && l > 2 ? [q, ...[0.2 / l, 1 - 0.2 / l].map((k) => [q[0] + (t[0] - q[0]) * k, q[1] + (t[1] - q[1]) * k])] : [q];
        }).filter((q, i, all) => !i || Math.hypot(q[0] - all[i - 1][0], q[1] - all[i - 1][1]) > 1e-6);
        rows.push({ path, scale: 1 });
        const inset = H + g, w = b.w - 2 * inset, h = b.h - 2 * inset;
        if (w >= 20 && h >= H) clipRows([box(inset, Math.min(w / 2, h / 2, Math.max(1, r - H / 2 - g)))], b.x + inset, b.y + inset, w, h, true);
        break;
      }
      case 'hill':
      case 'valley': {
        const sag = b.w * 0.12, R0 = (b.w * b.w / 4 + sag * sag) / (2 * sag), sin = b.w / 2 / R0, cos = Math.sqrt(1 - sin * sin);
        const R = R0 - H / 2, drop = R * (1 - cos), dir = s.layout === 'hill' ? 1 : -1, half = Math.asin(sin); // R keeps the outer edge inside the block
        if (R < H) break;
        for (let y = b.y + H / 2; y + drop + H / 2 <= bottom && rows.length < 500; y += H / cos + gap)
          rows.push({ scale: 1, path: Array.from({ length: 91 }, (_, i) => {
            const a = -half + 2 * half * i / 90, d = R * (1 - Math.cos(a));
            return [b.x + b.w / 2 + R * Math.sin(a), y + (dir > 0 ? d : drop - d)];
          }) });
        break;
      }
      case 'fan': {
        const A = 50 * Math.PI / 180, R = Math.min(b.w / 2 / Math.sin(A), b.h), rs = [];
        for (let r = R; r - H >= Math.max(R * 0.25, H * 0.5) && rs.length < 200; r -= H + Math.max(gap, 2)) rs.push(r);
        if (!rs.length) break;
        const used = R - (rs[rs.length - 1] - H) * Math.cos(A), cy = b.y + (b.h - used) / 2 + R;
        for (const r of rs) rows.push({ path: arc(b.x + b.w / 2, cy, r - H / 2, -Math.PI / 2 - A, -Math.PI / 2 + A), scale: 1 });
        break;
      }
      case 'oval': {
        const tall = b.h > b.w, p = tall ? b.w / 2 : Math.min(b.w, b.h * 1.4) / 2, q = tall ? Math.min(b.h, b.w * 1.4) / 2 : b.h / 2;
        const A = p - H / 2, B = q - H / 2, tight = Math.min(A, B) ** 2 / Math.max(A, B); // sharpest bend
        if (Math.min(A, B) <= 0) break;
        for (let d = 0; tight - d >= H / 2 + 4 && rows.length < 200; d += H + Math.max(gap, 2)) {
          const base = Array.from({ length: 241 }, (_, i) => {
            const a = Math.PI + 2 * Math.PI * (i % 240) / 240;
            return [b.x + b.w / 2 + A * Math.cos(a), b.y + b.h / 2 + B * Math.sin(a)];
          });
          rows.push({ path: frames(base).map((f0) => lift(f0, -d)), scale: 1 });
        }
        break;
      }
      case 'medallion':
      case 'badge': {
        const R = Math.min(b.w, b.h) / 2, cx = b.x + b.w / 2, cy = b.y + b.h / 2, r = R - H - Math.max(gap, 3);
        if (r < 10) break;
        if (s.layout === 'medallion') rows.push({ ring: true, cx, cy, r: R, scale: 1 });
        else {
          const A = 68 * Math.PI / 180, up = Math.PI / 2;
          rows.push({ path: arc(cx, cy, R - H / 2, -up - A, -up + A), scale: 1 }, { path: arc(cx, cy, R - H / 2, up + A, up - A), scale: 1 });
        }
        clipRows([circlePts(cx, cy, r, 120)], cx - r, cy - r, 2 * r, 2 * r, true);
        break;
      }
      case 'sunburst': {
        const R0 = Math.min(b.w, b.h) / 2, R = Math.sqrt(Math.max(0, R0 * R0 - H * H / 4)), r0 = Math.max(R0 * 0.35, H * 0.65 + gap / 2);
        const n = Math.min(24, Math.floor(Math.PI / Math.asin(Math.min(1, (H + Math.max(gap, 1)) / 2 / r0))));
        if (n < 3 || R - r0 < 20) break;
        for (let i = 0; i < n; i++) {
          const a = 2 * Math.PI * i / n, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
          rows.push({ path: [[cx + r0 * Math.cos(a), cy + r0 * Math.sin(a)], [cx + R * Math.cos(a), cy + R * Math.sin(a)]], scale: 1 });
        }
        break;
      }
      case 'maze': {
        const p = H + Math.max(gap, 2), h = H / 2;
        let L = b.x, T = b.y, R = b.x + b.w, B = b.y + b.h;
        for (let i = 0; i < 400; i++) {
          const side = i % 4, wide = side % 2 === 0;
          if ((wide ? B - T : R - L) < H - 1e-6 || (wide ? R - L : B - T) < 20) break;
          const pts = [[[L, T + h], [R, T + h]], [[R - h, T], [R - h, B]], [[R, B - h], [L, B - h]], [[L + h, B], [L + h, T]]][side];
          rows.push({ path: pts, scale: 1 });
          if (side === 0) T += p; else if (side === 1) R -= p; else if (side === 2) B -= p; else L += p;
        }
        break;
      }
      case 'diagonal': {
        const a = -20 * Math.PI / 180, c = Math.cos(a), d = Math.sin(a), cx = b.x + b.w / 2, cy = b.y + b.h / 2;
        const len = Math.hypot(b.w, b.h), reach = (b.w * Math.abs(d) + b.h * c) / 2, p = H + gap, n = Math.ceil(2 * reach / p);
        const clip = [[[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]]];
        for (let i = 0; i < n && i < 500; i++) {
          const o = (i - (n - 1) / 2) * p, x = cx - d * o, y = cy + c * o;
          const pts = [[x - c * len, y - d * len], [x + c * len, y + d * len]];
          if (clipSegment(clip, ...pts[0], ...pts[1]).some((g) => Math.hypot(g[2] - g[0], g[3] - g[1]) >= 15)) rows.push({ path: pts, clip, scale: 1 });
        }
        break;
      }
      case 'ghazal': {
        const g = b.w * 0.08, w = (b.w - g) / 2, n = Math.floor((b.h + gap) / (H + gap));
        flow(b.y, (y, i) => {
          if (i === n - 1 && n > 1) put(b.x + (b.w - w) / 2, y, w, 1);
          else { put(b.x, y, w, 1); put(b.x + w + g, y, w, 1); }
        });
        break;
      }
      case 'stanza': {
        const between = Math.max(gap * 2, H * 0.6);
        for (let y = b.y, i = 0; y + H <= bottom && i < 500; i++) { put(b.x, y, b.w, 1); y += H + (i % 4 === 3 ? between : gap); }
        break;
      }
      case 'pyramid':
      case 'funnel': {
        const n = Math.floor((b.h + gap) / (H + gap));
        flow(b.y + (b.h - n * (H + gap) + gap) / 2, (y, i) => {
          const k = n > 1 ? i / (n - 1) : 1, w = b.w * (0.3 + 0.7 * (s.layout === 'pyramid' ? k : 1 - k));
          put(ax(w), y, w, 1);
        });
        break;
      }
      case 'columns3': {
        const g = 8, w = (b.w - 2 * g) / 3;
        flow(b.y, (y) => { for (let i = 0; i < 3; i++) put(b.x + i * (w + g), y, w, 1); });
        break;
      }
      case 'notes': {
        const g = 8, side = (b.w - g) * 0.28, main = b.w - g - side, left = s.align === 'right'; // notes sit opposite the aligned edge
        const x = left ? b.x + side + g / 2 : b.x + main + g / 2;
        const first = left ? side : main;
        flow(b.y, (y) => { put(b.x, y, first, 1); put(b.x + first + g, y, b.w - g - first, 1); });
        extra.push({ line: [x, b.y, x, b.y + b.h] });
        break;
      }
      case 'news': {
        const g = 10, w = (b.w - g) / 2, y = b.y + H * 1.5 + Math.max(gap, 4);
        if (!put(b.x, b.y, b.w, 1.5)) break;
        extra.push({ line: [b.x, y, b.x + b.w, y] });
        flow(y + Math.max(gap, 4), (v) => { put(b.x, v, w, 1); put(b.x + w + g, v, w, 1); });
        break;
      }
      case 'bigsmall': {
        for (let y = b.y, i = 0; i < 500; i++) {
          const sc = i % 2 ? 0.75 : 1.5, w = b.w * (i % 2 ? 0.8 : 1);
          if (!put(ax(w), y, w, sc)) break;
          y += H * sc + (i % 2 ? gap * 2 : gap);
        }
        break;
      }
      case 'letter': {
        const n = Math.floor((b.h + gap) / (H + gap)), short = b.w * 0.42;
        flow(b.y, (y, i) => {
          if (n > 3 && i === 0) put(b.x + b.w - short, y, short, 1);
          else if (n > 3 && i === 1) put(b.x, y, b.w * 0.55, 1);
          else if (n > 3 && y + 2 * H + gap > bottom) put(b.x + b.w - short, y, short, 1);
          else put(b.x, y, b.w, 1);
        });
        break;
      }
      case 'envelope': {
        const y0 = b.y + b.h * 0.42;
        if (b.w >= 70 && b.h * 0.42 > 30) extra.push({ box: [b.x + b.w - 22, b.y, 22, 26] });
        for (let i = 0; i < 2; i++) { const y = b.y + i * (H * 0.5 + 2); if (y + H * 0.5 + 4 < y0) put(b.x, y, b.w * 0.45, 0.5); }
        for (let i = 0, y = y0; i < 4 && put(b.x + b.w * 0.35, y, b.w * 0.65, 1); i++) y += H + gap;
        break;
      }
      case 'cards': {
        const h = H + 14, cols = b.w >= 130 ? 2 : 1, w = b.w / cols;
        for (let y = b.y; y + h <= bottom && rows.length < 500; y += h) for (let i = 0; i < cols; i++) {
          extra.push({ box: [b.x + i * w, y, w, h] });
          put(b.x + i * w + 7, y + 7, w - 14, 1);
        }
        break;
      }
      case 'bookmarks': {
        const w = H + 8, g = 5, n = Math.floor((b.w + g) / (w + g)), x0 = ax(n * (w + g) - g);
        for (let i = 0; i < n && b.h > 40; i++) {
          const x = x0 + i * (w + g);
          extra.push({ box: [x, b.y, w, b.h] });
          rows.push({ path: [[x + w / 2, b.y + b.h - 8], [x + w / 2, b.y + 8]], scale: 1 });
        }
        break;
      }
      case 'border': {
        const g = Math.max(gap, 4), x1 = b.x + b.w, y1 = b.y + b.h, h = H / 2;
        if (b.w < 2 * H + 20 || b.h < 2 * H + 20) break;
        for (const pts of [[[b.x + H, b.y + h], [x1 - H, b.y + h]], [[x1 - h, b.y + H], [x1 - h, y1 - H]],
          [[x1 - H, y1 - h], [b.x + H, y1 - h]], [[b.x + h, y1 - H], [b.x + h, b.y + H]]]) rows.push({ path: pts, scale: 1 });
        const iw = b.w - 2 * (H + g), ih = b.h - 2 * (H + g), n = iw < 20 ? 0 : Math.floor((ih + gap) / (H + gap));
        for (let i = 0; i < n; i++) put(b.x + H + g, b.y + H + g + (ih - n * (H + gap) + gap) / 2 + i * (H + gap), iw, 1);
        break;
      }
      case 'couplet': {
        const between = Math.max(gap * 2, H * 0.6);
        for (let y = b.y, i = 0; y + H <= bottom && i < 500; i++) {
          put(b.x, y, b.w, 1);
          y += H + (i % 2 ? between : gap);
        }
        break;
      }
      case 'quote': {
        const fit = Math.max(1, Math.min(7, Math.floor((b.h + gap) / (H + gap))));
        const n = fit % 2 ? fit : fit - 1, mid = (n - 1) / 2;
        const spec = [];
        for (let i = 0; i < n; i++) spec.push([mid ? 1 - 0.45 * Math.abs(i - mid) / mid : 1, 1]);
        centred(spec, gap, b.h);
        break;
      }
      case 'stair': {
        const n = Math.floor((b.h + gap) / (H + gap)), steps = Math.min(4, Math.max(2, n));
        const w = b.w * 0.6;
        flow(b.y, (y, i) => {
          const k = (i % steps) / (steps - 1);
          put(b.x + (b.w - w) * (s.align === 'right' ? 1 - k : k), y, w, 1);
        });
        break;
      }
      case 'title': {
        const w = b.w * 0.85;
        if (put(ax(w), b.y, w, 1.5)) flow(b.y + H * 1.5 + Math.max(gap * 2, 8), (y) => put(b.x, y, b.w, 1));
        break;
      }
      case 'certificate': {
        const sign = 20;
        centred([[0.6, 0.75], [1, 1.5], [0.8, 0.75], [0.8, 0.75]], Math.max(gap, 4), b.h - sign);
        const y = b.y + b.h - 4, w = b.w * 0.36;
        extra.push({ line: [b.x, y, b.x + w, y] }, { line: [b.x + b.w - w, y, b.x + b.w, y] });
        break;
      }
      case 'initial': {
        const side = Math.min(2 * H + gap, b.w * 0.45), g = 5;
        const right = s.align === 'right';
        if (2 * H + gap <= b.h) extra.push({ box: [right ? b.x + b.w - side : b.x, b.y, side, 2 * H + gap] });
        flow(b.y, (y, i) => {
          const cut = i < 2 && 2 * H + gap <= b.h;
          put(cut && !right ? b.x + side + g : b.x, y, cut ? b.w - side - g : b.w, 1);
        });
        break;
      }
      case 'columns': {
        const g = 10, w = (b.w - g) / 2;
        flow(b.y, (y) => { put(b.x, y, w, 1); put(b.x + w + g, y, w, 1); });
        break;
      }
      case 'drills': {
        // Two strokes to a line when the page has too few lines to show the whole set.
        const set = strokeSet(s.sheet), n = Math.floor((b.h + gap) / (H + gap)), g = 10;
        const cols = set.length > n && b.w >= 120 ? 2 : 1, w = (b.w - g * (cols - 1)) / cols;
        flow(b.y, (y) => { for (let i = 0; i < cols; i++) put(b.x + i * (w + g), y, w, 1); });
        break;
      }
      case 'practice': {
        const g = 5, w = b.w * 0.24;
        flow(b.y, (y) => {
          extra.push({ box: [b.x, y, w, H] });
          put(b.x, y, w, 1);
          put(b.x + w + g, y, b.w - w - g, 1);
        });
        break;
      }
      case 'circle': {
        const R = Math.min(b.w, b.h) / 2, step = H + Math.max(gap, 2);
        for (let r = R, i = 0; r - H >= Math.max(8, H * 0.5) && i < 200; r -= step, i++)
          rows.push({ ring: true, cx: b.x + b.w / 2, cy: b.y + b.h / 2, r, scale: 1 });
        break;
      }
      default:
        flow(b.y, (y) => put(b.x, y, b.w, 1));
    }
    return { rows, extra };
  }

  // Slanted lines filling a rectangle, clipped to its edges.
  function slantFill(out, x, y, w, h, angle, step, st) {
    const run = h / Math.tan(angle * Math.PI / 180);
    for (let x0 = x - Math.floor(Math.max(run, 0) / step) * step; x0 <= x + w + Math.max(-run, 0) + 1e-6; x0 += step) {
      let t0 = 0, t1 = 1;
      if (Math.abs(run) > 1e-6) {
        const a = (x - x0) / run, c = (x + w - x0) / run;
        t0 = Math.max(0, Math.min(a, c)); t1 = Math.min(1, Math.max(a, c));
      }
      if (t1 - t0 < 1e-3) continue;
      out.push({ t: 'line', x1: x0 + run * t0, y1: y + h * (1 - t0), x2: x0 + run * t1, y2: y + h * (1 - t1), ...st });
    }
  }

  function circlePts(cx, cy, r, n) {
    return Array.from({ length: n }, (_, i) => {
      const a = i / n * 2 * Math.PI;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    });
  }

  // Right-to-left scripts use the same layouts, mirrored inside the block.
  function arrange(s, b, H, probe, rtl) {
    if (!rtl || s.layout === 'envelope') return layoutRows(s, b, H, probe);
    const flip = { left: 'right', right: 'left' }, res = layoutRows({ ...s, align: flip[s.align] || s.align }, b, H, probe);
    const outlined = res.extra.find((e) => e.outline);
    if (outlined) return layoutRows(s, b, H, probe); // never mirror a picture
    const c = 2 * b.x + b.w;
    for (const r of res.rows) if (!r.ring && !r.path) r.x = c - r.x - r.w;
    for (const e of res.extra) {
      if (e.box) e.box[0] = c - e.box[0] - e.box[2];
      if (e.line) { e.line[0] = c - e.line[0]; e.line[2] = c - e.line[2]; }
    }
    return res;
  }

  // Shows how to hold a broad nib: angle from the baseline, with the nib edge at its true width.
  function penMark(out, s, b, rtl, side) {
    const L = Math.min(9, side - 5);
    if (L < 4) return false;
    const a = Math.abs(s.penAngle) * Math.PI / 180, dir = s.penAngle < 0 ? -1 : 1;
    const x = rtl ? b.x - 2 - L : b.x + b.w + 2, vx = dir > 0 ? x : x + L, y = b.y + L;
    const at = (r, t = 0) => [vx + dir * (r * Math.cos(a) - t * Math.sin(a)), y - r * Math.sin(a) - t * Math.cos(a)];
    const thin = { c: s.cMain, w: 0.15 }, [ex, ey] = at(L);
    out.push({ t: 'line', x1: x, y1: y, x2: x + L, y2: y, ...thin }, { t: 'line', x1: vx, y1: y, x2: ex, y2: ey, ...thin });
    if (a > 0.02) out.push({ t: 'poly', open: true, stroke: s.cMain, w: 0.15, pts: Array.from({ length: 17 }, (_, i) => [vx + dir * L * 0.35 * Math.cos(a * i / 16), y - L * 0.35 * Math.sin(a * i / 16)]) });
    const n = Math.min(s.size, L) / 2;
    out.push({ t: 'poly', fill: s.cMain, pts: [at(L / 2 - n, -0.3), at(L / 2 + n, -0.3), at(L / 2 + n, 0.3), at(L / 2 - n, 0.3)] });
    out.push({ t: 'text', x: x + L / 2, y: y + 2.8, s: num(s.penAngle) + '°', size: 2.2, c: '#333333', anchor: 'middle' });
    return true;
  }

  // Short nib-edge marks through the letter body of a row, so the pen angle can be checked while writing.
  function penTicks(out, s, m, r) {
    const u = m.unit * r.scale, h = m.H * r.scale, mid = (m.zones[0] + m.zones[1] / 2) * u, step = Math.max(18, 8 * u);
    const a = s.penAngle * Math.PI / 180, n = u / 2, st = { c: s.cLine, w: s.weight * 1.3 };
    const tick = (x, y, tx, ty) => {
      const vx = (tx * Math.cos(a) + ty * Math.sin(a)) * n, vy = (ty * Math.cos(a) - tx * Math.sin(a)) * n;
      const ends = [x - vx, y - vy, x + vx, y + vy];
      if (r.clip && !clipSegment(r.clip, ...ends).some((g) => Math.hypot(g[2] - g[0], g[3] - g[1]) > 2 * n - 0.01)) return;
      out.push({ t: 'line', x1: ends[0], y1: ends[1], x2: ends[2], y2: ends[3], ...st });
    };
    if (r.ring) {
      const ro = r.r - mid, k = Math.max(4, Math.floor(2 * Math.PI * ro / step));
      for (let i = 0; i < k; i++) { const v = 2 * Math.PI * (i + 0.5) / k; tick(r.cx + ro * Math.cos(v), r.cy + ro * Math.sin(v), -Math.sin(v), Math.cos(v)); }
    } else if (r.path) {
      const fr = frames(r.path), total = fr[fr.length - 1].dist;
      for (let v = step / 2, i = 1; v < total - n; v += step) {
        while (i < fr.length - 1 && fr[i].dist < v) i++;
        const p = fr[i - 1], q = fr[i], k = (v - p.dist) / (q.dist - p.dist);
        const c = { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, tx: p.tx + (q.tx - p.tx) * k, ty: p.ty + (q.ty - p.ty) * k };
        const l = Math.hypot(c.tx, c.ty); c.tx /= l; c.ty /= l;
        tick(...lift(c, h / 2 - mid), c.tx, c.ty);
      }
    } else for (let x = r.x + step / 2; x < r.x + r.w - n; x += step)
      if (!r.used || x + n < r.used[0] || x - n > r.used[1]) tick(x, r.y + mid, 1, 0);
  }

  /* ---------- stroke drills ----------
     Paths run in writing order. x is in letter-body heights; y is 0 on the lower body line, 1 on the
     upper body line, 2 at the top of the row and -1 at the bottom. */
  const CURVE_L = 'M.78 .86C.6 1 .1 1.02 .05 .5C0 0 .5 -.02 .8 .14', CURVE_R = 'M0 1C.6 1 .75 .8 .75 .5C.75 .2 .55 0 .05 0';
  const STROKES = {
    latin: [
      ['Downstroke', 'M0 1L0 0'], ['Thin and thick', 'M0 0L.9 1L1.3 0L2.2 1L2.6 0'], ['Left curve', CURVE_L], ['Right curve', CURVE_R],
      ['Oval', 'M.4 1C.1 1 0 .75 0 .5C0 .2 .15 0 .4 0C.7 0 .8 .25 .8 .5C.8 .8 .65 1 .4 1'],
      ['Arch', 'M0 1L0 0M0 .5C.12 .85 .3 1 .48 1C.65 1 .7 .9 .7 .7L.7 0'],
      ['Underturn', 'M0 1L0 .3C0 .1 .08 0 .22 0C.4 0 .6 .2 .72 .5M.72 1L.72 0'],
      ['Tall downstroke', 'M0 2L0 0'], ['Descender', 'M0 1L0 -1'], ['Crossbar', 'M0 1L1.2 1'],
    ],
    indic: [
      ['Headline', 'M0 1L2 1'], ['Downstroke', 'M0 1L0 0'], ['Headline and downstroke', 'M0 1L1.2 1M.8 1L.8 0'],
      ['Left curve', CURVE_L], ['Right curve', CURVE_R], ['Circle', 'M.45 1C.15 1 0 .75 0 .5C0 .22 .18 0 .45 0C.75 0 .9 .25 .9 .5C.9 .78 .72 1 .45 1'],
      ['Diagonals', 'M0 1L.8 0L1.6 1'], ['Arc above', 'M0 1C0 1.7 .3 2 .6 2C.9 2 1.1 1.7 1.1 1'], ['Hook below', 'M0 0C0 -.6 .25 -1 .55 -1C.8 -1 .95 -.8 1 -.4'],
    ],
    nastaliq: [
      ['Dots (nuqta)', ''], ['Downstroke (alif)', 'M0 1L.05 0'], ['Shallow bowl (be)', 'M3 .8C3 .3 2.6 0 2 0L1 0C.4 0 0 .2 0 .7'],
      ['Falling stroke', 'M1.4 1L0 0'], ['Deep bowl (noon)', 'M1.6 .6C1.7 -.4 1.3 -1 .8 -1C.3 -1 0 -.6 0 .1'], ['Long stroke (kashida)', 'M3 .7C2 .3 1 .3 0 .7'],
    ],
    pointed: [
      ['Hairline upstroke', 'M0 0L0 1'], ['Shaded downstroke', 'M0 1L0 0'], ['Underturn', 'M0 1L0 .3C0 .05 .1 0 .2 0C.35 0 .45 .3 .5 1'],
      ['Overturn', 'M0 0C.05 .7 .15 1 .3 1C.42 1 .5 .95 .5 .7L.5 0'],
      ['Compound curve', 'M0 0C.05 .7 .15 1 .3 1C.42 1 .5 .95 .5 .7L.5 .3C.5 .05 .6 0 .7 0C.85 0 .95 .3 1 1'],
      ['Oval', 'M.4 1C.1 1 0 .75 0 .5C0 .2 .12 0 .35 0C.6 0 .7 .25 .7 .5C.7 .8 .6 1 .4 1'],
      ['Ascending loop', 'M0 0C.3 .6 .45 1.5 .4 1.85C.37 2 .25 2 .2 1.9C.15 1.75 .15 1.5 .15 1L.15 0'],
      ['Descending loop', 'M.3 1L.3 -.7C.3 -1 .1 -1 .05 -.85C0 -.6 .3 -.2 .7 .4'],
    ],
  };
  function strokeSet(sheet) {
    const d = SHEETS[sheet];
    if (!d || d.kind !== 'script') return [];
    return STROKES[d.nib === 'pointed' ? 'pointed' : d.rtl ? 'nastaliq' : d.main === 1 ? 'indic' : 'latin'];
  }

  // One stroke as filled polygons in mm: x from 0 rightwards, y measured down from the lower body line.
  function strokeShape(path, s, d, m) {
    const u = m.unit, body = m.zones[1] * u, up = m.zones[0] * u, down = m.zones[2] * u, broad = d.nib === 'broad';
    const a = s.penAngle * Math.PI / 180, nx = Math.cos(a) * u / 2, ny = -Math.sin(a) * u / 2;
    const inset = broad ? Math.min(Math.abs(ny), body * 0.45) : 0; // keeps the nib's corners inside the lines
    const lean = s.showSlant && !d.rtl ? 1 / Math.tan(s.slant * Math.PI / 180) : 0;
    const at = ([x, v]) => {
      const y = v > 1 ? body - inset + (v - 1) * up : v < 0 ? inset + v * down : inset + v * (body - 2 * inset);
      return [x * body + y * lean, -y];
    };
    const polys = [];
    const lines = path ? flatten(path).map((p) => p.map(at)) : [[[-ny * -1, -body / 2 - nx], [ny * -1, -body / 2 + nx]]]; // a dot is one nib width drawn square to the edge
    for (const p of lines) {
      if (broad) {
        polys.push(...nibSweep(p, nx, ny));
      } else {
        // A pointed nib opens on the way down and closes on the way up.
        const hair = 0.12, shade = Math.max(0.2, body * 0.11), fr = frames(p);
        const w = fr.map((q) => (hair + shade * Math.max(0, q.ty) ** 2) / 2);
        polys.push([...fr.map((q, i) => lift(q, w[i])), ...fr.map((q, i) => lift(q, -w[i])).reverse()]);
      }
    }
    const xs = polys.flat().map((q) => q[0]), lo = Math.min(...xs);
    return { w: Math.max(...xs) - lo, polys: polys.map((q) => q.map(([x, y]) => [x - lo, y])) };
  }

  // A row of one stroke: a solid model, then pale copies to trace, then room to write.
  function drillRow(out, s, d, m, r, [name, path]) {
    const g = strokeShape(path, s, d, m), base = r.y + (m.zones[0] + m.zones[1]) * m.unit, space = Math.max(m.zones[1] * m.unit * 0.5, 3);
    const pale = fade(s.cMain, 0.25);
    let x = 1;
    for (let i = 0; i < 4 && x + g.w <= r.w * (i ? 0.65 : 1); i++, x += g.w + space) {
      const x0 = d.rtl ? r.x + r.w - x - g.w : r.x + x, c = i ? pale : s.cMain;
      for (const p of g.polys) out.push({ t: 'poly', fill: c, stroke: c, w: 0.1, pts: p.map((q) => [x0 + q[0], base + q[1]]) });
    }
    if (x > 1) r.used = d.rtl ? [r.x + r.w - x, r.x + r.w] : [r.x, r.x + x];
    cue(out, s, d, r, name);
  }

  // Small words at the start of a row: in the gap above it, or just inside when rows are close together.
  function cue(out, s, d, r, text) {
    const y = s.gap >= 3 ? r.y - 0.8 : r.y + 2.3, x = r.cueX === undefined ? r.x : r.cueX, room = r.cueW || r.w;
    const from = out.length;
    words(out, x, y, text, 2.2, room, '#555555');
    if (!d.rtl || out.length === from) return;
    const p = out[from];
    if (p.t === 'text') { p.x = x + room; p.anchor = 'end'; return; }
    let hi = -Infinity;
    for (const l of p.loops) for (const q of l) hi = Math.max(hi, q[0]);
    p.loops = p.loops.map((l) => l.map(([a, b]) => [a + x + room - hi, b]));
  }

  /* ---------- fitting your words to the rows ----------
     The page supplies a measurer: (sheet, text, font) -> width in letter-body heights. */
  let measurer = null;
  const bodyRatio = (m) => m.zones ? (m.zones[0] + m.zones[1] / 2) * m.unit / m.H : 1;
  function plan(input) {
    const page = pageSize(input), { k, extra = 0 } = MARGINS[input.margins] || MARGINS.even;
    // keep at least 50 mm of page between the margins
    const s = { ...input, margin: Math.min(input.margin, (page.w - 50 - extra) / (k[0] + k[2]), (page.h - 50) / (k[1] + k[3])) };
    const d = SHEETS[s.sheet], b = block(s), m = metrics(s);
    if (d.kind === 'fill') return { page, s, d, b, m, rows: [], extra: [], ends: [] };
    const ends = endRows(s, d, b, m), first = ends.find((e) => e.role === 'title'), last = ends.find((e) => e.role === 'by');
    const space = Math.max(s.gap, 3), top = first ? m.H * first.scale + space : 0, foot = last ? m.H * last.scale + space : 0;
    const laid = arrange(s, { ...b, y: b.y + top, h: b.h - top - foot }, m.H, bodyRatio(m), d.rtl);
    return { page, s, d, b, m, ends, ...laid };
  }

  // A large title above the verse and a small name below it, each on a row of its own size.
  function endRows(s, d, b, m) {
    if (s.layout === 'drills' || b.h < 12) return []; // no room on a very small page
    const res = [];
    for (const [role, text, size] of [['title', s.pieceTitle, s.titleSize || 1.6], ['by', s.pieceBy, s.bySize || 0.6]]) {
      const t = (text || '').trim().replace(/\s+/g, ' ');
      if (!t) continue;
      let scale = size;
      if (measurer) { // a long title comes down in size until it fits on one line
        const body = m.zones ? m.zones[1] * m.unit : m.H * 0.45, len = measurer(s.sheet, t, s.font) * body * (s.textWidth || 100) / 100 * 1.04 + body * spillOf(s, t.split(' ')[0]);
        scale = Math.min(scale, Math.floor(b.w / len * 20) / 20 || b.w / len);
      }
      res.push({ role, text: t, scale, wanted: size });
    }
    const tall = res.reduce((n, e) => n + m.H * e.scale, 0), most = b.h * 0.6;
    if (tall > most) for (const e of res) e.scale *= most / tall;
    for (const e of res) e.r = { x: b.x, y: e.role === 'title' ? b.y : b.y + b.h - m.H * e.scale, w: b.w, scale: e.scale, text: { from: b.x, len: b.w } };
    return res;
  }
  // Letters that lean more than their font reach past the ends of the line, so keep some room for that.
  function spillOf(s, word) {
    const g = drawsLetters(s) && letterer(s.sheet, word, s.font);
    return g ? Math.abs(leanOf(s, g)) * 1.2 : 0;
  }

  function placeWords({ s, d, m, rows, ends }) {
    if (!measurer || d.kind === 'fill' || s.layout === 'drills') return null;
    const own = ends.map((e) => ({ row: 0, r: e.r, text: e.text }));
    if (!s.text || !s.text.trim()) return own.length ? { lines: own, rest: 0, used: 0, slots: rows.length } : null;
    const body = m.zones ? m.zones[1] * m.unit : m.H * 0.45, wide = (s.textWidth || 100) / 100;
    const spill = spillOf(s, s.text.trim().split(/\s+/)[0]) / wide;
    const slots = rows.map((r) => {
      let len = r.w, from = r.x;
      if (r.ring) len = 2 * Math.PI * (r.r - m.H * bodyRatio(m));
      else if (r.path && !r.clip) { len = frames(r.path).pop().dist; from = 0; }
      else if (r.clip) {
        const y = r.y + m.H * r.scale * bodyRatio(m);
        const parts = r.path ? clipSegment(r.clip, ...r.path[0], ...r.path[1]) : clipSegment(r.clip, r.x - 1, y, r.x + r.w + 1, y);
        const size = (g) => Math.hypot(g[2] - g[0], g[3] - g[1]), best = parts.reduce((p, q) => (size(q) > size(p) ? q : p), parts[0]);
        len = best ? size(best) : 0;
        if (best) from = r.path ? Math.hypot(best[0] - r.path[0][0], best[1] - r.path[0][1]) : best[0];
        if (best && !r.path) { r.cueX = best[0]; r.cueW = len; }
      }
      r.text = { from, len }; // where writing may go, in mm along the row
      return { r, room: len / (body * r.scale * wide) - spill };
    });
    // Columns are read one after the other; model-and-copy rows take words on the long side only.
    if (['columns', 'columns3', 'news', 'notes'].includes(s.layout)) slots.sort((p, q) => q.r.scale - p.r.scale || (d.rtl ? q.r.x - p.r.x : p.r.x - q.r.x));
    const use = s.layout === 'practice' ? slots.filter((_, i) => i % 2) : slots;
    const paras = s.text.trim().split(/\r?\n/).map((l) => l.trim().split(/\s+/).filter(Boolean));
    const todo = s.textKeep === false ? [paras.flat()] : paras, space = measurer(s.sheet, ' ', s.font);
    const lines = [];
    let at = 0, rest = 0;
    for (const words of todo) {
      if (!words.length) { at++; continue; } // an empty line leaves a row empty
      let i = 0;
      while (i < words.length && at < use.length) {
        let n = 0, len = 0;
        while (i + n < words.length) {
          const w = measurer(s.sheet, words[i + n], s.font) + (n ? space : 0);
          if (len + w > use[at].room) break;
          len += w; n++;
        }
        if (n) lines.push({ row: at + 1, r: use[at].r, text: words.slice(i, i + n).join(' ') });
        i += n; at++;
      }
      rest += words.length - i;
    }
    return { lines: [...lines, ...own], rest, used: Math.min(at, use.length), slots: use.length };
  }

  /* ---------- decorative borders ----------
     Each pattern is drawn in a strip: u runs clockwise along a side, v goes from 0 (outside) to B (inside). */
  function border(out, s, page, side) {
    const B = bandOf(s, page), x = side.l, y = side.t + (s.heading ? HEADING : 0), w = page.w - side.l - side.r, h = page.h - side.b - y;
    const c1 = s.cBorder, c2 = s.cBorder2, id = s.border;
    if (ORNATE.list[id]) {
      const f = ornateFor(s, w, h, B), move = (l) => l.map(([u, v]) => [u + x, v + y]);
      if (f) for (const p of f.prims) out.push(p.t === 'glyphs' ? { ...p, loops: p.loops.map(move) } : { ...p, pts: move(p.pts) });
      return;
    }
    const fill = (pts, c) => out.push({ t: 'poly', fill: c, pts });
    const frame = (d, lw, c) => out.push({ t: 'poly', stroke: c, w: lw, pts: [[x + d, y + d], [x + w - d, y + d], [x + w - d, y + h - d], [x + d, y + h - d]] });
    const sides = [[w, (u, v) => [x + u, y + v]], [h, (u, v) => [x + w - v, y + u]], [w, (u, v) => [x + w - u, y + h - v]], [h, (u, v) => [x + v, y + h - u]]];
    const diamond = (at, u, v, a, c, b = a) => fill([at(u - a, v), at(u, v - b), at(u + a, v), at(u, v + b)], c);
    const leaf = (at, u, v, du, dv, c) => { // a pointed leaf from (u, v), du and dv long, fuller on one side
      const pt = (k, o) => at(u + du * k - dv * o, v + dv * k + du * o), n = 8, up = [], down = [];
      for (let i = 0; i <= n; i++) { const k = i / n, o = Math.sin(Math.PI * k ** 0.8) * 0.26; up.push(pt(k, o)); down.unshift(pt(k, -o * 0.6)); }
      fill([...up, ...down], c);
    };
    if (id === 'rules') { frame(B * 0.12, B * 0.24, c1); frame(B * 0.6, B * 0.06, c1); frame(B * 0.85, B * 0.06, c2); return; }
    if (id === 'corners') {
      frame(B * 0.5, B * 0.06, c1);
      for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x + w, y + h, -1, -1], [x, y + h, 1, -1]]) {
        const at = (u, v) => [cx + sx * u, cy + sy * v];
        fill([at(0, 0), at(B * 2.6, 0), at(B * 2.2, B * 0.24), at(B * 0.24, B * 0.24), at(B * 0.24, B * 2.2), at(0, B * 2.6)], c1);
        diamond(at, B * 0.82, B * 0.82, B * 0.42, c2);
        diamond(at, B * 1.6, B * 0.6, B * 0.2, c1); diamond(at, B * 0.6, B * 1.6, B * 0.2, c1);
      }
      return;
    }
    if (id !== 'ribbon') { frame(B * 0.04, B * 0.07, c1); frame(B * 0.96, B * 0.07, c1); }
    for (const [L, at] of sides) {
      // a square ornament in the corner, then whole repeats between the corners
      const run = L - 2 * B, m = B / 2;
      if (id === 'diamonds') {
        diamond(at, m, m, B * 0.32, c2);
        const n = Math.max(1, Math.round(run / (B * 0.8))), k = run / n;
        for (let i = 0; i < n; i++) { diamond(at, B + (i + 0.5) * k, m, B * 0.24, c1); if (i) diamond(at, B + i * k, m, B * 0.09, c2); }
        continue;
      }
      if (id === 'phulkari') {
        diamond(at, m, m, B * 0.4, c1); diamond(at, m, m, B * 0.18, c2);
        const n = Math.max(1, Math.round(run / B)), k = run / n, e = B * 0.08;
        for (let i = 0; i < n; i++) {
          const u = B + i * k, tri = (v0, v1) => fill([at(u + k * 0.04, v0), at(u + k * 0.96, v0), at(u + k / 2, v1)], c1);
          tri(e, B * 0.34); tri(B - e, B * 0.66);
          diamond(at, u + k / 2, m, B * 0.14, c2);
          diamond(at, u, m, B * 0.26, c2, B * 0.36); diamond(at, u, m, B * 0.11, c1, B * 0.16);
        }
        diamond(at, L - B, m, B * 0.26, c2, B * 0.36); diamond(at, L - B, m, B * 0.11, c1, B * 0.16);
        continue;
      }
      const n = Math.max(1, Math.round(run / (B * (id === 'vine' ? 2.6 : 2)))), k = run / n, amp = id === 'vine' ? B * 0.2 : B * 0.26, steps = n * 24;
      const wave = Array.from({ length: steps + 1 }, (_, i) => [B + run * i / steps, m - amp * Math.sin(2 * Math.PI * n * i / steps)]);
      if (id === 'ribbon') {
        const nib = B * 0.17;
        for (const [flip, c] of [[-1, c2], [1, c1]]) for (const g of nibSweep(wave.map(([u, v]) => [u, m + (v - m) * flip]), nib, -nib)) fill(g.map((q) => at(...q)), c);
        diamond(at, m, m, B * 0.36, c1); diamond(at, m, m, B * 0.14, c2);
      } else {
        for (const g of nibSweep(wave, B * 0.05, -B * 0.05)) fill(g.map((q) => at(...q)), c1);
        for (let i = 0; i < n; i++) {
          const u = B + i * k;
          leaf(at, u + k * 0.25, m - amp, k * 0.2, B * 0.42, c1); leaf(at, u + k * 0.25, m - amp, -k * 0.16, B * 0.4, c1);
          leaf(at, u + k * 0.75, m + amp, k * 0.2, -B * 0.42, c1); leaf(at, u + k * 0.75, m + amp, -k * 0.16, -B * 0.4, c1);
          diamond(at, u + k * 0.02, B * 0.24, B * 0.09, c2); diamond(at, u + k * 0.5, B * 0.76, B * 0.09, c2);
        }
        for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) leaf(at, m, m, du * B * 0.4, dv * B * 0.4, c1);
        diamond(at, m, m, B * 0.12, c2);
      }
    }
  }

  /* ---------- your words as finished lettering ----------
     The page supplies a letterer: (sheet, word, font) -> { loops, width, slant } as outlines, in letter-body
     heights with the baseline at 0, or null while the font is loading. With a fourth argument, the nib, the
     word comes back already written by that nib, at its final width and slant. */
  let letterer = null;
  // Turns (distance along the row, height above the writing line) into a point on the page.
  function rowMap(r, h, base, mid) {
    if (r.ring) return (u, v) => {
      const a = u / (r.r - mid) - Math.PI / 2, R = r.r - base + v;
      return [r.cx + R * Math.cos(a), r.cy + R * Math.sin(a)];
    };
    if (!r.path) return (u, v) => [u, r.y + base - v];
    const fr = frames(r.path), last = fr.length - 1;
    return (u, v) => {
      let lo = 0, hi = last;
      while (hi - lo > 1) { const c = (lo + hi) >> 1; if (fr[c].dist <= u) lo = c; else hi = c; }
      const p = fr[lo], q = fr[hi], t = (u - p.dist) / (q.dist - p.dist), k = Math.min(1, Math.max(0, t));
      const tx = p.tx + (q.tx - p.tx) * k, ty = p.ty + (q.ty - p.ty) * k, l = Math.hypot(tx, ty) || 1;
      const over = (t - k) * (q.dist - p.dist); // past either end, carry straight on
      const c = { tx: tx / l, ty: ty / l };
      c.x = p.x + (q.x - p.x) * k + c.tx * over; c.y = p.y + (q.y - p.y) * k + c.ty * over;
      return lift(c, h / 2 - base + v);
    };
  }

  const drawsLetters = (s) => !!letterer && (s.textAs === 'ink' || s.textAs === 'trace');
  const cot = (a) => 1 / Math.tan(a * Math.PI / 180);
  // Sideways shift per unit of height that takes a font from its own slant to the slant of the sheet.
  const leanOf = (s, g) => (s.showSlant && s.textLean !== false && g.slant ? cot(s.slant) - cot(g.slant) : 0);

  function lettering(out, s, m, fit) {
    const fill = s.textAs === 'trace' ? fade(s.cInk, 0.25) : s.cInk, wide = (s.textWidth || 100) / 100, space = measurer(s.sheet, ' ', s.font);
    const nib = s.penLetters && SHEETS[s.sheet].nib === 'broad' && !SHEETS[s.sheet].rtl ? { width: 1 / m.zones[1], angle: s.penAngle, wide, slant: s.showSlant && s.textLean !== false ? s.slant : 0 } : null;
    for (const { r, text } of fit.lines) {
      const set = text.split(' ').map((w) => letterer(s.sheet, w, s.font, nib));
      if (set.some((g) => !g)) continue;
      const h = m.H * r.scale, body = (m.zones ? m.zones[1] * m.unit : m.H * 0.45) * r.scale, k = body * wide;
      const base = m.zones ? (m.zones[0] + m.zones[1]) * m.unit * r.scale : h;
      if (/^\P{L}*[\u0590-\u08ff\ufb1d-\ufefc]/u.test(text)) set.reverse(); // Urdu runs from right to left
      const total = (set.reduce((a, g) => a + g.width, 0) + space * (set.length - 1)) * k;
      const { from, len } = r.text, share = { left: 0, right: 1 }[s.textAlign] ?? 0.5;
      let x = r.ring ? -total * share : from + (len - total) * share; // on a ring, words are set around the top
      const at = rowMap(r, h, base, h * bodyRatio(m)), curved = r.ring || r.path;
      const drawn = set.map((g) => {
        const lean = nib ? 0 : leanOf(s, g), x0 = x, kx = nib ? body : k;
        x += (g.width + space) * k;
        return g.loops.map((l) => l.map(([a, b]) => [x0 + a * kx + (-b - 0.5) * body * lean, -b * body]));
      });
      if (!r.ring) { // flourishes and leaning ends stay inside the line
        let lo = Infinity, hi = -Infinity;
        for (const g of drawn) for (const l of g) for (const p of l) { if (p[0] < lo) lo = p[0]; if (p[0] > hi) hi = p[0]; }
        const fit = Math.min(1, len / (hi - lo)), to = Math.min(Math.max(lo, from), from + len - (hi - lo) * fit);
        if (fit < 1 || to !== lo) for (const g of drawn) for (const l of g) for (const p of l) p[0] = to + (p[0] - lo) * fit;
      }
      for (const flat of drawn) {
        // on a bend, long straight edges need extra points to follow it
        if (curved) flat.forEach((l, i) => { flat[i] = l.flatMap((p, j) => {
          const q = l[(j + 1) % l.length], n = Math.min(200, Math.ceil(Math.abs(q[0] - p[0]) / 0.8)) || 1;
          return Array.from({ length: n }, (_, z) => [p[0] + (q[0] - p[0]) * z / n, p[1] + (q[1] - p[1]) * z / n]);
        }); });
        if (flat.length) out.push({ t: 'glyphs', fill, loops: flat.map((l) => l.map((p) => at(p[0], p[1]))) });
      }
    }
  }

  // Layouts whose rows simply run down the page, so the piece can move up or down as one.
  const FLOWING = ['full', 'couplet', 'quote', 'stair', 'title', 'columns', 'columns3', 'ghazal', 'stanza', 'pyramid', 'funnel', 'bigsmall', 'arch', 'wave', 'hill', 'valley', 'scurve', 'ripple'];
  // Leave out the empty rows below the verse, bring the name up under it, and centre the whole piece on the page.
  function centrePiece(laid, fit) {
    const { s, b, m, ends, extra } = laid;
    if (!s.centreUp || !fit || !fit.used || !drawsLetters(s) || !FLOWING.includes(s.layout) || extra.length) return;
    const span = (r) => {
      const h = m.H * r.scale;
      if (!r.path) return [r.y, r.y + h];
      const ys = frames(r.path).flatMap((q) => [lift(q, h / 2)[1], lift(q, -h / 2)[1]]);
      return [Math.min(...ys), Math.max(...ys)];
    };
    const verse = new Set(fit.lines.filter((l) => l.row).map((l) => l.r));
    if (!verse.size) return; // every word is too long for these rows
    const foot = Math.max(...[...verse].map((r) => span(r)[1]));
    laid.rows = laid.rows.filter((r) => verse.has(r) || span(r)[0] < foot - 0.01);
    const name = ends.find((e) => e.role === 'by');
    if (name) name.r.y = Math.min(name.r.y, Math.max(...laid.rows.map((r) => span(r)[1])) + Math.max(s.gap, 3));
    const all = [...laid.rows, ...ends.map((e) => e.r)], spans = all.map(span);
    const top = Math.min(...spans.map((q) => q[0])), dy = b.y + (b.h - (Math.max(...spans.map((q) => q[1])) - top)) / 2 - top;
    for (const r of all) if (r.path) r.path = r.path.map(([x, y]) => [x, y + dy]); else r.y += dy;
  }

  // The PDF font only has Latin letters. Other scripts are drawn as outlines by a tracer the page supplies.
  let tracer = null;
  function words(out, x, y, t, size, room, color) {
    if (/^[ -~]*$/.test(t)) {
      const w = textWidth(t, size);
      out.push({ t: 'text', x, y, s: t, size: w > room ? size * room / w : size, c: color });
      return;
    }
    const g = tracer && tracer(t); // { loops, width } in em, baseline at 0
    if (!g || !g.loops.length) return;
    const k = Math.min(size, room / g.width);
    out.push({ t: 'glyphs', fill: color, loops: g.loops.map((l) => l.map(([a, b]) => [x + a * k, y + b * k])) });
  }

  function heading(out, s, page, side) {
    const L = side.l, W = page.w - L - side.r, g = 4, y = side.t + 6;
    const parts = [['Title', s.headTitle, 0.54], ['Date', s.headDate, 0.27], ['Sheet no.', s.headNo, 0.19]];
    let x = L;
    for (const [label, value, share] of parts) {
      const w = (W - 2 * g) * share;
      if (value && value.trim()) words(out, x, y - 1.2, value.trim(), 3.8, w, '#333333');
      out.push({ t: 'line', x1: x, y1: y, x2: x + w, y2: y, c: '#999999', w: 0.15 });
      out.push({ t: 'text', x, y: y + 2.6, s: label, size: 1.9, c: '#666666' });
      x += w + g;
    }
  }

  // Mix a colour with white paper. Real light ink prints more reliably than transparency.
  const fade = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(255 - (255 - parseInt(hex.substr(i, 2), 16)) * k).toString(16).padStart(2, '0')).join('');

  function build(input) {
    const laid = plan(input), { page, s, d, b, m } = laid, side = edges(s, page);
    // Under-sheet: plain black lines, heavy enough to show through good paper on a light box.
    if (s.under) Object.assign(s, { cMain: '#000000', cLine: '#000000', cSlant: '#000000', cBorder: '#000000', cBorder2: ORNATE.list[s.border] ? '#707070' : '#000000', cBorder3: '#999999', cBorder4: '#808080', cBorder5: '#c4c4c4', strength: 100, weight: 0.35, heading: false });
    if (s.strength < 100) for (const k of ['cMain', 'cLine', 'cSlant']) s[k] = fade(s[k], s.strength / 100);
    const out = [];
    const thin = { c: s.cLine, w: s.weight }, strong = { c: s.cMain, w: s.weight * 1.8 };
    const slant = { c: s.cSlant, w: s.weight * 0.8 };
    let rows = [];
    const fit = placeWords(laid);
    centrePiece(laid, fit);

    if (d.kind === 'fill') {
      const n = Math.floor(b.w / s.size + 1e-6), k = Math.floor(b.h / s.size + 1e-6);
      if (s.sheet === 'slants') {
        slantFill(out, b.x, b.y, b.w, b.h, s.slant, s.size, { ...thin });
      } else {
        const gw = n * s.size, gh = k * s.size;
        const x0 = b.x + (s.align === 'left' ? 0 : s.align === 'right' ? b.w - gw : (b.w - gw) / 2);
        if (s.sheet === 'grid') {
          for (let i = 0; i <= n; i++) out.push({ t: 'line', x1: x0 + i * s.size, y1: b.y, x2: x0 + i * s.size, y2: b.y + gh, ...thin });
          for (let j = 0; j <= k; j++) out.push({ t: 'line', x1: x0, y1: b.y + j * s.size, x2: x0 + gw, y2: b.y + j * s.size, ...thin });
        } else {
          for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++)
            out.push({ t: 'line', x1: x0 + i * s.size, y1: b.y + j * s.size, x2: x0 + i * s.size, y2: b.y + j * s.size, c: s.cMain, w: s.weight * 3 });
        }
      }
    } else {
      rows = [...laid.rows, ...laid.ends.map((e) => e.r)];
      for (const e of laid.extra) {
        if (e.outline) { for (const pts of e.outline) out.push({ t: 'poly', pts, stroke: s.cLine, w: s.weight * 1.4 }); }
        else if (e.line) out.push({ t: 'line', x1: e.line[0], y1: e.line[1], x2: e.line[2], y2: e.line[3], ...strong });
        else { const [x, y, w, h] = e.box; out.push({ t: 'poly', pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], stroke: s.cLine, w: s.weight }); }
      }
      // offsets from the row top, with style
      const marks = (scale) => {
        const u = m.unit * scale;
        if (!m.zones) return [[m.H * scale, strong]];
        const [a, x, z] = m.zones, dash = { ...thin, dash: [1.6, 1.2] }, res = [];
        if (a) res.push([0, dash]);
        res.push([a * u, d.main === 1 ? strong : thin]);
        if (s.midline) res.push([(a + x / 2) * u, { ...slant, dash: [0.6, 1] }]);
        res.push([(a + x) * u, d.main === 2 ? strong : thin]);
        if (z) res.push([(a + x + z) * u, dash]);
        return res;
      };
      const laddered = new Set();
      for (const r of rows) {
        const h = m.H * r.scale;
        if (r.ring) {
          if (s.showSlant) {
            const ri = r.r - h, n = Math.max(8, Math.round(2 * Math.PI * ri / s.slantStep)), k = 1 / Math.tan(s.slant * Math.PI / 180);
            for (let i = 0; i < n; i++) {
              const a = i / n * 2 * Math.PI, ux = Math.cos(a), uy = Math.sin(a);
              const dx = ux - uy * k, dy = uy + ux * k; // outward plus clockwise lean
              const A = dx * dx + dy * dy, B = 2 * ri, C = ri * ri - r.r * r.r;
              const t = (-B + Math.sqrt(B * B - 4 * A * C)) / (2 * A);
              out.push({ t: 'line', x1: r.cx + ux * ri, y1: r.cy + uy * ri, x2: r.cx + ux * ri + dx * t, y2: r.cy + uy * ri + dy * t, ...slant });
            }
          }
          for (const [off, st] of marks(1))
            out.push({ t: 'poly', pts: circlePts(r.cx, r.cy, r.r - off, 180), stroke: st.c, w: st.w, dash: st.dash });
          continue;
        }
        if (r.path) {
          const fr = frames(r.path), from = out.length;
          if (s.showSlant) {
            const k = 1 / Math.tan(s.slant * Math.PI / 180), total = fr[fr.length - 1].dist, half = Math.abs(k) * h / 2;
            for (let v = half, i = 1; v <= total - half + 1e-6; v += s.slantStep) {
              while (i < fr.length - 1 && fr[i].dist < v) i++;
              const a = fr[i - 1], c = fr[i], t = (v - a.dist) / (c.dist - a.dist);
              const tx = a.tx + (c.tx - a.tx) * t, ty = a.ty + (c.ty - a.ty) * t;
              const x = a.x + (c.x - a.x) * t, y = a.y + (c.y - a.y) * t, vx = (ty + tx * k) * h / 2, vy = (ty * k - tx) * h / 2;
              out.push({ t: 'line', x1: x - vx, y1: y - vy, x2: x + vx, y2: y + vy, ...slant });
            }
          }
          for (const [off, st] of marks(1))
            out.push({ t: 'poly', open: true, pts: fr.map((q) => lift(q, h / 2 - off)), stroke: st.c, w: st.w, dash: st.dash });
          if (r.clip) { // straight paths only: cut everything just drawn to the outline
            for (const l of out.splice(from)) {
              const [p, q] = l.pts || [[l.x1, l.y1], [l.x2, l.y2]];
              for (const [x1, y1, x2, y2] of clipSegment(r.clip, p[0], p[1], q[0], q[1])) out.push({ t: 'line', x1, y1, x2, y2, c: l.c || l.stroke, w: l.w, dash: l.dash });
            }
          }
          continue;
        }
        const drawn = [];
        if (s.showSlant) slantFill(drawn, r.x, r.y, r.w, h, s.slant, s.slantStep, slant);
        for (const [off, st] of marks(r.scale))
          drawn.push({ t: 'line', x1: r.x, y1: r.y + off, x2: r.x + r.w, y2: r.y + off, ...st });
        for (const l of drawn) {
          if (!r.clip) out.push(l);
          else for (const [x1, y1, x2, y2] of clipSegment(r.clip, l.x1, l.y1, l.x2, l.y2)) out.push({ ...l, x1, y1, x2, y2 });
        }

        // Nib ladder: one per nib size, in the margin when there is room.
        if (d.nib === 'broad' && s.ladder && !hasBorder(s) && !r.noLadder && !laddered.has(r.scale) && r.y >= b.y - 1e-6 && r.y + h <= b.y + b.h + 1e-6) {
          laddered.add(r.scale);
          const u = m.unit * r.scale, lw = 2 * u + 1.5;
          const end = r.x + r.w;
          const x = d.rtl ? (end + lw <= page.w - 3 ? end + 1.5 : end - 2 * u - 0.5) : r.x - lw >= 3 ? r.x - lw : r.x + 0.5;
          // Steps are counted away from the writing line: up for ascenders and the body, down for
          // descenders. Letters that hang from a headline have their body counted downwards.
          const steps = [], totals = [];
          let top = r.y;
          m.zones.forEach((z, zi) => {
            const up = zi === 0 || (zi === 1 && d.main === 2);
            for (let i = 0; i < z - 1e-6; i++) {
              const part = Math.min(1, z - i);
              steps.push({ y: top + (up ? z - i - part : i) * u, part, n: i + 1 });
            }
            if (z) totals.push([top + z * u / 2, num(z)]);
            top += z * u;
          });
          steps.sort((p, q) => p.y - q.y);
          // Small nibs: squares are too small for figures, so print each part's total beside the ladder.
          const wide = Math.max(...totals.map((t) => textWidth(t[1], 2.2)));
          const room = !['initial', 'cards'].includes(s.layout) && (d.rtl ? x + 2 * u + 0.8 + wide <= page.w - 2.5 : x - 0.8 - wide >= 2.5);
          const inside = u >= 1.9 || !room;
          steps.forEach((q, k) => {
            const xx = x + (k % 2) * u, hh = q.part * u;
            out.push({ t: 'poly', pts: [[xx, q.y], [xx + u, q.y], [xx + u, q.y + hh], [xx, q.y + hh]], fill: s.cMain });
            if (inside && q.part > 0.9) {
              const size = Math.min(u * 0.75, 3, u * 0.9 / textWidth(String(q.n), 1));
              out.push({ t: 'text', x: x + ((k + 1) % 2 + 0.5) * u, y: q.y + u / 2 + size * 0.36, s: String(q.n), size, c: s.cMain, anchor: 'middle' });
            }
          });
          if (!inside) for (const [y, t] of totals)
            out.push({ t: 'text', x: d.rtl ? x + 2 * u + 0.8 : x - 0.8, y: y + 0.8, s: t, size: 2.2, c: s.cMain, anchor: d.rtl ? 'start' : 'end' });
        }
      }
    }
    const set = s.layout === 'drills' ? strokeSet(s.sheet) : [], framed = hasBorder(s);
    const letters = fit && drawsLetters(s);
    const bare = letters && fit.lines.length > 0 && s.guides === false && !s.under;
    if (bare) out.length = 0; // the finished piece on its own, without any guidelines
    if (set.length) rows.forEach((r, i) => drillRow(out, s, d, m, r, set[i % set.length]));
    if (fit && s.textAs === 'cue') for (const l of fit.lines) if (!l.r.path && !l.r.ring) cue(out, s, d, l.r, l.text);
    if (!bare && d.nib === 'broad' && s.penRows) for (const r of rows) penTicks(out, s, m, r);
    if (!bare && s.axis) {
      const x = b.x + b.w / 2;
      out.push({ t: 'line', x1: x, y1: b.y, x2: x, y2: b.y + b.h, c: s.cMain, w: s.weight, dash: [4, 1.5, 0.8, 1.5] });
    }
    const pen = !bare && !framed && d.nib === 'broad' && s.showPen && penMark(out, s, b, d.rtl, d.rtl ? side.l : side.r);
    const art = out.length;
    if (framed) border(out, s, page, side);
    if (letters) lettering(out, s, m, fit);
    const done = out.length;
    if (s.heading) heading(out, s, page, side);
    if (!s.under) footer(out, s, page, side);
    const scales = [...new Set(rows.map((r) => r.scale))].sort((a, z) => a - z);
    return { page, prims: out, rows: laid.rows.length, art: [art, done], ends: laid.ends, framed, fill: d.kind === 'fill', rowHeight: m.H, scales, pen, bare, fit, strokes: set.length && { shown: Math.min(rows.length, set.length), total: set.length } };
  }

  // Logo in a 100 x 100 box: a cut nib hanging from the headline, as the letters do.
  const LOGO = {
    solid: [
      [[10, 6], [100, 6], [90, 20], [0, 20]],
      [[31, 28], [69, 28], [73, 55], [62, 80], [38, 96], [27, 55]],
    ],
    hole: [50, 54, 5], slit: [50, 58, 50, 88],
  };
  function logo(out, x, y, size, color, bg) {
    const k = size / 100;
    for (const p of LOGO.solid) out.push({ t: 'poly', pts: p.map(([a, b]) => [x + a * k, y + b * k]), fill: color });
    out.push({ t: 'poly', pts: circlePts(x + LOGO.hole[0] * k, y + LOGO.hole[1] * k, LOGO.hole[2] * k, 24), fill: bg });
    const l = LOGO.slit;
    out.push({ t: 'line', x1: x + l[0] * k, y1: y + l[1] * k, x2: x + l[2] * k, y2: y + l[3] * k, c: bg, w: 2.6 * k });
  }

  const num = (v) => String(+(+v).toFixed(2));
  function specText(s) {
    const d = SHEETS[s.sheet];
    let t = d.name + ', ';
    if (d.kind === 'script') t += (d.nib === 'broad' ? num(s.size) + ' mm nib, ' : 'x-height ' + num(s.size) + ' mm, ') + s.zones.map(num).join(':');
    else t += num(s.size) + ' mm';
    if (s.showSlant) t += ', ' + num(s.slant) + '°';
    return t;
  }

  // QR code for https://www.instagram.com/the.sardaarji (version 3, level M): one hex number per row of
  // 29 squares. It is drawn as outlines, so neighbouring squares join without hairline gaps.
  const HANDLE = 'the.sardaarji', QR_N = 29, QR_MM = 12;
  const QR = '1fc6577f 104abc41 1755235d 1755ea5d 175b9e5d 1056b941 1fd5557f 00132100 17c2ea7c 170f9ff1 01e321c0 1c96702a 0a502c0c 0f809fd1 00dde86c 0ebb82f2 0de1792c 1c961375 177831a4 10a96772 167e29f7 001bdd1f 1fcaf75c 10578711 175d79f4 1753162f 1759e07e 1047d12a 1fda4ebc'
    .split(' ').map((h) => parseInt(h, 16).toString(2).padStart(QR_N, '0'));
  const QR_LOOPS = (() => {
    const dark = (x, y) => QR[y] !== undefined && QR[y][x] === '1', from = new Map(), loops = [];
    const edge = (a, b) => { const k = a.join(); if (!from.has(k)) from.set(k, []); from.get(k).push(b); };
    for (let y = 0; y < QR_N; y++) for (let x = 0; x < QR_N; x++) if (dark(x, y)) {
      if (!dark(x, y - 1)) edge([x, y], [x + 1, y]);
      if (!dark(x + 1, y)) edge([x + 1, y], [x + 1, y + 1]);
      if (!dark(x, y + 1)) edge([x + 1, y + 1], [x, y + 1]);
      if (!dark(x - 1, y)) edge([x, y + 1], [x, y]);
    }
    for (const [k, ends] of from) while (ends.length) {
      const loop = [k.split(',').map(Number)];
      for (let q = ends.pop(); q.join() !== k; q = from.get(q.join()).pop()) loop.push(q);
      loops.push(loop);
    }
    return loops;
  })();

  function footer(out, s, page, side) {
    const L = side.l, R = page.w - side.r, mid = (L + R) / 2, narrow = side.narrow, y = page.h - s.margin, ink = '#333333', soft = '#666666';
    logo(out, L, y - 7.5, 7.5, ink, '#ffffff');
    out.push({ t: 'text', x: L + 9, y: y - 3.6, s: 'Likhari', size: 3.6, c: ink });
    const spec = specText(s);
    // The Punjabi name follows when it fits before the ruler, or before the credit on a narrow page.
    const pa = tracer && tracer('ਲਿਖ਼ਾਰੀ'), px = L + 9 + textWidth('Likhari', 3.6) + 1.2;
    const credit = R - QR_MM - 1.8, k = QR_MM / QR_N;
    const stop = narrow ? credit - textWidth(HANDLE, 2.6) : mid - 25;
    if (pa && pa.loops.length && px + pa.width * 3.6 + 1 <= stop)
      out.push({ t: 'glyphs', loops: pa.loops.map((l) => l.map(([a, b]) => [px + a * 3.6, y - 3.6 + b * 3.6])), fill: ink });
    const room = narrow ? R - L - 9 - QR_MM - 2 : (R - L) / 2 - 25 - 9 - 2;
    let sz = 1.9;
    const tw = textWidth(spec, sz);
    if (tw > room) sz *= room / tw;
    out.push({ t: 'text', x: L + 9, y: y - 0.4, s: spec, size: sz, c: soft });
    out.push({ t: 'text', x: credit, y: y - 7, s: 'Created by', size: 2.1, c: soft, anchor: 'end' });
    out.push({ t: 'text', x: credit, y: y - 3.6, s: HANDLE, size: 2.6, c: ink, anchor: 'end' });
    out.push({ t: 'glyphs', loops: QR_LOOPS.map((l) => l.map(([a, b]) => [R - QR_MM + a * k, y - QR_MM + b * k])), fill: '#000000' });
    // 50 mm check ruler
    const rx = mid - 25, ry = narrow ? y - 17 : y - 4;
    if (R - L >= 50) {
      out.push({ t: 'line', x1: rx, y1: ry, x2: rx + 50, y2: ry, c: soft, w: 0.15 });
      for (let i = 0; i <= 50; i += 5) out.push({ t: 'line', x1: rx + i, y1: ry, x2: rx + i, y2: ry - (i % 10 ? 1 : 2), c: soft, w: 0.15 });
      out.push({ t: 'text', x: mid, y: ry + 3, s: 'This ruler is 50 mm when printed at 100%', size: 1.9, c: soft, anchor: 'middle' });
    }
  }

  /* ---------- text metrics: Helvetica, characters 32-126 ---------- */
  const HW = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
  function textWidth(t, size) {
    let w = 0;
    for (const ch of t) { const c = ch.charCodeAt(0); w += c === 176 ? 400 : HW[c - 32] || 556; }
    return w / 1000 * size;
  }

  // Consecutive lines with the same style become one path (small files, fast preview).
  function batches(prims) {
    const res = [];
    let last = null, key = '';
    for (const p of prims) {
      if (p.t !== 'line') { res.push(p); last = null; continue; }
      const k = p.c + '|' + p.w + '|' + (p.dash || '');
      if (!last || k !== key) { last = { t: 'lines', c: p.c, w: p.w, dash: p.dash, items: [] }; res.push(last); key = k; }
      last.items.push(p);
    }
    return res;
  }

  const f = (n) => String(+n.toFixed(3));

  // view: optional { box: [x, y, w, h] in mm, w, h in pixels } to draw a part of the page with no paper behind it.
  function toSVG(doc, view) {
    let o = view ? `<svg xmlns="http://www.w3.org/2000/svg" width="${view.w}" height="${view.h}" viewBox="${view.box.map(f).join(' ')}">`
      : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(doc.page.w)} ${f(doc.page.h)}" role="img" aria-label="Sheet preview"><rect width="100%" height="100%" fill="#fff"/>`;
    const dash = (p) => p.dash ? ` stroke-dasharray="${p.dash.join(' ')}"` : '';
    for (const p of batches(doc.prims)) {
      if (p.t === 'lines')
        o += `<path fill="none" stroke="${p.c}" stroke-width="${f(p.w)}" stroke-linecap="${p.dash ? 'butt' : 'round'}"${dash(p)} d="${p.items.map((l) => `M${f(l.x1)} ${f(l.y1)}L${f(l.x2)} ${f(l.y2)}`).join('')}"/>`;
      else if (p.t === 'glyphs')
        o += `<path fill="${p.fill}" fill-rule="evenodd" d="${p.loops.map((l) => 'M' + l.map((q) => f(q[0]) + ' ' + f(q[1])).join('L') + 'Z').join('')}"/>`;
      else if (p.t === 'poly')
        o += `<path fill="${p.fill || 'none'}"${p.stroke ? ` stroke="${p.stroke}" stroke-width="${f(p.w)}"${p.fill ? ' stroke-linejoin="round"' : ''}${dash(p)}` : ''} d="M${p.pts.map((q) => f(q[0]) + ' ' + f(q[1])).join('L')}${p.open ? '' : 'Z'}"/>`;
      else
        o += `<text x="${f(p.x)}" y="${f(p.y)}" font-family="Helvetica,Arial,sans-serif" font-size="${f(p.size)}" fill="${p.c}" text-anchor="${p.anchor || 'start'}">${p.s.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
    }
    return o + '</svg>';
  }

  function toPDF(doc) {
    const K = 72 / 25.4, X = (x) => f(x * K), Y = (y) => f((doc.page.h - y) * K);
    const rgb = (h) => [1, 3, 5].map((i) => f(parseInt(h.substr(i, 2), 16) / 255)).join(' ');
    const dash = (d) => `[${(d || []).map((v) => f(v * K)).join(' ')}] 0 d`;
    const c = ['1 j'];
    for (const p of batches(doc.prims)) {
      if (p.t === 'lines') {
        c.push(`${rgb(p.c)} RG ${f(p.w * K)} w ${p.dash ? 0 : 1} J ${dash(p.dash)}`);
        for (const l of p.items) c.push(`${X(l.x1)} ${Y(l.y1)} m ${X(l.x2)} ${Y(l.y2)} l`);
        c.push('S');
      } else if (p.t === 'glyphs') {
        c.push(rgb(p.fill) + ' rg ' + p.loops.map((l) => l.map((q, i) => `${X(q[0])} ${Y(q[1])} ${i ? 'l' : 'm'}`).join(' ') + ' h').join('\n') + ' f*');
      } else if (p.t === 'poly') {
        if (p.fill) c.push(rgb(p.fill) + ' rg');
        if (p.stroke) c.push(`${rgb(p.stroke)} RG ${f(p.w * K)} w 0 J ${dash(p.dash)}`);
        c.push(p.pts.map((q, i) => `${X(q[0])} ${Y(q[1])} ${i ? 'l' : 'm'}`).join(' ') + (p.open ? ' ' : ' h ') + (p.fill ? (p.stroke ? 'B' : 'f') : 'S'));
      } else {
        const w = textWidth(p.s, p.size), x = p.x - (p.anchor === 'end' ? w : p.anchor === 'middle' ? w / 2 : 0);
        c.push(`BT ${rgb(p.c)} rg /F1 ${f(p.size * K)} Tf ${X(x)} ${Y(p.y)} Td (${p.s.replace(/[\\()]/g, '\\$&')}) Tj ET`);
      }
    }
    const stream = c.join('\n');
    const objs = [
      // PrintScaling None asks viewers to default to 100%
      '<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(doc.page.w * K)} ${f(doc.page.h * K)}] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>`,
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
      '<< /Title (Likhari calligraphy sheet) /Author (the.sardaarji) /Creator (Likhari) >>',
    ];
    let pdf = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
    const at = objs.map((o, i) => { const pos = pdf.length; pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; return pos; });
    const xref = pdf.length;
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + at.map((n) => String(n).padStart(10, '0') + ' 00000 n \n').join('');
    pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    return Uint8Array.from(pdf, (ch) => ch.charCodeAt(0));
  }

  // Small picture of a layout: each row drawn as a bar.
  function thumb(layout, align, width, shape, rtl) {
    const s = { paper: 'Custom', customW: 210, customH: 270, margin: 18, width, align, layout, shape, gap: 9 };
    const b = { ...block({ ...s }), h: 234 }, H = 18;
    const { rows, extra } = arrange(s, b, H, 0.5, rtl);
    let o = '<svg viewBox="0 0 210 270" aria-hidden="true">';
    if (layout === 'custom' && !(shape && shape.length)) o += '<path class="ring" d="M105 75V195M45 135H165"/>';
    for (const r of rows) {
      if (r.ring) o += `<circle class="ring" cx="${f(r.cx)}" cy="${f(r.cy)}" r="${f(r.r - H / 2)}"/>`;
      else if (r.path && r.clip) o += clipSegment(r.clip, ...r.path[0], ...r.path[1]).map((g) => `<path class="ring" d="M${f(g[0])} ${f(g[1])}L${f(g[2])} ${f(g[3])}"/>`).join('');
      else if (r.path) o += `<path class="ring" d="M${r.path.map((q) => f(q[0]) + ' ' + f(q[1])).join('L')}"/>`;
      else if (r.clip) o += clipSegment(r.clip, r.x - 1, r.y + H / 2, r.x + r.w + 1, r.y + H / 2).map((g) => `<path class="ring" d="M${f(g[0])} ${f(g[1])}H${f(g[2])}"/>`).join('');
      else o += `<rect class="bar" x="${f(r.x)}" y="${f(r.y + H * r.scale * 0.2)}" width="${f(r.w)}" height="${f(H * r.scale * 0.6)}"/>`;
    }
    for (const e of extra) {
      if (e.outline) o += `<path class="box" d="${e.outline.map((p) => 'M' + p.map((q) => f(q[0]) + ' ' + f(q[1])).join('L') + 'Z').join('')}"/>`;
      else if (e.box) o += `<rect class="box" x="${f(e.box[0])}" y="${f(e.box[1])}" width="${f(e.box[2])}" height="${f(e.box[3])}"/>`;
      else o += `<path class="box" d="M${f(e.line[0])} ${f(e.line[1])}H${f(e.line[2])}"/>`;
    }
    if (layout === 'drills') for (const r of rows) o += `<path class="box" d="${[8, 24, 40].map((x) => `M${f(rtl ? r.x + r.w - x : r.x + x)} ${f(r.y)}v${H}`).join('')}"/>`;
    return o + '</svg>';
  }

  // A picture for sharing: the finished piece alone, centred on coloured paper. Returns the drawing and its size.
  function toPicture(input, { w, h, credit }) {
    const doc = build({ ...input, guides: false, under: false, heading: false }), empty = doc.art[0] === doc.art[1];
    const prims = empty ? doc.prims : doc.prims.slice(...doc.art);
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    if (empty) [x0, y0, x1, y1] = [0, 0, doc.page.w, doc.page.h];
    else for (const p of prims) for (const l of p.loops || [p.pts || [[p.x1, p.y1], [p.x2, p.y2]]]) for (const [x, y] of l) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    // leave a clear edge all round, and room at the foot for the name
    const edge = empty ? 0 : 0.07 * Math.min(w, h), foot = credit && !empty ? 0.045 * Math.min(w, h) : 0;
    const k = Math.min((w - 2 * edge) / (x1 - x0), (h - 2 * edge - foot) / (y1 - y0)), bw = w / k, bh = h / k;
    const box = [(x0 + x1 - bw) / 2, (y0 + y1 - bh + foot / k) / 2, bw, bh], size = 0.026 * Math.min(w, h) / k;
    const name = foot ? [{ t: 'text', x: box[0] + bw / 2, y: box[1] + bh - edge / k * 0.55, s: HANDLE, size, c: '#777777', anchor: 'middle' }] : [];
    return { svg: toSVG({ page: doc.page, prims: [...prims, ...name] }, { box, w, h }), empty, box };
  }

  // Small picture of a border.
  function borderThumb(id, c1, c2) {
    const out = [], s = { border: id, borderSize: 24, cBorder: c1, cBorder2: c2 }, page = { w: 210, h: 270 };
    const o = ORNATE.list[id];
    if (o) { const w = 105, h = 135; ORNATE.draw(out, id, 3, 3, w - 6, h - 6, o.size * 0.85, ORNATE.SETS[o.set]); return toSVG({ page: { w, h }, prims: out }); }
    if (id !== 'none') border(out, { ...s, borderSize: 24 }, { ...page, w: 210, h: 270 }, { l: 14, t: 14, r: 14, b: 14 });
    return toSVG({ page, prims: out }).replace(' role="img" aria-label="Sheet preview"', ' aria-hidden="true"');
  }

  // Small picture of a page with its writing area.
  function marginThumb(id) {
    const b = block({ paper: 'Custom', customW: 210, customH: 290, margin: 24, margins: id, width: 100, align: 'center' });
    return `<svg viewBox="0 0 210 290" aria-hidden="true"><rect class="bar" x="${f(b.x)}" y="${f(b.y)}" width="${f(b.w)}" height="${f(b.h)}"/></svg>`;
  }

  function logoSVG() {
    const out = [];
    logo(out, 0, 0, 100, 'currentColor', 'var(--logo-bg,#fff)');
    return toSVG({ page: { w: 100, h: 100 }, prims: out }).replace('<rect width="100%" height="100%" fill="#fff"/>', '').replace('Sheet preview', 'Likhari logo');
  }

  const groupOf = (id) => SHAPES[id] || id === 'custom' ? 'shapes' : CURVES.includes(id) ? 'curves' : 'pages';
  const api = { PAPERS, SHEETS, LAYOUTS, MARGINS, groupOf, marginThumb, BORDERS, ORNATE, FLOWING, borderThumb, toPicture, centreLines, fitText: (s) => placeWords(plan(s)), setMeasurer: (fn) => { measurer = fn; }, setLetterer: (fn) => { letterer = fn; }, trace, setTracer: (fn) => { tracer = fn; }, build, toSVG, toPDF, thumb, logoSVG, pageSize, metrics };
  if (typeof module !== 'undefined') module.exports = api; else root.Likhari = api;
})(typeof window !== 'undefined' ? window : globalThis);
