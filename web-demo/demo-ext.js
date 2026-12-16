/* SkyOps in the browser, part 2: the staff, manager and passenger modules (ops.php, mgr.php, pax.php)
   on the same SQLite database. Kept line for line with the PHP so both versions answer the same. */
(function () {
  'use strict';
  const C = window.DemoCore;
  const { A, rows, row, val, q, tx, lastId, fail, me, need, now, today, ts, fmt, addDays, int, r1, seatLayout, takenSeats, promoFor, flightRow, fillManifest,
    allowance, onMenu, priceLines, saveLines, logStatus, delayStats, delayRisk, bookingCurve, routeLoad, forecastFlight, stockPlan, USD_KZT } = C;
  const H = 3600e3, D = 864e5, NOW = () => Date.now();
  const at = ms => fmt(ms);
  const dayStart = ms => fmt(ms).slice(0, 10) + ' 00:00:00', dayEnd = ms => fmt(ms).slice(0, 10) + ' 23:59:59';
  const round = (x, n = 0) => { const k = 10 ** n; return Math.round(x * k) / k; };
  const sum = (a, f = x => x) => a.reduce((s, x) => s + f(x), 0);

  /* ================= ops.php ================= */
  const AC = { A321neo: { oew: 51000, mtow: 97000, burn: 2400, crew: 7 }, A320neo: { oew: 44500, mtow: 79000, burn: 2100, crew: 6 }, 'E190-E2': { oew: 33000, mtow: 56400, burn: 1700, crew: 4 },
    A321LR: { oew: 52000, mtow: 97000, burn: 2500, crew: 7 }, B767: { oew: 90000, mtow: 186900, burn: 4800, crew: 10 } };
  const FUEL_USD_KG = 0.92, CREW_KZT_HOUR = 16000, FEE_PAX = 4500, FEE_DEP_DOM = 180000, FEE_DEP_INTL = 1500000;
  function audit(action, detail) { const u = me(); q('INSERT INTO audit_log (who, role, action, detail, created_at) VALUES (?,?,?,?,?)', [u ? u.name : 'system', u ? u.role : 'system', action, String(detail).slice(0, 250), now()]); }
  function notify(cid, oid, kind, params = {}) { q('INSERT INTO notifications (customer_id, order_id, kind, params, created_at, seen) VALUES (?,?,?,?,?,0)', [cid, oid, kind, JSON.stringify(params), now()]); }
  function notifyFlight(fid, kind, params, statuses = ['booked', 'paid', 'checked_in', 'boarded']) {
    const list = rows(`SELECT id, customer_id FROM orders WHERE flight_id=? AND status IN (${statuses.map(() => '?').join(',')})`, [fid, ...statuses]);
    const p = JSON.stringify(params), t = now();
    for (const o of list) q('INSERT INTO notifications (customer_id, order_id, kind, params, created_at, seen) VALUES (?,?,?,?,?,0)', [o.customer_id, o.id, kind, p, t]);
    return list.length;
  }
  function bagAllow(o) {
    const extra = int(val("SELECT COALESCE(SUM(oi.qty),0) FROM order_items oi JOIN products p ON p.id=oi.product_id WHERE oi.order_id=? AND p.sku IN ('SV-BAG23','SV-SPORT')", [o.id]));
    if (o.cabin === 'business') return [2 + extra, 32];
    return [({ light: 0, standard: 1, flex: 2 }[o.fare_type] ?? 1) + extra, 23];
  }
  function bagState(b, f) {
    const n = NOW(), dep = ts(f.dep_at) + f.delay_min * 6e4, arr = ts(f.arr_at) + f.delay_min * 6e4, belt = 1 + f.id % 6;
    if (f.status === 'arrived') return [n > arr + 45 * 6e4 || b.status === 'collected' ? 'collected' : 'belt', belt];
    if (f.status === 'departed') return ['in_flight', null];
    if (f.status === 'boarding' || n > dep - 40 * 6e4) return ['loaded', null];
    if (n > ts(b.created_at) + 20 * 6e4) return ['screened', null];
    return ['dropped', null];
  }
  const crewHours = cid => round(val(`SELECT COALESCE(SUM(r.duration_min),0) FROM flight_crew fc JOIN flights f ON f.id=fc.flight_id JOIN routes r ON r.id=f.route_id
      WHERE fc.crew_id=? AND f.dep_at >= ? AND f.dep_at < ? AND f.status<>'cancelled'`, [cid, at(NOW() - 28 * D), now()]) / 60, 1);
  function wb(f, adults, children, bagsKg) {
    const t = AC[f.aircraft] || AC.A320neo, trip = Math.round(t.burn * (f.duration_min / 60)), fuel = trip + Math.round(t.burn * .75) + 1200;
    const pax = adults * 80 + children * 35, tow = t.oew + pax + bagsKg + int(f.cargo_kg) + fuel;
    return { oew: t.oew, pax_kg: pax, bags_kg: bagsKg, cargo_kg: int(f.cargo_kg), fuel_kg: fuel, trip_fuel: trip, tow, mtow: t.mtow, pct: round(tow / t.mtow * 100, 1) };
  }
  function flightEcon(f) {
    const t = AC[f.aircraft] || AC.A320neo, sold = int(f.seats_sold), bizShare = Math.min(1, f.biz_seats / Math.max(1, f.seats_total));
    const avg = f.fare * (1 + 1.6 * bizShare * .7), revenue = Math.round(sold * avg * .93 + sold * 2600), hours = f.duration_min / 60, fuelKg = t.burn * hours + 600;
    const fuel = Math.round(fuelKg * (f.intl ? FUEL_USD_KG : .72) * USD_KZT), crew = Math.round(t.crew * hours * CREW_KZT_HOUR * 1.6);
    const fees = sold * (f.intl ? FEE_PAX : 2500) + (f.intl ? FEE_DEP_INTL : FEE_DEP_DOM), lease = Math.round(hours * (t.oew / 1000) * 11000);
    const other = Math.round(hours * (t.oew / 1000) * 9000 + (f.intl ? 450000 + hours * 380000 : 120000) + revenue * .11), cost = fuel + crew + fees + lease + other;
    return { revenue, fuel, crew, fees, lease, other, cost, profit: revenue - cost, margin: revenue > 0 ? round((revenue - cost) / revenue * 100, 1) : 0, co2_kg: Math.round(fuelKg * 3.16), co2_pax: sold ? Math.round(fuelKg * 3.16 / sold) : 0 };
  }
  function stages(f) {
    const dep = ts(f.dep_at) + f.delay_min * 6e4;
    const s = [['online', dep - 30 * H], ['desk', dep - 3 * H], ['desk_close', dep - 50 * 6e4], ['boarding', dep - 40 * 6e4], ['gate_close', dep - 15 * 6e4], ['departure', dep], ['arrival', ts(f.arr_at) + f.delay_min * 6e4]];
    let cur = 0; s.forEach((x, i) => { if (NOW() >= x[1]) cur = i + 1; });
    if (f.status === 'arrived') cur = 7; else if (f.status === 'departed') cur = Math.max(cur, 6);
    return { list: s.map(x => ({ key: x[0], at: at(x[1]) })), now: cur };
  }
  Object.assign(A, {
    board(i) {
      need('staff', 'manager');
      const date = i.date || today(), ap = i.ap ?? 'ALA', dir = i.dir === 'arr' ? 'arr' : 'dep', col = dir === 'arr' ? 'f.arr_at' : 'f.dep_at', end = dir === 'arr' ? 'r.dest' : 'r.origin';
      const list = rows(`SELECT f.id, f.flight_no, f.dep_at, f.arr_at, f.status, f.delay_min, f.delay_reason, f.gate, f.aircraft, f.seats_sold, f.seats_total, r.origin, r.dest, r.intl,
        ao.city origin_city, ad.city dest_city, a.reg FROM flights f JOIN routes r ON r.id=f.route_id JOIN airports ao ON ao.code=r.origin JOIN airports ad ON ad.code=r.dest
        LEFT JOIN aircraft a ON a.id=f.aircraft_id WHERE ${col} >= ? AND ${col} < ?` + (ap ? ` AND ${end}=?` : '') + ` ORDER BY ${col}`, [date + ' 00:00:00', addDays(date, 1) + ' 00:00:00'].concat(ap ? [ap] : []));
      return { flights: list, now: now(), dir };
    },
    flight_card(i) {
      need('staff', 'manager');
      let f = flightRow(int(i.id)); if (!f) fail('Flight not found', 404);
      fillManifest(f); f = flightRow(f.id);
      const ac = f.aircraft_id ? row('SELECT * FROM aircraft WHERE id=?', [f.aircraft_id]) : null;
      const orders = rows(`SELECT o.id, o.code, o.seat, o.cabin, o.status, o.fare_type, o.special_meal, o.pax_type, o.channel, COALESCE(o.pax_name, c.name) name, c.segment
        FROM orders o JOIN customers c ON c.id=o.customer_id WHERE o.flight_id=? AND o.status<>'cancelled' ORDER BY o.seat`, [f.id]);
      const cnt = { pax: 0, checked: 0, boarded: 0, waiting: 0, children: 0 }, seats = {};
      for (const o of orders) { if (o.status === 'booked') continue; cnt.pax++; if (o.pax_type === 'child') cnt.children++;
        if (['checked_in', 'boarded', 'completed'].includes(o.status)) cnt.checked++; if (['boarded', 'completed'].includes(o.status)) cnt.boarded++; seats[o.seat] = o.status; }
      cnt.no_show = NOW() > ts(f.dep_at) + f.delay_min * 6e4 - 15 * 6e4 ? cnt.checked - cnt.boarded : 0;
      const bags = row('SELECT COUNT(*) n, COALESCE(SUM(b.weight),0) kg FROM bags b JOIN orders o ON o.id=b.order_id WHERE o.flight_id=?', [f.id]);
      const meals = rows(`SELECT p.id, p.sku, p.name, p.name_ru, p.kind, p.icon, SUM(oi.qty) qty FROM order_items oi JOIN orders o ON o.id=oi.order_id JOIN products p ON p.id=oi.product_id
        WHERE o.flight_id=? AND o.status<>'cancelled' AND p.category='meal' GROUP BY p.id ORDER BY qty DESC`, [f.id]);
      const eco = orders.filter(o => o.cabin === 'economy' && o.status !== 'booked').length, biz = orders.filter(o => o.cabin === 'business' && o.status !== 'booked').length, al = allowance(f, 'economy');
      const pre = int(val("SELECT COUNT(DISTINCT o.id) FROM order_items oi JOIN orders o ON o.id=oi.order_id JOIN products p ON p.id=oi.product_id WHERE o.flight_id=? AND o.cabin='economy' AND p.category='meal' AND p.kind IN ('hot','snack')", [f.id]));
      const special = rows("SELECT special_meal k, COUNT(*) n FROM orders WHERE flight_id=? AND status<>'cancelled' AND special_meal<>'' GROUP BY special_meal", [f.id]);
      const std = { hot: al.hot ? Math.max(0, eco - pre) : 0, snack: al.snack ? Math.max(0, eco - pre) : 0, biz, drinks: eco + biz };
      const df = rows(`SELECT oi.id, o.seat, COALESCE(o.pax_name, c.name) name, p.sku, p.name pname, p.name_ru, p.icon, p.kind, oi.qty, oi.delivered FROM order_items oi JOIN orders o ON o.id=oi.order_id
        JOIN products p ON p.id=oi.product_id JOIN customers c ON c.id=o.customer_id WHERE o.flight_id=? AND o.status<>'cancelled' AND p.category='dutyfree' ORDER BY o.seat`, [f.id]);
      const crew = rows("SELECT c.id, c.name, c.role, c.base FROM flight_crew fc JOIN crew c ON c.id=fc.crew_id WHERE fc.flight_id=? ORDER BY CASE fc.role WHEN 'captain' THEN 0 WHEN 'first_officer' THEN 1 WHEN 'purser' THEN 2 ELSE 3 END, c.name", [f.id]);
      crew.forEach(c => { c.hours = crewHours(c.id); c.over = c.hours > 85; });
      const [all, bizRows, ecoRows] = seatLayout(f), adults = cnt.pax - cnt.children, exp = int(bags.kg) + Math.round(Math.max(0, cnt.pax * .7 - bags.n) * 17);
      return { flight: f, aircraft: ac, counts: cnt, seats: all, biz_rows: bizRows, eco_rows: ecoRows, seat_status: seats, bags, meals, std, special, dutyfree: df, crew, stages: stages(f),
        wb: wb(f, adults, cnt.children, exp), econ: flightEcon(f), pax: orders.filter(o => o.status !== 'booked'),
        notified: int(val('SELECT COUNT(*) FROM notifications n JOIN orders o ON o.id=n.order_id WHERE o.flight_id=?', [f.id])), now: now() };
    },
    set_flight(i) {
      const u = need('staff', 'manager'), f = flightRow(int(i.id)); if (!f) fail('Flight not found', 404);
      const st = i.status || f.status;
      if (!['scheduled', 'checkin', 'boarding', 'departed', 'arrived', 'delayed', 'cancelled'].includes(st)) fail('Unknown status');
      const delay = Math.max(0, int(i.delay_min ?? f.delay_min)), reason = i.delay_reason || f.delay_reason;
      if (delay >= 15 && !reason) fail('Choose the reason for the delay');
      const gate = String(i.gate ?? f.gate ?? '').trim().toUpperCase();
      q('UPDATE flights SET status=?, delay_min=?, delay_reason=?, gate=? WHERE id=?', [st, delay, delay >= 15 ? reason : null, gate, f.id]);
      let sent = 0;
      if (delay !== f.delay_min && delay >= 15) { sent += notifyFlight(f.id, 'delay', { flight: f.flight_no, min: delay, reason, dep: fmt(ts(f.dep_at) + delay * 6e4).slice(11, 16) }); audit('delay', `${f.flight_no} delayed ${delay} min: ${reason}`); }
      if (gate !== String(f.gate || '')) { sent += notifyFlight(f.id, 'gate', { flight: f.flight_no, gate }); audit('gate', `${f.flight_no} gate ${f.gate} → ${gate}`); }
      if (st !== f.status) {
        audit('status', `${f.flight_no} ${f.status} → ${st}`);
        if (st === 'boarding') sent += notifyFlight(f.id, 'boarding', { flight: f.flight_no, gate });
        if (st === 'cancelled') sent += notifyFlight(f.id, 'cancelled', { flight: f.flight_no });
        if (st === 'arrived') sent += flightArrive(f, u.name);
      }
      return { ok: 1, notified: sent };
    },
    pax_find(i) {
      need('staff', 'manager'); const qq = String(i.q || '').trim(); if (qq.length < 2) return { pax: [] };
      const fid = int(i.flight_id);
      const list = rows(`SELECT o.id, o.code, o.seat, o.cabin, o.status, o.fare_type, o.special_meal, o.pax_type, COALESCE(o.pax_name, c.name) name, f.id flight_id, f.flight_no, f.dep_at, f.status flight_status, f.gate, r.origin, r.dest,
        (SELECT COUNT(*) FROM bags b WHERE b.order_id=o.id) bags FROM orders o JOIN customers c ON c.id=o.customer_id JOIN flights f ON f.id=o.flight_id JOIN routes r ON r.id=f.route_id
        WHERE o.status IN ('paid','checked_in','boarded') AND ${fid ? 'f.id=?' : 'f.dep_at BETWEEN ? AND ?'} AND (UPPER(o.code)=? OR UPPER(COALESCE(o.pax_name, c.name)) LIKE ?) ORDER BY f.dep_at LIMIT 20`,
        (fid ? [fid] : [at(NOW() - 8 * H), at(NOW() + 30 * H)]).concat([qq.toUpperCase(), '%' + qq.toUpperCase() + '%']));
      list.forEach(o => { [o.allow_pcs, o.allow_kg] = bagAllow(o); });
      return { pax: list };
    },
    bag_drop(i) {
      const u = need('staff', 'manager'), o = row('SELECT * FROM orders WHERE id=?', [int(i.order_id)]);
      if (!o || !['paid', 'checked_in'].includes(o.status)) fail('This passenger cannot drop bags now');
      const w = (i.weights || []).map(x => int(x)).filter(x => x > 0); if (!w.length) fail('Enter the weight of each bag');
      if (w.some(x => x > 32)) fail('A bag over 32 kg must go as cargo');
      const [pcs, kg] = bagAllow(o), have = int(val('SELECT COUNT(*) FROM bags WHERE order_id=?', [o.id]));
      let fee = 0; const tags = [], notes = [];
      w.forEach((x, k) => { const n = have + k + 1;
        if (n > pcs) { fee += 12000; notes.push({ bag: n, k: 'extra' }); }
        if (x > kg) { fee += (x - kg) * 1500; notes.push({ bag: n, k: 'over', kg: x - kg }); }
        const tag = 'KC' + String((o.id * 7 + (n - 1) * 13) % 1000000).padStart(6, '0');
        q('INSERT INTO bags (order_id, tag, weight, status, belt, created_at) VALUES (?,?,?,?,?,?)', [o.id, tag, x, 'dropped', null, now()]); tags.push(tag); });
      if (o.status === 'paid') { q("UPDATE orders SET status='checked_in' WHERE id=?", [o.id]); logStatus(o.id, 'checked_in', u.name); }
      if (fee) q('UPDATE orders SET fee_amount = fee_amount + ?, total = total + ? WHERE id=?', [fee, fee, o.id]);
      notify(o.customer_id, o.id, 'bag', { tags: tags.join(', '), fee });
      audit('bag_drop', `${o.code}: ${w.length} bag(s), ${sum(w)} kg, fee ${fee}`);
      return { ok: 1, tags, fee, notes, allow: [pcs, kg] };
    },
    cabin(i) {
      need('staff', 'manager'); const f = flightRow(int(i.id));
      if (!f) return { flights: rows(`SELECT f.id, f.flight_no, f.dep_at, f.status, f.aircraft, r.origin, r.dest FROM flights f JOIN routes r ON r.id=f.route_id
          WHERE f.dep_at BETWEEN ? AND ? AND f.status<>'cancelled' ORDER BY f.dep_at`, [at(NOW() - 6 * H), at(NOW() + 20 * H)]) };
      fillManifest(f);
      const items = rows(`SELECT oi.id, oi.qty, oi.price, oi.delivered, o.seat, COALESCE(o.pax_name, c.name) name, p.sku, p.name pname, p.name_ru, p.category, p.kind, p.icon
        FROM order_items oi JOIN orders o ON o.id=oi.order_id JOIN products p ON p.id=oi.product_id JOIN customers c ON c.id=o.customer_id
        WHERE o.flight_id=? AND o.status<>'cancelled' AND p.category IN ('meal','dutyfree') AND p.sku<>'ML-BIZ' ORDER BY o.seat, p.category`, [f.id]);
      const special = rows("SELECT o.seat, o.special_meal, COALESCE(o.pax_name, c.name) name FROM orders o JOIN customers c ON c.id=o.customer_id WHERE o.flight_id=? AND o.status<>'cancelled' AND o.special_meal<>'' ORDER BY o.seat", [f.id]);
      const trolley = rows('SELECT t.*, p.sku, p.name, p.name_ru, p.icon, p.kind, p.price FROM trolley t JOIN products p ON p.id=t.product_id WHERE t.flight_id=? ORDER BY p.name', [f.id]);
      return { flight: f, items, special, trolley };
    },
    deliver(i) { need('staff', 'manager'); q('UPDATE order_items SET delivered = 1 - delivered WHERE id=?', [int(i.id)]); return { ok: 1 }; },
    trolley(i) {
      need('staff', 'manager'); const f = flightRow(int(i.flight_id)); if (!f) fail('Flight not found', 404);
      tx(() => {
        if (i.op === 'load') {
          if (val('SELECT COUNT(*) FROM trolley WHERE flight_id=?', [f.id])) fail('The trolley is already loaded');
          let n = 0;
          for (const p of rows("SELECT id, stock FROM products WHERE category='dutyfree' AND stock >= 3")) { const k = p.stock >= 40 ? 3 : 2;
            q('INSERT INTO trolley (flight_id, product_id, loaded) VALUES (?,?,?)', [f.id, p.id, k]); q('UPDATE products SET stock = stock - ? WHERE id=?', [k, p.id]);
            q('INSERT INTO stock_moves (product_id, qty, reason, ref, happened_at) VALUES (?,?,?,?,?)', [p.id, -k, 'trolley', f.flight_no, now()]); n += k; }
          audit('trolley', `${f.flight_no}: trolley loaded with ${n} items`);
        } else if (i.op === 'sell') {
          const t = row('SELECT * FROM trolley WHERE flight_id=? AND product_id=?', [f.id, int(i.product_id)]);
          if (!t || t.sold + t.returned >= t.loaded) fail('None left on the trolley');
          const o = row("SELECT * FROM orders WHERE flight_id=? AND seat=? AND status IN ('checked_in','boarded','completed')", [f.id, String(i.seat || '').trim().toUpperCase()]); if (!o) fail('No passenger on this seat');
          const p = row('SELECT * FROM products WHERE id=?', [t.product_id]);
          q('INSERT INTO order_items (order_id, product_id, qty, price, delivered) VALUES (?,?,?,?,1)', [o.id, p.id, 1, p.price]);
          q('UPDATE orders SET extras_amount = extras_amount + ?, total = total + ? WHERE id=?', [p.price, p.price, o.id]); q('UPDATE trolley SET sold = sold + 1 WHERE id=?', [t.id]);
        } else if (i.op === 'return') {
          let back = 0;
          for (const t of rows('SELECT * FROM trolley WHERE flight_id=? AND loaded > sold + returned', [f.id])) { const k = t.loaded - t.sold - t.returned;
            q('UPDATE trolley SET returned = returned + ? WHERE id=?', [k, t.id]); q('UPDATE products SET stock = stock + ? WHERE id=?', [k, t.product_id]);
            q('INSERT INTO stock_moves (product_id, qty, reason, ref, happened_at) VALUES (?,?,?,?,?)', [t.product_id, k, 'return', f.flight_no, now()]); back += k; }
          audit('trolley', `${f.flight_no}: ${back} unsold items returned to the warehouse`);
        } else fail('Unknown trolley step');
      });
      return { ok: 1 };
    },
    crew(i) {
      need('staff', 'manager'); const role = i.role || '', base = i.base || '';
      const list = rows(`SELECT c.*, (SELECT COUNT(*) FROM flight_crew fc JOIN flights f ON f.id=fc.flight_id WHERE fc.crew_id=c.id AND f.dep_at BETWEEN ? AND ?) next7 FROM crew c WHERE 1=1`
        + (role ? ' AND c.role=?' : '') + (base ? ' AND c.base=?' : '') + ' ORDER BY c.role, c.name', [now(), at(NOW() + 7 * D)].concat(role ? [role] : [], base ? [base] : []));
      const h = {}; for (const r of rows(`SELECT fc.crew_id, SUM(r.duration_min) m FROM flight_crew fc JOIN flights f ON f.id=fc.flight_id JOIN routes r ON r.id=f.route_id WHERE f.dep_at >= ? AND f.dep_at < ? AND f.status<>'cancelled' GROUP BY fc.crew_id`, [at(NOW() - 28 * D), now()])) h[r.crew_id] = round(r.m / 60, 1);
      list.forEach(c => { c.hours = h[c.id] || 0; c.over = c.hours > 85; }); list.sort((a, b) => b.hours - a.hours);
      return { crew: list, limit: 90 };
    },
    crew_swap(i) {
      need('staff', 'manager');
      const fc = row('SELECT fc.*, c.base, c.name FROM flight_crew fc JOIN crew c ON c.id=fc.crew_id WHERE fc.flight_id=? AND fc.crew_id=?', [int(i.flight_id), int(i.crew_id)]); if (!fc) fail('Crew member is not on this flight');
      const f = flightRow(fc.flight_id), d0 = f.dep_at.slice(0, 10); let best = null, bh = 1e9;
      for (const c of rows('SELECT c.id, c.name FROM crew c WHERE c.role=? AND c.base=? AND c.id NOT IN (SELECT fc.crew_id FROM flight_crew fc JOIN flights f ON f.id=fc.flight_id WHERE f.dep_at >= ? AND f.dep_at < ?)', [fc.role, fc.base, d0 + ' 00:00:00', addDays(d0, 1) + ' 00:00:00'])) {
        const hh = crewHours(c.id); if (hh < bh) { bh = hh; best = c; } }
      if (!best) fail('No reserve crew member is free that day');
      q('UPDATE flight_crew SET crew_id=? WHERE id=?', [best.id, fc.id]);
      audit('crew', `${f.flight_no}: ${fc.name} replaced by ${best.name} (${bh} h in 28 days)`);
      return { ok: 1, new: best.name, hours: bh };
    },
    crew_rest(i) {
      need('staff', 'manager'); const c = row('SELECT * FROM crew WHERE id=?', [int(i.crew_id)]); if (!c) fail('Crew member not found', 404);
      const days = Math.max(1, Math.min(7, int(i.days || 2))), moved = [], left = [];
      for (const x of rows('SELECT fc.id, f.flight_no, f.dep_at FROM flight_crew fc JOIN flights f ON f.id=fc.flight_id WHERE fc.crew_id=? AND f.dep_at BETWEEN ? AND ? ORDER BY f.dep_at', [c.id, now(), at(NOW() + days * D)])) {
        const d0 = x.dep_at.slice(0, 10); let best = null, bh = 1e9;
        for (const k of rows('SELECT k.id, k.name FROM crew k WHERE k.role=? AND k.base=? AND k.id<>? AND k.id NOT IN (SELECT fc.crew_id FROM flight_crew fc JOIN flights f ON f.id=fc.flight_id WHERE f.dep_at >= ? AND f.dep_at < ?)', [c.role, c.base, c.id, d0 + ' 00:00:00', addDays(d0, 1) + ' 00:00:00'])) {
          const h = crewHours(k.id); if (h < bh) { bh = h; best = k; } }
        if (best) { q('UPDATE flight_crew SET crew_id=? WHERE id=?', [best.id, x.id]); moved.push(x.flight_no + ' → ' + best.name); } else left.push(x.flight_no);
      }
      audit('crew', `${c.name}: ${days} days of rest, ${moved.length} flights handed over`);
      return { ok: 1, moved, left };
    },
    fleet() {
      need('staff', 'manager');
      const list = rows(`SELECT a.*, (SELECT COUNT(*) FROM flights f WHERE f.aircraft_id=a.id AND f.dep_at BETWEEN ? AND ?) today FROM aircraft a ORDER BY a.type, a.reg`, [dayStart(NOW()), dayEnd(NOW())]);
      list.forEach(a => { a.pct = Math.round(a.since_check / a.check_every * 100); a.left = a.check_every - a.since_check; });
      return { fleet: list, types: AC };
    },
    fleet_set(i) {
      need('staff', 'manager'); const a = row('SELECT * FROM aircraft WHERE id=?', [int(i.id)]); if (!a) fail('Aircraft not found', 404);
      const moved = [];
      if (i.status === 'maintenance') {
        q("UPDATE aircraft SET status='maintenance' WHERE id=?", [a.id]);
        for (const f of rows("SELECT id, flight_no, dep_at FROM flights WHERE aircraft_id=? AND dep_at BETWEEN ? AND ? AND status IN ('scheduled','checkin')", [a.id, now(), at(NOW() + 48 * H)])) {
          const sub = row(`SELECT a.id, a.reg, (SELECT COUNT(*) FROM flights f WHERE f.aircraft_id=a.id AND f.dep_at BETWEEN ? AND ?) n FROM aircraft a WHERE a.type=? AND a.status='active' AND a.id<>? ORDER BY n, a.since_check LIMIT 1`,
            [f.dep_at.slice(0, 10) + ' 00:00:00', f.dep_at.slice(0, 10) + ' 23:59:59', a.type, a.id]);
          if (sub) { q('UPDATE flights SET aircraft_id=? WHERE id=?', [sub.id, f.id]); moved.push(f.flight_no + ' → ' + sub.reg); }
        }
        audit('fleet', `${a.reg} sent to maintenance; ${moved.length} flights reassigned`);
      } else { q("UPDATE aircraft SET status='active', since_check=0 WHERE id=?", [a.id]); audit('fleet', `${a.reg} back in service after its check`); }
      return { ok: 1, moved };
    },
    cases(i) {
      need('staff', 'manager'); const st = i.status || '';
      const list = rows(`SELECT k.*, c.name, c.email, o.code, f.flight_no FROM cases k JOIN customers c ON c.id=k.customer_id LEFT JOIN orders o ON o.id=k.order_id LEFT JOIN flights f ON f.id=o.flight_id`
        + (st ? ' WHERE k.status=?' : '') + " ORDER BY CASE k.status WHEN 'open' THEN 0 WHEN 'in_progress' THEN 1 ELSE 2 END, k.created_at DESC LIMIT 80", st ? [st] : []);
      return { cases: list, summary: rows('SELECT status, COUNT(*) n FROM cases GROUP BY status') };
    },
    case_reply(i) {
      const u = need('staff', 'manager'), k = row('SELECT * FROM cases WHERE id=?', [int(i.id)]); if (!k) fail('Case not found', 404);
      const st = ['open', 'in_progress', 'resolved'].includes(i.status) ? i.status : 'in_progress', ans = String(i.answer || '').trim();
      q('UPDATE cases SET status=?, answer=?, staff=?, updated_at=? WHERE id=?', [st, ans ? ans.slice(0, 500) : k.answer, u.name, now(), k.id]);
      if (int(i.miles)) q('INSERT INTO miles (customer_id, delta, reason, ref, created_at) VALUES (?,?,?,?,?)', [k.customer_id, int(i.miles), 'goodwill', 'case ' + k.id, now()]);
      notify(k.customer_id, k.order_id || null, 'case', { id: k.id, status: st }); audit('case', `Case #${k.id} → ${st}`);
      return { ok: 1 };
    },
    audit() { need('manager'); return { log: rows('SELECT * FROM audit_log ORDER BY created_at DESC, id DESC LIMIT 100') }; }
  });

  /* ================= mgr.php ================= */
  let apCache = null;
  const apMap = () => apCache || (apCache = Object.fromEntries(rows('SELECT * FROM airports').map(a => [a.code, Object.assign(a, { lat: +a.lat, lon: +a.lon })])));
  function distKm(a, b) { const r = Math.PI / 180, dl = (b.lat - a.lat) * r, dn = (b.lon - a.lon) * r, h = Math.sin(dl / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dn / 2) ** 2; return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h))); }
  function flown(from, to) {
    return rows(`SELECT f.*, r.origin, r.dest, r.duration_min, r.intl, r.id route_id FROM flights f JOIN routes r ON r.id=f.route_id WHERE f.dep_at >= ? AND f.dep_at < ? AND f.status IN ('departed','arrived')`, [from, to])
      .map(f => Object.assign(f, { e: flightEcon(f) }));
  }
  function period(i) { let days = int(i.days ?? 30); if (![7, 30, 90].includes(days)) days = 30; return [days, at(NOW() - days * D), now(), at(NOW() - 2 * days * D)]; }
  function feed(n) {
    let ev = rows('SELECT who, role, action, detail, created_at FROM audit_log ORDER BY id DESC LIMIT ?', [n]).map(a => ({ t: a.created_at, k: a.action, who: a.who, d: a.detail }));
    for (const f of rows("SELECT f.flight_no, f.delay_min, f.delay_reason, f.dep_at, r.origin, r.dest FROM flights f JOIN routes r ON r.id=f.route_id WHERE f.delay_min >= 30 AND f.dep_at BETWEEN ? AND ? ORDER BY f.dep_at DESC LIMIT 8", [at(NOW() - 12 * H), at(NOW() + 6 * H)]))
      ev.push({ t: f.dep_at, k: 'delay', who: '', d: `${f.flight_no} ${f.origin}→${f.dest} +${f.delay_min}`, reason: f.delay_reason });
    for (const o of rows("SELECT o.code, o.total, o.created_at, o.channel, r.origin, r.dest FROM orders o JOIN flights f ON f.id=o.flight_id JOIN routes r ON r.id=f.route_id WHERE o.channel IN ('web','mobile') ORDER BY o.created_at DESC LIMIT 8"))
      ev.push({ t: o.created_at, k: 'sale', who: '', d: `${o.code} ${o.origin}→${o.dest}`, amount: o.total, channel: o.channel });
    for (const k of rows("SELECT k.topic, k.created_at, c.name FROM cases k JOIN customers c ON c.id=k.customer_id WHERE k.status='open' ORDER BY k.created_at DESC LIMIT 5")) ev.push({ t: k.created_at, k: 'case', who: k.name, d: k.topic });
    for (const s of stockPlan().items.filter(x => x.alert).slice(0, 4)) ev.push({ t: now(), k: 'stock', who: '', d: s.name, d_ru: s.name_ru, sku: s.sku, stock: s.stock });
    const lim = at(NOW() + 6e4);
    return ev.sort((a, b) => a.t < b.t ? 1 : a.t > b.t ? -1 : 0).filter(e => e.t <= lim).slice(0, n);
  }
  function kpiBlock(from, to) {
    const fl = flown(from, to); let pax = 0, seats = 0, rev = 0, profit = 0, co2 = 0, late = 0;
    for (const f of fl) { pax += f.seats_sold; seats += f.seats_total; rev += f.e.revenue; profit += f.e.profit; co2 += f.e.co2_kg; late += f.delay_min >= 15 ? 1 : 0; }
    const anc = row("SELECT COALESCE(SUM(extras_amount),0) x, COUNT(*) n FROM orders WHERE status IN ('paid','checked_in','boarded','completed') AND channel IN ('web','mobile') AND created_at >= ? AND created_at < ?", [from, to]);
    const rt = row('SELECT AVG(stars) s FROM reviews WHERE created_at >= ? AND created_at < ?', [from, to]);
    const cs = int(val('SELECT COUNT(*) FROM cases WHERE created_at >= ? AND created_at < ?', [from, to]));
    const sample = Math.max(1, int(val("SELECT COUNT(*) FROM orders o JOIN flights f ON f.id=o.flight_id WHERE f.dep_at >= ? AND f.dep_at < ? AND o.status='completed'", [from, to])));
    const n = fl.length;
    return { ontime: n ? round((n - late) / n * 100, 1) : 0, lf: seats ? round(pax / seats * 100, 1) : 0, revenue: rev, margin: rev ? round(profit / rev * 100, 1) : 0, anc: anc.n ? Math.round(anc.x / anc.n) : 0,
      rating: round(+rt.s || 0, 2), complaints: round(cs / sample * 100, 1), co2: pax ? Math.round(co2 / pax) : 0, pax, flights: n, profit };
  }
  function seasonalRatio(cur, prev) { const ly = d => fmt(ts(d) - 365 * D + 15 * D).slice(0, 7); const a = val('SELECT revenue FROM monthly_stats WHERE ym=?', [ly(cur)]), b = val('SELECT revenue FROM monthly_stats WHERE ym=?', [ly(prev)]); return a && b ? a / b : 1; }
  function basketRules(from, limit = 12) {
    const baskets = {}; for (const r of rows("SELECT oi.order_id, oi.product_id FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE oi.price > 0 AND o.status <> 'cancelled' AND o.created_at >= ?", [from])) (baskets[r.order_id] = baskets[r.order_id] || new Set()).add(r.product_id);
    const bs = Object.values(baskets), n = bs.length; if (n < 10) return [];
    const one = {}, two = {};
    for (const b of bs) { const ids = [...b].sort((x, y) => x - y); ids.forEach(i => one[i] = (one[i] || 0) + 1); for (let x = 0; x < ids.length; x++) for (let y = x + 1; y < ids.length; y++) { const k = ids[x] + '-' + ids[y]; two[k] = (two[k] || 0) + 1; } }
    const names = Object.fromEntries(rows('SELECT id, sku, name, name_ru, icon, kind, price FROM products').map(p => [p.id, p])), rules = [];
    for (const [k, c] of Object.entries(two)) { if (c < 3) continue; const [a, b] = k.split('-').map(Number);
      for (const [x, y] of [[a, b], [b, a]]) { const conf = c / one[x], lift = conf / (one[y] / n); if (lift > 1.2) rules.push({ if: names[x], then: names[y], n: c, confidence: Math.round(conf * 100), lift: round(lift, 1) }); } }
    return rules.sort((p, q2) => q2.lift * q2.confidence - p.lift * p.confidence).slice(0, limit);
  }
  const milesTier = m => m >= 60000 ? 'platinum' : m >= 25000 ? 'gold' : m >= 8000 ? 'silver' : 'blue';
  function churnRows() {
    const list = rows(`SELECT c.id, c.name, c.email, c.segment, COUNT(o.id) trips, MAX(f.dep_at) last_trip, MIN(f.dep_at) first_trip, SUM(o.total) spent, SUM(CASE WHEN f.delay_min >= 60 THEN 1 ELSE 0 END) bad_delays,
      (SELECT COUNT(*) FROM cases k WHERE k.customer_id=c.id) cases, (SELECT AVG(stars) FROM reviews w WHERE w.customer_id=c.id) stars, (SELECT COALESCE(SUM(delta),0) FROM miles m WHERE m.customer_id=c.id) miles
      FROM customers c JOIN orders o ON o.customer_id=c.id AND o.status='completed' JOIN flights f ON f.id=o.flight_id GROUP BY c.id HAVING COUNT(o.id) >= 2`);
    for (const c of list) {
      const rec = (NOW() - ts(c.last_trip)) / D, span = Math.max(30, (ts(c.last_trip) - ts(c.first_trip)) / D), gap = span / Math.max(1, c.trips - 1);
      const z = -2.2 + 1.6 * Math.min(3, rec / Math.max(20, gap)) - .5 + .55 * Math.min(3, c.bad_delays) + .7 * Math.min(2, c.cases) + (c.stars !== null && c.stars < 3 ? 1.1 : 0) - .08 * Math.min(10, c.trips);
      c.risk = Math.round(100 / (1 + Math.exp(-z))); c.days_since = Math.trunc(rec); c.usual_gap = Math.trunc(gap);
      const why = []; if (rec > 1.5 * gap) why.push('overdue'); if (c.bad_delays) why.push('delays'); if (c.cases) why.push('complaint'); if (c.stars !== null && c.stars < 3) why.push('low_rating');
      c.why = why; c.offer = c.cases || why.includes('delays') ? 'miles' : c.segment === 'business' ? 'upgrade' : c.segment === 'family' ? 'bag' : 'discount'; c.tier = milesTier(c.miles);
    }
    return list;
  }
  const TOPICS = { food: ['food', 'meal', 'tasty', 'еда', 'тамақ', 'вкусн', 'дәмді', 'питани', 'обед', 'plov', 'плов'], delay: ['delay', 'late', 'задерж', 'кешік', 'опозд', 'ждали'],
    crew: ['crew', 'staff', 'attendant', 'экипаж', 'бортпровод', 'бортсерік', 'вежлив', 'polite', 'friendly', 'қызмет'], seat: ['seat', 'legroom', 'кресл', 'мест', 'орындық', 'тесн', 'comfortable', 'удобн', 'жайлы'],
    baggage: ['bag', 'luggage', 'багаж', 'чемодан'], price: ['price', 'value', 'expensive', 'цен', 'дорог', 'баға', 'қымбат'], clean: ['clean', 'чист', 'таза', 'dirty', 'грязн'], info: ['information', 'информац', 'ақпарат', 'announce', 'объявл'] };
  Object.assign(A, {
    control() {
      need('manager'); const ap = apMap();
      const live = [];
      for (const f of rows(`SELECT f.id, f.flight_no, f.dep_at, f.arr_at, f.delay_min, f.status, f.aircraft, f.seats_sold, r.origin, r.dest FROM flights f JOIN routes r ON r.id=f.route_id
          WHERE f.status <> 'cancelled' AND f.dep_at >= ? AND f.dep_at <= ? ORDER BY f.dep_at`, [at(NOW() - 14 * H), at(NOW() + 3 * H)])) {
        const d = ts(f.dep_at) + f.delay_min * 6e4, a = ts(f.arr_at) + f.delay_min * 6e4;
        if (NOW() >= d && NOW() < a) live.push(Object.assign(f, { p: round((NOW() - d) / Math.max(1, a - d), 3), eta: at(a) }));
      }
      const routes = {};
      for (const f of flown(at(NOW() - 14 * D), now())) { const k = f.route_id, r = routes[k] = routes[k] || { origin: f.origin, dest: f.dest, rev: 0, profit: 0, n: 0, pax: 0 }; r.rev += f.e.revenue; r.profit += f.e.profit; r.n++; r.pax += f.seats_sold; }
      Object.values(routes).forEach(r => r.margin = r.rev ? round(r.profit / r.rev * 100, 1) : 0);
      const t0 = row("SELECT COUNT(*) n, SUM(CASE WHEN status='cancelled' THEN 1 ELSE 0 END) cx, SUM(CASE WHEN delay_min>=15 AND status<>'cancelled' THEN 1 ELSE 0 END) late, SUM(seats_sold) pax FROM flights WHERE dep_at >= ? AND dep_at < ?", [today() + ' 00:00:00', addDays(today(), 1) + ' 00:00:00']);
      return { airports: Object.values(ap).map(a => ({ code: a.code, city: a.city, lat: a.lat, lon: a.lon, country: a.country })), live, routes: Object.values(routes), today: t0, feed: feed(30), now: now() };
    },
    kpis(i) {
      need('manager'); const [days, from, to, pfrom] = period(i), c = kpiBlock(from, to), p = kpiBlock(pfrom, from);
      const def = [['ontime', 85, 1], ['lf', 80, 1], ['margin', 8, 1], ['revenue', Math.round(p.revenue * seasonalRatio(from, pfrom) * 1.05), 1], ['anc', 6000, 1], ['rating', 4.3, 1], ['complaints', 1.5, 0], ['co2', Math.round(p.co2 * .98), 0]];
      return { days, pax: c.pax, flights: c.flights, profit: c.profit, kpis: def.map(([k, tg, up]) => { const v = c[k], gap = up ? (tg ? v / tg : 1) : (v ? tg / v : 1); return { key: k, value: v, prev: p[k], target: tg, up, light: gap >= 1 ? 'green' : gap >= .95 ? 'amber' : 'red' }; }) };
    },
    revenue(i) {
      need('manager'); const [days, from, to] = period(i), ap = apMap(), byC = {}, byR = {}, daily = {};
      for (const f of flown(from, to)) {
        const other = f.origin === 'ALA' || f.origin === 'NQZ' ? f.dest : f.origin, cty = f.intl ? ap[other].country : 'Kazakhstan';
        const c = byC[cty] = byC[cty] || { country: cty, rev: 0, profit: 0, pax: 0, flights: 0 }; c.rev += f.e.revenue; c.profit += f.e.profit; c.pax += f.seats_sold; c.flights++;
        const r = byR[f.route_id] = byR[f.route_id] || { route_id: f.route_id, origin: f.origin, dest: f.dest, city: ap[f.dest].city, rev: 0, profit: 0, pax: 0, seats: 0, flights: 0 };
        r.rev += f.e.revenue; r.profit += f.e.profit; r.pax += f.seats_sold; r.seats += f.seats_total; r.flights++;
        const d = f.dep_at.slice(0, 10), x = daily[d] = daily[d] || { d, rev: 0, profit: 0 }; x.rev += f.e.revenue; x.profit += f.e.profit;
      }
      const C2 = Object.values(byC).map(x => Object.assign(x, { margin: x.rev ? round(x.profit / x.rev * 100, 1) : 0 })).sort((a, b) => b.rev - a.rev);
      const R = Object.values(byR).map(x => Object.assign(x, { margin: x.rev ? round(x.profit / x.rev * 100, 1) : 0, lf: Math.round(x.pax / Math.max(1, x.seats) * 100) })).sort((a, b) => b.profit - a.profit);
      return { days, countries: C2, routes: R, daily: Object.values(daily).sort((a, b) => a.d < b.d ? -1 : 1),
        ancillary: rows("SELECT o.cabin, COUNT(*) n, SUM(o.extras_amount) x, SUM(CASE WHEN o.extras_amount > 0 THEN 1 ELSE 0 END) buyers FROM orders o WHERE o.status IN ('paid','checked_in','boarded','completed') AND o.channel IN ('web','mobile') AND o.created_at >= ? GROUP BY o.cabin", [from]),
        fares: rows("SELECT fare_type, COUNT(*) n, SUM(total) rev FROM orders WHERE status <> 'cancelled' AND created_at >= ? GROUP BY fare_type", [from]) };
    },
    whatif(i) {
      need('manager'); const rid = int(i.route_id), pct = Math.max(-40, Math.min(40, +i.pct || 0));
      const r = row('SELECT r.*, a.city FROM routes r JOIN airports a ON a.code=r.dest WHERE r.id=?', [rid]); if (!r) fail('Route not found', 404);
      const curve = bookingCurve(), rl = routeLoad(), el = r.intl ? -1.35 : -.85, base = { pax: 0, rev: 0, profit: 0, seats: 0 }, nw = { pax: 0, rev: 0, profit: 0, seats: 0 }, out = [];
      for (const f of rows("SELECT f.*, r.origin, r.dest, r.duration_min, r.intl, r.base_fare FROM flights f JOIN routes r ON r.id=f.route_id WHERE f.route_id=? AND f.dep_at > ? AND f.dep_at < ? AND f.status IN ('scheduled','checkin') ORDER BY f.dep_at", [rid, now(), addDays(today(), 15)])) {
        const fc = forecastFlight(f, curve, rl), paxB = Math.round(fc.lf / 100 * f.seats_total), paxN = Math.min(f.seats_total, Math.max(f.seats_sold, Math.round(paxB * (1 + el * pct / 100))));
        const eB = flightEcon(Object.assign({}, f, { seats_sold: paxB })), nf = Math.round(f.fare * (1 + pct / 100)), eN = flightEcon(Object.assign({}, f, { seats_sold: paxN, fare: nf }));
        base.pax += paxB; nw.pax += paxN; base.rev += eB.revenue; nw.rev += eN.revenue; base.profit += eB.profit; nw.profit += eN.profit; base.seats += f.seats_total; nw.seats += f.seats_total;
        out.push({ id: f.id, flight_no: f.flight_no, dep_at: f.dep_at, fare: f.fare, new_fare: nf, pax: paxB, new_pax: paxN, seats: f.seats_total });
      }
      return { route: r, pct, elasticity: el, base, new: nw, flights: out, comp: rows('SELECT carrier, price, flights_week FROM comp_prices WHERE route_id=?', [rid]) };
    },
    whatif_apply(i) {
      need('manager'); const rid = int(i.route_id), pct = Math.max(-40, Math.min(40, +i.pct || 0));
      q("UPDATE flights SET fare = ROUND(fare * ?) WHERE route_id=? AND dep_at > ? AND dep_at < ? AND status IN ('scheduled','checkin')", [1 + pct / 100, rid, now(), addDays(today(), 15)]);
      const r = row('SELECT origin, dest FROM routes WHERE id=?', [rid]); audit('fare_change', `${r.origin}→${r.dest} ${pct > 0 ? '+' : ''}${pct}% (14 days)`); return { ok: 1 };
    },
    delays(i) {
      need('manager'); const [days, from, to] = period(i);
      const reasons = rows("SELECT COALESCE(delay_reason,'other') reason, COUNT(*) n, ROUND(AVG(delay_min)) avg_min, SUM(delay_min) total_min FROM flights WHERE delay_min >= 15 AND status IN ('departed','arrived') AND dep_at >= ? AND dep_at < ? GROUP BY COALESCE(delay_reason,'other') ORDER BY n DESC", [from, to]);
      const tot = row("SELECT COUNT(*) n, SUM(CASE WHEN delay_min>=15 THEN 1 ELSE 0 END) late, SUM(delay_min) mins FROM flights WHERE status IN ('departed','arrived') AND dep_at >= ? AND dep_at < ?", [from, to]);
      const worst = rows(`SELECT f.flight_no, r.origin, r.dest, COUNT(*) n, ROUND(AVG(f.delay_min)) avg_min, SUM(CASE WHEN f.delay_min>=15 THEN 1 ELSE 0 END) late FROM flights f JOIN routes r ON r.id=f.route_id
        WHERE f.status IN ('departed','arrived') AND f.dep_at >= ? AND f.dep_at < ? GROUP BY f.flight_no, r.origin, r.dest HAVING COUNT(*) >= 3 ORDER BY avg_min DESC LIMIT 10`, [from, to]);
      const hours = Array.from({ length: 24 }, (_, h) => ({ h, n: 0, late: 0 }));
      for (const f of rows("SELECT dep_at, delay_min FROM flights WHERE status IN ('departed','arrived') AND dep_at >= ? AND dep_at < ?", [from, to])) { const h = +f.dep_at.slice(11, 13); hours[h].n++; hours[h].late += f.delay_min >= 15 ? 1 : 0; }
      const ds = delayStats(), tm = addDays(today(), 1), exp = {};
      const tom = rows("SELECT f.id, f.flight_no, f.dep_at, f.aircraft, r.origin, r.dest, r.id route_id FROM flights f JOIN routes r ON r.id=f.route_id WHERE f.dep_at >= ? AND f.dep_at < ? AND f.status <> 'cancelled' ORDER BY f.dep_at", [tm + ' 00:00:00', tm + ' 23:59:59']);
      tom.forEach(f => { f.risk = Math.round(delayRisk(ds, f.route_id, f.dep_at) * 100); const b = ['ALA', 'NQZ'].includes(f.origin) ? f.origin : 'ALA'; exp[b] = (exp[b] || 0) + f.risk / 100; });
      tom.sort((a, b) => b.risk - a.risk);
      return { days, reasons, total: tot, worst, hours, tomorrow: tom.slice(0, 12), tomorrow_n: tom.length, reserve: Object.entries(exp).map(([b, e]) => ({ base: b, expected_late: round(e, 1), crews: Math.max(1, Math.ceil(e * .25)) })), cost: Math.trunc((tot.mins || 0) * 95 * USD_KZT / 10) };
    },
    products(i) {
      need('manager'); const [days, from] = period(i);
      const list = rows(`SELECT p.id, p.sku, p.name, p.name_ru, p.category, p.kind, p.icon, p.price, p.unit_cost, COALESCE(SUM(oi.qty),0) qty, COALESCE(SUM(oi.qty*oi.price),0) rev, SUM(CASE WHEN oi.price = 0 THEN oi.qty ELSE 0 END) free_qty
        FROM products p LEFT JOIN order_items oi ON oi.product_id=p.id LEFT JOIN orders o ON o.id=oi.order_id AND o.status <> 'cancelled' AND o.created_at >= ?
        WHERE o.id IS NOT NULL OR oi.id IS NULL GROUP BY p.id ORDER BY rev DESC`, [from]);
      list.forEach(p => { p.cost = p.qty * p.unit_cost; p.profit = p.rev - p.cost; p.margin = p.rev > 0 ? Math.round(p.profit / p.rev * 100) : null; });
      return { days, products: list, pairs: basketRules(from) };
    },
    loyalty() {
      need('manager'); const tiers = { blue: { n: 0, miles: 0 }, silver: { n: 0, miles: 0 }, gold: { n: 0, miles: 0 }, platinum: { n: 0, miles: 0 } }; let members = 0, liab = 0;
      for (const r of rows('SELECT customer_id, SUM(CASE WHEN delta > 0 AND created_at >= ? THEN delta ELSE 0 END) earned, SUM(delta) bal FROM miles GROUP BY customer_id', [at(NOW() - 365 * D)])) { const t = milesTier(r.earned); tiers[t].n++; tiers[t].miles += r.bal; members++; liab += r.bal; }
      tiers.blue.n += int(val('SELECT COUNT(*) FROM customers')) - members;
      const ch = churnRows().sort((a, b) => b.risk - a.risk);
      return { tiers, members: sum(Object.values(tiers), t => t.n), liability: liab, segments: rows("SELECT c.segment, COUNT(DISTINCT c.id) n, COALESCE(SUM(o.total),0) rev FROM customers c LEFT JOIN orders o ON o.customer_id=c.id AND o.status <> 'cancelled' GROUP BY c.segment"),
        at_risk: ch.slice(0, 40), repeaters: ch.length, high_risk: ch.filter(c => c.risk >= 60).length, lapsed: ch.filter(c => c.days_since > 120).length, sent: rows("SELECT detail, created_at FROM audit_log WHERE action='churn_offer' ORDER BY id DESC LIMIT 5") };
    },
    churn_offer(i) {
      need('manager'); const ids = (i.ids || []).map(int).slice(0, 200); if (!ids.length) fail('Choose customers');
      const offer = ['miles', 'discount', 'bag', 'upgrade'].includes(i.offer) ? i.offer : 'miles';
      for (const id of ids) { if (offer === 'miles') q('INSERT INTO miles (customer_id, delta, reason, ref, created_at) VALUES (?,?,?,?,?)', [id, 3000, 'goodwill', 'WINBACK', now()]); notify(id, null, 'offer', { offer }); }
      audit('churn_offer', `${ids.length} customers · ${offer}`); return { ok: 1, sent: ids.length };
    },
    satisfaction() {
      need('manager');
      const months = rows("SELECT SUBSTR(created_at, 1, 7) ym, ROUND(AVG(stars), 2) avg, COUNT(*) n FROM reviews WHERE created_at >= ? GROUP BY SUBSTR(created_at, 1, 7) ORDER BY ym", [fmt(NOW() - 330 * D).slice(0, 8) + '01']);
      const topics = Object.fromEntries(Object.keys(TOPICS).map(k => [k, { topic: k, n: 0, stars: 0, neg: 0, ex_pos: '', ex_neg: '' }]));
      const recent = rows("SELECT w.stars, w.comment, w.created_at, c.name, f.flight_no FROM reviews w JOIN customers c ON c.id=w.customer_id JOIN orders o ON o.id=w.order_id JOIN flights f ON f.id=o.flight_id WHERE w.comment <> '' ORDER BY w.created_at DESC LIMIT 600");
      for (const r of recent) { const tx2 = r.comment.toLowerCase();
        for (const [k, words] of Object.entries(TOPICS)) if (words.some(w => tx2.includes(w))) { const t = topics[k]; t.n++; t.stars += r.stars; if (r.stars <= 3) { t.neg++; if (!t.ex_neg) t.ex_neg = r.comment; } else if (!t.ex_pos) t.ex_pos = r.comment; } }
      const tl = Object.values(topics).filter(t => t.n).map(t => Object.assign(t, { avg: round(t.stars / t.n, 2), neg_pct: Math.round(t.neg / t.n * 100) })).sort((a, b) => b.neg - a.neg);
      const all = Math.max(1, int(val('SELECT COUNT(*) FROM reviews'))), pro = int(val('SELECT COUNT(*) FROM reviews WHERE stars = 5')), det = int(val('SELECT COUNT(*) FROM reviews WHERE stars <= 3'));
      return { months, dist: rows('SELECT stars, COUNT(*) n FROM reviews GROUP BY stars ORDER BY stars DESC'), cabin: rows('SELECT o.cabin, ROUND(AVG(w.stars), 2) avg, COUNT(*) n FROM reviews w JOIN orders o ON o.id=w.order_id GROUP BY o.cabin'),
        topics: tl, nps: Math.round((pro - det) / all * 100), recent: recent.slice(0, 12), cases: rows('SELECT topic, status, COUNT(*) n FROM cases GROUP BY topic, status'), total: all };
    },
    compete() {
      need('manager');
      const ours = rows("SELECT r.id, r.origin, r.dest, a.city, r.intl, ROUND(AVG(f.fare)) fare, COUNT(*) n, AVG(1.0*f.seats_sold/f.seats_total) lf FROM routes r JOIN airports a ON a.code=r.dest JOIN flights f ON f.route_id=r.id WHERE f.dep_at BETWEEN ? AND ? GROUP BY r.id", [now(), addDays(today(), 15)]);
      const cp = {}; for (const c of rows('SELECT * FROM comp_prices')) (cp[c.route_id] = cp[c.route_id] || {})[c.carrier] = c;
      const lf = {}; for (const x of rows("SELECT route_id, AVG(1.0*seats_sold/seats_total) lf FROM flights WHERE status IN ('departed','arrived') AND dep_at >= ? GROUP BY route_id", [addDays(today(), -30)])) lf[x.route_id] = x.lf;
      const out = [];
      for (const o of ours) { if (!cp[o.id]) continue; o.week = Math.round(o.n / 2); o.lf = Math.round((lf[o.id] ?? o.lf) * 100); o.comp = Object.values(cp[o.id]);
        const mn = Math.min(...o.comp.map(c => c.price)); o.gap = Math.round((o.fare - mn) / Math.max(1, mn) * 100); o.advice = o.gap > 35 && o.lf < 75 ? 'lower' : o.gap < 10 && o.lf > 85 ? 'raise' : 'hold'; out.push(o); }
      return { routes: out.sort((a, b) => b.gap - a.gap), share: rows('SELECT carrier, SUM(flights_week) w FROM comp_prices GROUP BY carrier'), our_week: int(val('SELECT COUNT(*) FROM flights WHERE dep_at BETWEEN ? AND ?', [now(), at(NOW() + 7 * D)])) };
    },
    demand() {
      need('manager'); const h = rows('SELECT ym, pax, revenue FROM monthly_stats ORDER BY ym'), n = h.length, idx = {};
      for (let i = 6; i < n - 6; i++) { const avg = sum(h.slice(i - 6, i + 6), r => r.pax) / 12; (idx[+h[i].ym.slice(5, 7)] = idx[+h[i].ym.slice(5, 7)] || []).push(h[i].pax / avg); }
      const season = {}; for (let m = 1; m <= 12; m++) season[m] = idx[m] ? sum(idx[m]) / idx[m].length : 1;
      const sAvg = sum(Object.values(season)) / 12; for (const m in season) season[m] /= sAvg;
      const last12 = sum(h.slice(-12), r => r.pax), prev12 = sum(h.slice(-24, -12), r => r.pax), growth = prev12 ? last12 / prev12 : 1.08, base = last12 / 12 * growth;
      const yieldPax = sum(h.slice(-12), r => r.revenue) / Math.max(1, last12), hol = { 1: 'newyear', 3: 'nauryz', 6: 'summer', 7: 'summer', 8: 'summer', 12: 'newyear' }, cap = last12 / 12 / .82;
      const daily = Math.round(int(val('SELECT COUNT(*) FROM flights WHERE dep_at >= ? AND dep_at < ?', [addDays(today(), -7), today()])) / 7);
      const [y0, m0] = h[n - 1].ym.split('-').map(Number), fc = [];
      for (let i = 1; i <= 12; i++) { const mm = (m0 - 1 + i) % 12 + 1, yy = y0 + Math.floor((m0 - 1 + i) / 12), ym = `${yy}-${String(mm).padStart(2, '0')}`;
        const pax = Math.round(base * season[mm] * growth ** ((i - 6) / 12)), need2 = pax / .85 - cap;
        fc.push({ ym, pax, low: Math.round(pax * .93), high: Math.round(pax * 1.07), revenue: Math.round(pax * yieldPax), holiday: hol[mm] || '', index: round(season[mm], 2), extra_pct: need2 > 0 ? Math.round(need2 / cap * 100) : 0, extra_flights_day: need2 > 0 ? Math.ceil(need2 / cap * daily) : 0 }); }
      return { history: h.slice(-24), forecast: fc, growth: round((growth - 1) * 100, 1), season };
    },
    co2() {
      need('manager'); const ap = apMap(), byT = {}, byM = {};
      for (const f of flown(fmt(NOW() - 150 * D).slice(0, 8) + '01 00:00:00', now())) {
        const pk = distKm(ap[f.origin], ap[f.dest]) * f.seats_sold, t = byT[f.aircraft] = byT[f.aircraft] || { type: f.aircraft, co2: 0, pkm: 0, flights: 0 }; t.co2 += f.e.co2_kg; t.pkm += pk; t.flights++;
        const m = f.dep_at.slice(0, 7), x = byM[m] = byM[m] || { ym: m, co2: 0, pkm: 0, pax: 0 }; x.co2 += f.e.co2_kg; x.pkm += pk; x.pax += f.seats_sold;
      }
      return { types: Object.values(byT).map(x => Object.assign(x, { g_pkm: x.pkm ? Math.round(x.co2 * 1000 / x.pkm) : 0 })).sort((a, b) => a.g_pkm - b.g_pkm),
        months: Object.values(byM).sort((a, b) => a.ym < b.ym ? -1 : 1).map(x => Object.assign(x, { g_pkm: x.pkm ? Math.round(x.co2 * 1000 / x.pkm) : 0, t: Math.round(x.co2 / 1000) })) };
    }
  });

  /* ================= pax.php ================= */
  const FARES = { light: .85, standard: 1, flex: 1.3 }, SPECIAL = ['halal', 'vegetarian', 'child', 'gluten_free'];
  const farePrice = (f, cabin, ft, type = 'adult') => Math.round((cabin === 'business' ? f.fare * 2.6 : f.fare * (FARES[ft] ?? 1)) * (type === 'child' ? .75 : 1) / 100) * 100;
  const fareRules = ft => ({ light: { refund: 'none', change: null }, standard: { refund: 'fee', fee: 20000, change: 15000 }, flex: { refund: 'full', change: 0 }, business: { refund: 'full', change: 0 } })[ft] || { refund: 'fee', fee: 20000, change: 15000 };
  const milesBal = cid => int(val('SELECT COALESCE(SUM(delta),0) FROM miles WHERE customer_id=?', [cid]));
  const milesEarned = cid => int(val('SELECT COALESCE(SUM(delta),0) FROM miles WHERE customer_id=? AND delta > 0 AND created_at >= ?', [cid, at(NOW() - 365 * D)]));
  function destInfo(code) {
    const a = row('SELECT * FROM airports WHERE code=?', [code]); if (!a) return {};
    const m = +today().slice(5, 7), w = (1 - Math.cos((m - 1) / 6 * Math.PI)) / 2, sh = a.lat < 0 ? 1 - w : w;
    return { code, city: a.city, country: a.country, temp: Math.round(a.t_jan + (a.t_jul - a.t_jan) * sh), tz_min: a.tz_min, local: new Date(NOW() + a.tz_min * 6e4).toISOString().slice(11, 16), diff_h: round((a.tz_min - 300) / 60, 1), currency: a.currency, per_usd: +a.per_usd, usd_kzt: USD_KZT };
  }
  const exitRows = (biz, eco) => { const r = biz + Math.round(eco * .45); return [r, r + 1]; };
  function newCode() { const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c; do { c = Array.from({ length: 6 }, () => L[Math.floor(Math.random() * 32)]).join(''); } while (val('SELECT id FROM orders WHERE code=?', [c])); return c; }
  function useMiles(cid, oid, code, extras, want) {
    if (!want || extras <= 0) return 0; const m = Math.min(milesBal(cid), extras); if (m <= 0) return 0;
    q('INSERT INTO miles (customer_id, delta, reason, ref, created_at) VALUES (?,?,?,?,?)', [cid, -m, 'redeem', code, now()]); q('UPDATE orders SET miles_used = miles_used + ?, total = total - ? WHERE id=?', [m, m, oid]); return m;
  }
  function refundQuote(o) {
    const r = fareRules(o.fare_type), ticket = o.ticket_amount - o.discount_amount, taxes = Math.round(ticket * .12);
    const back = r.refund === 'full' ? ticket : r.refund === 'fee' ? Math.max(taxes, ticket - r.fee) : taxes, extras = o.extras_amount - o.miles_used;
    return { ticket, refund: back + Math.max(0, extras), fee: ticket - back, miles_back: o.miles_used, rule: r.refund, fare_type: o.fare_type };
  }
  function myOrder(i, u) { const o = row('SELECT o.*, f.dep_at, f.route_id, f.status flight_status FROM orders o JOIN flights f ON f.id=o.flight_id WHERE o.code=? AND o.customer_id=?', [i.code || '', u.customer_id]); if (!o) fail('Order not found', 404); return o; }
  function upgradeEval(o) {
    const f = flightRow(o.flight_id), [all, bizRows] = seatLayout(f), bizS = all.filter(s => parseInt(s) <= bizRows), tk = new Set(takenSeats(f)), free = bizS.filter(s => !tk.has(s));
    const lf = 1 - free.length / Math.max(1, bizS.length), hours = (ts(f.dep_at) - NOW()) / H, gap = Math.round(f.fare * 2.6 - o.ticket_amount), tier = milesTier(milesEarned(o.customer_id));
    let min = gap * (.22 + .5 * lf + (hours > 72 ? .12 : 0)) * { blue: 1, silver: .95, gold: .9, platinum: .85 }[tier];
    min = Math.round(Math.max(gap * .18, min) / 1000) * 1000;
    return { gap, min, free, biz_lf: Math.round(lf * 100), hours: Math.trunc(hours), tier };
  }
  const CITY_ALIAS = { ALA: ['алмат'], NQZ: ['астан'], CIT: ['шымкент'], SCO: ['актау', 'ақтау'], GUW: ['атырау'], AKX: ['актоб', 'ақтөбе'], UKK: ['усть-каменог', 'оскемен', 'өскемен'], KZO: ['кызылорд', 'қызылорда'], KGF: ['караганд', 'қарағанды'],
    PWQ: ['павлодар'], KSN: ['костана', 'қостанай'], URA: ['уральск', 'орал'], PLX: ['семе'], HSA: ['туркестан', 'түркістан'], DMB: ['тараз'], DXB: ['дуба'], IST: ['стамбул', 'ыстамбұл'], AYT: ['анталь', 'анталия'], TAS: ['ташкент'],
    FRU: ['бишкек'], ICN: ['сеул'], BKK: ['бангкок'], HKT: ['пхукет'], FRA: ['франкфурт'], LHR: ['лондон'], AMS: ['амстердам'], CDG: ['париж'], PEK: ['пекин', 'бейжің'], PVG: ['шанха'], URC: ['урумч', 'үрімші'], CAN: ['гуанчжоу'],
    DEL: ['дели'], GOI: ['гоа'], TBS: ['тбилиси'], GYD: ['баку'], DYU: ['душанбе'], MLE: ['мальдив', 'мале'], JED: ['джидд', 'жидда'], SSH: ['шарм'], CXR: ['нячанг', 'нья чанг'] };
  function findCity(txt) {
    for (const a of rows('SELECT code, city FROM airports')) {
      if (txt.includes(a.city.toLowerCase()) || new RegExp('\\b' + a.code.toLowerCase() + '\\b').test(txt)) return a.code;
      if ((CITY_ALIAS[a.code] || []).some(w => txt.includes(w))) return a.code;
    }
    return null;
  }
  const has = (t, w) => w.some(x => t.includes(x));
  Object.assign(A, {
    dest: i => destInfo(String(i.code || '').toUpperCase()),
    home(i) {
      const from = ['ALA', 'NQZ'].includes(i.from) ? i.from : 'ALA';
      const list = rows(`SELECT r.dest, r.intl, a.city, a.country, MIN(f.fare) fare, COUNT(*) n FROM flights f JOIN routes r ON r.id=f.route_id JOIN airports a ON a.code=r.dest
        WHERE r.origin=? AND f.dep_at > ? AND f.dep_at < ? AND f.status IN ('scheduled','checkin') AND f.seats_sold < f.seats_total GROUP BY r.dest, r.intl, a.city, a.country ORDER BY r.intl DESC, fare`, [from, at(NOW() + 6 * H), addDays(today(), 31)]);
      list.forEach(d => { const x = destInfo(d.dest); d.temp = x.temp; d.local = x.local; d.currency = x.currency; d.light = Math.round(d.fare * .85 / 100) * 100; });
      const u = me(), mine = u && u.role === 'customer' ? row('SELECT segment FROM customers WHERE id=?', [u.customer_id]) : null;
      return { from, dest: list, promos: rows('SELECT name, segment, discount_pct, scope FROM promos WHERE active=1'), segment: mine ? mine.segment : null, rate: USD_KZT };
    },
    calendar(i) {
      return { days: rows(`SELECT SUBSTR(f.dep_at, 1, 10) d, MIN(f.fare) fare, COUNT(*) n FROM flights f JOIN routes r ON r.id=f.route_id WHERE r.origin=? AND r.dest=? AND f.dep_at > ? AND f.dep_at < ?
        AND f.status IN ('scheduled','checkin') AND f.seats_sold < f.seats_total GROUP BY SUBSTR(f.dep_at, 1, 10) ORDER BY d`, [i.from || '', i.to || '', now(), addDays(today(), 36)]), intl: int(val('SELECT intl FROM routes WHERE origin=? AND dest=?', [i.from || '', i.to || ''])) };
    },
    prefs(i) {
      const u = need('customer'); q('UPDATE customers SET pref_seat=?, pref_meal=? WHERE id=?', [['window', 'aisle'].includes(i.pref_seat) ? i.pref_seat : '', SPECIAL.includes(i.pref_meal) ? i.pref_meal : '', u.customer_id]); return { ok: 1 };
    },
    auto_seat(i) {
      const f = flightRow(int(i.flight_id)); if (!f) fail('Flight not found', 404);
      const cabin = i.cabin === 'business' ? 'business' : 'economy', n = Math.max(1, Math.min(6, int(i.n || 1))), kids = Math.max(0, Math.min(n - 1, int(i.children))), u = me();
      const pref = u && u.role === 'customer' ? String(val('SELECT pref_seat FROM customers WHERE id=?', [u.customer_id]) || '') : '';
      const [all, bizRows, ecoRows] = seatLayout(f), taken = new Set(takenSeats(f)), exits = exitRows(bizRows, ecoRows), rws = {};
      for (const s of all) { const r = parseInt(s); if ((r <= bizRows) !== (cabin === 'business')) continue; (rws[r] = rws[r] || []).push(s); }
      let best = null, bestScore = -1e9;
      for (const [rs, seats] of Object.entries(rws)) { const r = +rs, sides = cabin === 'business' ? [['A', 'C'], ['D', 'F']] : [['A', 'B', 'C'], ['D', 'E', 'F']], blocks = n <= 3 ? sides : [sides[0].concat(sides[1])];
        for (const side of blocks) { const free = side.filter(l => seats.includes(r + l) && !taken.has(r + l)); if (free.length < n || (kids && exits.includes(r))) continue;
          for (let k = 0; k + n <= free.length; k++) { const pick = free.slice(k, k + n); let sc = -r * .15;
            if (pref === 'window' && pick.some(l => ['A', 'F'].includes(l))) sc += 3; if (pref === 'aisle' && pick.some(l => ['C', 'D'].includes(l))) sc += 3; if (exits.includes(r) && n === 1) sc += 1;
            if (sc > bestScore) { bestScore = sc; best = pick.map(l => r + l); } } } }
      const together = !!best;
      if (!best) { const free = []; for (const [rs, seats] of Object.entries(rws)) for (const x of seats) if (!taken.has(x) && !(kids && n > 1 && exits.includes(+rs) && free.length < kids)) free.push(x);
        let span = 1e9; for (let k = 0; k + n <= free.length; k++) { const w = free.slice(k, k + n), sp = parseInt(w[n - 1]) - parseInt(w[0]); if (sp < span) { span = sp; best = w; } }
        if (!best) fail('Not enough free seats in this cabin');
        if (kids) best.sort((a, b) => exits.includes(parseInt(b)) - exits.includes(parseInt(a))); }
      return { seats: best, together, exit_rows: exits, pref };
    },
    book_group(i) {
      const u = need('customer'), pax = (i.pax || []).slice(0, 6); if (pax.length < 2) fail('Add at least two passengers');
      return tx(() => {
        const f = flightRow(int(i.flight_id));
        if (!f || ts(f.dep_at) < NOW() || !['scheduled', 'checkin'].includes(f.status)) fail('This flight is no longer on sale');
        if (f.seats_sold + pax.length > f.seats_total) fail('Not enough free seats');
        const cabin = i.cabin === 'business' ? 'business' : 'economy', ft = cabin === 'business' ? 'business' : (FARES[i.fare_type] ? i.fare_type : 'standard');
        const [all, bizRows, ecoRows] = seatLayout(f), taken = new Set(takenSeats(f)), exits = exitRows(bizRows, ecoRows);
        if (!pax.some(p => p.type !== 'child')) fail('A child must travel with an adult');
        const promo = promoFor(u.customer_id, f.intl), group = newCode(), codes = [], seen = new Set(); let total = 0;
        for (const p of pax) {
          const seat = String(p.seat || '').trim().toUpperCase(), type = p.type === 'child' ? 'child' : 'adult', name = String(p.name || '').trim().slice(0, 80);
          if (!name) fail("Enter every passenger's name");
          if (!all.includes(seat) || taken.has(seat) || seen.has(seat)) fail(`Seat ${seat} is not free`);
          if ((parseInt(seat) <= bizRows) !== (cabin === 'business')) fail(`Seat ${seat} is in the other cabin`);
          if (type === 'child' && exits.includes(parseInt(seat))) fail('Children cannot sit in an exit row');
          seen.add(seat);
          const ticket = farePrice(f, cabin, ft, type), disc = promo ? Math.round(ticket * promo.discount_pct / 100) : 0, meal = SPECIAL.includes(p.meal) ? p.meal : type === 'child' ? 'child' : '', code = newCode();
          q('INSERT INTO orders (code, customer_id, flight_id, cabin, seat, ticket_amount, extras_amount, discount_amount, total, promo_id, status, created_at, paid_at, channel, fare_type, special_meal, pax_name, pax_type, group_code) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
            [code, u.customer_id, f.id, cabin, seat, ticket, 0, disc, ticket - disc, promo ? promo.id : null, 'booked', now(), null, i.mobile ? 'mobile' : 'web', ft, meal, name, type, group]);
          logStatus(lastId(), 'booked', u.name); codes.push(code); total += ticket - disc;
        }
        q('UPDATE flights SET seats_sold = seats_sold + ? WHERE id=?', [pax.length, f.id]);
        return { group, codes, total };
      });
    },
    pay_group(i) {
      const u = need('customer'), list = rows("SELECT * FROM orders WHERE group_code=? AND customer_id=? AND status='booked'", [String(i.group || ''), u.customer_id]); if (!list.length) fail('Nothing to pay');
      for (const o of list) { q("UPDATE orders SET status='paid', paid_at=? WHERE id=?", [now(), o.id]); logStatus(o.id, 'paid', 'test payment gateway'); }
      return { ok: 1, paid: list.length, payment_ref: 'TEST-' + Math.random().toString(16).slice(2, 12).toUpperCase() };
    },
    miles() {
      const u = need('customer'), e = milesEarned(u.customer_id), nx = e >= 25000 ? 60000 : e >= 8000 ? 25000 : 8000;
      return { balance: milesBal(u.customer_id), earned12: e, tier: milesTier(e), next: e >= 60000 ? null : { tier: milesTier(nx), need: nx - e },
        history: rows('SELECT delta, reason, ref, created_at FROM miles WHERE customer_id=? ORDER BY created_at DESC, id DESC LIMIT 30', [u.customer_id]) };
    },
    notifs() {
      const u = need('customer'), list = rows('SELECT n.*, o.code FROM notifications n LEFT JOIN orders o ON o.id=n.order_id WHERE n.customer_id=? ORDER BY n.created_at DESC, n.id DESC LIMIT 40', [u.customer_id]);
      list.forEach(n => { try { n.params = JSON.parse(n.params || '{}'); } catch (e) { n.params = {}; } });
      return { list, unread: list.filter(n => !n.seen).length };
    },
    notifs_seen() { const u = need('customer'); q('UPDATE notifications SET seen=1 WHERE customer_id=?', [u.customer_id]); return { ok: 1 }; },
    refund_quote(i) { const u = need('customer'); return refundQuote(myOrder(i, u)); },
    refund(i) {
      const u = need('customer'), o = myOrder(i, u);
      if (!['paid', 'checked_in'].includes(o.status)) fail('This ticket cannot be refunded');
      if (ts(o.dep_at) < NOW() + H) fail('Refunds close 1 hour before departure');
      const qq = refundQuote(o);
      tx(() => {
        q("UPDATE orders SET status='cancelled', refund_amount=?, fee_amount=fee_amount+? WHERE id=?", [qq.refund, qq.fee, o.id]); q('UPDATE flights SET seats_sold = seats_sold - 1 WHERE id=?', [o.flight_id]);
        for (const it of rows('SELECT oi.*, p.stock FROM order_items oi JOIN products p ON p.id=oi.product_id WHERE oi.order_id=?', [o.id])) if (it.stock !== null) {
          q('UPDATE products SET stock = stock + ? WHERE id=?', [it.qty, it.product_id]); q('INSERT INTO stock_moves (product_id, qty, reason, ref, happened_at) VALUES (?,?,?,?,?)', [it.product_id, it.qty, 'return', 'order ' + o.code, now()]); }
        if (qq.miles_back) q('INSERT INTO miles (customer_id, delta, reason, ref, created_at) VALUES (?,?,?,?,?)', [u.customer_id, qq.miles_back, 'refund', o.code, now()]);
        logStatus(o.id, 'cancelled', u.name); notify(u.customer_id, o.id, 'refund', { code: o.code, amount: qq.refund });
      });
      return Object.assign({ ok: 1 }, qq);
    },
    exchange_options(i) {
      const u = need('customer'), o = myOrder(i, u), r = fareRules(o.fare_type);
      if (r.change === null) return { allowed: false, flights: [], fee: null };
      const fl = rows("SELECT f.id, f.flight_no, f.dep_at, f.arr_at, f.fare, f.seats_total, f.seats_sold, f.biz_seats FROM flights f WHERE f.route_id=? AND f.id<>? AND f.dep_at > ? AND f.dep_at < ? AND f.status IN ('scheduled','checkin') AND f.seats_sold < f.seats_total ORDER BY f.dep_at LIMIT 30",
        [o.route_id, o.flight_id, at(NOW() + 6 * H), addDays(o.dep_at.slice(0, 10), 10)]);
      fl.forEach(f => { const nw = farePrice(f, o.cabin, o.fare_type === 'business' ? 'standard' : o.fare_type, o.pax_type); f.diff = Math.max(0, nw - o.ticket_amount); f.pay = f.diff + r.change; });
      return { allowed: true, fee: r.change, flights: fl };
    },
    exchange(i) {
      const u = need('customer'), o = myOrder(i, u);
      if (!['paid', 'checked_in'].includes(o.status)) fail('This ticket cannot be changed');
      const opts = A.exchange_options(i); if (!opts.allowed) fail('Light fares cannot be changed');
      const nf = opts.flights.find(f => f.id === int(i.flight_id)); if (!nf) fail('Choose another flight');
      const f = flightRow(nf.id), [all, bizRows] = seatLayout(f), taken = new Set(takenSeats(f)), letter = o.seat.replace(/\d+/, '');
      let seat = null;
      for (const l of [letter, 'A', 'F', 'C', 'D', 'B', 'E']) { seat = all.find(s => s.replace(/\d+/, '') === l && !taken.has(s) && ((parseInt(s) <= bizRows) === (o.cabin === 'business'))); if (seat) break; }
      if (!seat) fail('No free seat in your cabin on that flight');
      tx(() => {
        q('UPDATE orders SET flight_id=?, seat=?, status=?, ticket_amount=ticket_amount+?, fee_amount=fee_amount+?, total=total+? WHERE id=?', [f.id, seat, 'paid', nf.diff, opts.fee, nf.pay, o.id]);
        q('UPDATE flights SET seats_sold = seats_sold - 1 WHERE id=?', [o.flight_id]); q('UPDATE flights SET seats_sold = seats_sold + 1 WHERE id=?', [f.id]);
        logStatus(o.id, 'paid', 'exchange'); notify(u.customer_id, o.id, 'exchange', { flight: f.flight_no, dep: f.dep_at, seat, paid: nf.pay });
      });
      return { ok: 1, seat, paid: nf.pay, payment_ref: 'TEST-' + Math.random().toString(16).slice(2, 12).toUpperCase() };
    },
    upgrade_info(i) {
      const u = need('customer'), o = myOrder(i, u);
      if (o.cabin !== 'economy' || !['paid', 'checked_in'].includes(o.status)) fail('Only economy tickets can bid');
      const e = upgradeEval(o);
      return { gap: e.gap, suggest: [Math.round(e.gap * .2 / 1000) * 1000, Math.round(e.gap * .6 / 1000) * 1000], free: e.free.length, last: row('SELECT * FROM upgrades WHERE order_id=? ORDER BY id DESC LIMIT 1', [o.id]) };
    },
    upgrade_bid(i) {
      const u = need('customer'), o = myOrder(i, u);
      if (o.cabin !== 'economy' || !['paid', 'checked_in'].includes(o.status)) fail('Only economy tickets can bid');
      if (ts(o.dep_at) - NOW() < 2 * H) fail('Bids close 2 hours before departure');
      const bid = int(i.bid), e = upgradeEval(o); if (bid < 5000) fail('The minimum bid is 5 000 ₸');
      let st, why; if (!e.free.length) { st = 'rejected'; why = 'full'; } else if (bid >= e.min) { st = 'accepted'; why = 'ok'; } else { st = 'rejected'; why = 'low'; }
      q('INSERT INTO upgrades (order_id, bid, status, reason, created_at) VALUES (?,?,?,?,?)', [o.id, bid, st, JSON.stringify({ why, min: e.min, biz_lf: e.biz_lf }), now()]);
      let seat = null;
      if (st === 'accepted') { seat = e.free[0];
        q("UPDATE orders SET cabin='business', fare_type='business', seat=?, ticket_amount=ticket_amount+?, total=total+? WHERE id=?", [seat, bid, bid, o.id]);
        logStatus(o.id, o.status, 'upgrade'); notify(u.customer_id, o.id, 'upgrade', { seat, bid }); }
      return { status: st, why, seat, hint: st === 'rejected' && why === 'low' ? Math.ceil(e.min / 1000) * 1000 : null, biz_lf: e.biz_lf };
    },
    review(i) {
      const u = need('customer'), o = myOrder(i, u);
      if (o.status !== 'completed') fail('You can rate a flight after it lands');
      if (val('SELECT id FROM reviews WHERE order_id=?', [o.id])) fail('You have already rated this flight');
      const stars = Math.max(1, Math.min(5, int(i.stars))), c = String(i.comment || '').trim().slice(0, 400);
      q('INSERT INTO reviews (order_id, customer_id, stars, comment, created_at) VALUES (?,?,?,?,?)', [o.id, u.customer_id, stars, c, now()]);
      const bonus = c ? 100 : 0; if (bonus) q('INSERT INTO miles (customer_id, delta, reason, ref, created_at) VALUES (?,?,?,?,?)', [u.customer_id, bonus, 'review', o.code, now()]);
      return { ok: 1, miles: bonus };
    },
    suggest(i) {
      const ids = (i.ids || []).map(int), out = {};
      for (const r of basketRules(at(NOW() - 180 * D), 200)) if (ids.includes(r.if.id) && !ids.includes(r.then.id) && !out[r.then.id]) out[r.then.id] = { product: r.then, because: r.if, confidence: r.confidence };
      return { items: Object.values(out).slice(0, 4) };
    },
    chat(i) {
      const txt = String(i.text || '').trim().toLowerCase(), u = me(), cid = u && u.role === 'customer' ? u.customer_id : 0;
      const next = cid ? row(`SELECT o.code, o.seat, o.cabin, o.fare_type, o.status, f.id fid, f.flight_no, f.dep_at, f.status fs, f.delay_min, f.gate, r.origin, r.dest, a.city FROM orders o JOIN flights f ON f.id=o.flight_id JOIN routes r ON r.id=f.route_id JOIN airports a ON a.code=r.dest
        WHERE o.customer_id=? AND o.status IN ('booked','paid','checked_in','boarded') AND f.dep_at > ? ORDER BY f.dep_at LIMIT 1`, [cid, at(NOW() - 6 * H)]) : null;
      const R = (intent, p = [], links = []) => ({ intent, p, links });
      if (has(txt, ['багаж', 'baggage', 'bag', 'чемодан', 'kg', 'кг'])) return R('baggage', { fare: next ? next.fare_type : null, cabin: next ? next.cabin : null });
      if (has(txt, ['задерж', 'delay', 'кешік', 'статус', 'status', 'выход', 'gate', 'гейт', 'мой рейс', 'my flight', 'рейсім'])) return next ? R('flight', next, [['#/trips', 'trips']]) : R('noflight', [], [['#/', 'search']]);
      if (has(txt, ['возврат', 'refund', 'вернуть', 'отмен', 'cancel', 'қайтар', 'обмен', 'change', 'поменять', 'ауыстыр'])) return R('refund', { fare: next ? next.fare_type : null }, [['#/trips', 'trips']]);
      if (has(txt, ['мил', 'mile', 'бонус', 'bonus', 'ұпай'])) return cid ? R('miles', { balance: milesBal(cid), tier: milesTier(milesEarned(cid)) }, [['#/profile', 'profile']]) : R('login', [], [['#/login', 'login']]);
      if (has(txt, ['еда', 'питани', 'меню', 'menu', 'food', 'meal', 'тамақ', 'халал', 'halal', 'вегет', 'vegetar'])) return R('menu', [], [['#/menu', 'menu']]);
      if (has(txt, ['duty', 'дьюти', 'парфюм', 'perfume', 'сувенир', 'souvenir', 'кәдесый'])) return R('shop', [], [['#/shop', 'shop']]);
      if (has(txt, ['регистрац', 'check-in', 'checkin', 'check in', 'тіркел'])) return R('checkin', { code: next ? next.code : null }, [['#/trips', 'trips']]);
      if (has(txt, ['погод', 'weather', 'ауа', 'температур', 'время', 'time', 'уақыт', 'валют', 'currency'])) { const code = findCity(txt) || (next ? next.dest : null); return code ? R('weather', destInfo(code)) : R('which_city'); }
      if (has(txt, ['дешев', 'cheap', 'билет', 'ticket', 'цена', 'price', 'арзан', 'баға', 'лететь', 'fly to', 'ұшу'])) {
        const c = findCity(txt); if (!c) return R('which_city');
        const a = row('SELECT code, city FROM airports WHERE code=?', [c]);
        const f = row("SELECT f.id, f.flight_no, f.dep_at, f.fare, r.origin, r.intl FROM flights f JOIN routes r ON r.id=f.route_id WHERE r.dest=? AND r.origin IN ('ALA','NQZ') AND f.dep_at > ? AND f.status IN ('scheduled','checkin') AND f.seats_sold < f.seats_total ORDER BY f.fare, f.dep_at LIMIT 1", [c, at(NOW() + 6 * H)]);
        return f ? R('cheapest', Object.assign(f, { city: a.city }), [['#/flight/' + f.id, 'open']]) : R('noroute', { city: a.city });
      }
      if (has(txt, ['привет', 'hello', 'hi', 'сәлем', 'салем', 'здравств'])) return R('hello');
      if (has(txt, ['оператор', 'human', 'жалоб', 'complain', 'шағым', 'помощь', 'help'])) return R('human', [], [['mailto:support@skyops.demo', 'email']]);
      return R('unknown');
    }
  });

  /* ================= statuses follow the clock (as auto_status() in ops.php) ================= */
  const RANK = { scheduled: 0, checkin: 1, boarding: 2, departed: 3, delayed: 4, arrived: 5 };
  function flightArrive(f, by) {
    for (const o of rows("SELECT id, customer_id, ticket_amount, cabin FROM orders WHERE flight_id=? AND status='boarded'", [f.id])) {
      q("UPDATE orders SET status='completed' WHERE id=?", [o.id]); logStatus(o.id, 'completed', by);
      q('INSERT INTO miles (customer_id, delta, reason, ref, created_at) VALUES (?,?,?,?,?)', [o.customer_id, Math.round(o.ticket_amount * (o.cabin === 'business' ? .05 : .03)), 'flight', 'order ' + o.id, now()]);
    }
    return notifyFlight(f.id, 'arrived', { flight: f.flight_no, belt: 1 + f.id % 6, city: f.dest_city }, ['completed']);
  }
  let lastAuto = 0;
  function autoStatus() {
    const t = NOW(); if (t - lastAuto < 60e3) return; lastAuto = t;
    for (const f of rows(`SELECT f.*, r.origin, r.dest, ad.city dest_city FROM flights f JOIN routes r ON r.id=f.route_id JOIN airports ad ON ad.code=r.dest
        WHERE f.status NOT IN ('arrived','cancelled') AND f.dep_at BETWEEN ? AND ?`, [at(t - 3 * D), at(t + 26 * H)])) {
      const d = ts(f.dep_at) + f.delay_min * 6e4, a = ts(f.arr_at) + f.delay_min * 6e4;
      const want = t < d - 24 * H ? 'scheduled' : t < d - 40 * 6e4 ? 'checkin' : t < d ? 'boarding' : t < a ? 'departed' : t < a + 3 * H ? 'delayed' : 'arrived';
      const cur = f.status === 'delayed' && t < a ? 1 : (RANK[f.status] ?? 0);
      if (RANK[want] <= cur) continue;
      q('UPDATE flights SET status=? WHERE id=?', [want, f.id]);
      if (want === 'boarding') notifyFlight(f.id, 'boarding', { flight: f.flight_no, gate: f.gate }, ['checked_in']);
      if (RANK[want] >= 3) for (const o of rows("SELECT id FROM orders WHERE flight_id=? AND status='checked_in'", [f.id])) { q("UPDATE orders SET status='boarded' WHERE id=?", [o.id]); logStatus(o.id, 'boarded', 'gate system'); }
      if (want === 'arrived') flightArrive(f, 'system');
    }
  }
  const call0 = window.DemoAPI.call;
  window.DemoAPI.call = async (a, data) => { await call0('me'); if (a !== 'me') { try { autoStatus(); } catch (e) { console.warn(e); } } return call0(a, data); };

  /* ================= api.php actions that changed ================= */
  const oldFlight = A.flight;
  A.flight = i => {
    const d = oldFlight(i), f = d.flight, u = me();
    return Object.assign(d, { fares: { light: farePrice(f, 'economy', 'light'), standard: farePrice(f, 'economy', 'standard'), flex: farePrice(f, 'economy', 'flex'), business: farePrice(f, 'business', 'business') },
      dest: destInfo(f.dest), exit_rows: exitRows(d.biz_rows, d.eco_rows), prefs: u && u.role === 'customer' ? row('SELECT pref_seat, pref_meal FROM customers WHERE id=?', [u.customer_id]) : null, miles: u && u.role === 'customer' ? milesBal(u.customer_id) : 0 });
  };
  A.book = i => {
    const u = need('customer');
    return tx(() => {
      const f = flightRow(int(i.flight_id));
      if (!f || ts(f.dep_at) < NOW() || !['scheduled', 'checkin'].includes(f.status)) fail('This flight is no longer on sale');
      if (f.seats_sold >= f.seats_total) fail('The flight is sold out');
      const cabin = i.cabin === 'business' ? 'business' : 'economy', seat = String(i.seat || '').trim().toUpperCase(), [all, bizRows] = seatLayout(f);
      if (!all.includes(seat)) fail('Choose a seat');
      if ((parseInt(seat) <= bizRows) !== (cabin === 'business')) fail('This seat is in the other cabin');
      if (takenSeats(f).includes(seat)) fail('Seat ' + seat + ' was just taken, choose another');
      const ft = cabin === 'business' ? 'business' : (FARES[i.fare_type] ? i.fare_type : 'standard'), ticket = farePrice(f, cabin, ft), meal = SPECIAL.includes(i.special_meal) ? i.special_meal : '';
      const promo = promoFor(u.customer_id, f.intl), disc = promo ? Math.round(ticket * promo.discount_pct / 100) : 0, [lines, extras] = priceLines(i.items, f, cabin), code = newCode();
      let total = ticket - disc + extras;
      q('INSERT INTO orders (code, customer_id, flight_id, cabin, seat, ticket_amount, extras_amount, discount_amount, total, promo_id, status, created_at, paid_at, channel, fare_type, special_meal) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
        [code, u.customer_id, f.id, cabin, seat, ticket, extras, disc, total, promo ? promo.id : null, 'booked', now(), null, i.mobile ? 'mobile' : 'web', ft, meal]);
      const oid = lastId(); saveLines(oid, lines, code);
      const mu = useMiles(u.customer_id, oid, code, extras, !!i.miles); total -= mu;
      q('UPDATE flights SET seats_sold = seats_sold + 1 WHERE id=?', [f.id]); logStatus(oid, 'booked', u.name);
      return { code, total, discount: disc, promo: promo ? promo.name : null, miles_used: mu };
    });
  };
  const oldAddon = A.addon;
  A.addon = i => {
    const u = need('customer'), o = row('SELECT * FROM orders WHERE code=? AND customer_id=?', [i.code || '', u.customer_id]);
    const r = oldAddon(i);
    const mu = useMiles(u.customer_id, o.id, o.code, r.charged, !!i.miles);
    return Object.assign(r, { charged: r.charged - mu, miles_used: mu });
  };
  const oldMy = A.my_orders;
  A.my_orders = () => {
    const d = oldMy(), u = me();
    for (const o of d.orders) {
      const fl = { id: o.flight_id, dep_at: o.dep_at, arr_at: o.arr_at, delay_min: o.delay_min, status: o.flight_status };
      o.bags = rows('SELECT tag, weight, status, created_at FROM bags WHERE order_id=? ORDER BY id', [o.id]); o.bags.forEach(b => { [b.state, b.belt] = bagState(b, fl); });
      [o.allow_pcs, o.allow_kg] = bagAllow(o); o.stars = val('SELECT stars FROM reviews WHERE order_id=?', [o.id]);
      o.upgrade = row('SELECT bid, status, reason FROM upgrades WHERE order_id=? ORDER BY id DESC LIMIT 1', [o.id]); o.rules = fareRules(o.fare_type);
    }
    const e = milesEarned(u.customer_id);
    return Object.assign(d, { now: now(), tier: milesTier(e), miles: milesBal(u.customer_id), earned12: e, unread: int(val('SELECT COUNT(*) FROM notifications WHERE customer_id=? AND seen=0', [u.customer_id])) });
  };
})();
