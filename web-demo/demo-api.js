/* SkyOps in the browser: the same API as api.php and ai.php, running on the same
   SQLite database through sql.js. Every screen still reads and writes one shared
   database; here that database lives in this browser and is saved between visits. */
(function () {
  'use strict';
  const GEN = '2026-12-15';                      // the day the demo data was generated
  const TZ = 5 * 3600e3;                         // Asia/Almaty, UTC+5
  const fmt = ms => new Date(ms + TZ).toISOString().slice(0, 19).replace('T', ' ');
  const now = () => fmt(Date.now());
  const today = () => now().slice(0, 10);
  const ts = s => Date.parse((s.length <= 10 ? s + 'T00:00:00' : s.replace(' ', 'T')) + '+05:00');
  const addDays = (d, n) => fmt(ts(d) + n * 864e5).slice(0, 10);
  const isoDay = s => new Date(ts(s) + TZ).getUTCDay() || 7;
  const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, r4 = x => Math.round(x * 1e4) / 1e4;
  const int = v => parseInt(v ?? 0, 10) || 0;
  const FLOW = ['booked', 'paid', 'checked_in', 'boarded', 'completed'];

  let db = null, dirty = false;
  const fail = (msg, code = 400) => { const e = new Error(msg); e.code = code; throw e; };
  const bind = p => p.map(v => v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v);
  function rows(sql, p = []) { const st = db.prepare(sql); st.bind(bind(p)); const out = []; while (st.step()) out.push(st.getAsObject()); st.free(); return out; }
  function row(sql, p = []) { return rows(sql, p)[0] || null; }
  function val(sql, p = []) { const r = row(sql, p); return r ? Object.values(r)[0] : null; }
  function q(sql, p = []) { db.run(sql, bind(p)); dirty = true; }
  const lastId = () => val('SELECT last_insert_rowid()');
  const tx = fn => { db.run('BEGIN'); try { const r = fn(); db.run('COMMIT'); return r; } catch (e) { db.run('ROLLBACK'); throw e; } };

  // ---------- session (kept in this browser) ----------
  const me = () => { try { return JSON.parse(sessionStorage.getItem('sk_demo_user') || 'null'); } catch (e) { return null; } };
  const setMe = u => { try { u ? sessionStorage.setItem('sk_demo_user', JSON.stringify(u)) : sessionStorage.removeItem('sk_demo_user'); } catch (e) {} };
  const need = (...roles) => { const u = me(); if (!u) fail('Please log in', 401); if (roles.length && !roles.includes(u.role)) fail('Not allowed for your role', 403); return u; };

  // ---------- saving the database between visits ----------
  const IDB = () => new Promise((ok, no) => { try { const r = indexedDB.open('skyops-demo', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } });
  async function idbGet(k) { const d = await IDB(); return new Promise(ok => { const t = d.transaction('kv').objectStore('kv').get(k); t.onsuccess = () => ok(t.result); t.onerror = () => ok(null); }); }
  async function idbSet(k, v) { const d = await IDB(); return new Promise(ok => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = ok; t.onerror = ok; }); }
  let saveT = 0;
  const save = () => { if (!dirty) return; dirty = false; clearTimeout(saveT); saveT = setTimeout(() => { idbSet('db5', db.export()).then(ping).catch(() => {}); }, 300); };
  const ping = () => { try { localStorage.setItem('sk_demo_ping', String(Date.now())); } catch (e) {} };

  // Move every date forward so "today" in the data is always the real today.
  function shiftDates() {
    db.run('CREATE TABLE IF NOT EXISTS demo_meta (k TEXT PRIMARY KEY, v TEXT)');
    const at = val("SELECT v FROM demo_meta WHERE k='today'") || GEN;
    const n = Math.round((ts(today()) - ts(at)) / 864e5);
    if (n !== 0) {
      const sh = `'${n >= 0 ? '+' : ''}${n} days'`, dt = c => `${c}=CASE WHEN ${c} IS NULL THEN NULL ELSE datetime(${c}, ${sh}) END`;
      tx(() => {
        db.run(`UPDATE flights SET ${dt('dep_at')}, ${dt('arr_at')}`);
        db.run(`UPDATE orders SET ${dt('created_at')}, ${dt('paid_at')}`);
        db.run(`UPDATE order_status_log SET ${dt('happened_at')}`);
        db.run(`UPDATE stock_moves SET ${dt('happened_at')}`);
        db.run(`UPDATE purchase_orders SET ${dt('created_at')}, ${dt('received_at')}, eta=date(eta, ${sh})`);
        db.run(`UPDATE promos SET ${dt('created_at')}`); db.run(`UPDATE customers SET ${dt('created_at')}`);
        for (const t of ['bags', 'notifications', 'reviews', 'miles', 'audit_log', 'upgrades']) db.run(`UPDATE ${t} SET ${dt('created_at')}`);
        db.run(`UPDATE cases SET ${dt('created_at')}, ${dt('updated_at')}`);
        // flights that are now in the past have flown; past order steps complete
        db.run(`UPDATE flights SET status='arrived' WHERE arr_at < ? AND status IN ('scheduled','checkin','boarding','departed','delayed')`, [now()]);
        // and flights moved into the future have not flown yet: undo their progress (statuses then follow the clock again)
        const fut = `SELECT id FROM flights WHERE dep_at > '${now()}'`;
        db.run(`UPDATE orders SET status = CASE WHEN EXISTS (SELECT 1 FROM flights f WHERE f.id=orders.flight_id AND f.dep_at < '${fmt(Date.now() + 3 * 3600e3)}') THEN 'checked_in' ELSE 'paid' END
          WHERE status IN ('boarded','completed') AND flight_id IN (${fut})`);
        db.run(`UPDATE orders SET status='paid' WHERE status='checked_in' AND flight_id IN (SELECT id FROM flights WHERE dep_at > '${fmt(Date.now() + 30 * 3600e3)}')`);
        db.run(`DELETE FROM bags WHERE created_at > '${now()}'`);
        db.run(`UPDATE flights SET status='scheduled' WHERE dep_at > ? AND status IN ('boarding','departed','arrived','delayed')`, [now()]);
      });
    }
    db.run("INSERT OR REPLACE INTO demo_meta VALUES ('today', ?)", [today()]); dirty = true;
  }

  let ready = null;
  async function init() {
    const SQL = await window.initSqlJs({ locateFile: f => f });
    let bytes = null;
    try { bytes = await idbGet('db5'); } catch (e) {}
    if (!bytes) { const b64 = await (await fetch('airastana-db.txt')).text(); const bin = atob(b64.trim()); bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); }
    db = new SQL.Database(bytes);
    shiftDates(); save();
  }

  // ---------- shared rules (as in api.php) ----------
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function seatLayout(f) {
    const bizRows = Math.floor(f.biz_seats / 4), eco = f.seats_total - bizRows * 4, ecoRows = Math.ceil(eco / 6), all = [];
    for (let r = 1; r <= bizRows; r++) for (const l of ['A', 'C', 'D', 'F']) all.push(r + l);
    const order = ['A', 'F', 'C', 'D', 'B', 'E'];
    for (let k = 0; k < ecoRows; k++) { const n = Math.min(6, eco - k * 6); order.slice(0, n).sort().forEach(l => all.push((bizRows + 1 + k) + l)); }
    return [all, bizRows, ecoRows];
  }
  function takenSeats(f) {
    const [all] = seatLayout(f);
    const ours = rows("SELECT seat FROM orders WHERE flight_id=? AND status<>'cancelled' AND seat IS NOT NULL", [f.id]).map(r => r.seat);
    const other = Math.max(0, f.seats_sold - ours.length), set = new Set(ours), pool = all.filter(s => !set.has(s)), r = rng(f.id * 7919);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    return ours.concat(pool.slice(0, other));
  }
  function promoFor(cid, intl) {
    if (!cid) return null;
    const seg = val('SELECT segment FROM customers WHERE id=?', [cid]);
    for (const p of rows('SELECT * FROM promos WHERE active=1 AND segment=? ORDER BY discount_pct DESC', [seg]))
      if (p.scope === 'all' || (p.scope === 'domestic' && !intl) || (p.scope === 'international' && intl)) return p;
    return null;
  }
  const flightRow = id => row(`SELECT f.*, r.origin, r.dest, r.duration_min, r.base_fare, r.intl, ao.city origin_city, ad.city dest_city
      FROM flights f JOIN routes r ON r.id=f.route_id JOIN airports ao ON ao.code=r.origin JOIN airports ad ON ad.code=r.dest WHERE f.id=?`, [id]);
  // passengers from agencies, the airport desk and the call centre: written in when a flight is opened in operations
  function fillManifest(f) {
    if (!f) return; const dep = ts(f.dep_at);
    if (dep < Date.now() - 2 * 864e5 || dep > Date.now() + 3 * 864e5 || f.status === 'cancelled') return;
    const ours = val("SELECT COUNT(*) FROM orders WHERE flight_id=? AND status<>'cancelled'", [f.id]);
    if (ours >= f.seats_sold) return;
    const [, bizRows] = seatLayout(f), seatsL = takenSeats(f).slice(ours), nC = val('SELECT MAX(id) FROM customers'), r = rng(f.id * 104729);
    const chan = ['agency', 'agency', 'agency', 'airport', 'airport', 'callcenter'];
    tx(() => {
      seatsL.forEach((seat, k) => {
        const biz = parseInt(seat) <= bizRows, p = r() * 100;
        const st = f.status === 'arrived' ? 'completed' : f.status === 'departed' ? 'boarded' : f.status === 'boarding' ? (p < 78 ? 'boarded' : 'checked_in') : dep - Date.now() < 30 * 3600e3 ? (p < 62 ? 'checked_in' : 'paid') : 'paid';
        const created = Math.min(Date.now() - 6e5, dep - Math.round(-Math.log(Math.max(.001, r())) * 12 * 864e5) - 3600e3 - r() * 82800e3);
        let ticket = Math.trunc(f.fare * (biz ? 2.6 : 1)); const code = '0' + (f.id * 400 + k).toString(36).toUpperCase().padStart(5, '0');
        const ft = biz ? 'business' : ['light', 'standard', 'standard', 'flex'][Math.floor(r() * 4)];
        if (ft === 'light') ticket = Math.round(ticket * .85); else if (ft === 'flex') ticket = Math.round(ticket * 1.3);
        const sm = r() < .05 ? ['halal', 'vegetarian', 'child', 'gluten_free'][Math.floor(r() * 4)] : '';
        q('INSERT INTO orders (code, customer_id, flight_id, cabin, seat, ticket_amount, extras_amount, discount_amount, total, promo_id, status, created_at, paid_at, channel, fare_type, special_meal) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
          [code, 2 + Math.floor(r() * (nC - 1)), f.id, biz ? 'business' : 'economy', seat, ticket, 0, 0, ticket, null, st, fmt(created), fmt(created + 3e5), chan[Math.floor(r() * 6)], ft, sm]);
        const oid = lastId();
        if (['checked_in', 'boarded', 'completed'].includes(st) && !(st === 'checked_in' && dep - Date.now() > 3 * 3600e3)) {
          const nb = biz ? 2 : { light: 0, standard: 1, flex: 2 }[ft];
          for (let b = 0; b < nb; b++) if (r() < .8) q('INSERT INTO bags (order_id, tag, weight, status, belt, created_at) VALUES (?,?,?,?,?,?)', [oid, 'KC' + String((oid * 7 + b * 13) % 1000000).padStart(6, '0'), 8 + Math.floor(r() * 16), 'dropped', null, fmt(dep - (60 + Math.floor(r() * 110)) * 6e4)]);
        }
        q('INSERT INTO order_status_log (order_id, status, happened_at, by_user) VALUES (?,?,?,?)', [oid, 'booked', fmt(created), 'partner booking']);
        q('INSERT INTO order_status_log (order_id, status, happened_at, by_user) VALUES (?,?,?,?)', [oid, st, fmt(created + 3e5), 'partner booking']);
      });
    });
  }
  // what the ticket includes and the price of each line (same rules as api.php)
  const USD_KZT = 457;
  const PCOLS = 'id, sku, name, name_ru, category, kind, icon, price, stock';
  function allowance(f, cabin) {
    const d = +f.duration_min;
    if (cabin === 'business') return { bags: 2, bag_kg: 32, drink: 9, hot: 9, snack: 9, kids: 9, airport: 9, menu_free: 1 };
    return { bags: 1, bag_kg: 23, drink: 1, hot: d >= 180 ? 1 : 0, snack: d >= 90 && d < 180 ? 1 : 0, kids: 0, airport: 0, menu_free: 0 };
  }
  function onMenu(p, f) {
    if (p.category !== 'meal' || p.kind === 'biz') return p.category !== 'meal';
    if (p.kind === 'hot' && +f.duration_min < 120) return false;
    if (p.sku === 'ML-BREAK' && +f.dep_at.slice(11, 13) >= 12) return false;
    return true;
  }
  function priceLines(items, f, cabin, used = {}) {
    const al = allowance(f, cabin), out = []; let extras = 0;
    for (const it of items || []) {
      const p = row('SELECT * FROM products WHERE id=?', [int(it.id)]), qty = Math.max(1, Math.min(5, int(it.qty || 1)));
      if (!p) continue;
      if (!onMenu(p, f)) fail(p.name + ' is not served on this flight');
      if (p.stock !== null && p.stock < qty) fail(p.name + ' is out of stock');
      const key = p.category === 'meal' ? p.kind : p.kind === 'airport' ? 'airport' : ''; let free = 0;
      if (key && al[key] !== undefined) { free = Math.min(qty, Math.max(0, al[key] - (used[key] || 0))); used[key] = (used[key] || 0) + free; }
      if (free) out.push([p, free, 0]);
      if (qty - free) { out.push([p, qty - free, p.price]); extras += (qty - free) * p.price; }
    }
    return [out, extras];
  }
  function saveLines(oid, lines, code) {
    for (const [p, qty, price] of lines) {
      q('INSERT INTO order_items (order_id, product_id, qty, price) VALUES (?,?,?,?)', [oid, p.id, qty, price]);
      if (p.stock !== null) { q('UPDATE products SET stock = stock - ? WHERE id=?', [qty, p.id]); q('INSERT INTO stock_moves (product_id, qty, reason, ref, happened_at) VALUES (?,?,?,?,?)', [p.id, -qty, 'sale', 'order ' + code, now()]); }
    }
  }
  const tier = n => n >= 12 ? 'gold' : n >= 5 ? 'silver' : 'basic';
  const logStatus = (oid, st, by) => q('INSERT INTO order_status_log (order_id, status, happened_at, by_user) VALUES (?,?,?,?)', [oid, st, now(), by]);

  // ---------- AI (as in ai.php) ----------
  const band = h => h < 3 ? 'evening' : h < 12 ? 'morning' : h < 17 ? 'day' : 'evening';
  function delayStats(before) {
    let sql = "SELECT route_id, dep_at, delay_min FROM flights WHERE status IN ('arrived','departed')"; const p = [];
    if (before) { sql += ' AND dep_at < ?'; p.push(before); }
    let all = 0, allD = 0; const r = {}, rb = {}, m = {};
    const add = (o, k, d) => { o[k] = o[k] || [0, 0]; o[k][0]++; o[k][1] += d; };
    for (const f of rows(sql, p)) { const d = f.delay_min >= 15 ? 1 : 0; all++; allD += d; add(r, f.route_id, d); add(rb, f.route_id + '|' + band(+f.dep_at.slice(11, 13)), d); add(m, +f.dep_at.slice(5, 7), d); }
    return { all: all ? allD / all : .2, n: all, r, rb, m };
  }
  function delayRisk(s, routeId, depAt) {
    const pAll = s.all, [nr, dr] = s.r[routeId] || [0, 0], pr = (dr + 10 * pAll) / (nr + 10);
    const [nb, dbb] = s.rb[routeId + '|' + band(+depAt.slice(11, 13))] || [0, 0], prb = (dbb + 6 * pr) / (nb + 6);
    const mo = +depAt.slice(5, 7); let mf = 1;
    if (s.m[mo] && pAll > 0) { const [nm, dm] = s.m[mo]; mf = ((dm + 20 * pAll) / (nm + 20)) / pAll; }
    else if ([1, 2].includes(mo) && s.m[12]) { const [nm, dm] = s.m[12]; mf = ((dm + 20 * pAll) / (nm + 20)) / pAll; }
    return Math.max(.02, Math.min(.9, prb * mf));
  }
  function delayEval() {
    const cut = addDays(today(), -14) + ' 00:00:00', s = delayStats(cut);
    const test = rows("SELECT route_id, dep_at, delay_min FROM flights WHERE status IN ('arrived','departed') AND dep_at >= ?", [cut]);
    if (!test.length) return {};
    const pred = test.map(f => [delayRisk(s, f.route_id, f.dep_at), f.delay_min >= 15 ? 1 : 0]).sort((a, b) => b[0] - a[0]);
    const n = pred.length, top = Math.max(1, Math.round(n * .2));
    const rateAll = pred.reduce((a, p) => a + p[1], 0) / n, rateTop = pred.slice(0, top).reduce((a, p) => a + p[1], 0) / top;
    let br = 0, bb = 0; for (const [p, y] of pred) { br += (p - y) ** 2; bb += (s.all - y) ** 2; }
    return { test_flights: n, delay_rate: r1(rateAll * 100), top20_rate: r1(rateTop * 100), lift: rateAll > 0 ? r2(rateTop / rateAll) : null, brier: r4(br / n), brier_base: r4(bb / n), improvement: bb > 0 ? r1((1 - br / bb) * 100) : 0 };
  }
  function bookingCurve() {
    const cnt = new Array(61).fill(0); let n = 0;
    for (const r of rows("SELECT o.created_at, f.dep_at FROM orders o JOIN flights f ON f.id=o.flight_id WHERE f.status='arrived' AND o.status<>'cancelled'")) {
      const d = Math.max(0, Math.min(60, Math.floor((ts(r.dep_at) - ts(r.created_at)) / 864e5))); cnt[d]++; n++;
    }
    const curve = []; let acc = 0; for (let d = 60; d >= 0; d--) { acc += cnt[d]; curve[d] = n ? acc / n : Math.exp(-d / 12); }
    return curve;
  }
  function addLf(o, f) { const wd = isoDay(f.dep_at), lf = f.seats_sold / f.seats_total, k = f.route_id; o[k] = o[k] || { s: 0, n: 0, w: {} }; o[k].s += lf; o[k].n++; o[k].w[wd] = o[k].w[wd] || { s: 0, n: 0 }; o[k].w[wd].s += lf; o[k].w[wd].n++; return lf; }
  function routeLoad() { const out = {}; for (const f of rows("SELECT route_id, dep_at, seats_sold, seats_total FROM flights WHERE status='arrived'")) addLf(out, f); return out; }
  function histLf(rl, routeId, depAt) { const r = rl[routeId]; if (!r) return .75; const base = r.s / r.n, w = r.w[isoDay(depAt)]; return w ? (w.s + 3 * base) / (w.n + 3) : base; }
  function forecastFlight(f, curve, rl) {
    const daysOut = Math.max(0, (ts(f.dep_at) - Date.now()) / 864e5), g = curve[Math.min(60, Math.floor(daysOut))] ?? 1;
    const hist = histLf(rl, f.route_id, f.dep_at), sold = f.seats_sold / f.seats_total, pace = g > .05 ? sold / g : hist;
    const w = Math.max(.15, Math.min(.85, g)), lf = Math.max(sold, Math.min(1, w * pace + (1 - w) * hist));
    const base = { lf: r1(lf * 100), hist: r1(hist * 100), booked_share: Math.round(g * 100), pax: Math.round(lf * f.seats_total) };
    if (daysOut < 1) return Object.assign(base, { change: 0, rec_fare: f.fare ?? f.base_fare, why: 'closing' });
    let chg = 0, why = 'usual';
    if (lf >= .93) { chg = 15; why = 'sellout'; } else if (lf >= .85) { chg = 7; why = 'high'; } else if (lf < .55) { chg = -12; why = 'weak'; } else if (lf < .65) { chg = -6; why = 'low'; }
    const rec = Math.round(f.base_fare * (1 + chg / 100) / 500) * 500;
    return Object.assign(base, { change: f.fare > 0 ? Math.round((rec / f.fare - 1) * 100) : chg, rec_fare: rec, why });
  }
  function loadEval() {
    const cut = addDays(today(), -14) + ' 00:00:00', rl = {}; let sum = 0, n0 = 0;
    for (const f of rows("SELECT route_id, dep_at, seats_sold, seats_total FROM flights WHERE status='arrived' AND dep_at < ?", [cut])) { sum += addLf(rl, f); n0++; }
    if (!n0) return {};
    const avg = sum / n0; let e1 = 0, e0 = 0, n = 0;
    for (const f of rows("SELECT route_id, dep_at, seats_sold, seats_total FROM flights WHERE status='arrived' AND dep_at >= ?", [cut])) { const a = f.seats_sold / f.seats_total; e1 += Math.abs(histLf(rl, f.route_id, f.dep_at) - a); e0 += Math.abs(avg - a); n++; }
    return n ? { flights: n, mae: r1(e1 / n * 100), mae_base: r1(e0 / n * 100), improvement: r1((1 - e1 / e0) * 100) } : {};
  }
  function stockPlan() {
    const use = {}; for (const r of rows("SELECT product_id, SUM(-qty) q FROM stock_moves WHERE reason='sale' AND happened_at >= ? GROUP BY product_id", [addDays(today(), -14)])) use[r.product_id] = r.q / 14;
    const paxPast = int(val("SELECT COALESCE(SUM(seats_sold),0) FROM flights WHERE dep_at >= ? AND dep_at < ? AND status IN ('arrived','departed')", [addDays(today(), -7), today()]));
    const curve = bookingCurve(), rl = routeLoad(); let paxNext = 0;
    for (const f of rows("SELECT f.*, r.base_fare FROM flights f JOIN routes r ON r.id=f.route_id WHERE f.dep_at >= ? AND f.dep_at < ? AND f.status<>'cancelled'", [now(), addDays(today(), 8)])) paxNext += forecastFlight(f, curve, rl).pax;
    const growth = paxPast > 0 ? Math.max(.6, Math.min(1.6, paxNext / paxPast)) : 1;
    const onOrder = {}; for (const r of rows("SELECT product_id, SUM(qty) q FROM purchase_orders WHERE status='ordered' GROUP BY product_id")) onOrder[r.product_id] = r.q;
    const items = rows("SELECT p.*, s.name supplier, s.lead_days FROM products p LEFT JOIN suppliers s ON s.id=p.supplier_id WHERE p.stock IS NOT NULL ORDER BY p.category, p.name").map(p => {
      const daily = (use[p.id] || 0) * growth, cover = daily > 0 ? p.stock / daily : 99, oo = onOrder[p.id] || 0;
      const need = daily * (p.lead_days + 7) + p.reorder_level, sug = Math.ceil(Math.max(0, need - p.stock - oo) / 10) * 10, alert = p.stock <= p.reorder_level;
      const level = alert && (cover < p.lead_days || p.stock <= p.reorder_level * .5) ? 'critical' : alert ? 'low' : 'ok';
      return { id: p.id, sku: p.sku, name: p.name, name_ru: p.name_ru, category: p.category, stock: p.stock, reorder_level: p.reorder_level, daily: r1(daily), cover_days: r1(cover), on_order: oo,
        suggest: alert ? Math.max(sug, 10) : sug, alert, level, supplier: p.supplier, supplier_id: p.supplier_id, lead_days: p.lead_days, unit_cost: p.unit_cost };
    });
    return { items, growth: r2(growth), pax_next7: paxNext, pax_last7: paxPast };
  }

  // ---------- actions (as in api.php) ----------
  const A = {
    me: () => ({ user: me() }),
    login(i) {
      const u = row('SELECT * FROM users WHERE email=?', [String(i.email || '').trim().toLowerCase()]);
      const okPw = u && (u.pass_hash.startsWith('demo:') ? u.pass_hash === 'demo:' + i.password : i.password === 'demo2026');
      if (!okPw) fail('Wrong e-mail or password', 401);
      const user = { id: u.id, email: u.email, role: u.role, name: u.name, customer_id: u.customer_id || null }; setMe(user); return { user };
    },
    logout() { setMe(null); return { ok: 1 }; },
    register(i) {
      const email = String(i.email || '').trim().toLowerCase(), name = String(i.name || '').trim(), seg = ['student', 'family', 'business', 'regular'].includes(i.segment) ? i.segment : 'regular';
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || name.length < 3 || String(i.password || '').length < 6) fail('Enter your name, a valid e-mail and a password of 6+ characters');
      if (val('SELECT id FROM users WHERE email=?', [email])) fail('This e-mail is already registered');
      q('INSERT INTO customers (name, email, phone, city, segment, birth_year, created_at) VALUES (?,?,?,?,?,?,?)', [name, email, i.phone || '', i.city || 'Almaty', seg, null, now()]);
      const cid = lastId(); q('INSERT INTO users (email, pass_hash, role, name, customer_id) VALUES (?,?,?,?,?)', [email, 'demo:' + i.password, 'customer', name, cid]);
      const user = { id: lastId(), email, role: 'customer', name, customer_id: cid }; setMe(user); return { user };
    },
    airports: () => ({ airports: rows("SELECT a.* FROM airports a WHERE a.code IN (SELECT origin FROM routes) OR a.code IN (SELECT dest FROM routes) ORDER BY a.country<>'Kazakhstan', a.city"), routes: rows('SELECT id, origin, dest FROM routes') }),
    search(i) {
      const from = i.from || '', to = i.to || '', date = i.date || today(), u = me();
      const list = rows(`SELECT f.id, f.flight_no, f.dep_at, f.arr_at, f.aircraft, f.seats_total, f.seats_sold, f.fare, f.status, f.route_id, r.origin, r.dest, r.duration_min, r.intl, ao.city origin_city, ad.city dest_city
        FROM flights f JOIN routes r ON r.id=f.route_id JOIN airports ao ON ao.code=r.origin JOIN airports ad ON ad.code=r.dest
        WHERE f.dep_at >= ? AND f.dep_at < ? AND f.dep_at > ? AND f.status IN ('scheduled','checkin')` + (from ? ' AND r.origin=?' : '') + (to ? ' AND r.dest=?' : '') + ' ORDER BY f.dep_at LIMIT 60',
        [date + ' 00:00:00', addDays(date, 3) + ' 00:00:00', now()].concat(from ? [from] : [], to ? [to] : []));
      const ds = delayStats();
      list.forEach(f => { const p = promoFor(u && u.customer_id, f.intl); f.promo_pct = p ? p.discount_pct : 0; f.price = Math.round(f.fare * (1 - f.promo_pct / 100)); f.seats_left = f.seats_total - f.seats_sold; f.ontime = Math.round((1 - delayRisk(ds, f.route_id, f.dep_at)) * 100); });
      return { flights: list };
    },
    flight(i) {
      const f = flightRow(int(i.id)); if (!f) fail('Flight not found', 404);
      const u = me(), p = promoFor(u && u.customer_id, f.intl), [all, bizRows, ecoRows] = seatLayout(f), ds = delayStats();
      const extras = rows('SELECT ' + PCOLS + " FROM products WHERE sku<>'ML-BIZ' ORDER BY category, price").filter(e => onMenu(e, f)).map(e => { e.available = e.stock === null || e.stock > 0; delete e.stock; return e; });
      return { flight: f, promo: p, biz_rows: bizRows, eco_rows: ecoRows, seats: all, taken: takenSeats(f), rate: USD_KZT, allowance: { economy: allowance(f, 'economy'), business: allowance(f, 'business') },
        ontime: Math.round((1 - delayRisk(ds, f.route_id, f.dep_at)) * 100), extras };
    },
    book(i) {
      const u = need('customer');
      return tx(() => {
        const f = flightRow(int(i.flight_id));
        if (!f || ts(f.dep_at) < Date.now() || !['scheduled', 'checkin'].includes(f.status)) fail('This flight is no longer on sale');
        if (f.seats_sold >= f.seats_total) fail('The flight is sold out');
        const cabin = i.cabin === 'business' ? 'business' : 'economy', seat = String(i.seat || '').trim().toUpperCase(), [all, bizRows] = seatLayout(f);
        if (!all.includes(seat)) fail('Choose a seat');
        if ((parseInt(seat) <= bizRows) !== (cabin === 'business')) fail('This seat is in the other cabin');
        if (takenSeats(f).includes(seat)) fail('Seat ' + seat + ' was just taken, choose another');
        const ticket = Math.trunc(f.fare * (cabin === 'business' ? 2.6 : 1)), promo = promoFor(u.customer_id, f.intl), disc = promo ? Math.round(ticket * promo.discount_pct / 100) : 0;
        const [lines, extras] = priceLines(i.items, f, cabin);
        const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let code;
        do { code = Array.from({ length: 6 }, () => L[Math.floor(Math.random() * 32)]).join(''); } while (val('SELECT id FROM orders WHERE code=?', [code]));
        const total = ticket - disc + extras;
        q('INSERT INTO orders (code, customer_id, flight_id, cabin, seat, ticket_amount, extras_amount, discount_amount, total, promo_id, status, created_at, paid_at, channel) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
          [code, u.customer_id, f.id, cabin, seat, ticket, extras, disc, total, promo ? promo.id : null, 'booked', now(), null, i.mobile ? 'mobile' : 'web']);
        const oid = lastId();
        saveLines(oid, lines, code);
        q('UPDATE flights SET seats_sold = seats_sold + 1 WHERE id=?', [f.id]); logStatus(oid, 'booked', u.name);
        return { code, total, discount: disc, promo: promo ? promo.name : null };
      });
    },
    pay(i) {
      const u = need('customer'), o = row('SELECT * FROM orders WHERE code=? AND customer_id=?', [i.code || '', u.customer_id]);
      if (!o) fail('Order not found', 404); if (o.status !== 'booked') fail('This order is already paid');
      q("UPDATE orders SET status='paid', paid_at=? WHERE id=?", [now(), o.id]); logStatus(o.id, 'paid', 'test payment gateway');
      return { ok: 1, payment_ref: 'TEST-' + Math.random().toString(16).slice(2, 12).toUpperCase() };
    },
    checkin(i) {
      const u = need('customer'), o = row('SELECT o.*, f.dep_at FROM orders o JOIN flights f ON f.id=o.flight_id WHERE o.code=? AND o.customer_id=?', [i.code || '', u.customer_id]);
      if (!o) fail('Order not found', 404); if (o.status !== 'paid') fail('Only paid tickets can be checked in');
      if (ts(o.dep_at) - Date.now() > 30 * 3600e3) fail('Online check-in opens 30 hours before departure');
      q("UPDATE orders SET status='checked_in' WHERE id=?", [o.id]); logStatus(o.id, 'checked_in', u.name); return { ok: 1 };
    },
    cancel(i) {
      const u = need('customer'), o = row('SELECT * FROM orders WHERE code=? AND customer_id=?', [i.code || '', u.customer_id]);
      if (!o || !['booked', 'paid'].includes(o.status)) fail('This order cannot be cancelled');
      tx(() => {
        q("UPDATE orders SET status='cancelled' WHERE id=?", [o.id]); q('UPDATE flights SET seats_sold = seats_sold - 1 WHERE id=?', [o.flight_id]);
        for (const it of rows('SELECT oi.*, p.stock FROM order_items oi JOIN products p ON p.id=oi.product_id WHERE oi.order_id=?', [o.id])) {
          if (it.stock === null) continue;
          q('UPDATE products SET stock = stock + ? WHERE id=?', [it.qty, it.product_id]); q('INSERT INTO stock_moves (product_id, qty, reason, ref, happened_at) VALUES (?,?,?,?,?)', [it.product_id, it.qty, 'return', 'order ' + o.code, now()]);
        }
        logStatus(o.id, 'cancelled', u.name);
      });
      return { ok: 1 };
    },
    catalog() {
      const u = me();
      const items = rows('SELECT ' + PCOLS + " FROM products WHERE category IN ('meal','dutyfree') AND sku<>'ML-BIZ' ORDER BY category, kind, price").map(e => { e.available = e.stock === null || e.stock > 0; delete e.stock; return e; });
      let trips = [];
      if (u && u.role === 'customer') {
        trips = rows(`SELECT o.code, o.cabin, o.seat, o.status, f.id flight_id, f.flight_no, f.dep_at, r.origin, r.dest, r.intl, r.duration_min, ao.city origin_city, ad.city dest_city
          FROM orders o JOIN flights f ON f.id=o.flight_id JOIN routes r ON r.id=f.route_id JOIN airports ao ON ao.code=r.origin JOIN airports ad ON ad.code=r.dest
          WHERE o.customer_id=? AND o.status IN ('booked','paid','checked_in') AND f.dep_at > ? ORDER BY f.dep_at LIMIT 10`, [u.customer_id, fmt(Date.now() + 3 * 3600e3)]);
        const meals = rows('SELECT ' + PCOLS + " FROM products WHERE category='meal'");
        trips.forEach(tr => { const ff = flightRow(tr.flight_id); tr.allowance = allowance(ff, tr.cabin); tr.menu = meals.filter(p => onMenu(p, ff)).map(p => p.id); });
      }
      return { items, trips, rate: USD_KZT };
    },
    addon(i) {
      const u = need('customer'), o = row('SELECT * FROM orders WHERE code=? AND customer_id=?', [i.code || '', u.customer_id]);
      if (!o || !['booked', 'paid', 'checked_in'].includes(o.status)) fail('This ticket cannot take orders');
      const f = flightRow(o.flight_id);
      if (ts(f.dep_at) - Date.now() < 3 * 3600e3) fail('Pre-orders close 3 hours before departure');
      const used = {};
      for (const x of rows('SELECT p.category, p.kind, oi.qty FROM order_items oi JOIN products p ON p.id=oi.product_id WHERE oi.order_id=? AND oi.price=0', [o.id])) {
        const k = x.category === 'meal' ? x.kind : x.kind === 'airport' ? 'airport' : ''; if (k) used[k] = (used[k] || 0) + x.qty;
      }
      const extras = tx(() => {
        const [lines, ex] = priceLines(i.items, f, o.cabin, used);
        if (!lines.length) fail('Your basket is empty');
        saveLines(o.id, lines, o.code);
        q('UPDATE orders SET extras_amount = extras_amount + ?, total = total + ? WHERE id=?', [ex, ex, o.id]);
        return ex;
      });
      return { ok: 1, charged: extras, payment_ref: 'TEST-' + Math.random().toString(16).slice(2, 12).toUpperCase() };
    },
    my_orders() {
      const u = need('customer');
      const list = rows(`SELECT o.*, f.flight_no, f.dep_at, f.arr_at, f.status flight_status, f.delay_min, f.gate, r.origin, r.dest, r.intl, r.duration_min, ao.city origin_city, ad.city dest_city
        FROM orders o JOIN flights f ON f.id=o.flight_id JOIN routes r ON r.id=f.route_id JOIN airports ao ON ao.code=r.origin JOIN airports ad ON ad.code=r.dest
        WHERE o.customer_id=? ORDER BY f.dep_at DESC LIMIT 40`, [u.customer_id]);
      list.forEach(o => { o.allowance = allowance(o, o.cabin); o.items = rows('SELECT p.sku, p.name, p.name_ru, p.category, p.kind, p.icon, oi.qty, oi.price FROM order_items oi JOIN products p ON p.id=oi.product_id WHERE oi.order_id=?', [o.id]); o.log = rows('SELECT status, happened_at AS at FROM order_status_log WHERE order_id=? ORDER BY happened_at, id', [o.id]); });
      const c = row('SELECT * FROM customers WHERE id=?', [u.customer_id]), flown = int(val("SELECT COUNT(*) FROM orders WHERE customer_id=? AND status='completed'", [u.customer_id]));
      return { rate: USD_KZT, orders: list, customer: c, flown, tier: tier(flown), promos: rows('SELECT name, discount_pct, scope FROM promos WHERE active=1 AND segment=?', [c.segment]) };
    },
    ops_flights(i) {
      need('staff', 'manager'); const date = i.date || today();
      for (const x of rows('SELECT id FROM flights WHERE dep_at >= ? AND dep_at < ?', [date + ' 00:00:00', addDays(date, 1) + ' 00:00:00'])) fillManifest(flightRow(x.id));
      const list = rows(`SELECT f.*, r.origin, r.dest, r.intl,
        (SELECT COUNT(*) FROM orders o WHERE o.flight_id=f.id AND o.status IN ('paid','checked_in','boarded','completed')) pax,
        (SELECT COUNT(*) FROM orders o WHERE o.flight_id=f.id AND o.status IN ('checked_in','boarded','completed')) checked,
        (SELECT COUNT(*) FROM orders o WHERE o.flight_id=f.id AND o.status IN ('boarded','completed')) boarded
        FROM flights f JOIN routes r ON r.id=f.route_id WHERE f.dep_at >= ? AND f.dep_at < ? ORDER BY f.dep_at`, [date + ' 00:00:00', addDays(date, 1) + ' 00:00:00']);
      const ds = delayStats(); list.forEach(f => f.risk = Math.round(delayRisk(ds, f.route_id, f.dep_at) * 100));
      return { flights: list };
    },
    set_flight(i) {
      const u = need('staff', 'manager'), st = i.status || '';
      if (!['scheduled', 'checkin', 'boarding', 'departed', 'arrived', 'delayed', 'cancelled'].includes(st)) fail('Unknown status');
      q('UPDATE flights SET status=?, delay_min=? WHERE id=?', [st, Math.max(0, int(i.delay_min)), int(i.id)]);
      if (st === 'arrived') for (const o of rows("SELECT id FROM orders WHERE flight_id=? AND status='boarded'", [int(i.id)])) { q("UPDATE orders SET status='completed' WHERE id=?", [o.id]); logStatus(o.id, 'completed', u.name); }
      return { ok: 1 };
    },
    flight_pax: i => (need('staff', 'manager'), fillManifest(flightRow(int(i.id))), { pax: rows(`SELECT o.id, o.code, o.seat, o.cabin, o.status, o.total, o.channel, c.name, c.segment,
        (SELECT COUNT(*) FROM order_items oi JOIN products p ON p.id=oi.product_id WHERE oi.order_id=o.id AND p.category='meal') meals,
        (SELECT COUNT(*) FROM order_items oi JOIN products p ON p.id=oi.product_id WHERE oi.order_id=o.id AND p.sku='SV-BAG23') bags
        FROM orders o JOIN customers c ON c.id=o.customer_id WHERE o.flight_id=? ORDER BY o.status, o.seat`, [int(i.id)]) }),
    set_order(i) {
      const u = need('staff', 'manager'), o = row('SELECT * FROM orders WHERE id=?', [int(i.id)]), to = i.status || '';
      if (!o || !FLOW.includes(to)) fail('Unknown order or status');
      if (FLOW.indexOf(to) !== FLOW.indexOf(o.status) + 1) fail('Orders move one step at a time: ' + FLOW.join(' → '));
      if (to === 'paid') q('UPDATE orders SET status=?, paid_at=? WHERE id=?', [to, now(), o.id]); else q('UPDATE orders SET status=? WHERE id=?', [to, o.id]);
      logStatus(o.id, to, u.name); return { ok: 1 };
    },
    stock: () => (need('staff', 'manager'), { plan: stockPlan(),
      pos: rows("SELECT po.*, p.sku, p.name, p.name_ru, s.name supplier FROM purchase_orders po JOIN products p ON p.id=po.product_id JOIN suppliers s ON s.id=po.supplier_id ORDER BY CASE WHEN po.status='ordered' THEN 0 ELSE 1 END, po.created_at DESC LIMIT 12"),
      moves: rows('SELECT m.*, m.happened_at AS at, p.sku, p.name, p.name_ru FROM stock_moves m JOIN products p ON p.id=m.product_id ORDER BY m.happened_at DESC, m.id DESC LIMIT 15') }),
    receive_po(i) {
      need('staff', 'manager'); const po = row("SELECT * FROM purchase_orders WHERE id=? AND status='ordered'", [int(i.id)]); if (!po) fail('Purchase order not found');
      tx(() => { q("UPDATE purchase_orders SET status='received', received_at=? WHERE id=?", [now(), po.id]); q('UPDATE products SET stock = stock + ? WHERE id=?', [po.qty, po.product_id]); q('INSERT INTO stock_moves (product_id, qty, reason, ref, happened_at) VALUES (?,?,?,?,?)', [po.product_id, po.qty, 'receipt', 'PO-' + po.id, now()]); });
      return { ok: 1 };
    },
    reorder(i) {
      const u = need('manager'), p = row('SELECT p.*, s.lead_days FROM products p JOIN suppliers s ON s.id=p.supplier_id WHERE p.id=?', [int(i.product_id)]), qty = int(i.qty);
      if (!p || qty <= 0) fail('Choose a product and a quantity');
      const eta = addDays(today(), p.lead_days);
      q('INSERT INTO purchase_orders (supplier_id, product_id, qty, status, created_at, eta, received_at, created_by) VALUES (?,?,?,?,?,?,?,?)', [p.supplier_id, p.id, qty, 'ordered', now(), eta, null, u.name]);
      return { ok: 1, eta };
    },
    suppliers: () => (need('staff', 'manager'), { suppliers: rows(`SELECT s.*, (SELECT COUNT(*) FROM products p WHERE p.supplier_id=s.id) products,
        (SELECT COUNT(*) FROM purchase_orders po WHERE po.supplier_id=s.id AND po.status='ordered') open_pos FROM suppliers s ORDER BY s.lead_days`) }),
    dashboard(i) {
      need('manager'); const days = [7, 30, 60].includes(int(i.days)) ? int(i.days) : 30;
      const from = addDays(today(), -days) + ' 00:00:00', prevFrom = addDays(today(), -2 * days) + ' 00:00:00', paid = "o.status IN ('paid','checked_in','boarded','completed') AND o.channel IN ('web','mobile')";
      const k = row(`SELECT COALESCE(SUM(o.total),0) revenue, COUNT(*) tickets, COALESCE(SUM(o.extras_amount),0) extras, COALESCE(SUM(o.discount_amount),0) discounts FROM orders o WHERE ${paid} AND o.created_at >= ?`, [from]);
      const kp = row(`SELECT COALESCE(SUM(o.total),0) revenue, COUNT(*) tickets FROM orders o WHERE ${paid} AND o.created_at >= ? AND o.created_at < ?`, [prevFrom, from]);
      const ops = row("SELECT AVG(1.0*seats_sold/seats_total) lf, AVG(CASE WHEN delay_min < 15 THEN 1.0 ELSE 0 END) ontime, COUNT(*) n FROM flights WHERE status IN ('arrived','departed') AND dep_at >= ?", [from]);
      const opsP = row("SELECT AVG(1.0*seats_sold/seats_total) lf, AVG(CASE WHEN delay_min < 15 THEN 1.0 ELSE 0 END) ontime FROM flights WHERE status IN ('arrived','departed') AND dep_at >= ? AND dep_at < ?", [prevFrom, from]);
      const alerts = stockPlan().items.filter(x => x.alert);
      const t0 = row(`SELECT COUNT(*) n, COALESCE(SUM(total),0) s FROM orders o WHERE ${paid} AND o.created_at >= ?`, [today() + ' 00:00:00']);
      return { days, kpi: { revenue: k.revenue, revenue_prev: kp.revenue, tickets: k.tickets, tickets_prev: kp.tickets, ancillary_share: k.revenue > 0 ? r1(k.extras / k.revenue * 100) : 0, discounts: k.discounts,
          load_factor: r1((ops.lf || 0) * 100), load_factor_prev: r1((opsP.lf || 0) * 100), ontime: r1((ops.ontime || 0) * 100), ontime_prev: r1((opsP.ontime || 0) * 100), flights: ops.n,
          alerts: alerts.length, today_orders: t0.n, today_revenue: t0.s },
        alerts,
        daily: rows(`SELECT DATE(o.created_at) d, SUM(o.total) revenue, COUNT(*) tickets FROM orders o WHERE ${paid} AND o.created_at >= ? GROUP BY DATE(o.created_at) ORDER BY d`, [from]),
        routes: rows(`SELECT r.origin, r.dest, COUNT(*) flights, AVG(1.0*f.seats_sold/f.seats_total) lf, AVG(CASE WHEN f.delay_min < 15 THEN 1.0 ELSE 0 END) ontime
          FROM flights f JOIN routes r ON r.id=f.route_id WHERE f.status IN ('arrived','departed') AND f.dep_at >= ? GROUP BY r.id, r.origin, r.dest ORDER BY lf DESC`, [from]),
        segments: rows(`SELECT c.segment, COUNT(*) tickets, SUM(o.total) revenue FROM orders o JOIN customers c ON c.id=o.customer_id WHERE ${paid} AND o.created_at >= ? GROUP BY c.segment ORDER BY revenue DESC`, [from]),
        latest: rows('SELECT o.code, o.total, o.status, o.channel, o.created_at, c.name, f.flight_no, r.origin, r.dest FROM orders o JOIN customers c ON c.id=o.customer_id JOIN flights f ON f.id=o.flight_id JOIN routes r ON r.id=f.route_id WHERE o.channel IN (\'web\',\'mobile\') ORDER BY o.created_at DESC, o.id DESC LIMIT 8'),
        server_time: now() };
    },
    crm(i) {
      need('manager', 'staff');
      const segs = rows(`SELECT c.segment, COUNT(DISTINCT c.id) customers, COUNT(o.id) orders, COALESCE(SUM(o.total),0) revenue
        FROM customers c LEFT JOIN orders o ON o.customer_id=c.id AND o.status IN ('paid','checked_in','boarded','completed') GROUP BY c.segment ORDER BY revenue DESC`);
      const s = '%' + String(i.search || '').trim() + '%', seg = i.segment || '';
      const list = rows(`SELECT c.id, c.name, c.email, c.city, c.segment, COUNT(o.id) orders, COALESCE(SUM(o.total),0) spent, MAX(o.created_at) last_order,
        SUM(CASE WHEN o.status='completed' THEN 1 ELSE 0 END) flown
        FROM customers c LEFT JOIN orders o ON o.customer_id=c.id AND o.status<>'cancelled'
        WHERE (c.name LIKE ? OR c.email LIKE ?)` + (seg ? ' AND c.segment=?' : '') + ' GROUP BY c.id, c.name, c.email, c.city, c.segment ORDER BY spent DESC LIMIT 60', [s, s].concat(seg ? [seg] : []));
      list.forEach(c => c.tier = tier(int(c.flown)));
      const promos = rows(`SELECT p.*, (SELECT COUNT(*) FROM orders o WHERE o.promo_id=p.id) uses, (SELECT COALESCE(SUM(discount_amount),0) FROM orders o WHERE o.promo_id=p.id) given,
        (SELECT COUNT(*) FROM customers c WHERE c.segment=p.segment) reach FROM promos p ORDER BY p.active DESC, p.id`);
      return { segments: segs, customers: list, promos };
    },
    customer(i) {
      need('manager', 'staff'); const c = row('SELECT * FROM customers WHERE id=?', [int(i.id)]); if (!c) fail('Customer not found', 404);
      const orders = rows(`SELECT o.code, o.cabin, o.seat, o.total, o.discount_amount, o.status, o.created_at, o.channel, f.flight_no, f.dep_at, r.origin, r.dest
        FROM orders o JOIN flights f ON f.id=o.flight_id JOIN routes r ON r.id=f.route_id WHERE o.customer_id=? ORDER BY f.dep_at DESC`, [c.id]);
      const flown = orders.filter(o => o.status === 'completed').length;
      return { customer: c, orders, flown, tier: tier(flown), spent: orders.reduce((a, o) => a + (o.status === 'cancelled' ? 0 : o.total), 0),
        favourite_route: row("SELECT r.origin, r.dest, COUNT(*) n FROM orders o JOIN flights f ON f.id=o.flight_id JOIN routes r ON r.id=f.route_id WHERE o.customer_id=? AND o.status<>'cancelled' GROUP BY r.origin, r.dest ORDER BY n DESC LIMIT 1", [c.id]),
        favourite_extra: row('SELECT p.sku, p.name, p.name_ru, SUM(oi.qty) n FROM order_items oi JOIN orders o ON o.id=oi.order_id JOIN products p ON p.id=oi.product_id WHERE o.customer_id=? AND oi.price > 0 GROUP BY p.sku, p.name, p.name_ru ORDER BY n DESC LIMIT 1', [c.id]) };
    },
    promo_save(i) {
      need('manager'); const id = int(i.id), seg = ['student', 'family', 'business', 'regular'].includes(i.segment) ? i.segment : 'student', scope = ['domestic', 'international', 'all'].includes(i.scope) ? i.scope : 'all';
      const pct = Math.max(1, Math.min(50, int(i.discount_pct ?? 10))), name = String(i.name || '').trim() || seg[0].toUpperCase() + seg.slice(1) + ` -${pct}% (${scope})`;
      if (id) q('UPDATE promos SET name=?, segment=?, discount_pct=?, scope=?, active=? WHERE id=?', [name, seg, pct, scope, int(i.active ?? 1) ? 1 : 0, id]);
      else q('INSERT INTO promos (name, segment, discount_pct, scope, active, created_at) VALUES (?,?,?,?,?,?)', [name, seg, pct, scope, 1, now()]);
      return { ok: 1 };
    },
    ai() {
      need('manager'); const curve = bookingCurve(), rl = routeLoad(), ds = delayStats();
      const up = rows("SELECT f.*, r.origin, r.dest, r.base_fare, r.intl FROM flights f JOIN routes r ON r.id=f.route_id WHERE f.dep_at > ? AND f.dep_at < ? AND f.status IN ('scheduled','checkin') ORDER BY f.dep_at", [now(), addDays(today(), 15)])
        .map(f => Object.assign(f, forecastFlight(f, curve, rl), { risk: Math.round(delayRisk(ds, f.route_id, f.dep_at) * 100) }));
      up.sort((x, y) => ((x.rec_fare == x.fare) - (y.rec_fare == y.fare)) || (x.dep_at < y.dep_at ? -1 : x.dep_at > y.dep_at ? 1 : 0));
      const by = {}; for (const f of rows("SELECT dep_at, delay_min FROM flights WHERE status IN ('arrived','departed')")) { const b = band(+f.dep_at.slice(11, 13)); by[b] = by[b] || [0, 0]; by[b][0]++; by[b][1] += f.delay_min >= 15 ? 1 : 0; }
      return { flights: up, delay_eval: delayEval(), load_eval: loadEval(), curve: { 0: Math.round(curve[0] * 100), 3: Math.round(curve[3] * 100), 7: Math.round(curve[7] * 100), 14: Math.round(curve[14] * 100), 30: Math.round(curve[30] * 100) },
        bands: ['morning', 'day', 'evening'].map(b => ({ band: b, rate: by[b] ? r1(by[b][1] / by[b][0] * 100) : 0 })), stock: stockPlan() };
    },
    set_fare(i) { need('manager'); const fare = int(i.fare); if (fare < 5000) fail('Fare is too low'); q('UPDATE flights SET fare=? WHERE id=?', [fare, int(i.id)]); return { ok: 1 }; },
    reset_demo: async () => { try { await idbSet('db5', null); } catch (e) {} setMe(null); location.reload(); return { ok: 1 }; }
  };

  // the newer modules (staff, manager, passenger) live in demo-ext.js and extend these actions
  window.DemoCore = { A, rows, row, val, q, tx, lastId, fail, me, need, now, today, ts, fmt, addDays, isoDay, int, r1, r2, rng, seatLayout, takenSeats, promoFor, flightRow, fillManifest,
    allowance, onMenu, priceLines, saveLines, logStatus, delayStats, delayRisk, bookingCurve, routeLoad, forecastFlight, stockPlan, band, USD_KZT, PCOLS, FLOW };
  window.DemoAPI = {
    async call(a, data) {
      ready = ready || init(); await ready;
      const fn = A[a]; if (!fn) fail('Unknown action');
      const res = await fn(JSON.parse(JSON.stringify(data || {})));
      save(); return JSON.parse(JSON.stringify(res));
    }
  };
  // other tabs of this browser see each other's orders (phone view and manager view side by side)
  window.addEventListener('storage', e => { if (e.key === 'sk_demo_ping' && db) idbGet('db5').then(b => { if (b) db = new db.constructor(b); }).catch(() => {}); });
})();
