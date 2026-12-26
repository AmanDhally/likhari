(function () {
  'use strict';
  const A = window.Likhari, $ = (s) => document.querySelector(s), form = $('#controls'), KEY = 'likhari-settings', SHEETS_KEY = 'likhari-sheets', NIBS_KEY = 'likhari-nibs';
  const GLYPHS = {
    italic: ['a', 'italic 30px "Apple Chancery","Monotype Corsiva",cursive'],
    copperplate: ['A', '26px "Snell Roundhand","Edwardian Script ITC",cursive'],
    devanagari: ['अ', '28px "Kohinoor Devanagari","Devanagari MT","Nirmala UI",sans-serif'],
    gurmukhi: ['ਅ', '28px "Gurmukhi MN","Mukta Mahee","Nirmala UI",sans-serif'],
    foundational: ['a', '30px "Palatino","Book Antiqua",serif'],
    gothic: ['𝔄', '26px "STIX Two Math","Cambria Math",serif'],
    uncial: ['a', '28px "Luminari","Papyrus",fantasy'],
    spencerian: ['S', '26px "Savoye LET","Snell Roundhand",cursive'],
    nastaliq: ['ب', '20px "Noto Nastaliq Urdu","Urdu Typesetting",serif'],
  };
  const NIBS = [1, 1.5, 2, 2.4, 3, 3.8, 4.5, 6];
  const ICONS = {
    ruled: 'M2 10H24M2 20H24M2 30H24',
    grid: 'M3 10H23M3 20H23M3 30H23M3 10V30M13 10V30M23 10V30',
    dots: 'M4 10h0M13 10h0M22 10h0M4 20h0M13 20h0M22 20h0M4 30h0M13 30h0M22 30h0',
    slants: 'M2 30L12 10M8 30L18 10M14 30L24 10',
  };
  // Lettering fonts, all free under the SIL Open Font License (see the fonts folder). The first match for a script is its default.
  const FONTS = {
    quintessential: { name: 'Quintessential', file: 'Quintessential-Regular.ttf', of: 'latin', best: ['italic'] },
    fondamento: { name: 'Fondamento', file: 'Fondamento-Regular.ttf', of: 'latin', best: ['foundational', 'ruled'] },
    fondamentoitalic: { name: 'Fondamento Italic', file: 'Fondamento-Italic.ttf', of: 'latin', best: [] },
    pinyon: { name: 'Pinyon Script', file: 'PinyonScript-Regular.ttf', of: 'latin', best: ['copperplate'] },
    imperial: { name: 'Imperial Script', file: 'ImperialScript-Regular.ttf', of: 'latin', best: [] },
    monsieur: { name: 'Monsieur La Doulaise', file: 'MonsieurLaDoulaise-Regular.ttf', of: 'latin', best: ['spencerian'] },
    unifraktur: { name: 'UnifrakturMaguntia', file: 'UnifrakturMaguntia-Book.ttf', of: 'latin', best: ['gothic'] },
    uncial: { name: 'Uncial Antiqua', file: 'UncialAntiqua-Regular.ttf', of: 'latin', best: ['uncial'] },
    amita: { name: 'Amita', file: 'Amita-Regular.ttf', of: 'hindi', best: ['devanagari'] },
    yatra: { name: 'Yatra One', file: 'YatraOne-Regular.ttf', of: 'hindi', best: [] },
    tiro: { name: 'Tiro Gurmukhi', file: 'TiroGurmukhi-Regular.ttf', of: 'punjabi', best: ['gurmukhi'] },
    gulzar: { name: 'Gulzar', file: 'Gulzar-Regular.ttf', of: 'urdu', best: ['nastaliq'] },
    nastaliq: { name: 'Noto Nastaliq Urdu', file: 'NotoNastaliqUrdu.ttf', of: 'urdu', best: [] },
  };
  // For each writing system: how to spot it, and a letter exactly as tall as the letter body.
  const WRITING = { hindi: [/[\u0900-\u0963\u0966-\u097f]/, 'क'], punjabi: [/[\u0a00-\u0a7f]/, 'ਸ'], urdu: [/[\u0600-\u06ff\u0750-\u077f\ufb50-\ufefc]/, 'ا'], latin: [/[A-Za-z\u00c0-\u024f]/, 'x'] };
  const HOME = { devanagari: 'hindi', gurmukhi: 'punjabi', nastaliq: 'urdu' };
  const MARGIN_HINTS = {
    even: 'The same on every side, with the credit at the foot.', frame: 'Extra room at the bottom, so a framed piece does not look as if it is sliding down.',
    bookright: 'Traditional book page, 2:3:4:6. Your margin is the inner edge, on the left.', bookleft: 'Traditional book page, 2:3:4:6. Your margin is the inner edge, on the right.',
    bind: 'Adds 12 mm on the left for holes, a clip or stitching.',
  };
  const PALETTES = {
    Indigo: ['#2b3f8c', '#8a9bd0', '#c0c9e8'], Graphite: ['#444444', '#999999', '#cccccc'],
    Vermilion: ['#b8341b', '#dd9484', '#eec8bf'], Green: ['#1f6b45', '#80b497', '#c0dacb'],
    Sepia: ['#7a4e24', '#bd9a76', '#decbb6'], 'Faint blue': ['#8fb4d9', '#bdd3e8', '#dbe7f2'],
    'Faint grey': ['#b0b0b0', '#cfcfcf', '#e4e4e4'], Black: ['#000000', '#555555', '#a6a6a6'], Teal: ['#0f6b73', '#7db7bb', '#bfdcde'],
    Plum: ['#6b2a6e', '#b58bb7', '#dcc7dd'], Rose: ['#b3265e', '#dd93b0', '#eec9d7'], Saffron: ['#c25a00', '#e6a566', '#f3d3b3'],
    Olive: ['#5c6320', '#a9ae7c', '#d5d7bf'], Copybook: ['#c0272d', '#7fa6d6', '#c9d9ee'], 'Blue and red': ['#1f4fa3', '#e09a9a', '#cfd9ea'],
    'Navy and gold': ['#1b2a52', '#c9a24a', '#e6d6ab'], Peacock: ['#00697a', '#4f86c6', '#a5d3b5'], Phulkari: ['#b0186a', '#ee8a2e', '#f3cf7a'],
  };
  const SLANTS = [[30, '30° Nastaliq'], [45, '45°'], [52, '52° Spencerian'], [55, '55° Copperplate'], [83, '83° Italic'], [90, 'Upright']];

  const preset = (id) => {
    const d = A.SHEETS[id];
    return { sheet: id, size: d.size, zones: (d.zones || [5, 5, 5]).slice(), slant: d.slant, showSlant: d.showSlant, gap: d.gap, penAngle: d.pen || 45, slantStep: d.step || 10 };
  };
  const defaults = () => ({
    v: 4, shape: null, shapeName: '',
    paper: 'A4', landscape: false, customW: 200, customH: 200, margin: 15, align: 'center', width: 100, layout: 'full',
    midline: false, ladder: true, axis: false, showPen: true, penRows: false, under: false, margins: 'even', text: '', textKeep: true, textAs: 'ink', guides: true, textAlign: 'center', textLean: true, penLetters: true, centreUp: true, font: 'auto', cInk: '#1d1d24', pieceTitle: '', titleSize: 1.6, pieceBy: '', bySize: 0.6, border: 'none', borderSize: 8, cBorder: '#8c2f1b', cBorder2: '#c9a24a', cBorder3: '#c23a2b', cBorder4: '#3f7d4f', cBorder5: '#2a9d96', textWidth: 100, heading: false, headTitle: '', headDate: '', headNo: '', weight: 0.15, strength: 100,
    cMain: PALETTES.Indigo[0], cLine: PALETTES.Indigo[1], cSlant: PALETTES.Indigo[2], ...preset('italic'),
  });
  let s = defaults();
  // The app was first called Akhari: fall back to anything saved under the old name.
  const read = (key) => { try { return JSON.parse(localStorage.getItem(key) ?? localStorage.getItem(key.replace('likhari', 'akhari'))); } catch (e) { return null; } };
  const write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch (e) { return false; } };

  // Stored settings -> complete, usable settings (null if they cannot be used).
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  function restore(saved) {
    if (!saved || !has(A.SHEETS, saved.sheet) || !has(A.LAYOUTS, saved.layout) || !Array.isArray(saved.zones)) return null;
    const r = { ...defaults(), ...preset(saved.sheet), ...saved, v: 4 };
    // version 3 dropped slants that lean left
    if (r.slant < 0) r.slant = -r.slant;
    // sheets saved before lettering was drawn on the page keep the look they had
    if (saved.penLetters === undefined) r.penLetters = false;
    if (saved.centreUp === undefined) r.centreUp = false;
    if (!saved.textAs) r.textAs = saved.textCue === false ? 'none' : 'cue';
    // Settings can come from a backup file, so nothing is trusted: wrong types, colours and names go back to the start value.
    const start = { ...defaults(), ...preset(saved.sheet) };
    for (const [k, v] of Object.entries(start)) {
      if (k === 'shape' || k === 'zones') continue;
      if (typeof r[k] !== typeof v || (typeof v === 'number' && !isFinite(r[k])) || (/^c[A-Z]/.test(k) && typeof v === 'string' && !/^#[0-9a-f]{6}$/i.test(r[k]))) r[k] = v;
      const el = typeof v === 'number' && form.elements[k];
      if (el && el.min !== '' && el.max !== '') r[k] = Math.min(+el.max, Math.max(+el.min, r[k]));
    }
    for (const k of Object.keys(r)) if (!(k in start)) delete r[k];
    r.zones = start.zones.map((v, i) => (isFinite(r.zones[i]) && r.zones[i] !== null ? Math.min(15, Math.max(i === 1 ? 1 : 0, +r.zones[i])) : v));
    if (!has(A.PAPERS, r.paper)) r.paper = 'A4';
    if (!['left', 'center', 'right'].includes(r.align)) r.align = 'center';
    if (!['ink', 'trace', 'cue', 'none'].includes(r.textAs)) r.textAs = 'ink';
    if (!has(A.BORDERS, r.border)) r.border = 'none';
    if (!has(A.MARGINS, r.margins)) r.margins = 'even';
    if (r.font !== 'own' && !has(FONTS, r.font)) r.font = 'auto';
    if (r.layout === 'drills' && A.SHEETS[r.sheet].kind !== 'script') r.layout = 'full';
    if (!Array.isArray(r.shape) || !r.shape.length || !r.shape.every((l) => Array.isArray(l) && l.length > 2 && l.every((q) => Array.isArray(q) && q.length === 2 && q.every((n) => typeof n === 'number' && isFinite(n))))) r.shape = null;
    if (r.layout === 'custom' && !r.shape) r.layout = 'full';
    return r;
  }
  s = restore(read(KEY)) || s;
  if (!(read(KEY) || {}).textAs) s.textAs = 'ink'; // the page you left open moves to the new views
  if ((read(KEY) || {}).penLetters === undefined) s.penLetters = true;
  if ((read(KEY) || {}).centreUp === undefined) s.centreUp = true;
  // version 4: Italic starts at 83 again. Move the open page if it still has the old 45; saved sheets are left alone.
  if ((read(KEY) || {}).v < 4 && s.sheet === 'italic' && s.slant === 45) s.slant = 83;
  const list = (key) => { const v = read(key); return Array.isArray(v) ? v : []; };
  let mySheets = list(SHEETS_KEY).filter((x) => x && typeof x.name === 'string' && restore(x.s));
  let myNibs = list(NIBS_KEY).filter((n) => typeof n === 'number' && n >= 0.5 && n <= 50);

  const kind = () => A.SHEETS[s.sheet].kind;
  const make = (box, id, html, onClick) => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.id = id; b.innerHTML = html;
    b.addEventListener('click', () => { onClick(); sync(); });
    $(box).append(b);
  };

  $('#logo').innerHTML = A.logoSVG();
  for (const p of Object.keys(A.PAPERS)) form.elements.paper.add(new Option(p, p));
  for (const [id, d] of Object.entries(A.SHEETS)) {
    const g = GLYPHS[id]
      ? `<span class="glyph" aria-hidden="true" style='font:${GLYPHS[id][1]};line-height:40px'>${GLYPHS[id][0]}</span>`
      : `<span class="glyph" aria-hidden="true"><svg viewBox="0 0 26 40" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="${id === 'dots' ? 3.5 : 1.5}"><path d="${ICONS[id]}"/></svg></span>`;
    make(d.kind === 'script' ? '#sheets-script' : '#sheets-plain', id, g + d.name, () => {
      Object.assign(s, preset(id));
      if (s.layout === 'drills' && d.kind !== 'script') s.layout = 'full';
    });
  }
  for (const [id, name] of [['left', 'Left'], ['center', 'Centre'], ['right', 'Right']])
    make('#aligns', id, `<span></span>${name}`, () => { s.align = id; if (s.width === 100) s.width = 70; });
  for (const [id, name] of Object.entries(A.LAYOUTS)) make('#layouts-' + A.groupOf(id), id, `<span></span>${name}`, () => {
    if (id === 'custom' && !s.shape) $('#shapeFile').click(); else s.layout = id;
  });
  for (const [id, x] of Object.entries(A.MARGINS)) make('#margins', id, A.marginThumb(id) + x.name, () => { s.margins = id; });
  for (const [v, name] of SLANTS) make('#slants', v, name, () => { s.slant = v; s.showSlant = true; });
  for (const [name, c] of Object.entries(PALETTES))
    make('#palettes', name, `<svg class="swatch" viewBox="0 0 60 26" aria-hidden="true"><path d="M12 24L24 2M30 24L42 2" stroke="${c[2]}"/><path d="M4 7H56" stroke="${c[1]}"/><path d="M4 18H56" stroke="${c[0]}" stroke-width="2.6"/></svg>${name}`, () => { [s.cMain, s.cLine, s.cSlant] = c; });

  for (const [id, name] of [['ink', 'Finished piece'], ['trace', 'Pale, to trace'], ['cue', 'Small words'], ['none', 'Lines only']]) make('#textAs', id, name, () => { s.textAs = id; });
  for (const [id, name] of [['left', 'Left'], ['center', 'Centre'], ['right', 'Right']]) make('#textAlign', id, name, () => { s.textAlign = id; });
  // Borders, in groups. Choosing one brings its own size and colours, which can then be changed.
  const SIMPLE = ['#8c2f1b', '#c9a24a'], COLOURS = ['cBorder', 'cBorder2', 'cBorder3', 'cBorder4', 'cBorder5'];
  const useSet = (set) => set.forEach((c, i) => { s[COLOURS[i]] = c; });
  for (const [id, name] of Object.entries(A.BORDERS)) {
    const o = A.ORNATE.list[id], group = o ? o.group : 'Simple', box = 'borders-' + group.replace(/ /g, '');
    if (!document.getElementById(box)) $('#borders').insertAdjacentHTML('beforeend', `<h2>${group}</h2><div class="thumbs" id="${box}"></div>`);
    make('#' + box, id, `<img alt="" width="54" height="69">${name}`, () => {
      if (s.border === id) return;
      s.border = id;
      if (id !== 'none') { s.borderSize = o ? o.size : 8; useSet(o ? A.ORNATE.SETS[o.set] : SIMPLE); }
    });
  }
  for (const [id, name] of Object.entries({ persian: 'Persian', lapis: 'Blue and gold', rose: 'Rose', inlay: 'Marble inlay', peacock: 'Peacock', earth: 'Earth' })) {
    const set = A.ORNATE.SETS[id];
    make('#borderSets', id, `<span class="dots">${set.map((c) => `<i style="background:${c}"></i>`).join('')}</span>${name}`, () => useSet(set));
  }
  // The small pictures are drawn one at a time once the page is up, so they never hold it back.
  const pictures = [...document.querySelectorAll('#borders [data-id]')];
  (function next() {
    const b = pictures.shift();
    if (!b) return;
    b.querySelector('img').src = URL.createObjectURL(new Blob([A.borderThumb(b.dataset.id, ...SIMPLE)], { type: 'image/svg+xml' }));
    setTimeout(next, 30);
  })();
  for (const [v, name] of [[20, 'Very faint'], [45, 'Faint'], [100, 'Normal']]) make('#strengths', v, name, () => { s.strength = v; });

  const press = (box, id) => document.querySelectorAll(box + ' [data-id]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === String(id))));

  function showNibs() {
    const all = [...new Set([...NIBS, ...myNibs])].sort((x, y) => x - y);
    if ($('#nibs').dataset.list !== all.join()) {
      const again = document.activeElement && document.activeElement.closest('#nibs') && document.activeElement.dataset.id;
      $('#nibs').dataset.list = all.join();
      $('#nibs').textContent = '';
      for (const n of all) make('#nibs', n, n + ' mm', () => { s.size = n; });
      if (again) { const b = document.querySelector(`#nibs [data-id="${again}"]`); if (b) b.focus(); }
    }
    press('#nibs', s.size);
    const own = myNibs.includes(s.size);
    $('#nibOwn').hidden = !own && NIBS.includes(s.size);
    $('#nibOwn').textContent = own ? `Remove ${s.size} mm from my nibs` : `Add ${s.size} mm to my nibs`;
  }
  $('#nibOwn').addEventListener('click', () => {
    myNibs = myNibs.includes(s.size) ? myNibs.filter((n) => n !== s.size) : [...myNibs, s.size];
    write(NIBS_KEY, myNibs);
    showNibs();
  });

  /* ---------- my sheets ---------- */
  const sameName = (x, n) => x.name.toLowerCase() === n.toLowerCase();
  const say = (text, warn) => { $('#sheetNote').textContent = text; $('#sheetNote').classList.toggle('warn', !!warn); };
  const nameButton = () => { const n = $('#sheetName').value.trim(); $('#sheetSave').textContent = n && mySheets.some((x) => sameName(x, n)) ? 'Replace' : 'Save'; };
  function listSheets() {
    $('#saved').textContent = '';
    $('#savedEmpty').hidden = mySheets.length > 0;
    for (const x of mySheets) {
      const li = document.createElement('li'), open = document.createElement('button'), del = document.createElement('button');
      open.type = del.type = 'button';
      open.textContent = open.title = x.name;
      del.textContent = 'Delete';
      del.setAttribute('aria-label', 'Delete ' + x.name);
      open.addEventListener('click', () => {
        dropShape();
        s = restore(JSON.parse(JSON.stringify(x.s)));
        if (s.shape) note('Using ' + s.shapeName);
        $('#sheetName').value = x.name;
        nameButton(); sync(); openGroup();
        say('Opened ' + x.name);
      });
      del.addEventListener('click', () => {
        if (!confirm(`Delete the saved sheet "${x.name}"?`)) return;
        const rest = mySheets.filter((y) => y !== x);
        if (!write(SHEETS_KEY, rest)) { say('This browser would not save the change.', true); return; }
        mySheets = rest;
        listSheets(); nameButton(); say('Deleted ' + x.name);
      });
      li.append(open, del);
      $('#saved').append(li);
    }
  }
  function saveSheet() {
    const name = $('#sheetName').value.trim();
    if (!name) { say('Type a name first.', true); $('#sheetName').focus(); return; }
    const next = [...mySheets.filter((x) => !sameName(x, name)), { name, s: JSON.parse(JSON.stringify(s)) }].sort((x, y) => x.name.localeCompare(y.name));
    if (!write(SHEETS_KEY, next)) { say('This browser could not save the sheet. Its storage may be full or turned off.', true); return; }
    mySheets = next;
    listSheets(); nameButton(); say('Saved ' + name);
  }
  $('#sheetSave').addEventListener('click', saveSheet);
  $('#sheetName').addEventListener('input', nameButton);
  $('#sheetName').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); saveSheet(); } });

  /* ---------- backup file: saved sheets and nibs ---------- */
  const backNote = (text, warn) => { $('#backNote').textContent = text; $('#backNote').classList.toggle('warn', !!warn); };
  const give = (blob, name) => {
    const url = URL.createObjectURL(blob), a = Object.assign(document.createElement('a'), { href: url, download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };
  $('#backSave').addEventListener('click', () => {
    const now = new Date(), day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
    give(new Blob([JSON.stringify({ app: 'likhari', backup: 1, sheets: mySheets, nibs: myNibs }, null, 1)], { type: 'application/json' }), `likhari-backup-${day}.json`);
    backNote(`Backup made with ${mySheets.length} sheet${mySheets.length === 1 ? '' : 's'}. Keep the file somewhere safe.`);
  });
  $('#backOpen').addEventListener('click', () => $('#backFile').click());
  $('#backFile').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    let data = null;
    try { if (file.size < 2e7) data = JSON.parse(await file.text()); } catch (err) { /* reported below */ }
    if (!data || data.app !== 'likhari' || !Array.isArray(data.sheets)) { backNote('This is not a Likhari backup file.', true); return; }
    // Nothing you already have is replaced: a different sheet with the same name comes in under a new name.
    const next = mySheets.slice();
    let added = 0, same = 0, bad = 0;
    for (const x of data.sheets) {
      const good = x && typeof x.name === 'string' && x.name.trim() && restore(x.s);
      if (!good) { bad++; continue; }
      const base = x.name.trim().slice(0, 50), text = JSON.stringify(good);
      if (next.some((y) => y.name.replace(/ \(\d+\)$/, '') === base.replace(/ \(\d+\)$/, '') && JSON.stringify(restore(y.s)) === text)) { same++; continue; }
      let name = base;
      for (let n = 2; next.some((y) => sameName(y, name)); n++) name = `${base.slice(0, 44)} (${n})`;
      next.push({ name, s: good });
      added++;
    }
    const nibs = [...new Set([...myNibs, ...(Array.isArray(data.nibs) ? data.nibs : []).filter((n) => typeof n === 'number' && n >= 0.5 && n <= 50)])];
    next.sort((x, y) => x.name.localeCompare(y.name));
    if (!write(SHEETS_KEY, next)) { write(SHEETS_KEY, mySheets); backNote('This browser could not save the sheets. Its storage may be full or turned off.', true); return; }
    write(NIBS_KEY, nibs);
    mySheets = next; myNibs = nibs;
    listSheets(); nameButton(); showNibs();
    backNote(`Added ${added} sheet${added === 1 ? '' : 's'}.${same ? ` ${same} already here.` : ''}${bad ? ` ${bad} could not be read.` : ''}`, bad > 0);
  });

  // Outlines for heading text in scripts the PDF font lacks. Sizes are in em, baseline at 0.
  const traced = new Map();
  A.setTracer((text) => {
    if (traced.has(text)) return traced.get(text);
    const px = 90, pad = 20, c = document.createElement('canvas'), font = `${px}px Helvetica, Arial, "Gurmukhi MN", "Devanagari MT", "Nirmala UI", sans-serif`;
    let g = c.getContext('2d');
    g.font = font;
    const wide = g.measureText(text).width;
    c.width = Math.ceil(wide) + 2 * pad; c.height = px * 3;
    g = c.getContext('2d', { willReadFrequently: true });
    g.font = font; g.direction = 'ltr';
    g.fillText(text, pad, px * 1.7);
    const d = g.getImageData(0, 0, c.width, c.height).data, v = new Float32Array(c.width * c.height);
    for (let i = 0; i < v.length; i++) v[i] = d[i * 4 + 3] / 255;
    const k = Math.max(c.width, c.height) / 100;
    const res = { width: wide / px, loops: A.trace(v, c.width, c.height, 0.5, false, { speck: 4, max: 2000, tol: 0.2 }).map((l) => l.map(([x, y]) => [(x * k - pad) / px, (y * k - px * 1.7) / px])) };
    if (traced.size > 200) traced.clear();
    traced.set(text, res);
    return res;
  });

  /* ---------- lettering fonts ---------- */
  const OWN = { name: 'My own font', own: true }, fontState = new Map(), faces = new Map(); // fontState: id -> 'loading' | 'ready' | 'failed'
  const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), widths = new Map(), shapes = new Map(), centres = new Map(), slants = new Map();
  const forget = (id) => { for (const m of [widths, shapes, centres, slants]) for (const k of m.keys()) if (k.startsWith(id + ' ')) m.delete(k); };
  const writingOf = (t) => Object.keys(WRITING).find((w) => WRITING[w][0].test(t));
  const suits = (sheet, id) => sheet === 'ruled' || FONTS[id].of === (HOME[sheet] || 'latin');
  // Font and body-height letter for a word: your choice, or the matching font when the word is in another script.
  function fontFor(sheet, text, choice) {
    const home = HOME[sheet] || 'latin', w = writingOf(text) || (sheet === 'ruled' ? writingOf(s.text) : 0) || home;
    if (choice === 'own' && fontState.get('own') !== 'failed') return ['own', w];
    if (FONTS[choice] && FONTS[choice].of === w) return [choice, w];
    const first = (test) => Object.keys(FONTS).find((id) => FONTS[id].of === w && test(FONTS[id]));
    // Yatra One's wider, open letters stay clear when a nib writes them; Amita is the better plain font.
    if (s.penLetters && A.SHEETS[sheet].nib === 'broad' && w === 'hindi') return ['yatra', w];
    return [first((f) => f.best.includes(sheet)) || first((f) => w !== 'latin' || f.best.includes('foundational')), w];
  }
  function useFont(id) {
    if (!fontState.has(id) && FONTS[id]) startFont(id, `url("fonts/${FONTS[id].file}")`);
    return fontState.get(id) === 'ready';
  }
  function startFont(id, source) {
    fontState.set(id, 'loading');
    let face;
    const done = (state) => { if (faces.get(id) !== face) return; fontState.set(id, state); forget(id); render(); };
    try { face = new FontFace('likhari-' + id, source); } catch (e) { fontState.set(id, 'failed'); return Promise.resolve(false); }
    faces.set(id, face);
    return face.load().then(() => {
      if (faces.get(id) !== face) return false; // a newer font took its place
      for (const f of [...document.fonts]) if (f.family.replace(/"/g, '') === 'likhari-' + id) document.fonts.delete(f);
      document.fonts.add(face); done('ready'); return true;
    }, () => { done('failed'); return false; });
  }
  const css = (id, px) => `${px}px "likhari-${id}", "Gurmukhi MN", "Devanagari MT", "Nirmala UI", serif`;
  const bodyOf = (id, w) => { pen.font = css(id, 100); return pen.measureText(WRITING[w][1]).actualBoundingBoxAscent || 50; };
  function once(map, key, limit, fn) {
    if (!map.has(key)) { if (map.size > limit) map.clear(); map.set(key, fn()); }
    return map.get(key);
  }
  function drawn(font, text, w) {
    pen.font = font;
    const b = pen.measureText(text), pad = 3, x = Math.ceil(b.actualBoundingBoxLeft) + pad, y = Math.ceil(b.actualBoundingBoxAscent) + pad;
    const c = pen.canvas, W = Math.max(1, x + Math.ceil(b.actualBoundingBoxRight) + pad), H = Math.max(1, y + Math.ceil(b.actualBoundingBoxDescent) + pad);
    c.width = W; c.height = H; // also clears the canvas
    pen.font = font; pen.textAlign = 'left'; pen.direction = w === 'urdu' ? 'rtl' : 'ltr';
    pen.fillText(text, x, y);
    const d = pen.getImageData(0, 0, W, H).data, v = new Float32Array(W * H);
    for (let i = 0; i < v.length; i++) v[i] = d[i * 4 + 3] / 255;
    return { v, W, H, x, y };
  }
  // The slant a font already has: the angle at which its upright strokes line up best.
  const slantOf = (id) => once(slants, id + ' ', 50, () => {
    const { v, W, H } = drawn(css(id, 100), 'nmhuil', 'latin');
    let best = 90, top = 0;
    for (let a = 40; a <= 95; a++) {
      const k = 1 / Math.tan(a * Math.PI / 180), sums = new Float64Array(W + 2 * H + 2);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (v[y * W + x]) sums[Math.round(x + y * k) + H] += v[y * W + x];
      const sharp = sums.reduce((n, q) => n + q * q, 0);
      if (sharp > top) { top = sharp; best = a; }
    }
    return best;
  });

  // Centre lines of a word, in letter-body heights from its writing line. Slow to work out, so kept apart from the nib.
  const bones = (id, w, text) => once(centres, `${id} ${w} ${text}`, 1500, () => {
    const R = 90, g = drawn(css(id, R * 100 / bodyOf(id, w)), text, w);
    return A.centreLines(g.v, g.W, g.H, w !== 'latin').map((l) => l.map(([x, y]) => [(x + 0.5 - g.x) / R, (y + 0.5 - g.y) / R]));
  });
  // The same word written with your nib: its edge is swept along the centre lines at the pen angle.
  function written(id, w, text, nib) {
    const R = 90, a = nib.angle * Math.PI / 180, nx = Math.cos(a) * nib.width / 2, ny = -Math.sin(a) * nib.width / 2;
    const cot = (v) => 1 / Math.tan(v * Math.PI / 180), lean = nib.slant && w === 'latin' ? cot(nib.slant) - cot(slantOf(id)) : 0;
    // Fit the letter body between the lines with the nib's corners inside, as a scribe would.
    const ys = bones(id, w, WRITING[w][1]).flat().map((p) => p[1]), top = Math.min(...ys), foot = Math.max(...ys);
    const inset = Math.min(Math.abs(ny), 0.4), ky = foot - top > 0.3 ? (1 - 2 * inset) / (foot - top) : 1;
    const lines = bones(id, w, text).map((l) => l.map(([x, y]) => { const v = -inset + (y - foot) * ky; return [x * nib.wide + (-v - 0.5) * lean, v]; }));
    const width = once(widths, `${id} ${w} ${text}`, 5000, () => { const h = bodyOf(id, w); return pen.measureText(text).width / h; });
    // a dot is one nib width, drawn square to the edge
    for (const [i, l] of lines.entries()) if (l.length === 1) lines[i] = [[l[0][0] + ny, l[0][1] - nx], [l[0][0] - ny, l[0][1] + nx]];
    const all = lines.flat();
    if (!all.length) return { loops: [], width, slant: 0 };
    const pad = nib.width / 2 + 4 / R, x0 = Math.min(...all.map((p) => p[0])) - pad, y0 = Math.min(...all.map((p) => p[1])) - pad;
    const W = Math.ceil((Math.max(...all.map((p) => p[0])) + pad - x0) * R), H = Math.ceil((Math.max(...all.map((p) => p[1])) + pad - y0) * R), c = pen.canvas;
    c.width = W; c.height = H;
    pen.lineWidth = 1.6; pen.lineJoin = 'round'; // the edge of a real nib has a little thickness
    for (const l of lines) for (let i = 1; i < l.length; i++) {
      const [p, q] = [l[i - 1], l[i]].map(([x, y]) => [x - x0, y - y0]);
      pen.beginPath();
      for (const [x, y] of [[p[0] - nx, p[1] - ny], [p[0] + nx, p[1] + ny], [q[0] + nx, q[1] + ny], [q[0] - nx, q[1] - ny]]) pen.lineTo(x * R, y * R);
      pen.closePath(); pen.fill(); pen.stroke();
    }
    const d = pen.getImageData(0, 0, W, H).data, v = new Float32Array(W * H), k = Math.max(W, H) / 100;
    for (let i = 0; i < v.length; i++) v[i] = d[i * 4 + 3] / 255;
    return { loops: A.trace(v, W, H, 0.5, false, { speck: 12, max: 2000, tol: 0.15 }).map((l) => l.map(([x, y]) => [(x * k + 0.5) / R + x0, (y * k + 0.5) / R + y0])), width, slant: 0 };
  }

  // Width of a word in letter-body heights.
  A.setMeasurer((sheet, text, choice) => {
    const [id, w] = fontFor(sheet, text, choice);
    useFont(id);
    return once(widths, `${id} ${w} ${text}`, 5000, () => { const h = bodyOf(id, w); return pen.measureText(text).width / h; });
  });
  // The outline of a word, traced from the font. Tracing lets the browser do the joining for Punjabi, Hindi and Urdu.
  A.setLetterer((sheet, text, choice, nib) => {
    const [id, w] = fontFor(sheet, text, choice);
    if (!useFont(id)) return null;
    if (nib) return once(shapes, `${id} ${w} ${Object.values(nib)} ${text}`, 1500, () => written(id, w, text, nib));
    return once(shapes, `${id} ${w} ${text}`, 1500, () => {
      const R = 90, px = R * 100 / bodyOf(id, w), g = drawn(css(id, px), text, w), k = Math.max(g.W, g.H) / 100;
      const loops = A.trace(g.v, g.W, g.H, 0.5, false, { speck: 4, max: 2000, tol: 0.12 }).map((l) => l.map(([x, y]) => [(x * k + 0.5 - g.x) / R, (y * k + 0.5 - g.y) / R]));
      return { loops, width: pen.measureText(text).width / R, slant: w === 'latin' ? slantOf(id) : 0 };
    });
  });

  // Your own font file is kept in this browser, so it is still there next time.
  const store = (mode, fn) => new Promise((res, rej) => {
    const open = indexedDB.open('likhari', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('fonts');
    open.onerror = () => rej(open.error);
    open.onsuccess = () => {
      const t = open.result.transaction('fonts', mode), q = fn(t.objectStore('fonts'));
      t.oncomplete = () => { open.result.close(); res(q.result); };
      t.onerror = t.onabort = () => { open.result.close(); rej(t.error); };
    };
  });
  const fontNote = (text, warn) => { $('#fontNote').textContent = text; $('#fontNote').classList.toggle('warn', !!warn); };
  async function loadFont(file) {
    if (!file) return;
    const data = await file.arrayBuffer(), face = new FontFace('likhari-test', data);
    try { await face.load(); } catch (e) { fontNote('This file could not be opened as a font. Use a TTF, OTF, WOFF or WOFF2 file.', true); return; }
    OWN.name = file.name.replace(/\.[^.]+$/, '');
    await startFont('own', data);
    s.font = 'own';
    sync();
    try { await store('readwrite', (b) => b.put({ name: OWN.name, data }, 'own')); fontNote(`Using ${OWN.name}. It stays in this browser and is never uploaded.`); }
    catch (e) { fontNote(`Using ${OWN.name}. It could not be saved, so add it again next time.`); }
  }
  $('#fontPick').addEventListener('click', () => $('#fontFile').click());
  $('#fontFile').addEventListener('change', (e) => { loadFont(e.target.files[0]); e.target.value = ''; });
  $('#fontRemove').addEventListener('click', async () => {
    faces.delete('own'); fontState.set('own', 'failed'); forget('own');
    if (s.font === 'own') s.font = 'auto';
    sync();
    try { await store('readwrite', (b) => b.delete('own')); fontNote('Your font was removed.'); } catch (e) { fontNote('The font could not be removed from this browser.', true); }
  });
  function showFonts() {
    const box = form.elements.font, auto = fontFor(s.sheet, '', 'auto')[0], own = fontState.has('own') && fontState.get('own') !== 'failed';
    const all = [['auto', `Best match (${FONTS[auto].name})`], ...Object.keys(FONTS).filter((id) => suits(s.sheet, id)).map((id) => [id, FONTS[id].name]), ...(own ? [['own', OWN.name]] : [])];
    if (box.dataset.list !== String(all)) { box.dataset.list = all; box.replaceChildren(...all.map(([id, name]) => new Option(name, id))); }
    box.value = all.some(([id]) => id === s.font) ? s.font : 'auto';
    $('#fontPick').textContent = own ? 'Change my font' : 'Add my own font';
    $('#fontRemove').hidden = !own;
    const failed = [...fontState].filter(([id, v]) => v === 'failed' && FONTS[id]).map(([id]) => FONTS[id].name);
    $('#fontFail').textContent = failed.length ? `Could not load ${failed.join(', ')}. Check that the fonts folder is still beside index.html.` : '';
  }

  let best = 0;
  function showFit(fit) {
    const d = A.SHEETS[s.sheet], say = (text, warn) => { $('#fitNote').textContent = text; $('#fitNote').classList.toggle('warn', !!warn); };
    $('#textWidthOut').textContent = s.textWidth + '%';
    $('#fitBox').hidden = !s.text.trim();
    $('#fitUse').hidden = true;
    if (!s.text.trim()) return;
    if (!fit) { say(s.layout === 'drills' ? 'Stroke drills have no room for text. Pick another layout.' : 'Pick a script or ruled lines to fit text.', true); return; }
    // The sizes you can really pick: your nibs, or steps of x-height and line spacing.
    const sizes = d.nib === 'broad' ? [...new Set([...NIBS, ...myNibs])] : d.nib ? Array.from({ length: 37 }, (_, i) => 2 + i / 2) : Array.from({ length: 36 }, (_, i) => 5 + i);
    best = 0;
    for (const size of sizes.sort((x, y) => y - x)) {
      const f = A.fitText({ ...s, size });
      if (f && f.lines.length && !f.rest) { best = size; break; }
    }
    const what = d.nib === 'broad' ? 'nib' : d.nib ? 'x-height' : 'line spacing';
    const now = fit.rest ? `Too long: ${fit.rest} word${fit.rest === 1 ? ' does' : 's do'} not fit with a ${s.size} mm ${what}.` : `Fits: ${fit.used} of ${fit.slots} rows used with a ${s.size} mm ${what}.`;
    const more = !best ? ' Nothing in your sizes fits this page. Try larger paper, a smaller row gap or another layout.'
      : best > s.size ? ` You can go up to ${best} mm.` : best < s.size && fit.rest ? ` The largest that fits is ${best} mm.` : best === s.size ? ' This is the largest that fits.' : '';
    say(now + more, fit.rest > 0);
    $('#fitUse').hidden = !best || best === s.size || (best < s.size && !fit.rest);
    $('#fitUse').textContent = `Use ${best} mm`;
  }
  $('#fitUse').addEventListener('click', () => { s.size = best; sync(); });

  // settings -> form
  function sync() {
    for (const el of form.elements) {
      if (!el.name) continue;
      const v = el.name.startsWith('zone') ? s.zones[+el.name[4]] : s[el.name];
      if (el.type === 'checkbox') el.checked = v; else if (el !== document.activeElement || el.type !== 'number') el.value = String(v);
    }
    render();
  }

  function render() {
    const d = A.SHEETS[s.sheet], script = kind() === 'script', indic = d.main === 1;
    const show = { custom: s.paper === 'Custom', rows: kind() !== 'fill', fill: kind() === 'fill', script, broad: d.nib === 'broad', pen: d.nib === 'broad' && s.showPen, heading: s.heading, under: s.under, letters: s.textAs === 'ink' || s.textAs === 'trace', centres: A.FLOWING.includes(s.layout), nibbed: d.nib === 'broad' && !d.rtl, leans: s.showSlant && !HOME[s.sheet], slantable: s.sheet !== 'grid' && s.sheet !== 'dots' };
    document.querySelectorAll('[data-show]').forEach((e) => { e.hidden = !show[e.dataset.show]; });
    document.querySelectorAll('[data-hide]').forEach((e) => { e.hidden = show[e.dataset.hide]; });
    $('#slantBody').hidden = !s.showSlant;
    $('#sizeLabel').textContent = script ? (d.nib === 'broad' ? 'Nib width (mm)' : 'x-height (mm)') : 'Spacing (mm)';
    $('#z0').textContent = d.labels ? d.labels[0] : indic ? 'Above headline' : 'Ascender';
    $('#z1').textContent = d.labels ? d.labels[1] : indic ? 'Letter body' : 'x-height';
    $('#z2').textContent = d.labels ? d.labels[2] : indic ? 'Below base' : 'Descender';
    showNibs(); showFonts();
    press('#textAs', s.textAs); press('#textAlign', s.textAlign);
    $('#zoneHint').textContent = d.nib === 'broad' ? 'Heights are counted in nib widths.' : 'Heights are a ratio, for example 3:2:3 or 2:1:2.';
    $('#widthOut').textContent = s.width + '%';
    $('#weightOut').textContent = (+s.weight).toFixed(2) + ' mm';
    press('#sheets', s.sheet); press('#aligns', s.align); press('#layouts', s.layout); press('#slants', s.slant); press('#strengths', s.strength);
    $('#strengthOut').textContent = s.strength + '%';
    $('#faintHint').hidden = s.strength > 40;
    press('#palettes', Object.keys(PALETTES).find((k) => PALETTES[k].join() === [s.cMain, s.cLine, s.cSlant].join()));
    document.querySelectorAll('#layouts [data-id]').forEach((b) => { b.firstElementChild.innerHTML = A.thumb(b.dataset.id, s.align, s.width, s.shape, d.rtl); });
    showShape();
    document.querySelectorAll('#aligns button').forEach((b) => { b.firstElementChild.innerHTML = A.thumb('full', b.dataset.id, Math.min(s.width, 70)); });

    const doc = A.build(s), empty = !doc.fill && !doc.rows;
    $('#preview').innerHTML = A.toSVG(doc);
    $('#penHint').textContent = (doc.pen || doc.bare ? '' : doc.framed ? 'The mark and the nib ladder are left off when the page has a border. ' : 'Set the page margin to 9 mm or more to see this mark. ') + 'Use a minus angle if your nib edge leans the other way.';
    press('#margins', s.margins); press('#borders', s.border);
    document.querySelectorAll('[data-ornate]').forEach((e) => { e.hidden = !has(A.ORNATE.list, s.border); });
    press('#borderSets', Object.keys(A.ORNATE.SETS).find((k) => A.ORNATE.SETS[k].every((c, i) => c === s[COLOURS[i]])));
    $('#borderBody').hidden = s.border === 'none';
    $('#borderOut').textContent = s.borderSize + ' mm';
    for (const [k, role] of [['title', 'title'], ['by', 'by']]) {
      const e = doc.ends.find((q) => q.role === role), size = e && +(e.scale * s.size).toFixed(2);
      $(`#${k}Out`).textContent = `${s[k + 'Size']}×`;
      $(`#${k}Note`).textContent = !e ? '' : (d.nib === 'broad' ? `Written with a ${size} mm nib.` : d.nib ? `x-height ${size} mm.` : '') + (e.scale < e.wanted - 0.001 ? ' Made smaller so it fits.' : '');
    }
    // A stroke that runs along the nib edge comes out as a hairline.
    const thin = d.nib === 'broad' && !d.rtl && s.showSlant && Math.abs(s.slant - s.penAngle) < 15;
    $('#thinHint').textContent = thin ? `Your pen angle (${s.penAngle}°) is almost the same as the slant (${s.slant}°), so downstrokes will come out very thin. For thick downstrokes, use a steeper slant such as 83°, or change the pen angle.` : '';
    $('#strokeHint').textContent = d.nib === 'broad' && !d.rtl && s.penLetters ? `Letter shapes come from the font, then a ${s.size} mm nib at ${s.penAngle}° writes them again. Joins can differ a little from your hand.${thin ? ' Downstrokes are thin because the pen angle is close to the slant. Try a steeper slant such as 83° in the Lettering tab.' : ''}`
      : `Size, spacing and slant are true to your sheet. The thick and thin strokes belong to the font${d.nib === 'broad' ? ', so they do not follow your pen angle' : ''}.`;
    $('#marginHint').textContent = MARGIN_HINTS[s.margins];
    document.querySelector('#layouts [data-id=drills]').hidden = !script;
    showFit(doc.fit);
    let msg = `${s.paper === 'Custom' ? 'Custom' : s.paper}, ${+doc.page.w.toFixed(1)} × ${+doc.page.h.toFixed(1)} mm`;
    if (!doc.fill) msg += `, ${doc.rows} ${s.layout === 'circle' ? 'ring' : 'row'}${doc.rows === 1 ? '' : 's'}`;
    if (d.nib === 'broad' && doc.scales.length > 1) msg += `. Nibs needed: ${doc.scales.map((k) => +(k * s.size).toFixed(2) + ' mm').join(', ')}`;
    if (doc.strokes) msg += `, ${doc.strokes.shown === doc.strokes.total ? 'all' : doc.strokes.shown + ' of'} ${doc.strokes.total} strokes`;
    if (doc.bare) msg += '. Guidelines hidden';
    if (s.under) msg += '. Under-sheet: heading, credit and QR code left off';
    const lost = doc.fit && s.textAs !== 'none' ? doc.fit.rest : 0;
    if (lost) msg += `. ${lost} word${lost === 1 ? ' does' : 's do'} not fit, see the Text tab`;
    if (empty && !doc.ends.length) msg = `Nothing fits: each row is ${+doc.rowHeight.toFixed(1)} mm tall. Use a smaller size or larger paper.`;
    $('#summary').textContent = doc.fill ? d.name : `${d.name}, ${A.LAYOUTS[s.layout].toLowerCase()}`;
    $('#status').textContent = msg;
    $('#status').classList.toggle('warn', empty || lost > 0);
    $('#download').disabled = $('#picture').disabled = empty && !hasWords();
    write(KEY, s);
  }

  /* ---------- your own shape: read the picture here in the browser, trace its outline ---------- */
  let picture = null, job = 0; // picture = {v, w, h}, kept only until the page is closed
  const note = (text, warn) => { $('#shapeNote').textContent = text; $('#shapeNote').classList.toggle('warn', !!warn); };

  function showShape() {
    $('#shapeTools').hidden = !picture;
    $('#shapeRemove').hidden = !s.shape;
    $('#shapePick').textContent = s.shape ? 'Change picture' : 'Upload picture';
  }

  async function readPicture(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const iw = img.naturalWidth || 300, ih = img.naturalHeight || 300, k = 360 / Math.max(iw, ih);
      const w = Math.max(2, Math.round(iw * k)), h = Math.max(2, Math.round(ih * k));
      const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d', { willReadFrequently: true });
      g.imageSmoothingQuality = 'high';
      g.drawImage(img, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h).data, corners = [0, w - 1, (h - 1) * w, h * w - 1];
      const clear = corners.filter((i) => d[i * 4 + 3] < 26).length >= 3; // transparent background: use the cut-out itself
      const v = new Float32Array(w * h);
      for (let i = 0; i < v.length; i++) {
        const al = d[i * 4 + 3] / 255, lum = (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255;
        v[i] = clear ? al : (1 - lum) * al;
      }
      return { v, w, h, dark: corners.filter((i) => v[i] > 0.5).length >= 3 };
    } finally { URL.revokeObjectURL(url); }
  }

  function retrace() {
    const { v, w, h } = picture, flip = $('#shapeInvert').checked;
    const found = A.trace(flip ? v.map((n) => 1 - n) : v, w, h, 1 - $('#shapeLevel').value / 100, $('#shapeFill').checked);
    if (!found.length) { note('No shape found with these settings. Move the detail slider, or tick or untick the light shape option.', true); return false; }
    s.shape = found; s.layout = 'custom';
    note('Using ' + s.shapeName);
    render();
    return true;
  }

  async function loadShape(file) {
    if (!file) return;
    const me = ++job;
    let p;
    try { p = await readPicture(file); } catch (e) {
      if (me === job) note('This file could not be opened as a picture. Use a PNG, JPG, WebP or SVG.', true);
      return;
    }
    if (me !== job) return;
    picture = p;
    s.shapeName = file.name;
    $('#shapeInvert').checked = p.dark;
    $('#shapeLevel').value = 50;
    $('#shapeFill').checked = false;
    retrace();
    showShape();
  }

  $('#shapePick').addEventListener('click', () => $('#shapeFile').click());
  $('#shapeFile').addEventListener('change', (e) => { loadShape(e.target.files[0]); e.target.value = ''; });
  for (const id of ['#shapeLevel', '#shapeInvert', '#shapeFill']) $(id).addEventListener('input', retrace);
  function dropShape() { job++; picture = null; s.shape = null; s.shapeName = ''; if (s.layout === 'custom') s.layout = 'full'; note(''); }
  $('#shapeRemove').addEventListener('click', () => { dropShape(); render(); });
  const zone = $('#shapeBox');
  for (const t of ['dragover', 'dragleave', 'drop']) zone.addEventListener(t, (e) => {
    e.preventDefault();
    zone.classList.toggle('over', t === 'dragover');
    if (t === 'drop') loadShape(e.dataTransfer.files[0]);
  });
  if (s.shape) note('Using ' + s.shapeName);
  $('#helpOpen').addEventListener('click', () => $('#help').showModal());

  const openGroup = () => { $('#layouts-' + A.groupOf(s.layout)).closest('details').open = true; };

  // form -> settings; out-of-range numbers are ignored until valid
  form.addEventListener('input', (e) => {
    const el = e.target, n = el.name;
    if (!n) return;
    if (el.type === 'number' && (el.value === '' || el.validity.rangeUnderflow || el.validity.rangeOverflow)) return;
    const v = el.type === 'checkbox' ? el.checked : el.type === 'number' || el.type === 'range' ? +el.value : n === 'landscape' ? el.value === 'true' : el.value;
    if (n.startsWith('zone')) s.zones[+n[4]] = v; else s[n] = v;
    render();
  });
  form.addEventListener('change', (e) => { if (e.target.type === 'number') { e.target.blur(); sync(); } });
  form.addEventListener('submit', (e) => e.preventDefault());
  $('#reset').addEventListener('click', () => { dropShape(); s = defaults(); sync(); openGroup(); });
  $('#download').addEventListener('click', () => {
    give(new Blob([A.toPDF(A.build(s))], { type: 'application/pdf' }), `likhari-${s.sheet}-${s.paper}${s.under ? '-undersheet' : hasWords() && s.textAs === 'ink' ? '-piece' : ''}.pdf`.toLowerCase());
  });
  /* ---------- save as a picture ---------- */
  const hasWords = () => !!(s.text + s.pieceTitle + s.pieceBy).trim();
  const PICTURES = { square: ['Square', 1080, 1080], portrait: ['Portrait', 1080, 1350], story: ['Story', 1080, 1920], page: ['Page shape'] };
  let shot = 'portrait', shotJob = 0, shotBlob = null;
  for (const [id, [name, w, h]] of Object.entries(PICTURES)) make('#shotShapes', id, w ? `${name} <small>${w} × ${h}</small>` : name, () => { shot = id; drawShot(); });
  async function drawShot() {
    const me = ++shotJob, page = A.pageSize(s), k = 2400 / Math.max(page.w, page.h);
    const [, w, h] = shot === 'page' ? [0, Math.round(page.w * k), Math.round(page.h * k)] : PICTURES[shot];
    const paper = $('#shotPaper').value, pic = A.toPicture(s, { w, h, credit: $('#shotCredit').checked });
    press('#shotShapes', shot);
    $('#shotSave').disabled = $('#shotShare').disabled = true;
    const url = URL.createObjectURL(new Blob([pic.svg], { type: 'image/svg+xml' }));
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d');
      g.fillStyle = paper; g.fillRect(0, 0, w, h);
      g.drawImage(img, 0, 0, w, h);
      const blob = await new Promise((res) => c.toBlob(res, 'image/png'));
      if (me !== shotJob) return;
      if (!blob) throw new Error('no picture');
      shotBlob = blob;
      URL.revokeObjectURL($('#shotView').src);
      $('#shotView').src = URL.createObjectURL(blob);
      $('#shotNote').textContent = pic.empty ? 'There are no words or border yet, so this shows the guideline sheet.' : '';
      $('#shotSave').disabled = $('#shotShare').disabled = false;
      const file = new File([blob], 'likhari.png', { type: 'image/png' });
      $('#shotShare').hidden = !(navigator.canShare && navigator.canShare({ files: [file] }));
    } catch (e) { if (me === shotJob) $('#shotNote').textContent = 'This browser could not make the picture.'; }
    finally { URL.revokeObjectURL(url); }
  }
  $('#picture').addEventListener('click', () => { $('#shot').showModal(); drawShot(); });
  for (const id of ['#shotPaper', '#shotCredit']) $(id).addEventListener('input', drawShot);
  $('#shotSave').addEventListener('click', () => give(shotBlob, `likhari-${s.sheet}-${shot}.png`));
  $('#shotShare').addEventListener('click', () => { navigator.share({ files: [new File([shotBlob], `likhari-${s.sheet}.png`, { type: 'image/png' })] }).catch(() => {}); });

  /* ---------- tabs and zoom ---------- */
  const tabs = [...document.querySelectorAll('[role=tab]')];
  function openTab(tab, focus) {
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    }
    $('.panels').scrollTop = 0;
    if (focus) tab.focus();
  }
  for (const [i, t] of tabs.entries()) {
    t.addEventListener('click', () => openTab(t));
    t.addEventListener('keydown', (e) => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      openTab(tabs[(to + tabs.length) % tabs.length], true);
    });
  }
  openTab(tabs[0]);
  for (const [id, on] of [['#zoomFit', false], ['#zoomIn', true]]) $(id).addEventListener('click', () => {
    $('#preview').classList.toggle('zoomed', on);
    $('#zoomFit').setAttribute('aria-pressed', String(!on));
    $('#zoomIn').setAttribute('aria-pressed', String(on));
  });

  listSheets();
  // Bring back your own font first, so a page that uses it does not start in the wrong one.
  store('readonly', (b) => b.get('own')).then((f) => { if (f) { OWN.name = f.name; return startFont('own', f.data); } }, () => {})
    .then(() => { if (!fontState.has('own')) fontState.set('own', 'failed'); sync(); });
  sync();
  openGroup();
})();
