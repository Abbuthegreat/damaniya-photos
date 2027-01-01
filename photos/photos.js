'use strict';
// Damaniya Photos — the photo & video app (loaded after app.js, which gives sign-in, the PC address, api(), h(), modal()…).
// Sections: Photos (everything, memories), Albums (anyone can make them), People (faces), Places (cities from GPS),
// Members (uploads per account) and Search (words, places, people, albums, dates and smart "what's in the photo").
(function () {
  if (!PHOTOS) return;
  document.title = 'Damaniya Photos';

  // ---------------------------------------------------------------- state
  const G = {
    items: [], byId: new Map(), users: [], places: [], favs: new Set(), albums: [], people: [], status: null, tag: '', loaded: false,
    sel: new Set(), selCtx: null, zoom: Math.min(3, Math.max(0, +(lsGet('dcp-zoom') || 1))), route: { tab: 'photos' }, grid: null, filter: 'all',
  };
  const ICONS = {
    photos: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>',
    albums: '<rect x="3" y="6" width="14" height="14" rx="2.5"/><path d="M7 3h11a3 3 0 0 1 3 3v11"/>',
    people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17.5" cy="9" r="2.5"/><path d="M16.5 14.6A5 5 0 0 1 21.5 20"/>',
    places: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    members: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    back: '<path d="M15 5l-7 7 7 7"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
    heart: '<path d="M12 20s-7.5-4.6-9.2-9.3A5 5 0 0 1 12 7.2a5 5 0 0 1 9.2 3.5C19.5 15.4 12 20 12 20z"/>',
    share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>',
    logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4"/>',
    upload: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    more: '<circle cx="12" cy="5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="19" r="1.3" fill="currentColor"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/>', move: '<path d="M3 12h13M11 6l6 6-6 6M21 5v14"/>', trash: '<path d="M5 7h14M10 11v6M14 11v6M7 7l1 13h8l1-13M9 7V4h6v3"/>',
    slideshow: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M10 9l5 3-5 3z" fill="currentColor"/>', grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    notme: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 9l5 5M21 9l-5 5"/>', folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/>', cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>', text: '<path d="M5 6h14M12 6v13M8 19h8"/>', cloud: '<path d="M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19.5 11 3.5 3.5 0 0 1 18 18z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>', video: '<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="M16 10l5-3v10l-5-3"/>',
  };
  const ic = (n, cls) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ic ' + (cls || '')); s.setAttribute('aria-hidden', 'true'); s.innerHTML = ICONS[n] || ''; return s; };
  const num = n => Number(n).toLocaleString();
  const hue = s => { let x = 0; for (const c of String(s)) x = (x * 31 + c.charCodeAt(0)) % 360; return x; };
  const avatar = (name, cls) => h('span', { class: 'pav ' + (cls || ''), style: `background:hsl(${hue(name)} 52% 44%)` }, (String(name || '?')[0] || '?').toUpperCase());
  const plural = (n, a, b) => num(n) + ' ' + (n === 1 ? a : b);
  const countLine = list => { const v = list.filter(x => x.v).length; return [list.length - v ? plural(list.length - v, 'photo', 'photos') : '', v ? plural(v, 'video', 'videos') : ''].filter(Boolean).join(' · ') || 'Empty'; };
  const placeName = i => { const p = G.places[i]; return p ? (p[0] || p[1] || p[2]) : ''; };
  const placeFull = i => { const p = G.places[i]; return p ? [p[0], p[1], p[2]].filter((x, k, a) => x && a.indexOf(x) === k).join(', ') : ''; };
  const dur = s => s >= 3600 ? Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const dayKey = t => { const d = new Date(t); return d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate(); };
  const monKey = t => { const d = new Date(t); return d.getFullYear() * 100 + d.getMonth(); };
  function dayLabel(t) {
    const n = new Date(), y = new Date(n); y.setDate(n.getDate() - 1); const k = dayKey(t);
    if (k === dayKey(n)) return 'Today'; if (k === dayKey(y)) return 'Yesterday';
    const d = new Date(t); return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', ...(d.getFullYear() !== n.getFullYear() ? { year: 'numeric' } : {}) });
  }
  const monLabel = t => new Date(t).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const canChange = a => a && (a.owner === S.user.name || S.user.role === 'admin' || a.open);

  // ---------------------------------------------------------------- small storage on the phone (instant start)
  const idb = (() => {
    let dbp = null;
    const open = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open('dc-photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
    return {
      get: async k => { try { const db = await open(); return await new Promise(res => { const t = db.transaction('kv').objectStore('kv').get(k); t.onsuccess = () => res(t.result || null); t.onerror = () => res(null); }); } catch { return null; } },
      set: async (k, v) => { try { const db = await open(); db.transaction('kv', 'readwrite').objectStore('kv').put(v, k); } catch { /* private mode */ } },
    };
  })();
  async function raw(method, url, body) {
    const go1 = () => fetch(apiUrl(url), { method, headers: Object.assign({ 'X-Requested-With': 'cloud' }, authHeaders(), body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined });
    let r; try { r = await go1(); } catch { await api('GET', '/api/p/status'); r = await go1(); }   // api() finds the PC's new address if it changed
    if (r.status === 401) { lsDel('dc-token'); S.user = null; render(); throw new Error('Signed out'); }
    if (!r.ok) throw new Error('Request failed (' + r.status + ')');
    return r;
  }
  function applyLib(j) {
    G.users = j.users; G.places = j.places; G.favs = new Set(j.favs || []); G.status = j.status; G.tag = j.tag || '';
    G.items = j.items.map((a, i) => ({ id: a[0], p: a[1], v: a[2] === 1, t: a[3] * 1000, by: a[4] >= 0 ? j.users[a[4]] : null, pl: a[5], c: a[6], dur: a[7], w: a[8], h: a[9], at: a[10] * 1000, th: a[11], i }));
    G.byId = new Map(G.items.map(x => [x.id, x]));
    G.loaded = true;
  }
  async function loadLibrary() {
    const key = 'lib:' + S.user.name;
    if (!G.loaded) { const c = await idb.get(key); if (c && c.items) applyLib(c); }
    const r = await (await raw('GET', '/api/p/library' + (G.tag ? '?have=' + encodeURIComponent(G.tag) : ''))).json();
    if (r.same) { if (r.status) G.status = r.status; return false; }
    applyLib(r); idb.set(key, r); return true;
  }
  async function loadSide() {
    const [a, p] = await Promise.all([api('GET', '/api/p/albums').catch(() => null), api('GET', '/api/p/people').catch(() => null)]);
    if (a) G.albums = a.albums; if (p) G.people = p.people;
    idb.set('side:' + S.user.name, { albums: G.albums, people: G.people });
  }

  // ---------------------------------------------------------------- thumbnails: many per request, kept on the phone
  const TH = { mem: new Map(), want: new Map(), queue: [], busy: 0, cache: undefined, t: 0 };
  const TKEY = k => location.origin + '/__dcp-thumb/' + k;
  async function thumbCache() { if (TH.cache === undefined) { try { TH.cache = await caches.open('dcp-thumbs-1'); } catch { TH.cache = null; } } return TH.cache; }
  // img: <img> to fill; k: item id, or 'f:'+faceId
  function thumb(img, k) {
    img.dataset.k = k;
    const u = TH.mem.get(k); if (u) { if (img.src !== u) img.src = u; return; }
    img.removeAttribute('src');
    const it = k.startsWith('f:') ? null : G.byId.get(k);
    if (it && !it.th) { img.src = mediaUrl('/api/thumb?path=' + encodeURIComponent(it.p)); return; }   // not made yet: the old way
    let s = TH.want.get(k); if (!s) { TH.want.set(k, s = new Set()); TH.queue.push(k); } s.add(img);
    if (!TH.t) TH.t = requestAnimationFrame(() => { TH.t = 0; pumpThumbs(); });
  }
  function prioritize(keys) { const s = new Set(keys); TH.queue = keys.filter(k => TH.want.has(k)).concat(TH.queue.filter(k => !s.has(k))); }
  function pumpThumbs() {
    while (TH.busy < 3 && TH.queue.length) {
      const batch = [];
      while (TH.queue.length && batch.length < 60) {
        const k = TH.queue.shift(), s = TH.want.get(k);
        if (!s) continue;
        for (const el of s) if (!el.isConnected || el.dataset.k !== k) s.delete(el);
        if (!s.size) { TH.want.delete(k); continue; }
        batch.push(k);
      }
      if (!batch.length) break;
      TH.busy++;
      loadBatch(batch).catch(() => {}).finally(() => { TH.busy--; pumpThumbs(); });
    }
  }
  async function loadBatch(keys) {
    const cache = await thumbCache(), miss = [];
    if (cache) await Promise.all(keys.map(async k => { const r = await cache.match(TKEY(k)).catch(() => null); if (r) deliver(k, await r.blob()); else miss.push(k); }));
    else miss.push(...keys);
    if (!miss.length) return;
    const f = miss.filter(k => !k.startsWith('f:')), fc = miss.filter(k => k.startsWith('f:'));
    try {
      const r = await raw('POST', '/api/p/thumbs', { f, faces: fc.map(k => k.slice(2)) });
      const buf = new Uint8Array(await r.arrayBuffer()); let o = 0;
      for (const k of [...f, ...fc]) {
        const n = ((buf[o] << 24) | (buf[o + 1] << 16) | (buf[o + 2] << 8) | buf[o + 3]) >>> 0; o += 4;
        if (n) { const b = new Blob([buf.slice(o, o + n)], { type: 'image/webp' }); if (cache) cache.put(TKEY(k), new Response(b, { headers: { 'Content-Type': 'image/webp' } })).catch(() => {}); deliver(k, b); }
        else deliver(k, null);
        o += n;
      }
    } catch { for (const k of miss) deliver(k, null); }
  }
  function deliver(k, blob) {
    let u = '';
    if (blob) u = URL.createObjectURL(blob);
    else if (!k.startsWith('f:')) { const it = G.byId.get(k); if (it) u = mediaUrl('/api/thumb?path=' + encodeURIComponent(it.p)); }
    if (u) { TH.mem.set(k, u); if (TH.mem.size > 4000) { const [ok, ou] = TH.mem.entries().next().value; TH.mem.delete(ok); if (ou.startsWith('blob:')) URL.revokeObjectURL(ou); } }
    const s = TH.want.get(k); TH.want.delete(k);
    if (s && u) for (const el of s) if (el.isConnected && el.dataset.k === k) el.src = u;
  }
  const faceImg = (faceId, cls) => { const i = h('img', { class: cls || 'pface', alt: '', draggable: false }); if (faceId) thumb(i, 'f:' + faceId); return i; };

  // ---------------------------------------------------------------- the fast photo grid (only what is on screen is drawn)
  const GAP = 2, ZOOM_PX = [[190, 260], [118, 170], [84, 122], [58, 86]];   // [phone, computer] tile size per zoom level
  function makeGrid(list, opt) {
    opt = opt || {};
    const wrap = h('div', { class: 'pg' });
    const st = { rows: [], cols: 3, size: 100, top: 0, nodes: new Map(), H: 0 };
    const group = opt.group === undefined ? (G.zoom >= 3 ? 'month' : 'day') : opt.group;
    function layout() {
      const W = wrap.clientWidth || document.documentElement.clientWidth;
      const want = ZOOM_PX[G.zoom][innerWidth >= 900 ? 1 : 0];
      st.cols = Math.max(2, Math.round((W + GAP) / (want + GAP)));
      st.size = (W - GAP * (st.cols - 1)) / st.cols;
      st.rows = []; let y = 0;
      const push = (from, to) => { for (let i = from; i < to; i += st.cols) { st.rows.push({ y, h: st.size, a: i, b: Math.min(to, i + st.cols) }); y += st.size + GAP; } };
      if (!group) push(0, list.length);
      else {
        let i = 0;
        while (i < list.length) {
          const key = group === 'month' ? monKey(list[i].t) : dayKey(list[i].t);
          let j = i; while (j < list.length && (group === 'month' ? monKey(list[j].t) : dayKey(list[j].t)) === key) j++;
          const newMonth = group === 'day' && (i === 0 || monKey(list[i - 1].t) !== monKey(list[i].t));
          const hh = newMonth ? 74 : 46;
          st.rows.push({ y, h: hh, head: true, a: i, b: j, label: group === 'month' ? monLabel(list[i].t) : dayLabel(list[i].t), mon: newMonth ? monLabel(list[i].t) : '', t: list[i].t });
          y += hh; push(i, j); y += 4; i = j;
        }
      }
      st.H = Math.max(0, y);
      wrap.style.height = st.H + 'px';
      for (const n of st.nodes.values()) n.remove(); st.nodes.clear();
      measure(); draw();
    }
    function measure() { st.top = wrap.getBoundingClientRect().top + scrollY; }
    function rowEl(r, idx) {
      if (r.head) {
        const all = list.slice(r.a, r.b);
        const chk = h('button', { class: 'pg-hchk', 'aria-label': 'Select this day', onclick: e => { e.stopPropagation(); const on = !all.every(x => G.sel.has(x.id)); for (const x of all) on ? G.sel.add(x.id) : G.sel.delete(x.id); selChanged(); } }, ic('check'));
        return h('div', { class: 'pg-h' + (r.mon ? ' mon' : ''), style: `top:${r.y}px;height:${r.h}px` }, r.mon ? h('div', { class: 'pg-mon' }, r.mon) : null, h('div', { class: 'pg-day' }, chk, h('span', {}, r.label), opt.placeOf !== false ? dayPlace(all) : null));
      }
      const row = h('div', { class: 'pg-r', style: `top:${r.y}px;height:${r.h}px;grid-template-columns:repeat(${st.cols},1fr)`, 'data-r': idx });
      for (let i = r.a; i < r.b; i++) row.append(tile(list[i], i));
      return row;
    }
    function dayPlace(all) { const c = new Map(); for (const x of all) if (x.pl >= 0) c.set(x.pl, (c.get(x.pl) || 0) + 1); if (!c.size) return null; const top = [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => placeName(x[0])).filter(Boolean); return top.length ? h('small', {}, ' · ' + top.join(', ')) : null; }
    function tile(it, i) {
      const img = h('img', { alt: '', draggable: false, decoding: 'async' });
      const t = h('div', { class: 'pt' + (G.sel.has(it.id) ? ' sel' : ''), 'data-i': i, style: it.c >= 0 ? `background:#${it.c.toString(16).padStart(6, '0')}` : '' }, img,
        it.v ? h('span', { class: 'pt-v' }, ic('play'), it.dur ? dur(it.dur) : '') : null,
        G.favs.has(it.id) ? h('span', { class: 'pt-f' }, ic('heart')) : null,
        h('span', { class: 'pt-c' }, ic('check')));
      img.onload = () => t.classList.add('ok');
      thumb(img, it.id);
      return t;
    }
    let raf = 0;
    function draw() {
      raf = 0;
      if (!wrap.isConnected) return;
      const y0 = scrollY - st.top - innerHeight * 0.8, y1 = scrollY - st.top + innerHeight * 1.8;
      let lo = 0, hi = st.rows.length - 1;
      while (lo < hi) { const m = (lo + hi) >> 1; if (st.rows[m].y + st.rows[m].h < y0) lo = m + 1; else hi = m; }
      const keep = new Set(), vis = [];
      for (let i = lo; i < st.rows.length && st.rows[i].y <= y1; i++) {
        keep.add(i);
        if (!st.nodes.has(i)) { const el = rowEl(st.rows[i], i); st.nodes.set(i, el); wrap.append(el); }
        const r = st.rows[i]; if (!r.head && r.y + r.h > scrollY - st.top - 50 && r.y < scrollY - st.top + innerHeight + 50) for (let k = r.a; k < r.b; k++) vis.push(list[k].id);
      }
      for (const [i, el] of st.nodes) if (!keep.has(i) && i !== st.pin) { el.remove(); st.nodes.delete(i); }   // (the row under the finger stays, or the phone loses the touch)
      prioritize(vis);
      if (opt.onScroll) opt.onScroll(st);
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(draw); };
    // taps, long-press to select, shift-click ranges
    let press = null, last = -1;
    wrap.addEventListener('pointerdown', e => {
      const t = e.target.closest('.pt'); if (!t || e.button > 0) return;
      const i = +t.dataset.i;
      const rowEl0 = t.closest('.pg-r'); st.pin = rowEl0 ? +rowEl0.dataset.r : -1;
      press = { i, x: e.clientX, y: e.clientY, long: false, timer: setTimeout(() => { if (!press) return; press.long = true; if (navigator.vibrate) navigator.vibrate(15); startDrag(i, press.x, press.y); }, 480) };
    });
    const cancel = e => { if (press && (!e || Math.hypot(e.clientX - press.x, e.clientY - press.y) > 12)) { clearTimeout(press.timer); if (!press.long) press = null; } };
    wrap.addEventListener('pointermove', e => { if (drag && e.pointerType === 'mouse') { moveDrag(e.clientX, e.clientY); return; } cancel(e); });
    addEventListener('pointerup', e => { if (e.pointerType === 'mouse') endDrag(); }); wrap.addEventListener('pointercancel', () => { if (press) clearTimeout(press.timer); press = null; });
    wrap.addEventListener('click', e => {
      const t = e.target.closest('.pt'); if (!t) return;
      const i = +t.dataset.i;
      if (press) { clearTimeout(press.timer); const wasLong = press.long; press = null; if (wasLong) return; }
      if (e.shiftKey && last >= 0 && G.sel.size) { const [a, b] = [Math.min(last, i), Math.max(last, i)]; for (let k = a; k <= b; k++) G.sel.add(list[k].id); selChanged(); return; }
      if (G.sel.size || e.target.closest('.pt-c') || e.ctrlKey || e.metaKey) { toggle(i); return; }
      openViewer(list, i, opt.ctx);
    });
    wrap.addEventListener('contextmenu', e => { if (e.target.closest('.pt')) e.preventDefault(); });
    // long-press, then slide: select (or unselect) everything from the first photo to the one under the finger, like a phone gallery
    let drag = null;
    function startDrag(i, x, y) {
      const base = new Set(G.sel);
      toggle(i);
      drag = { anchor: i, add: G.sel.has(list[i].id), base, cur: i, x, y, v: 0, raf: 0 };
      document.body.classList.add('dragsel');
    }
    function tileAt(x, y) {
      // the finger may be over the top bar / bottom bar (while scrolling) or over a day heading: look just inside the photos
      const top = (topEl ? topEl.getBoundingClientRect().bottom : 0) + 6, nav = document.querySelector('.pnav'), bot = (nav && nav.offsetParent ? nav.getBoundingClientRect().top : innerHeight) - 6;
      const wr = wrap.getBoundingClientRect(), cx = Math.min(Math.max(x, wr.left + 4), wr.right - 4), cy = Math.min(Math.max(y, top), bot);
      for (const dy of [0, -24, 24, -48, 48]) {
        const el = document.elementFromPoint(cx, cy + dy); const t = el && el.closest && el.closest('.pt');
        if (t && wrap.contains(t)) return +t.dataset.i;
      }
      return -1;
    }
    function applyDrag(j) {
      if (j < 0 || j === drag.cur) return;
      drag.cur = j;
      const a = Math.min(drag.anchor, j), b = Math.max(drag.anchor, j);
      G.sel.clear(); for (const id of drag.base) G.sel.add(id);
      for (let k = a; k <= b; k++) drag.add ? G.sel.add(list[k].id) : G.sel.delete(list[k].id);
      last = j; G.selCtx = opt.ctx || null; selChanged();
    }
    function moveDrag(x, y) {
      if (!drag) return;
      drag.x = x; drag.y = y;
      applyDrag(tileAt(x, y));
      // near the top or bottom edge: keep scrolling (faster the closer the finger is to the edge)
      const topZone = (topEl ? topEl.getBoundingClientRect().bottom : 60) + 50, botZone = innerHeight - ((document.querySelector('.pnav') || {}).offsetHeight || 0) - 60;
      drag.v = y < topZone ? -Math.min(28, (topZone - y) / 2 + 4) : y > botZone ? Math.min(28, (y - botZone) / 2 + 4) : 0;
      if (drag.v && !drag.raf) { const step = () => { if (!drag || !drag.v) { if (drag) drag.raf = 0; return; } scrollBy(0, drag.v); applyDrag(tileAt(drag.x, drag.y)); drag.raf = requestAnimationFrame(step); }; drag.raf = requestAnimationFrame(step); }
    }
    function endDrag() { st.pin = -1; if (!drag) return; cancelAnimationFrame(drag.raf); drag = null; document.body.classList.remove('dragsel'); }
    // on phones the page must not scroll while sliding to select
    wrap.addEventListener('touchmove', e => { if (!drag || e.touches.length !== 1) return; e.preventDefault(); moveDrag(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
    wrap.addEventListener('touchend', () => endDrag()); wrap.addEventListener('touchcancel', () => endDrag());
    addEventListener('touchend', () => endDrag(), { passive: true });
    function toggle(i) { last = i; const id = list[i].id; G.sel.has(id) ? G.sel.delete(id) : G.sel.add(id); G.selCtx = opt.ctx || null; selChanged(); }
    // pinch with two fingers: bigger / smaller tiles
    let pinch = null;
    wrap.addEventListener('touchstart', e => { if (e.touches.length === 2) pinch = { d: Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY), done: false }; }, { passive: true });
    wrap.addEventListener('touchmove', e => {
      if (!pinch || pinch.done || e.touches.length !== 2) return;
      const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY), r = d / pinch.d;
      if (r > 1.3 && G.zoom > 0) { pinch.done = true; setZoom(G.zoom - 1); } else if (r < 0.75 && G.zoom < 3) { pinch.done = true; setZoom(G.zoom + 1); }
    }, { passive: true });
    wrap.addEventListener('touchend', () => { pinch = null; }, { passive: true });
    const api2 = {
      el: wrap, list, st,
      mount() { addEventListener('scroll', onScroll, { passive: true }); requestAnimationFrame(layout); },
      destroy() { removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); },
      relayout() { const anchor = firstVisible(); layout(); if (anchor >= 0) scrollToIndex(anchor, true); },
      refreshSel() { for (const el of wrap.querySelectorAll('.pt')) el.classList.toggle('sel', G.sel.has(list[+el.dataset.i].id)); },
      redraw() { for (const n of st.nodes.values()) n.remove(); st.nodes.clear(); draw(); },
      scrollToIndex, firstVisible, measure,
      headAt(y) { let best = null; for (const r of st.rows) { if (r.y > y) break; if (r.head) best = r; } return best; },
    };
    function firstVisible() { const y = scrollY - st.top; for (const r of st.rows) if (!r.head && r.y + r.h > y) return r.a; return -1; }
    function scrollToIndex(i, instant) { const r = st.rows.find(x => !x.head && i >= x.a && i < x.b); if (r) window.scrollTo({ top: st.top + r.y - 120, behavior: instant ? 'instant' : 'smooth' }); }
    return api2;
  }
  function setZoom(z) {
    G.zoom = Math.max(0, Math.min(3, z)); lsSet('dcp-zoom', String(G.zoom));
    if (G.grid) { const anchor = G.grid.firstVisible(); renderView(true); if (anchor >= 0 && G.grid) setTimeout(() => G.grid.scrollToIndex(anchor, true), 30); }
  }

  // ---------------------------------------------------------------- date scrubber (drag on the right edge to jump through years)
  function scrubber(grid) {
    const label = h('div', { class: 'scr-l' }), knob = h('div', { class: 'scr-k' }, ic('more')), el = h('div', { class: 'scr' }, label, knob);
    let hideT = 0, drag = false;
    const show = () => { el.classList.add('on'); clearTimeout(hideT); hideT = setTimeout(() => { if (!drag) el.classList.remove('on'); }, 1400); };
    const pos = () => { const max = document.documentElement.scrollHeight - innerHeight; return max > 0 ? scrollY / max : 0; };
    const sync = () => {
      const p = pos(), top = 70 + p * (innerHeight - 160); knob.style.top = top + 'px'; label.style.top = top + 'px';
      const r = grid.headAt(scrollY - grid.st.top + 130); label.textContent = r ? new Date(r.t).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) : '';
    };
    const onS = () => { if (grid.st.H < innerHeight * 3) return; sync(); show(); };
    addEventListener('scroll', onS, { passive: true });
    knob.addEventListener('pointerdown', e => {
      drag = true; el.classList.add('drag'); knob.setPointerCapture(e.pointerId); e.preventDefault();
      const move = ev => { const p = Math.max(0, Math.min(1, (ev.clientY - 70) / (innerHeight - 160))); window.scrollTo({ top: p * (document.documentElement.scrollHeight - innerHeight), behavior: 'instant' }); sync(); };
      const up = () => { drag = false; el.classList.remove('drag'); knob.removeEventListener('pointermove', move); knob.removeEventListener('pointerup', up); show(); };
      knob.addEventListener('pointermove', move); knob.addEventListener('pointerup', up);
    });
    el._off = () => removeEventListener('scroll', onS);
    return el;
  }

  // ---------------------------------------------------------------- page frame: top bar, bottom tabs, selection bar
  const TABS = [['photos', 'Photos'], ['albums', 'Albums'], ['people', 'People'], ['places', 'Places'], ['members', 'Members']];
  let main = null, topEl = null, selBar = null, cleanup = [];
  const mainSet = (...k) => main.replaceChildren(...k.flat().filter(Boolean)), mainAdd = (...k) => main.append(...k.flat().filter(Boolean));
  function shell() {
    if (document.querySelector('.pshell')) return;
    topEl = h('header', { class: 'ptop' });
    main = h('main', { class: 'pmain' });
    selBar = h('div', { class: 'psel' });
    const nav = h('nav', { class: 'pnav' }, TABS.map(([k, label]) => h('a', { href: '#' + k, class: 'pnav-i', 'data-tab': k }, ic(k), h('span', {}, label))));
    $app.replaceChildren(h('div', { class: 'pshell' }, topEl, selBar, main, nav));
  }
  function topBar(opts) {
    // opts: {title, back, actions:[el], sub}
    if (opts && opts.back) {
      topEl.replaceChildren(h('div', { class: 'ptop-in' },
        h('button', { class: 'pib', 'aria-label': 'Back', onclick: () => { if (history.length > 1 && G.cameFromTab) history.back(); else location.hash = '#' + (opts.backTo || 'photos'); } }, ic('back')),
        h('div', { class: 'ptop-t' }, h('b', {}, opts.title || ''), opts.sub ? h('small', {}, opts.sub) : null),
        ...(opts.actions || [])));
      return;
    }
    topEl.replaceChildren(h('div', { class: 'ptop-in' },
      h('a', { class: 'pbrand', href: '#photos' }, h('img', { src: 'icons/photos-192.png', alt: '' }), h('b', {}, 'Damaniya Photos')),
      h('button', { class: 'psearch', onclick: () => { location.hash = '#search'; } }, ic('search'), h('span', {}, 'Search people, places, things…')),
      h('button', { class: 'pib pme', 'aria-label': 'Menu', onclick: accountMenu }, avatar(S.user.name), statusDot())));
  }
  function statusDot() { const s = G.status; return s && s.total && (s.thumbs < s.total || (s.ai && s.smart < s.total)) ? h('span', { class: 'pdot', title: 'Still learning your photos' }) : null; }
  function setTab(tab) { for (const a of document.querySelectorAll('.pnav-i')) a.classList.toggle('on', a.dataset.tab === tab); }
  function selChanged() {
    if (G.grid) G.grid.refreshSel();
    document.body.classList.toggle('selecting', G.sel.size > 0);
    if (!G.sel.size) { selBar.replaceChildren(); selBar.classList.remove('on'); G.selCtx = null; return; }
    const ctx = G.selCtx || {};
    const ids = () => [...G.sel];
    const act = (icon, label, fn, cls) => h('button', { class: 'psel-b ' + (cls || ''), title: label, onclick: fn }, ic(icon), h('span', {}, label));
    const allFav = ids().every(id => G.favs.has(id));
    const acts = [
      act('plus', 'Add to album', async () => { const a = await pickAlbum('Add ' + plural(G.sel.size, 'item', 'items') + ' to…'); if (!a) return; await addToAlbum(a, ids()); clearSel(); }),
      ctx.type === 'album' && canChange(G.albums.find(x => x.id === ctx.id)) ? act('move', 'Move to album', async () => { const a = await pickAlbum('Move to…', ctx.id); if (!a) return; await api('POST', '/api/p/albums/move', { from: ctx.id, to: a, f: ids() }); toast('Moved to ' + (G.albums.find(x => x.id === a) || {}).name); clearSel(); await loadSide(); renderView(true); }) : null,
      ctx.type === 'album' && canChange(G.albums.find(x => x.id === ctx.id)) ? act('trash', 'Remove from album', async () => { await api('POST', '/api/p/albums/remove', { id: ctx.id, f: ids() }); toast('Removed from the album (the files are not deleted)'); clearSel(); await loadSide(); renderView(true); }) : null,
      ctx.type === 'person' ? act('notme', 'Not this person', async () => { await api('POST', '/api/p/people/remove', { id: ctx.id, f: ids() }); toast('Removed from this person'); clearSel(); await loadSide(); renderView(true); }) : null,
      act('heart', allFav ? 'Unfavourite' : 'Favourite', async () => { await setFav(ids(), !allFav); clearSel(); }, allFav ? 'on' : ''),
      act('share', 'Share', () => shareItems(ids().map(id => G.byId.get(id)).filter(Boolean))),
      act('download', 'Download', () => downloadItems(ids().map(id => G.byId.get(id)).filter(Boolean))),
    ].filter(Boolean);
    selBar.replaceChildren(h('div', { class: 'psel-in' }, h('button', { class: 'pib', 'aria-label': 'Cancel', onclick: clearSel }, ic('close')), h('b', { class: 'psel-n' }, plural(G.sel.size, 'selected', 'selected')), h('div', { class: 'psel-acts' }, acts)));
    selBar.classList.add('on');
  }
  function clearSel() { G.sel.clear(); selChanged(); }

  // ---------------------------------------------------------------- routes
  function parse(hash) {
    const s = String(hash || '').replace(/^#!?\/?/, '');
    if (/^owner=/.test(s)) { const m = /owner=([^&]*)/.exec(s); try { return { tab: 'members', id: decodeURIComponent(m[1]) }; } catch { return { tab: 'members' }; } }   // old links
    const [a, ...rest] = s.split('/'); let b = rest.join('/'); try { b = decodeURIComponent(b); } catch { /* keep */ }
    if (['albums', 'people', 'places', 'members', 'search'].includes(a)) return { tab: a, id: b || '' };
    if (a === 'album' || a === 'person' || a === 'place' || a === 'member') return { tab: a + (a === 'person' ? '' : 's'), id: b, detail: true, kind: a };
    return { tab: 'photos', id: b || '', filter: ['videos', 'favourites', 'recent', 'photos'].includes(b) ? b : 'all' };
  }
  async function route(hash) {
    if (S.user) setTimeout(photosStartup, 1500);
    closeViewer(true);
    document.querySelectorAll('.modal,.psheet-bg').forEach(e => e.remove());
    const r = parse(hash); if (r.kind === 'person') r.tab = 'people';
    const sameTab = G.route && G.route.tab === r.tab;
    G.cameFromTab = !!(G.route && !G.route.detail && r.detail);
    G.route = r;
    shell(); setTab(r.tab);
    if (!G.loaded) { mainSet(h('div', { class: 'pload' }, h('div', { class: 'spin' }), 'Opening your photos…')); topBar(); }
    try {
      if (!G.loaded) { const side = await idb.get('side:' + S.user.name); if (side) { G.albums = side.albums || []; G.people = side.people || []; } }
      const first = !G.loaded;
      const p = Promise.all([loadLibrary(), loadSide()]);
      if (first && !G.loaded) await p; else p.then(([changed]) => { if (changed && G.route === r) renderView(true); else if (G.route === r) renderSideOnly(); }).catch(() => {});
    } catch (e) { if (!G.loaded) { mainSet(h('div', { class: 'pempty' }, h('p', {}, e.message), h('button', { class: 'btn primary', onclick: () => route(location.hash) }, 'Try again'))); return; } }
    if (!sameTab || r.detail) scrollTo(0, 0);
    G.sel.clear(); selChanged();
    renderView();
  }
  function renderSideOnly() { if (['albums', 'people'].includes(G.route.tab) && !G.route.detail) renderView(true); }
  function renderView(keepScroll) {
    const y = scrollY;
    for (const f of cleanup) { try { f(); } catch { /* ignore */ } } cleanup = [];
    if (G.grid) { G.grid.destroy(); G.grid = null; }
    const r = G.route;
    if (r.tab === 'photos') viewPhotos(r);
    else if (r.tab === 'albums') r.detail ? viewAlbum(r.id) : viewAlbums();
    else if (r.tab === 'people') r.detail || r.kind === 'person' ? viewPerson(r.id) : viewPeople();
    else if (r.tab === 'places') r.detail ? viewPlace(r.id) : viewPlaces();
    else if (r.tab === 'members') r.id ? viewMember(r.id) : viewMembers();
    else if (r.tab === 'search') viewSearch(r.id);
    if (keepScroll) requestAnimationFrame(() => { window.scrollTo({ top: y, behavior: 'instant' }); if (G.grid) G.grid.measure(); });
  }
  function mountGrid(list, opt, host) {
    const g = makeGrid(list, opt); G.grid = g;
    (host || main).append(g.el); g.mount();
    if (list.length > 60 && opt.scrub !== false) { const sc = scrubber(g); mainAdd(sc); cleanup.push(() => sc._off()); }
    return g;
  }
  const emptyBox = (icon, title, text, btn) => h('div', { class: 'pempty' }, h('div', { class: 'pempty-i' }, ic(icon)), h('h3', {}, title), text ? h('p', {}, text) : null, btn || null);

  // ---------------------------------------------------------------- Photos (everything)
  function viewPhotos(r) {
    topBar();
    const f = r.filter || 'all';
    let list = G.items;
    if (f === 'videos') list = list.filter(x => x.v); else if (f === 'photos') list = list.filter(x => !x.v);
    else if (f === 'favourites') list = list.filter(x => G.favs.has(x.id));
    else if (f === 'recent') list = list.slice().sort((a, b) => b.at - a.at);
    const chip = (k, label, icon) => h('a', { class: 'pchip' + (f === k ? ' on' : ''), href: '#photos' + (k === 'all' ? '' : '/' + k) }, icon ? ic(icon) : null, label);
    const tools = h('div', { class: 'pbar' }, h('div', { class: 'pchips' }, chip('all', 'All'), chip('photos', 'Photos'), chip('videos', 'Videos', 'video'), chip('favourites', 'Favourites', 'heart'), chip('recent', 'Recently added')),
      h('button', { class: 'pib small', title: 'Bigger / smaller', onclick: zoomMenu }, ic('grid')));
    mainSet(tools);
    if (f === 'all') { const mem = memories(); if (mem) mainAdd(mem); }
    const s = G.status;
    if (s && s.total && s.thumbs < s.total) mainAdd(h('div', { class: 'pinfo' }, ic('spark'), `Preparing your library: ${num(s.thumbs)} of ${num(s.total)} photos and videos ready. Everything works meanwhile, new ones appear as they are ready.`));
    if (!list.length) { mainAdd(f === 'favourites' ? emptyBox('heart', 'No favourites yet', 'Tap ♥ on a photo to find it here quickly.') : emptyBox('photos', 'No photos or videos yet', 'Upload them in Damaniya Cloud — they show up here by themselves.')); return; }
    mainAdd(h('div', { class: 'psum' }, countLine(list)));
    mountGrid(list, { group: f === 'recent' ? null : undefined });
  }
  function memories() {
    const now = new Date(), out = new Map();
    for (const it of G.items) {
      const d = new Date(it.t); const y = now.getFullYear() - d.getFullYear();
      if (y < 1) continue;
      const a = new Date(now.getFullYear(), d.getMonth(), d.getDate()), diff = Math.abs((a - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
      if (diff > 3) continue;
      let m = out.get(y); if (!m) out.set(y, m = []); m.push(it);
    }
    if (!out.size) return null;
    const cards = [...out.entries()].sort((a, b) => a[0] - b[0]).map(([y, list]) => {
      const cover = list.find(x => !x.v) || list[0], img = h('img', { alt: '' }); thumb(img, cover.id);
      return h('button', { class: 'pmem', onclick: () => openViewer(list, 0, null, { slideshow: true }) }, img, h('span', {}, y === 1 ? '1 year ago' : y + ' years ago', h('small', {}, plural(list.length, 'memory', 'memories'))));
    });
    return h('section', { class: 'pmems' }, h('h4', {}, ic('spark'), 'On this day'), h('div', { class: 'pmems-row' }, cards));
  }
  function zoomMenu() {
    sheet('Picture size', [['Large', 0], ['Medium', 1], ['Small', 2], ['Tiny (by month)', 3]].map(([l, z]) => ({ label: l, on: G.zoom === z, run: () => setZoom(z) })));
  }

  // ---------------------------------------------------------------- Albums
  function albumCover(a, cls) {
    const img = h('img', { alt: '' }); if (a.cover) thumb(img, a.cover);
    return h('div', { class: cls || 'pal-c' }, a.cover ? img : h('div', { class: 'pal-e' }, ic('albums')));
  }
  function viewAlbums() {
    topBar();
    const mineFirst = G.albums.slice().sort((a, b) => (b.owner === S.user.name) - (a.owner === S.user.name) || b.updated - a.updated);
    const card = a => h('a', { class: 'pal', href: '#album/' + encodeURIComponent(a.id) }, albumCover(a), h('b', {}, a.name), h('small', {}, plural(a.items.length, 'item', 'items') + (a.owner !== S.user.name ? ' · ' + a.owner : '') + (a.open ? ' · shared' : '')));
    mainSet(h('div', { class: 'phead' }, h('h2', {}, 'Albums'), h('button', { class: 'btn primary small', onclick: () => newAlbum() }, ic('plus'), 'New album')),
      G.albums.length ? h('div', { class: 'pals' }, h('button', { class: 'pal new', onclick: () => newAlbum() }, h('div', { class: 'pal-c' }, h('div', { class: 'pal-e' }, ic('plus'))), h('b', {}, 'New album'), h('small', {}, 'Anyone can make one')), mineFirst.map(card))
        : emptyBox('albums', 'No albums yet', 'Make one for a trip, a wedding or a person. Albums only list photos — the files stay where they are in Damaniya Cloud.', h('button', { class: 'btn primary', onclick: () => newAlbum() }, 'New album')));
  }
  async function newAlbum(f) {
    const name = await ask('New album', 'Album name', '', 'Create'); if (!name || !name.trim()) return null;
    const r = await api('POST', '/api/p/albums/create', { name: name.trim(), f: f || [] });
    await loadSide(); toast('Album "' + name.trim() + '" created');
    if (!f) { location.hash = '#album/' + encodeURIComponent(r.id); }
    return r.id;
  }
  async function addToAlbum(id, f) {
    const r = await api('POST', '/api/p/albums/add', { id, f });
    const a = G.albums.find(x => x.id === id); toast('Added to ' + (a ? a.name : 'album') + ' · ' + plural(r.count, 'item', 'items'));
    await loadSide();
  }
  function pickAlbum(title, exclude) {
    return new Promise(res => {
      const list = G.albums.filter(a => a.id !== exclude && canChange(a));
      const rows = [{ label: 'New album', icon: 'plus', run: async () => { const name = await ask('New album', 'Album name', '', 'Create'); if (!name || !name.trim()) return res(null); const r = await api('POST', '/api/p/albums/create', { name: name.trim() }); await loadSide(); res(r.id); } },
        ...list.map(a => ({ label: a.name, sub: plural(a.items.length, 'item', 'items') + (a.owner !== S.user.name ? ' · ' + a.owner : ''), img: a.cover, run: () => res(a.id) }))];
      sheet(title, rows, () => res(null));
    });
  }
  function viewAlbum(id) {
    const a = G.albums.find(x => x.id === id);
    if (!a) { topBar({ back: true, title: 'Album', backTo: 'albums' }); mainSet(emptyBox('albums', 'This album does not exist any more', '')); return; }
    const list = a.items.map(f => G.byId.get(f)).filter(Boolean).sort((x, y) => y.t - x.t);
    const mine = a.owner === S.user.name || S.user.role === 'admin';
    const menu = () => sheet(a.name, [
      canChange(a) ? { label: 'Add photos', icon: 'plus', run: () => addPhotosMenu(a) } : null,
      list.length ? { label: 'Slideshow', icon: 'slideshow', run: () => openViewer(list, 0, { type: 'album', id }, { slideshow: true }) } : null,
      list.length ? { label: 'Download all', icon: 'download', run: () => downloadItems(list) } : null,
      mine ? { label: 'Rename', icon: 'edit', run: async () => { const n = await ask('Rename album', 'Album name', a.name, 'Save'); if (n && n.trim()) { await api('POST', '/api/p/albums/update', { id, name: n.trim() }); await loadSide(); renderView(true); } } } : null,
      mine ? { label: a.open ? 'Everyone can add photos: ON' : 'Let everyone add photos', sub: a.open ? 'Tap to allow only you' : 'Good for a family event', icon: 'people', run: async () => { await api('POST', '/api/p/albums/update', { id, open: !a.open }); await loadSide(); renderView(true); } } : null,
      mine ? { label: 'Delete album', sub: 'The photos themselves are kept', icon: 'trash', danger: true, run: async () => { if (await confirmBox('Delete "' + a.name + '"?', 'Only the album is deleted. The photos and videos stay in Damaniya Cloud and in Photos.', 'Delete album', true)) { await api('POST', '/api/p/albums/delete', { id }); await loadSide(); location.hash = '#albums'; } } } : null,
    ].filter(Boolean));
    topBar({ back: true, backTo: 'albums', title: a.name, sub: countLine(list) + ' · by ' + a.owner + (a.open ? ' · everyone can add' : ''), actions: [canChange(a) ? h('button', { class: 'pib', title: 'Add photos', onclick: () => addPhotosMenu(a) }, ic('plus')) : null, h('button', { class: 'pib', title: 'More', onclick: menu }, ic('more'))] });
    mainSet(h('div', { class: 'phero' }, albumCover(a, 'phero-c'), h('div', {}, h('h2', {}, a.name), h('p', {}, countLine(list)), h('p', { class: 'muted' }, 'Made by ' + a.owner + (a.open ? ' · everyone can add photos' : '')),
      h('div', { class: 'phero-b' }, canChange(a) ? h('button', { class: 'btn primary small', onclick: () => addPhotosMenu(a) }, ic('plus'), 'Add photos') : null, list.length ? h('button', { class: 'btn small', onclick: () => openViewer(list, 0, { type: 'album', id }, { slideshow: true }) }, ic('slideshow'), 'Slideshow') : null))));
    if (!list.length) { mainAdd(emptyBox('photos', 'This album is empty', canChange(a) ? 'Tap "Add photos" to choose some.' : '')); return; }
    mountGrid(list, { ctx: { type: 'album', id } });
  }
  // full-screen chooser: tap photos, then "Add"
  function addPhotosTo(a) {
    const have = new Set(a.items), chosen = new Set();
    const bar = h('div', { class: 'ppick-top' });
    const host = h('div', { class: 'ppick-body' });
    const ov = h('div', { class: 'ppick' }, bar, host);
    const upd = () => bar.replaceChildren(h('button', { class: 'pib', onclick: close }, ic('close')), h('b', {}, chosen.size ? plural(chosen.size, 'selected', 'selected') : 'Add to "' + a.name + '"'),
      h('button', { class: 'btn primary small', disabled: !chosen.size, onclick: async () => { await addToAlbum(a.id, [...chosen]); close(); renderView(true); } }, 'Add'));
    const list = G.items.filter(x => !have.has(x.id));
    const grid = document.createElement('div'); grid.className = 'ppick-grid';
    let shown = 0;
    const more = () => { const end = Math.min(list.length, shown + 240); for (; shown < end; shown++) { const it = list[shown], img = h('img', { alt: '' }), t = h('button', { class: 'pt ok', style: it.c >= 0 ? `background:#${it.c.toString(16).padStart(6, '0')}` : '' }, img, it.v ? h('span', { class: 'pt-v' }, ic('play')) : null, h('span', { class: 'pt-c' }, ic('check'))); thumb(img, it.id); t.onclick = () => { chosen.has(it.id) ? chosen.delete(it.id) : chosen.add(it.id); t.classList.toggle('sel', chosen.has(it.id)); upd(); }; grid.append(t); } };
    host.append(grid); more();
    host.addEventListener('scroll', () => { if (host.scrollTop + host.clientHeight > host.scrollHeight - 800) more(); }, { passive: true });
    function close() { ov.remove(); history.state && history.state.pp && history.back(); }
    document.body.append(ov); upd();
    document.body.classList.add('picking');
    const obs = new MutationObserver(() => { if (!ov.isConnected) { document.body.classList.remove('picking'); obs.disconnect(); } }); obs.observe(document.body, { childList: true });
  }

  // ---------------------------------------------------------------- upload from the phone straight into an album
  function addPhotosMenu(a) {
    if (!canEdit()) return addPhotosTo(a);   // viewers can only add photos that are already in Damaniya
    sheet('Add to "' + a.name + '"', [
      { label: 'From your phone', sub: 'Upload new photos & videos into this album', icon: 'upload', run: () => pickFromPhone(a.id) },
      { label: 'From Damaniya Photos', sub: 'Photos that are already uploaded', icon: 'photos', run: () => addPhotosTo(a) }]);
  }
  const UP_JOBS = [];   // { album, files:Set<File> }
  async function uploadFolder() {
    let fav = { top: [] }; try { fav = await api('GET', '/api/upload/folders'); } catch { /* no history */ }
    return fav.top && fav.top.length ? fav.top[0].dir : S.user.name;   // where this person usually uploads; else a folder with their name
  }
  function pickFromPhone(albumId, shared) {
    nTarget(G.upDir || S.user.name, albumId || '');   // the Android app uploads them itself (any number)
    uploadFolder().then(d => { G.upDir = d; }).catch(() => {});
    const inp = h('input', { type: 'file', multiple: true, accept: shared ? 'dc-shared/*' : 'image/*,video/*', style: 'position:fixed;left:-9999px;opacity:0' });
    document.body.append(inp);
    inp.onchange = () => { const files = realNames([...inp.files].map(f => ({ file: f, rel: f.name }))).map(x => x.file); setTimeout(() => inp.remove(), 60000); if (files.length) uploadInto(albumId, files); };
    inp.addEventListener('cancel', () => inp.remove());
    inp.click();
  }
  async function uploadInto(albumId, files) {
    const dir = await uploadFolder();
    if (albumId) UP_JOBS.push({ album: albumId, files: new Set(files) });
    const a = G.albums.find(x => x.id === albumId);
    toast('Uploading ' + plural(files.length, 'item', 'items') + (a ? ' into "' + a.name + '"' : '') + ' · saved in Damaniya Cloud › ' + (dir || 'My Drive'));
    const keep = S.path; S.path = dir; try { await uploadFiles(files.map(f => ({ file: f, rel: f.name }))); } finally { S.path = keep; }
  }
  // the Android app's own uploader has finished: put the new files into their albums
  window.dcNativeDone = async r => {
    const byAlbum = new Map();
    for (const x of r.ok || []) if (x.a) { if (!byAlbum.has(x.a)) byAlbum.set(x.a, []); const p = x.p || ((x.d ? x.d + '/' : '') + x.n), i = p.lastIndexOf('/'); byAlbum.get(x.a).push({ dir: i > 0 ? p.slice(0, i) : '', name: p.slice(i + 1), size: x.s }); }
    for (const [id, files] of byAlbum) {
      try {
        const res = await api('POST', '/api/p/albums/add-uploads', { id, files });
        const a = (G.albums || []).find(x => x.id === id);
        toast('Added ' + plural(res.added, 'item', 'items') + ' to "' + (a ? a.name : 'album') + '"' + (res.missing.length ? ' · ' + res.missing.length + ' will appear shortly' : ''));
      } catch (e) { toast(e.message); }
    }
    try { await loadLibrary(); await loadSide(); if (!V && !document.querySelector('.ppick,.psheet-bg,.modal')) renderView(true); } catch { /* later */ }
  };
  // app.js calls this when the uploads have finished: put the new files into their album
  window.dcUploadDone = async list => {
    const changed = [];
    for (const job of UP_JOBS.splice(0)) {
      const ups = list.filter(u => job.files.has(u.file) && (u.state === 'done' || u.state === 'skip'));
      if (!ups.length) continue;
      const files = ups.map(u => { const i = u.rel.lastIndexOf('/'); return { dir: [u.dir, i > 0 ? u.rel.slice(0, i) : ''].filter(Boolean).join('/'), name: u.rel.slice(i + 1), size: u.size }; });
      try {
        const r = await api('POST', '/api/p/albums/add-uploads', { id: job.album, files });
        const a = G.albums.find(x => x.id === job.album);
        toast('Added ' + plural(r.added, 'item', 'items') + ' to "' + (a ? a.name : 'album') + '"' + (r.missing.length ? ' · ' + r.missing.length + ' will appear shortly' : ''));
        changed.push(job.album);
      } catch (e) { toast(e.message); }
    }
    try { await loadLibrary(); await loadSide(); if (!V && !document.querySelector('.ppick,.psheet-bg,.modal')) renderView(true); } catch { /* later */ }
  };
  // photos shared to Damaniya Photos from the phone's Gallery: choose the album, upload, then (optionally) delete from the phone
  let shareBusy = false;
  async function checkPhoneShare() {
    if (!NATIVE || !NATIVE.sharedCount || !S.user || shareBusy) return;
    let n = 0; try { n = NATIVE.sharedCount(); } catch { /* older app */ }
    if (!n) return;
    const drop = () => { shareBusy = false; try { NATIVE.clearShared(); } catch { /* ignore */ } };
    if (!canEdit()) { toast('Your account can only view, so photos cannot be uploaded. Ask an admin.'); drop(); return; }
    shareBusy = true;
    if (!G.albums) await loadSide();
    const go = id => { shareBusy = false; pickFromPhone(id, true); };
    const list = G.albums.filter(a => canChange(a));
    sheet('Upload ' + plural(n, 'item', 'items') + ' to…', [
      { label: 'New album', icon: 'plus', run: async () => { const name = await ask('New album', 'Album name', '', 'Create'); if (!name || !name.trim()) return drop(); const r = await api('POST', '/api/p/albums/create', { name: name.trim() }); await loadSide(); go(r.id); } },
      ...list.map(a => ({ label: a.name, sub: plural(a.items.length, 'item', 'items') + (a.owner !== S.user.name ? ' · ' + a.owner : ''), img: a.cover, run: () => go(a.id) })),
      { label: 'No album, just upload', sub: 'They appear under Photos', icon: 'upload', run: () => go(null) }], drop);
  }
  window.dcShared = () => checkPhoneShare();
  let startedFor = '';
  function photosStartup() { if (!S.user || startedFor === S.user.name) return; startedFor = S.user.name; checkAppUpdate(); setTimeout(checkPhoneShare, 1200); if (canEdit()) uploadFolder().then(d => { G.upDir = d; }).catch(() => {}); setTimeout(nupSync, 1500); }

  // ---------------------------------------------------------------- People (faces)
  function learnNote(what) {
    const s = G.status; if (!s || !s.total) return null;
    if (!s.ai) return h('div', { class: 'pinfo' }, ic('spark'), 'Face and smart search are not switched on on the PC yet.');
    if (s.smart >= s.total) return null;
    return h('div', { class: 'pinfo' }, h('div', { class: 'pbarp' }, h('i', { style: `width:${Math.round(100 * s.smart / s.total)}%` })), `${what} — ${Math.round(100 * s.smart / s.total)}% of your photos checked so far. More appear as the PC works through them.`);
  }
  function viewPeople() {
    topBar();
    const vis = G.people.filter(p => !p.hidden), hid = G.people.filter(p => p.hidden);
    const card = p => h('a', { class: 'pperson', href: '#person/' + p.id }, faceImg(p.cover, 'pface big'), h('b', { class: p.name ? '' : 'muted' }, p.name || 'Add a name'), h('small', {}, plural(p.count, 'photo', 'photos')));
    mainSet(h('div', { class: 'phead' }, h('h2', {}, 'People'), h('span', { class: 'muted' }, vis.length ? plural(vis.length, 'person', 'people') : '')), learnNote('Finding faces'));
    if (!vis.length) { mainAdd(emptyBox('people', 'No people yet', 'The PC groups photos of the same face together. Give each face a name and find all their photos in one tap. Faces are recognised on your own PC only.')); }
    else mainAdd(h('div', { class: 'ppeople' }, vis.map(card)));
    if (hid.length) { const more = h('div', { class: 'ppeople hidden' }); mainAdd(h('button', { class: 'btn small', style: 'margin:16px', onclick: e => { e.target.remove(); more.append(...hid.map(card)); } }, 'Show hidden people (' + hid.length + ')'), more); }
  }
  function viewPerson(pid) {
    const p = G.people.find(x => x.id === pid);
    if (!p) { topBar({ back: true, backTo: 'people', title: 'Person' }); mainSet(emptyBox('people', 'Not found', 'This person may have been merged with someone else.')); return; }
    const list = p.items.map(f => G.byId.get(f)).filter(Boolean).sort((a, b) => b.t - a.t);
    const rename = async () => { const n = await ask(p.name ? 'Rename' : 'Who is this?', 'Name', p.name, 'Save'); if (n == null) return; const r = await api('POST', '/api/p/people/name', { id: pid, name: n.trim() }); await loadSide(); if (r.id !== pid) { toast('Merged with the other "' + n.trim() + '"'); location.hash = '#person/' + r.id; } else renderView(true); };
    const merge = async () => {
      const others = G.people.filter(x => x.id !== pid);
      sheet('Same person as…', others.map(o => ({ label: o.name || 'Unnamed', sub: plural(o.count, 'photo', 'photos'), face: o.cover, run: async () => { await api('POST', '/api/p/people/merge', { from: pid, into: o.id }); await loadSide(); toast('Merged'); location.hash = '#person/' + o.id; } })));
    };
    const menu = () => sheet(p.name || 'This person', [
      { label: p.name ? 'Rename' : 'Add a name', icon: 'edit', run: rename },
      { label: 'Same person as…', sub: 'Join two groups of the same face', icon: 'people', run: merge },
      list.length ? { label: 'Slideshow', icon: 'slideshow', run: () => openViewer(list, 0, { type: 'person', id: pid }, { slideshow: true }) } : null,
      list.length ? { label: 'Make an album from these', icon: 'albums', run: async () => { const id = await newAlbum(list.map(x => x.id)); if (id) location.hash = '#album/' + id; } } : null,
      { label: p.hidden ? 'Show in People again' : 'Hide from People', icon: 'notme', run: async () => { await api('POST', '/api/p/people/hide', { id: pid, hidden: !p.hidden }); await loadSide(); location.hash = '#people'; } },
    ].filter(Boolean));
    topBar({ back: true, backTo: 'people', title: p.name || 'Add a name', sub: countLine(list), actions: [h('button', { class: 'pib', onclick: menu }, ic('more'))] });
    mainSet(h('div', { class: 'phero person' }, faceImg(p.cover, 'pface hero'), h('div', {},
      h('button', { class: 'pname' + (p.name ? '' : ' empty'), onclick: rename }, p.name || 'Add a name', ic('edit')), h('p', {}, countLine(list)),
      h('p', { class: 'muted small' }, 'Wrong photo here? Select it and tap "Not this person".'))));
    mountGrid(list, { ctx: { type: 'person', id: pid } });
  }

  // ---------------------------------------------------------------- Places
  function placesIndex() {
    const by = new Map();
    for (const it of G.items) if (it.pl >= 0) { let a = by.get(it.pl); if (!a) by.set(it.pl, a = []); a.push(it); }
    return by;
  }
  function viewPlaces() {
    topBar();
    const by = placesIndex(), noLoc = G.items.length - [...by.values()].reduce((s, a) => s + a.length, 0);
    mainSet(h('div', { class: 'phead' }, h('h2', {}, 'Places'), h('span', { class: 'muted' }, by.size ? plural(by.size, 'place', 'places') : '')));
    if (!by.size) { mainAdd(emptyBox('places', 'No places yet', 'Photos that have a location saved in them (most phone cameras add it) are grouped by city here.')); return; }
    const countries = new Map();
    for (const [pi, list] of by) { const c = (G.places[pi] || [])[2] || 'Other'; let a = countries.get(c); if (!a) countries.set(c, a = []); a.push([pi, list]); }
    const cs = [...countries.entries()].sort((a, b) => b[1].reduce((s, x) => s + x[1].length, 0) - a[1].reduce((s, x) => s + x[1].length, 0));
    const top = [...by.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, 10);
    const card = ([pi, list]) => { const cover = list.find(x => !x.v) || list[0], img = h('img', { alt: '' }); thumb(img, cover.id); const p = G.places[pi] || []; return h('a', { class: 'pplace', href: '#place/' + pi }, img, h('span', {}, h('b', {}, p[0] || p[1] || p[2]), h('small', {}, (p[0] && p[1] && p[1] !== p[0] ? p[1] + ' · ' : '') + num(list.length)))); };
    mainAdd(h('h4', { class: 'psec' }, 'Most photos'), h('div', { class: 'pplaces row' }, top.map(card)));
    for (const [c, arr] of cs) mainAdd(h('h4', { class: 'psec' }, c, h('small', {}, ' · ' + num(arr.reduce((s, x) => s + x[1].length, 0)))), h('div', { class: 'pplaces' }, arr.sort((a, b) => b[1].length - a[1].length).map(card)));
    if (noLoc) mainAdd(h('p', { class: 'muted pfoot' }, num(noLoc) + ' photos and videos have no location saved in them. (Phones often remove it when sharing; the Android app will keep it.)'));
  }
  function viewPlace(pi) {
    const list = (placesIndex().get(+pi) || []).slice().sort((a, b) => b.t - a.t);
    topBar({ back: true, backTo: 'places', title: placeName(+pi) || 'Place', sub: placeFull(+pi) + ' · ' + countLine(list), actions: [list.length ? h('button', { class: 'pib', title: 'Slideshow', onclick: () => openViewer(list, 0, null, { slideshow: true }) }, ic('slideshow')) : null] });
    mainSet();
    if (!list.length) { mainAdd(emptyBox('places', 'Nothing here', '')); return; }
    mountGrid(list, { placeOf: false });
  }

  // ---------------------------------------------------------------- Members (uploads per account)
  const agoText = sec => sec < 60 ? 'just now' : sec < 3600 ? Math.round(sec / 60) + ' min ago' : sec < 86400 ? Math.round(sec / 3600) + ' h ago' : Math.round(sec / 86400) + ' days ago';
  function onlineBox() {
    const box = h('div', { class: 'ponline' });
    if (S.user.role !== 'admin') return null;
    const load = async () => {
      if (!box.isConnected && box.dataset.on) return; box.dataset.on = 1;
      let r; try { r = await api('GET', '/api/p/online'); } catch { return; }
      const on = r.users.filter(u => u.online), off = r.users.filter(u => !u.online).slice(0, 8);
      box.replaceChildren(h('div', { class: 'phead sub' }, h('h3', {}, 'Online now'), h('span', { class: 'muted' }, on.length ? plural(on.length, 'person', 'people') : 'nobody')),
        h('div', { class: 'pol-list' }, on.map(u => h('div', { class: 'pol on' }, h('span', { class: 'pol-av' }, avatar(u.name), h('i', { class: 'dot' })), h('div', {}, h('b', {}, u.name), h('small', {}, u.app + ' · ' + u.dev))))),
        off.length ? h('p', { class: 'muted small pol-last' }, 'Recently: ' + off.map(u => u.name + ' (' + agoText(u.ago) + ')').join(', ')) : '');
    };
    load(); const t = setInterval(() => { if (!box.isConnected) clearInterval(t); else if (!document.hidden) load(); }, 30000);
    return box;
  }
  function viewMembers() {
    topBar();
    const by = new Map(); for (const it of G.items) { const k = it.by || ''; let a = by.get(k); if (!a) by.set(k, a = []); a.push(it); }
    const rows = [...by.entries()].sort((a, b) => (a[0] === '') - (b[0] === '') || b[1].length - a[1].length);
    mainSet(h('div', { class: 'phead' }, h('h2', {}, 'Members'), h('span', { class: 'muted' }, 'Who uploaded what')), onlineBox(),
      h('div', { class: 'pmembers' }, rows.map(([name, list]) => {
        const strip = h('div', { class: 'pm-strip' }, list.slice(0, 4).map(it => { const i = h('img', { alt: '' }); thumb(i, it.id); return i; }));
        return h('a', { class: 'pmember', href: '#members/' + encodeURIComponent(name || '~') }, name ? avatar(name, 'big') : h('span', { class: 'pav big unk' }, '?'), h('div', { class: 'pm-t' }, h('b', {}, name || 'Not recorded'), h('small', {}, countLine(list)), name ? null : h('small', { class: 'muted' }, 'Copied straight onto the disks')), strip);
      })));
  }
  function viewMember(name) {
    const who = name === '~' ? '' : name, list = G.items.filter(x => (x.by || '') === who);
    topBar({ back: true, backTo: 'members', title: who || 'Not recorded', sub: countLine(list) });
    mainSet(h('div', { class: 'phero person' }, who ? avatar(who, 'hero') : h('span', { class: 'pav hero unk' }, '?'), h('div', {}, h('h2', {}, who || 'Uploader not recorded'), h('p', {}, countLine(list)), h('p', { class: 'muted small' }, 'Everything ' + (who || 'nobody') + ' uploaded, newest first.'))));
    if (!list.length) { mainAdd(emptyBox('photos', 'Nothing uploaded yet', '')); return; }
    mountGrid(list);
  }

  // ---------------------------------------------------------------- Search
  const THINGS = ['Selfies', 'Food', 'Documents', 'Screenshots', 'Cars', 'Flowers', 'Mountains', 'Beach', 'Buildings', 'Children', 'Celebration', 'Cake', 'Night', 'Sunset', 'Animals', 'Text'];
  let searchSeq = 0;
  function viewSearch(q) {
    const inp = h('input', { type: 'search', class: 'psq', placeholder: 'Search people, places, things, words…', value: q || '', enterKeyHint: 'search', autocomplete: 'off' });
    const body = h('div', { class: 'psr' });
    topEl.replaceChildren(h('div', { class: 'ptop-in search' }, h('button', { class: 'pib', 'aria-label': 'Back', onclick: () => { location.hash = '#photos'; } }, ic('back')), h('div', { class: 'psq-w' }, ic('search'), inp, h('button', { class: 'pib small clr', 'aria-label': 'Clear', onclick: () => { inp.value = ''; inp.focus(); run(''); } }, ic('close')))));
    mainSet(body);
    let t = 0;
    inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => run(inp.value), 380); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(t); inp.blur(); run(inp.value); } });
    const run = async v => {
      const s = v.trim(); history.replaceState(null, '', '#search' + (s ? '/' + encodeURIComponent(s) : ''));
      if (G.grid) { G.grid.destroy(); G.grid = null; }
      for (const f of cleanup) { try { f(); } catch { /* ignore */ } } cleanup = [];
      if (!s) { body.replaceChildren(suggestions(x => { inp.value = x; run(x); })); return; }
      const my = ++searchSeq;
      body.replaceChildren(h('div', { class: 'pload' }, h('div', { class: 'spin' }), 'Searching…'));
      let r; try { r = await api('GET', '/api/p/search?q=' + encodeURIComponent(s)); } catch (e) { if (my === searchSeq) body.replaceChildren(emptyBox('search', 'Search failed', e.message)); return; }
      if (my !== searchSeq) return;
      const recent = JSON.parse(lsGet('dcp-recent') || '[]').filter(x => x.toLowerCase() !== s.toLowerCase()); recent.unshift(s); lsSet('dcp-recent', JSON.stringify(recent.slice(0, 8)));
      const list = r.items.map(f => G.byId.get(f)).filter(Boolean);
      body.replaceChildren();
      const ppl = r.people.map(id => G.people.find(p => p.id === id)).filter(Boolean);
      if (ppl.length) body.append(h('div', { class: 'psr-row' }, ppl.map(p => h('a', { class: 'pperson sm', href: '#person/' + p.id }, faceImg(p.cover, 'pface'), h('b', {}, p.name)))));
      if (r.places.length) body.append(h('div', { class: 'pchips wrap' }, r.places.map(pl => { const i = G.places.findIndex(x => x[0] === pl[0] && x[1] === pl[1] && x[2] === pl[2]); return i >= 0 ? h('a', { class: 'pchip', href: '#place/' + i }, ic('pin'), pl[0] || pl[1] || pl[2]) : null; })));
      const als = r.albums.map(id => G.albums.find(a => a.id === id)).filter(Boolean);
      if (als.length) body.append(h('div', { class: 'pchips wrap' }, als.map(a => h('a', { class: 'pchip', href: '#album/' + encodeURIComponent(a.id) }, ic('albums'), a.name))));
      if (r.learning && r.learning.ai && r.learning.smart < r.learning.total) body.append(h('div', { class: 'pinfo' }, ic('spark'), `Smart search has looked at ${Math.round(100 * r.learning.smart / r.learning.total)}% of your photos so far — more results will show up later.`));
      if (!list.length) { body.append(emptyBox('search', 'No results for "' + s + '"', 'Try another word: a name, a city, "2024", "cake", "car", or a word written on something in the photo.')); return; }
      body.append(h('div', { class: 'psum' }, countLine(list) + (r.smart ? ' · best matches first' : '')));
      mountGrid(list, { group: null }, body);
    };
    run(q || '');
    if (!q) setTimeout(() => inp.focus(), 60);
  }
  function suggestions(pick) {
    const box = h('div', { class: 'psugg' });
    const recent = JSON.parse(lsGet('dcp-recent') || '[]');
    if (recent.length) box.append(h('h4', { class: 'psec' }, 'Recent'), h('div', { class: 'pchips wrap' }, recent.map(x => h('button', { class: 'pchip', onclick: () => pick(x) }, ic('search'), x))));
    const ppl = G.people.filter(p => p.name && !p.hidden).slice(0, 12);
    if (ppl.length) box.append(h('h4', { class: 'psec' }, 'People'), h('div', { class: 'psr-row' }, ppl.map(p => h('a', { class: 'pperson sm', href: '#person/' + p.id }, faceImg(p.cover, 'pface'), h('b', {}, p.name)))));
    const by = placesIndex(); const pls = [...by.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, 10);
    if (pls.length) box.append(h('h4', { class: 'psec' }, 'Places'), h('div', { class: 'pchips wrap' }, pls.map(([i]) => h('a', { class: 'pchip', href: '#place/' + i }, ic('pin'), placeName(i)))));
    box.append(h('h4', { class: 'psec' }, 'Things'), h('div', { class: 'pchips wrap' }, THINGS.map(x => h('button', { class: 'pchip', onclick: () => pick(x) }, x))));
    box.append(h('p', { class: 'muted pfoot' }, 'Tip: you can search names, cities, years ("2024"), months ("december"), words written in a photo, or what is in it ("red car", "birthday cake"). All of it is worked out on your own PC.'));
    return box;
  }

  // ---------------------------------------------------------------- bottom sheet list
  function sheet(title, rows, onCancel) {
    const bg = h('div', { class: 'psheet-bg', onclick: e => { if (e.target === bg) { bg.remove(); if (onCancel) onCancel(); } } });
    const list = rows.filter(Boolean).map(r => {
      const lead = r.img ? (() => { const i = h('img', { alt: '' }); thumb(i, r.img); return h('span', { class: 'ps-img' }, i); })() : r.face ? faceImg(r.face, 'pface sm') : r.icon ? ic(r.icon) : h('span', { class: 'ps-img' });
      return h('button', { class: 'ps-row' + (r.on ? ' on' : '') + (r.danger ? ' danger' : ''), onclick: async () => { bg.remove(); try { await r.run(); } catch (e) { toast(e.message); } } }, lead, h('span', { class: 'ps-t' }, h('b', {}, r.label), r.sub ? h('small', {}, r.sub) : null), r.on ? ic('check') : null);
    });
    bg.append(h('div', { class: 'psheet' }, h('div', { class: 'ps-grab' }), title ? h('h3', {}, title) : null, h('div', { class: 'ps-list' }, list), h('button', { class: 'ps-cancel', onclick: () => { bg.remove(); if (onCancel) onCancel(); } }, 'Cancel')));
    document.body.append(bg);
    return bg;
  }
  function accountMenu() {
    const s = G.status || {};
    const pc = n => Math.floor(100 * n / Math.max(1, s.total));
    const learning = s.total ? (s.thumbs < s.total ? `Step 1 of 3 · Thumbnails ${pc(s.thumbs)}%` : s.ai && s.smart < s.total ? `Step 2 of 3 · Faces & things ${pc(s.smart)}%` : s.ai && s.words < s.total ? `Step 3 of 3 · Words in photos ${pc(s.words)}%` : 'Library is up to date') : '';
    const why = s.paused ? `Paused while someone is using Damaniya · carries on after ${s.idleMin || 2} min of no use` : s.thumbs < s.total ? 'Faces (People) start after the thumbnails are done' : '';
    sheet(S.user.name + ' · ' + S.user.role, [
      learning ? { label: learning, sub: (why ? why + ' · ' : '') + num(s.total || 0) + ' photos & videos · ' + plural(s.people || 0, 'person', 'people') + ' found', icon: 'spark', run: async () => { G.status = await api('GET', '/api/p/status'); accountMenu(); } } : null,
      S.user.role === 'admin' ? { label: 'Who is online', icon: 'people', run: () => { location.hash = '#members'; } } : null,
      { label: 'Picture size', icon: 'grid', run: zoomMenu },
      { label: 'Open Damaniya Cloud (files)', icon: 'cloud', run: () => { location.href = HOSTED ? LAUNCHER : '../'; } },
      typeof fingerprintDialog === 'function' ? { label: 'Fingerprint sign-in', icon: 'user', run: fingerprintDialog } : null,
      NATIVE ? null : /Android/i.test(navigator.userAgent) ? { label: 'Get the Android app', sub: 'Damaniya Photos for Android', icon: 'download', run: () => sheet('Damaniya Photos app', [
        { label: 'Download the Android app', sub: 'Faster, opens straight from your home screen · install the file when it finishes', icon: 'download', run: () => { const l = h('a', { href: apiUrl('/download/damaniya-photos.apk'), download: 'damaniya-photos.apk' }); document.body.append(l); l.click(); l.remove(); toast('Downloading… open the file to install'); } },
        isStandalone() ? null : { label: 'Add to home screen instead', sub: 'The web app, no download', icon: 'grid', run: () => installApp() }]) }
        : isStandalone() ? null : { label: 'Install the Photos app', icon: 'download', run: () => installApp() },
      { label: 'Sign out', icon: 'logout', run: async () => { try { await api('POST', '/api/logout'); } catch { /* ignore */ } S.user = null; G.loaded = false; location.hash = ''; render(); } },
    ]);
  }

  // ---------------------------------------------------------------- actions
  async function setFav(ids, on) {
    const r = await api('POST', '/api/p/fav', { f: ids, on }); G.favs = new Set(r.favs); G.tag = '';
    toast(on ? (ids.length > 1 ? plural(ids.length, 'item', 'items') + ' added to Favourites' : 'Added to Favourites') : 'Removed from Favourites');
    if (G.grid) G.grid.redraw();
  }
  function downloadItems(list) {
    if (!list.length) return;
    if (list.length === 1) return download(fileUrl(list[0].p, true));
    zipPaths(list.map(x => x.p));
    toast('Preparing a zip of ' + plural(list.length, 'item', 'items') + '…');
  }
  function mimeOf(it) {
    const ext = (it.p.split('.').pop() || '').toLowerCase();
    return ({ jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', heic: 'image/heic', heif: 'image/heif', mp4: 'video/mp4', mov: 'video/quicktime', '3gp': 'video/3gpp', mkv: 'video/x-matroska', webm: 'video/webm', avi: 'video/x-msvideo' })[ext] || (it.v ? 'video/*' : 'image/*');
  }
  async function shareItems(list) {
    if (!list.length) return;
    // Android app: the app fetches the files and opens the phone's own Share menu (WhatsApp, Gmail, Bluetooth …)
    if (NATIVE && NATIVE.shareFiles) {
      toast('Getting ' + plural(list.length, 'file', 'files') + ' ready to share…');
      window.dcShareProgress = (n, t) => { if (t > 1) toast('Getting files ready… ' + n + ' of ' + t); };
      window.dcShareDone = () => {};
      window.dcShareFailed = why => toast('Could not share' + (why ? ': ' + why : ''));
      NATIVE.shareFiles(JSON.stringify(list.map(it => ({ url: new URL(fileUrl(it.p), location.href).href, name: it.p.split('/').pop(), mime: mimeOf(it) }))));
      return;
    }
    if (NATIVE) return toast('Update the app to share (open the menu and tap the update when it appears).');
    if (!navigator.share) { toast('This browser cannot share files, so they are being downloaded instead.'); return downloadItems(list); }
    toast('Getting ' + plural(list.length, 'file', 'files') + ' ready…');
    try {
      const files = [];
      for (const it of list) { const b = await (await fetch(fileUrl(it.p))).blob(); files.push(new File([b], it.p.split('/').pop(), { type: b.type || (it.v ? 'video/mp4' : 'image/jpeg') })); }
      if (navigator.canShare && !navigator.canShare({ files })) return toast('These files are too big to share from the browser. Use Download instead.');
      await navigator.share({ files });
    } catch (e) { if (e && e.name !== 'AbortError') toast('Could not share: ' + e.message); }
  }

  // ---------------------------------------------------------------- viewer: swipe, pinch/double-tap zoom, info, slideshow
  let V = null;
  function openViewer(list, i, ctx, o) {
    closeViewer(true);
    o = o || {};
    const stage = h('div', { class: 'pv-stage' }), slide = h('div', { class: 'pv-slide' });
    stage.append(slide);
    const title = h('div', { class: 'pv-t' });
    const favB = h('button', { class: 'pib', title: 'Favourite' }, ic('heart'));
    const playB = h('button', { class: 'pib', title: 'Slideshow' }, ic('slideshow'));
    const info = h('div', { class: 'pv-info' });
    const el = h('div', { class: 'pv', tabIndex: 0 },
      h('div', { class: 'pv-top' }, h('button', { class: 'pib', 'aria-label': 'Close', onclick: () => closeViewer() }, ic('back')), title, favB,
        h('button', { class: 'pib', title: 'Share', onclick: () => shareItems([V.list[V.i]]) }, ic('share')),
        h('button', { class: 'pib', title: 'Download', onclick: () => downloadItems([V.list[V.i]]) }, ic('download')),
        h('button', { class: 'pib', title: 'Info', onclick: () => toggleInfo() }, ic('info')),
        h('button', { class: 'pib', title: 'More', onclick: () => moreMenu() }, ic('more'))),
      stage,
      h('button', { class: 'pv-nav prev', 'aria-label': 'Previous', onclick: () => step(-1) }, ic('back')),
      h('button', { class: 'pv-nav next', 'aria-label': 'Next', onclick: () => step(1) }, ic('back')),
      h('div', { class: 'pv-bottom' }, playB), info);
    V = { el, list, i, ctx, stage, slide, title, favB, playB, info, z: { s: 1, x: 0, y: 0 }, media: null, infoOn: false, show: 0, timer: 0 };
    favB.onclick = async () => { const it = V.list[V.i], on = !G.favs.has(it.id); await setFav([it.id], on); paintFav(); };
    playB.onclick = () => V.timer ? stopShow() : startShow();
    document.body.append(el); document.body.classList.add('viewing');
    history.pushState({ pv: 1 }, ''); V.pushed = true;
    el.addEventListener('keydown', key); el.focus();
    gestures();
    show();
    if (o.slideshow) startShow();
  }
  function closeViewer(silent) {
    if (!V) return;
    stopShow();
    const v = V; V = null;
    v.el.remove(); document.body.classList.remove('viewing');
    if (v.pushed && !silent && history.state && history.state.pv) history.back();
    if (G.grid) { const it = v.list[v.i]; const k = G.grid.list.indexOf(it); if (k >= 0) { const r = G.grid.st.rows.find(x => !x.head && k >= x.a && k < x.b); if (r && (G.grid.st.top + r.y < scrollY || G.grid.st.top + r.y > scrollY + innerHeight - 100)) G.grid.scrollToIndex(k, true); } }
  }
  addEventListener('popstate', () => { if (V) closeViewer(true); const pk = document.querySelector('.ppick'); if (pk) pk.remove(); });
  function key(e) { if (e.key === 'Escape') { if (V && V.infoOn) toggleInfo(false); else closeViewer(); } else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1); else if (e.key === 'i') toggleInfo(); }
  function paintFav() { if (V) V.favB.classList.toggle('on', G.favs.has(V.list[V.i].id)); }
  function show(dir) {
    const it = V.list[V.i], my = ++V.show;
    V.z = { s: 1, x: 0, y: 0 };
    const d = new Date(it.t);
    V.title.replaceChildren(h('b', {}, d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })), h('small', {}, d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) + (it.pl >= 0 ? ' · ' + placeName(it.pl) : '') + (V.list.length > 1 ? ' · ' + (V.i + 1) + '/' + V.list.length : '')));
    paintFav();
    const slide = h('div', { class: 'pv-slide' + (dir ? ' in-' + (dir > 0 ? 'r' : 'l') : '') });
    const ph = h('img', { class: 'pv-ph', alt: '', draggable: false }); thumb(ph, it.id); slide.append(ph);
    if (it.v) {
      const ext = it.p.split('.').pop().toLowerCase();
      const note = h('div', { class: 'pv-note' });
      const vid = h('video', { controls: true, playsInline: true, autoplay: !V.timer, preload: 'metadata', poster: TH.mem.get(it.id) || '' });
      const tx = () => { if (vid._tx) { note.textContent = 'This video could not be played here. You can still download it.'; return; } vid._tx = 1; note.textContent = 'Converting for playback…'; vid.src = mediaUrl('/api/transcode?path=' + encodeURIComponent(it.p)); vid.play().catch(() => {}); };
      vid.onerror = tx; vid.onplaying = () => { note.textContent = ''; ph.remove(); };
      vid.onloadeddata = () => ph.remove();
      if (DIRECT_VIDEO.has(ext)) vid.src = fileUrl(it.p); else tx();
      slide.append(vid, note); V.media = vid;
    } else {
      const img = h('img', { class: 'pv-img', alt: '', draggable: false });
      const big = /\.(jpe?g|png|webp|bmp|avif|jfif)$/i.test(it.p) ? 'jpg' : 'conv';
      const pw = innerWidth * (devicePixelRatio || 1) > 1500 ? 1920 : 1280;
      img.onload = () => { if (my === V.show) { ph.classList.add('gone'); img.classList.add('ok'); } };
      img.onerror = () => { if (!img._fb) { img._fb = 1; img.src = big === 'jpg' ? fileUrl(it.p) : mediaUrl('/api/preview?path=' + encodeURIComponent(it.p)); } };
      img.src = mediaUrl(`/api/preview?path=${encodeURIComponent(it.p)}&w=${pw}`);
      slide.append(img); V.media = img;
      // load the next ones now so swiping is instant
      for (const k of [1, -1, 2]) { const n = V.list[V.i + k]; if (n && !n.v) { const pre = new Image(); pre.src = mediaUrl(`/api/preview?path=${encodeURIComponent(n.p)}&w=${pw}`); } }
    }
    V.stage.replaceChildren(slide); V.slide = slide;
    V.el.classList.toggle('one', V.list.length < 2);
    if (V.infoOn) fillInfo();
  }
  function step(d) {
    if (!V || V.list.length < 2) return;
    const n = V.i + d; if (n < 0 || n >= V.list.length) { if (V.timer && n >= V.list.length) { V.i = 0; show(1); } return; }
    V.i = n; show(d);
  }
  function startShow() { if (!V) return; V.playB.replaceChildren(ic('pause')); V.playB.classList.add('on'); V.el.classList.add('show'); const tick = () => { V.timer = setTimeout(() => { if (!V) return; const it = V.list[V.i]; if (it.v && V.media && !V.media.ended && !V.media.paused) { tick(); return; } step(1); tick(); }, 4000); }; tick(); toast('Slideshow · tap ⏸ to stop'); }
  function stopShow() { if (!V) return; clearTimeout(V.timer); V.timer = 0; V.playB.replaceChildren(ic('slideshow')); V.playB.classList.remove('on'); V.el.classList.remove('show'); }
  function applyZoom() { const m = V.slide.querySelector('.pv-img,.pv-ph:not(.gone)'); if (m) m.style.transform = `translate(${V.z.x}px,${V.z.y}px) scale(${V.z.s})`; V.el.classList.toggle('zoomed', V.z.s > 1.01); }
  function gestures() {
    const st = V.stage; const pts = new Map(); let g = null, lastTap = 0;
    st.addEventListener('pointerdown', e => {
      if (e.target.closest('video') && V.list[V.i].v) return;
      st.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) g = { type: 'drag', x0: e.clientX, y0: e.clientY, t0: Date.now(), zx: V.z.x, zy: V.z.y, moved: false };
      else if (pts.size === 2) { const [a, b] = [...pts.values()]; g = { type: 'pinch', d0: Math.hypot(a.x - b.x, a.y - b.y), s0: V.z.s, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, zx: V.z.x, zy: V.z.y }; }
    });
    st.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId) || !g) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (g.type === 'pinch' && pts.size === 2) {
        const [a, b] = [...pts.values()], s = Math.max(1, Math.min(6, g.s0 * Math.hypot(a.x - b.x, a.y - b.y) / g.d0));
        V.z.s = s; V.z.x = g.zx * s / g.s0; V.z.y = g.zy * s / g.s0; applyZoom(); return;
      }
      const dx = e.clientX - g.x0, dy = e.clientY - g.y0;
      if (Math.abs(dx) + Math.abs(dy) > 8) g.moved = true;
      if (V.z.s > 1.01) { V.z.x = g.zx + dx; V.z.y = g.zy + dy; applyZoom(); return; }
      if (g.axis == null && g.moved) g.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (g.axis === 'x') V.slide.style.transform = `translateX(${dx}px)`;
      else if (g.axis === 'y' && dy > 0) { V.slide.style.transform = `translateY(${dy}px) scale(${1 - Math.min(0.3, dy / 1500)})`; V.el.style.background = `rgba(0,0,0,${Math.max(0.3, 1 - dy / 600)})`; }
    });
    const end = e => {
      if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId);
      if (!g) return;
      if (g.type === 'pinch') { if (pts.size === 0) { if (V.z.s < 1.05) { V.z = { s: 1, x: 0, y: 0 }; applyZoom(); } g = null; } return; }
      const dx = e.clientX - g.x0, dy = e.clientY - g.y0, dt = Date.now() - g.t0;
      V.slide.style.transform = ''; V.el.style.background = '';
      if (!g.moved && dt < 300) {
        const now = Date.now();
        if (now - lastTap < 300 && !V.list[V.i].v) {   // double tap: zoom in/out at that point
          if (V.z.s > 1.01) V.z = { s: 1, x: 0, y: 0 };
          else { const r = st.getBoundingClientRect(); V.z = { s: 2.5, x: -(e.clientX - r.left - r.width / 2) * 1.5, y: -(e.clientY - r.top - r.height / 2) * 1.5 }; }
          applyZoom(); lastTap = 0;
        } else { lastTap = now; setTimeout(() => { if (lastTap === now && V) V.el.classList.toggle('bare'); }, 310); }
      } else if (V.z.s <= 1.01) {
        if (g.axis === 'x' && (Math.abs(dx) > innerWidth * 0.18 || (Math.abs(dx) > 40 && dt < 250))) step(dx < 0 ? 1 : -1);
        else if (g.axis === 'y' && dy > 120) closeViewer();
        else if (g.axis === 'y' && dy < -80) toggleInfo(true);
      }
      g = null;
    };
    st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
    st.addEventListener('wheel', e => { if (V.list[V.i].v) return; e.preventDefault(); V.z.s = Math.max(1, Math.min(6, V.z.s * (e.deltaY < 0 ? 1.15 : 0.87))); if (V.z.s <= 1.01) V.z = { s: 1, x: 0, y: 0 }; applyZoom(); }, { passive: false });
  }
  function toggleInfo(on) { if (!V) return; V.infoOn = on === undefined ? !V.infoOn : on; V.el.classList.toggle('info', V.infoOn); if (V.infoOn) fillInfo(); }
  async function fillInfo() {
    const it = V.list[V.i], id = it.id;
    V.info.replaceChildren(h('div', { class: 'ps-grab', onclick: () => toggleInfo(false) }), h('div', { class: 'pload' }, h('div', { class: 'spin' })));
    let x; try { x = await api('GET', '/api/p/item?f=' + encodeURIComponent(id)); } catch (e) { V.info.replaceChildren(h('p', {}, e.message)); return; }
    if (!V || V.list[V.i].id !== id) return;
    const row = (icon, a, b) => h('div', { class: 'pi-row' }, ic(icon), h('div', {}, h('b', {}, a), b ? h('small', {}, b) : null));
    const d = x.taken ? new Date(x.taken) : new Date(x.mtime);
    const faces = x.faces.length ? h('div', { class: 'pi-faces' }, x.faces.map(f => h('button', { class: 'pi-face', onclick: async () => {
      if (f.pid && f.name) { closeViewer(); location.hash = '#person/' + f.pid; return; }
      const name = await ask('Who is this?', 'Name (same name = same person)', f.name || '', 'Save'); if (!name || !name.trim()) return;
      await api('POST', '/api/p/faces/assign', { face: f.id, name: name.trim() }); await loadSide(); toast('Saved'); fillInfo();
    } }, faceImg(f.id, 'pface sm'), h('small', {}, f.name || (f.pid ? 'Add name' : 'Who?'))))) : null;
    V.info.replaceChildren(h('div', { class: 'ps-grab', onclick: () => toggleInfo(false) }),
      h('div', { class: 'pi-in' },
        faces ? h('div', { class: 'pi-sec' }, h('h4', {}, 'People'), faces) : null,
        h('div', { class: 'pi-sec' }, h('h4', {}, 'Details'),
          row('cal', d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) + (x.taken ? '' : ' · file date (no camera date saved)')),
          x.place ? row('pin', x.place.city || x.place.state || x.place.country, [x.place.state, x.place.country].filter(Boolean).join(', ')) : null,
          row(it.v ? 'video' : 'file', x.name, [fmtSize(x.size), x.w ? x.w + ' × ' + x.h : '', x.dur ? dur(x.dur) : ''].filter(Boolean).join(' · ')),
          x.cam ? row('cam', x.cam, '') : null,
          row('user', 'Uploaded by ' + (x.by || 'unknown'), x.at ? new Date(x.at).toLocaleString() : ''),
          row('folder', x.path.split('/').slice(0, -1).join(' / ') || 'My Drive', 'Disk ' + (x.disk || '')),
          x.words ? row('text', 'Text in the photo', x.words.slice(0, 200)) : null),
        x.albums.length ? h('div', { class: 'pi-sec' }, h('h4', {}, 'In albums'), h('div', { class: 'pchips wrap' }, x.albums.map(a => h('a', { class: 'pchip', href: '#album/' + encodeURIComponent(a.id) }, ic('albums'), a.name)))) : null,
        h('div', { class: 'pi-acts' }, h('button', { class: 'btn small', onclick: async () => { const a = await pickAlbum('Add to…'); if (a) { await addToAlbum(a, [id]); fillInfo(); } } }, ic('plus'), 'Add to album'))));
  }
  function moreMenu() {
    const it = V.list[V.i], ctx = V.ctx || {};
    const a = ctx.type === 'album' ? G.albums.find(x => x.id === ctx.id) : null;
    const folder = it.p.split('/').slice(0, -1).join('/');
    sheet(null, [
      { label: 'Add to album', icon: 'plus', run: async () => { const x = await pickAlbum('Add to…'); if (x) await addToAlbum(x, [it.id]); } },
      a && canChange(a) ? { label: 'Move to another album', icon: 'move', run: async () => { const x = await pickAlbum('Move to…', a.id); if (x) { await api('POST', '/api/p/albums/move', { from: a.id, to: x, f: [it.id] }); await loadSide(); toast('Moved'); } } } : null,
      a && canChange(a) ? { label: 'Use as album cover', icon: 'albums', run: async () => { await api('POST', '/api/p/albums/update', { id: a.id, cover: it.id }); await loadSide(); toast('Cover changed'); } } : null,
      a && canChange(a) ? { label: 'Remove from album', sub: 'The file is not deleted', icon: 'trash', run: async () => { await api('POST', '/api/p/albums/remove', { id: a.id, f: [it.id] }); await loadSide(); V.list.splice(V.i, 1); if (!V.list.length) closeViewer(); else { V.i = Math.min(V.i, V.list.length - 1); show(); } renderViewLater(); } } : null,
      { label: V.timer ? 'Stop slideshow' : 'Slideshow', icon: 'slideshow', run: () => V.timer ? stopShow() : startShow() },
      { label: 'Show in Damaniya Cloud', sub: folder || 'My Drive', icon: 'cloud', run: () => { const hsh = '#/' + folder.split('/').map(encodeURIComponent).join('/'); location.href = (HOSTED ? LAUNCHER : '../') + hsh; } },
    ]);
  }
  let rvT = 0; function renderViewLater() { clearTimeout(rvT); rvT = setTimeout(() => { if (!V) renderView(true); }, 300); }

  // links inside Photos are "#..." — the page has <base href="../"> (shared files), so handle them here to stay in Photos
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button > 0) return;
    e.preventDefault(); const hh = a.getAttribute('href');
    if (location.hash === hh) route(hh); else location.hash = hh;
  });
  // ---------------------------------------------------------------- hook into app.js
  go = async function (hash) { await route(hash); };
  render = function () {
    if (!S.user) { document.body.classList.remove('selecting', 'viewing'); G.loaded = false; startedFor = ''; return renderLogin(); }
    setTimeout(photosStartup, 1500);
    if (document.querySelector('.pshell') && G.loaded) { renderView(true); return; }   // e.g. phone turned: just re-flow
    route(location.hash);
  };
  // coming back to the app: look for new photos (cheap: only a version check)
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (!S.user || !G.loaded || Date.now() - hiddenAt < 60000) return;
    try { const ch = await loadLibrary(); await loadSide(); if (ch && !V && !document.querySelector('.ppick')) renderView(true); } catch { /* offline */ }
  });
  // keep the progress fresh while the PC is still learning
  setInterval(async () => { if (S.user && !document.hidden) try { G.status = await api('GET', '/api/p/status'); } catch { /* offline */ } }, 60000);
  setInterval(async () => { if (!S.user || !G.loaded || document.hidden) return; const s = G.status; if (!s || (s.thumbs >= s.total && (!s.ai || s.words >= s.total))) return; try { const ch = await loadLibrary(); if (ch) { await loadSide(); if (!V && !G.sel.size && !document.querySelector('.ppick,.psheet-bg,.modal')) renderView(true); } } catch { /* later */ } }, 90000);
})();
