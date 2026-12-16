<?php
/* SkyOps — manager analytics: control room, KPI targets, revenue and profit, what-if pricing,
   delays, product sales, loyalty and churn, satisfaction, competitors, seasonal demand, CO2.
   Loaded by api.php; actions are act_<name>(). */

function dist_km(array $a, array $b): float {
    $r = M_PI / 180; $dl = ($b['lat'] - $a['lat']) * $r; $dn = ($b['lon'] - $a['lon']) * $r;
    $h = sin($dl / 2) ** 2 + cos($a['lat'] * $r) * cos($b['lat'] * $r) * sin($dn / 2) ** 2;
    return 6371 * 2 * asin(min(1, sqrt($h)));
}
function ap_map(): array { static $m; if (!$m) { $m = []; foreach (rows('SELECT * FROM airports') as $a) { $a['lat'] = (float)$a['lat']; $a['lon'] = (float)$a['lon']; $m[$a['code']] = $a; } } return $m; }
// flown flights of a period with their economics
function flown(string $from, string $to): array {
    $list = rows("SELECT f.*, r.origin, r.dest, r.duration_min, r.intl, r.id route_id FROM flights f JOIN routes r ON r.id=f.route_id
        WHERE f.dep_at >= ? AND f.dep_at < ? AND f.status IN ('departed','arrived')", [$from, $to]);
    foreach ($list as &$f) $f['e'] = flight_econ($f);
    return $list;
}
function period(array $in): array {
    $days = int($in['days'] ?? 30); if (!in_array($days, [7, 30, 90])) $days = 30;
    $to = date('Y-m-d H:i:s'); $from = date('Y-m-d H:i:s', time() - $days * 86400); $pfrom = date('Y-m-d H:i:s', time() - 2 * $days * 86400);
    return [$days, $from, $to, $pfrom];
}

/* ---------------- control room ---------------- */
function act_control(array $in): array {
    need('manager');
    $now = now(); $ap = ap_map();
    $air = rows("SELECT f.id, f.flight_no, f.dep_at, f.arr_at, f.delay_min, f.status, f.aircraft, f.seats_sold, r.origin, r.dest FROM flights f JOIN routes r ON r.id=f.route_id
        WHERE f.status <> 'cancelled' AND f.dep_at >= ? AND f.dep_at <= ? ORDER BY f.dep_at", [date('Y-m-d H:i:s', time() - 14 * 3600), date('Y-m-d H:i:s', time() + 3 * 3600)]);
    $live = [];
    foreach ($air as $f) {
        $d = strtotime($f['dep_at']) + $f['delay_min'] * 60; $a = strtotime($f['arr_at']) + $f['delay_min'] * 60;
        if (time() >= $d && time() < $a) { $f['p'] = round((time() - $d) / max(1, $a - $d), 3); $f['eta'] = date('Y-m-d H:i:s', $a); $live[] = $f; }
    }
    // route margin over 14 days, for colouring the network map
    $routes = [];
    foreach (flown(date('Y-m-d H:i:s', time() - 14 * 86400), $now) as $f) {
        $k = $f['route_id']; $routes[$k] = $routes[$k] ?? ['origin' => $f['origin'], 'dest' => $f['dest'], 'rev' => 0, 'profit' => 0, 'n' => 0, 'pax' => 0];
        $routes[$k]['rev'] += $f['e']['revenue']; $routes[$k]['profit'] += $f['e']['profit']; $routes[$k]['n']++; $routes[$k]['pax'] += $f['seats_sold'];
    }
    foreach ($routes as &$r) $r['margin'] = $r['rev'] ? round($r['profit'] / $r['rev'] * 100, 1) : 0;
    $today = row("SELECT COUNT(*) n, SUM(CASE WHEN status='cancelled' THEN 1 ELSE 0 END) cx, SUM(CASE WHEN delay_min>=15 AND status<>'cancelled' THEN 1 ELSE 0 END) late, SUM(seats_sold) pax
        FROM flights WHERE dep_at >= ? AND dep_at < ?", [date('Y-m-d 00:00:00'), date('Y-m-d 00:00:00', strtotime('+1 day'))]);
    return ['airports' => array_values(array_map(fn($a) => ['code' => $a['code'], 'city' => $a['city'], 'lat' => $a['lat'], 'lon' => $a['lon'], 'country' => $a['country']], $ap)),
        'live' => $live, 'routes' => array_values($routes), 'today' => $today, 'feed' => feed(30), 'now' => $now];
}
// what has been happening: staff actions, delays, alerts, web sales, cases
function feed(int $n): array {
    $ev = [];
    foreach (rows('SELECT who, role, action, detail, created_at FROM audit_log ORDER BY id DESC LIMIT ?', [$n]) as $a) $ev[] = ['t' => $a['created_at'], 'k' => $a['action'], 'who' => $a['who'], 'd' => $a['detail']];
    foreach (rows("SELECT f.flight_no, f.delay_min, f.delay_reason, f.dep_at, r.origin, r.dest FROM flights f JOIN routes r ON r.id=f.route_id WHERE f.delay_min >= 30 AND f.dep_at BETWEEN ? AND ? ORDER BY f.dep_at DESC LIMIT 8",
        [date('Y-m-d H:i:s', time() - 12 * 3600), date('Y-m-d H:i:s', time() + 6 * 3600)]) as $f)
        $ev[] = ['t' => $f['dep_at'], 'k' => 'delay', 'who' => '', 'd' => "{$f['flight_no']} {$f['origin']}→{$f['dest']} +{$f['delay_min']}", 'reason' => $f['delay_reason']];
    foreach (rows("SELECT o.code, o.total, o.created_at, o.channel, r.origin, r.dest FROM orders o JOIN flights f ON f.id=o.flight_id JOIN routes r ON r.id=f.route_id WHERE o.channel IN ('web','mobile') ORDER BY o.created_at DESC LIMIT 8") as $o)
        $ev[] = ['t' => $o['created_at'], 'k' => 'sale', 'who' => '', 'd' => "{$o['code']} {$o['origin']}→{$o['dest']}", 'amount' => (int)$o['total'], 'channel' => $o['channel']];
    foreach (rows("SELECT k.topic, k.created_at, c.name FROM cases k JOIN customers c ON c.id=k.customer_id WHERE k.status='open' ORDER BY k.created_at DESC LIMIT 5") as $k)
        $ev[] = ['t' => $k['created_at'], 'k' => 'case', 'who' => $k['name'], 'd' => $k['topic']];
    foreach (array_slice(array_filter(stock_plan()['items'], fn($i) => $i['alert']), 0, 4) as $i)
        $ev[] = ['t' => now(), 'k' => 'stock', 'who' => '', 'd' => $i['name'], 'd_ru' => $i['name_ru'], 'sku' => $i['sku'], 'stock' => $i['stock']];
    usort($ev, fn($a, $b) => strcmp($b['t'], $a['t']));
    return array_slice(array_values(array_filter($ev, fn($e) => $e['t'] <= date('Y-m-d H:i:s', time() + 60))), 0, $n);
}

/* ---------------- KPIs with targets ---------------- */
function kpi_block(string $from, string $to): array {
    $fl = flown($from, $to);
    $n = count($fl); $pax = 0; $seats = 0; $rev = 0; $profit = 0; $co2 = 0; $late = 0;
    foreach ($fl as $f) { $pax += $f['seats_sold']; $seats += $f['seats_total']; $rev += $f['e']['revenue']; $profit += $f['e']['profit']; $co2 += $f['e']['co2_kg']; $late += $f['delay_min'] >= 15 ? 1 : 0; }
    $anc = row("SELECT COALESCE(SUM(extras_amount),0) x, COUNT(*) n FROM orders WHERE status IN ('paid','checked_in','boarded','completed') AND channel IN ('web','mobile') AND created_at >= ? AND created_at < ?", [$from, $to]);
    $rt = row('SELECT AVG(stars) s, COUNT(*) n FROM reviews WHERE created_at >= ? AND created_at < ?', [$from, $to]);
    $cs = (int)val('SELECT COUNT(*) FROM cases WHERE created_at >= ? AND created_at < ?', [$from, $to]);
    $sample = max(1, (int)val("SELECT COUNT(*) FROM orders o JOIN flights f ON f.id=o.flight_id WHERE f.dep_at >= ? AND f.dep_at < ? AND o.status='completed'", [$from, $to]));
    return ['ontime' => $n ? round(($n - $late) / $n * 100, 1) : 0, 'lf' => $seats ? round($pax / $seats * 100, 1) : 0, 'revenue' => $rev, 'margin' => $rev ? round($profit / $rev * 100, 1) : 0,
        'anc' => $anc['n'] ? (int)round($anc['x'] / $anc['n']) : 0, 'rating' => round((float)$rt['s'], 2), 'complaints' => round($cs / $sample * 100, 1),
        'co2' => $pax ? round($co2 / $pax) : 0, 'pax' => $pax, 'flights' => $n, 'profit' => $profit];
}
// how much bigger one period usually is than another, from last year's monthly traffic
function seasonal_ratio(string $cur, string $prev): float {
    $ly = fn($d) => date('Y-m', strtotime($d . ' -1 year +15 days'));
    $a = val('SELECT revenue FROM monthly_stats WHERE ym=?', [$ly($cur)]); $b = val('SELECT revenue FROM monthly_stats WHERE ym=?', [$ly($prev)]);
    return $a && $b ? $a / $b : 1.0;
}
function act_kpis(array $in): array {
    need('manager');
    [$days, $from, $to, $pfrom] = period($in);
    $c = kpi_block($from, $to); $p = kpi_block($pfrom, $from);
    $def = [ // key, target, higher is better
        ['ontime', 85, 1], ['lf', 80, 1], ['margin', 8, 1], ['revenue', (int)round($p['revenue'] * seasonal_ratio($from, $pfrom) * 1.05), 1],
        ['anc', 6000, 1], ['rating', 4.3, 1], ['complaints', 1.5, 0], ['co2', (int)round($p['co2'] * 0.98), 0]];
    $out = [];
    foreach ($def as [$k, $tg, $up]) {
        $v = $c[$k]; $gap = $up ? ($tg ? $v / $tg : 1) : ($v ? $tg / $v : 1);
        $out[] = ['key' => $k, 'value' => $v, 'prev' => $p[$k], 'target' => $tg, 'up' => $up, 'light' => $gap >= 1 ? 'green' : ($gap >= 0.95 ? 'amber' : 'red')];
    }
    return ['days' => $days, 'kpis' => $out, 'pax' => $c['pax'], 'flights' => $c['flights'], 'profit' => $c['profit']];
}

/* ---------------- revenue and profit ---------------- */
function act_revenue(array $in): array {
    need('manager');
    [$days, $from, $to] = period($in); $ap = ap_map();
    $fl = flown($from, $to);
    $byC = []; $byR = []; $daily = [];
    foreach ($fl as $f) {
        $other = $f['origin'] === 'ALA' || $f['origin'] === 'NQZ' ? $f['dest'] : $f['origin'];
        $cty = $ap[$other]['country'];
        if ($f['intl'] == 0) $cty = 'Kazakhstan';
        $byC[$cty] = $byC[$cty] ?? ['country' => $cty, 'rev' => 0, 'profit' => 0, 'pax' => 0, 'flights' => 0];
        $byC[$cty]['rev'] += $f['e']['revenue']; $byC[$cty]['profit'] += $f['e']['profit']; $byC[$cty]['pax'] += $f['seats_sold']; $byC[$cty]['flights']++;
        $k = $f['route_id'];
        $byR[$k] = $byR[$k] ?? ['route_id' => $k, 'origin' => $f['origin'], 'dest' => $f['dest'], 'city' => $ap[$f['dest']]['city'], 'rev' => 0, 'profit' => 0, 'pax' => 0, 'seats' => 0, 'flights' => 0];
        $byR[$k]['rev'] += $f['e']['revenue']; $byR[$k]['profit'] += $f['e']['profit']; $byR[$k]['pax'] += $f['seats_sold']; $byR[$k]['seats'] += $f['seats_total']; $byR[$k]['flights']++;
        $d = substr($f['dep_at'], 0, 10); $daily[$d] = $daily[$d] ?? ['d' => $d, 'rev' => 0, 'profit' => 0];
        $daily[$d]['rev'] += $f['e']['revenue']; $daily[$d]['profit'] += $f['e']['profit'];
    }
    foreach ($byC as &$x) $x['margin'] = $x['rev'] ? round($x['profit'] / $x['rev'] * 100, 1) : 0; unset($x);
    foreach ($byR as &$x) { $x['margin'] = $x['rev'] ? round($x['profit'] / $x['rev'] * 100, 1) : 0; $x['lf'] = round($x['pax'] / max(1, $x['seats']) * 100); } unset($x);
    usort($byC, fn($a, $b) => $b['rev'] <=> $a['rev']); $byR = array_values($byR); usort($byR, fn($a, $b) => $b['profit'] <=> $a['profit']);
    ksort($daily);
    $anc = rows("SELECT o.cabin, COUNT(*) n, SUM(o.extras_amount) x, SUM(CASE WHEN o.extras_amount > 0 THEN 1 ELSE 0 END) buyers FROM orders o
        WHERE o.status IN ('paid','checked_in','boarded','completed') AND o.channel IN ('web','mobile') AND o.created_at >= ? GROUP BY o.cabin", [$from]);
    $fares = rows("SELECT fare_type, COUNT(*) n, SUM(total) rev FROM orders WHERE status <> 'cancelled' AND created_at >= ? GROUP BY fare_type", [$from]);
    return ['days' => $days, 'countries' => array_values($byC), 'routes' => $byR, 'daily' => array_values($daily), 'ancillary' => $anc, 'fares' => $fares];
}

/* ---------------- what-if price simulator ---------------- */
function act_whatif(array $in): array {
    need('manager');
    $rid = int($in['route_id']); $pct = max(-40, min(40, (float)($in['pct'] ?? 0)));
    $r = row('SELECT r.*, a.city FROM routes r JOIN airports a ON a.code=r.dest WHERE r.id=?', [$rid]); if (!$r) fail('Route not found', 404);
    $curve = booking_curve(); $rl = route_load();
    $fl = rows("SELECT f.*, r.origin, r.dest, r.duration_min, r.intl, r.base_fare FROM flights f JOIN routes r ON r.id=f.route_id WHERE f.route_id=? AND f.dep_at > ? AND f.dep_at < ? AND f.status IN ('scheduled','checkin') ORDER BY f.dep_at",
        [$rid, now(), date('Y-m-d', strtotime('+15 days'))]);
    // price elasticity: leisure and international demand reacts more than domestic business trips
    $el = $r['intl'] ? -1.35 : -0.85;
    $base = ['pax' => 0, 'rev' => 0, 'profit' => 0, 'seats' => 0]; $new = $base; $rows = [];
    foreach ($fl as $f) {
        $fc = forecast_flight($f, $curve, $rl);
        $paxB = (int)round($fc['lf'] / 100 * $f['seats_total']);
        $paxN = (int)min($f['seats_total'], max($f['seats_sold'], round($paxB * (1 + $el * $pct / 100))));
        $fB = $f; $fB['seats_sold'] = $paxB; $eB = flight_econ($fB);
        $fN = $f; $fN['seats_sold'] = $paxN; $fN['fare'] = (int)round($f['fare'] * (1 + $pct / 100)); $eN = flight_econ($fN);
        foreach (['pax' => [$paxB, $paxN], 'rev' => [$eB['revenue'], $eN['revenue']], 'profit' => [$eB['profit'], $eN['profit']], 'seats' => [$f['seats_total'], $f['seats_total']]] as $k => [$b, $n]) { $base[$k] += $b; $new[$k] += $n; }
        $rows[] = ['id' => $f['id'], 'flight_no' => $f['flight_no'], 'dep_at' => $f['dep_at'], 'fare' => (int)$f['fare'], 'new_fare' => $fN['fare'], 'pax' => $paxB, 'new_pax' => $paxN, 'seats' => (int)$f['seats_total']];
    }
    $comp = rows('SELECT carrier, price, flights_week FROM comp_prices WHERE route_id=?', [$rid]);
    return ['route' => $r, 'pct' => $pct, 'elasticity' => $el, 'base' => $base, 'new' => $new, 'flights' => $rows, 'comp' => $comp];
}
function act_whatif_apply(array $in): array {
    need('manager');
    $rid = int($in['route_id']); $pct = max(-40, min(40, (float)($in['pct'] ?? 0)));
    $n = q("UPDATE flights SET fare = ROUND(fare * ?) WHERE route_id=? AND dep_at > ? AND dep_at < ? AND status IN ('scheduled','checkin')", [1 + $pct / 100, $rid, now(), date('Y-m-d', strtotime('+15 days'))]);
    $r = row('SELECT origin, dest FROM routes WHERE id=?', [$rid]);
    audit('fare_change', "{$r['origin']}→{$r['dest']} " . ($pct > 0 ? '+' : '') . "$pct% (14 days)");
    return ['ok' => 1];
}

/* ---------------- delays ---------------- */
function act_delays(array $in): array {
    need('manager');
    [$days, $from, $to] = period($in);
    $reasons = rows("SELECT COALESCE(delay_reason,'other') reason, COUNT(*) n, ROUND(AVG(delay_min)) avg_min, SUM(delay_min) total_min FROM flights WHERE delay_min >= 15 AND status IN ('departed','arrived') AND dep_at >= ? AND dep_at < ? GROUP BY COALESCE(delay_reason,'other') ORDER BY n DESC", [$from, $to]);
    $tot = row("SELECT COUNT(*) n, SUM(CASE WHEN delay_min>=15 THEN 1 ELSE 0 END) late, SUM(delay_min) mins FROM flights WHERE status IN ('departed','arrived') AND dep_at >= ? AND dep_at < ?", [$from, $to]);
    $worst = rows("SELECT f.flight_no, r.origin, r.dest, COUNT(*) n, ROUND(AVG(f.delay_min)) avg_min, SUM(CASE WHEN f.delay_min>=15 THEN 1 ELSE 0 END) late FROM flights f JOIN routes r ON r.id=f.route_id
        WHERE f.status IN ('departed','arrived') AND f.dep_at >= ? AND f.dep_at < ? GROUP BY f.flight_no, r.origin, r.dest HAVING COUNT(*) >= 3 ORDER BY avg_min DESC LIMIT 10", [$from, $to]);
    $hours = []; for ($i = 0; $i < 24; $i++) $hours[$i] = ['h' => $i, 'n' => 0, 'late' => 0];
    foreach (rows("SELECT dep_at, delay_min FROM flights WHERE status IN ('departed','arrived') AND dep_at >= ? AND dep_at < ?", [$from, $to]) as $f) { $h = (int)substr($f['dep_at'], 11, 2); $hours[$h]['n']++; $hours[$h]['late'] += $f['delay_min'] >= 15 ? 1 : 0; }
    $hours = array_values($hours);
    // AI: risk for tomorrow and the reserve crews it needs
    $ds = delay_stats(); $tm = date('Y-m-d', strtotime('+1 day'));
    $tom = rows("SELECT f.id, f.flight_no, f.dep_at, f.aircraft, r.origin, r.dest, r.id route_id FROM flights f JOIN routes r ON r.id=f.route_id WHERE f.dep_at >= ? AND f.dep_at < ? AND f.status <> 'cancelled' ORDER BY f.dep_at", [$tm . ' 00:00:00', $tm . ' 23:59:59']);
    $exp = []; foreach ($tom as &$f) { $f['risk'] = (int)round(delay_risk($ds, (int)$f['route_id'], $f['dep_at']) * 100); $b = in_array($f['origin'], ['ALA', 'NQZ']) ? $f['origin'] : 'ALA'; $exp[$b] = ($exp[$b] ?? 0) + $f['risk'] / 100; } unset($f);
    usort($tom, fn($a, $b) => $b['risk'] <=> $a['risk']);
    $reserve = []; foreach ($exp as $b => $e) $reserve[] = ['base' => $b, 'expected_late' => round($e, 1), 'crews' => max(1, (int)ceil($e * 0.25))];
    $cost = (int)$tot['mins'] * 95 * USD_KZT / 10; // about $95 per minute of delay at the industry average, one tenth borne by us directly
    return ['days' => $days, 'reasons' => $reasons, 'total' => $tot, 'worst' => $worst, 'hours' => $hours, 'tomorrow' => array_slice($tom, 0, 12), 'tomorrow_n' => count($tom), 'reserve' => $reserve, 'cost' => (int)$cost];
}

/* ---------------- products: sales, margin, bought together ---------------- */
function act_products(array $in): array {
    need('manager');
    [$days, $from] = period($in);
    $list = rows("SELECT p.id, p.sku, p.name, p.name_ru, p.category, p.kind, p.icon, p.price, p.unit_cost, COALESCE(SUM(oi.qty),0) qty, COALESCE(SUM(oi.qty*oi.price),0) rev,
        SUM(CASE WHEN oi.price = 0 THEN oi.qty ELSE 0 END) free_qty
        FROM products p LEFT JOIN order_items oi ON oi.product_id=p.id LEFT JOIN orders o ON o.id=oi.order_id AND o.status <> 'cancelled' AND o.created_at >= ?
        WHERE o.id IS NOT NULL OR oi.id IS NULL GROUP BY p.id, p.sku, p.name, p.name_ru, p.category, p.kind, p.icon, p.price, p.unit_cost ORDER BY rev DESC", [$from]);
    foreach ($list as &$p) { $p['cost'] = (int)$p['qty'] * (int)$p['unit_cost']; $p['profit'] = (int)$p['rev'] - $p['cost']; $p['margin'] = $p['rev'] > 0 ? round($p['profit'] / $p['rev'] * 100) : null; }
    unset($p);
    return ['days' => $days, 'products' => $list, 'pairs' => basket_rules($from)];
}
// "frequently bought together": association rules over paid extras in the same order (support, confidence, lift)
function basket_rules(string $from, int $limit = 12): array {
    $baskets = [];
    foreach (rows("SELECT oi.order_id, oi.product_id FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE oi.price > 0 AND o.status <> 'cancelled' AND o.created_at >= ?", [$from]) as $r) $baskets[$r['order_id']][$r['product_id']] = 1;
    $n = count($baskets); if ($n < 10) return [];
    $one = []; $two = [];
    foreach ($baskets as $b) { $ids = array_keys($b); sort($ids); foreach ($ids as $i) $one[$i] = ($one[$i] ?? 0) + 1;
        for ($x = 0; $x < count($ids); $x++) for ($y = $x + 1; $y < count($ids); $y++) $two[$ids[$x] . '-' . $ids[$y]] = ($two[$ids[$x] . '-' . $ids[$y]] ?? 0) + 1; }
    $names = []; foreach (rows('SELECT id, sku, name, name_ru, icon, kind, price FROM products') as $p) $names[$p['id']] = $p;
    $rules = [];
    foreach ($two as $k => $c) {
        if ($c < 3) continue; [$a, $b] = array_map('intval', explode('-', $k));
        foreach ([[$a, $b], [$b, $a]] as [$x, $y]) {
            $conf = $c / $one[$x]; $lift = $conf / ($one[$y] / $n);
            if ($lift > 1.2) $rules[] = ['if' => $names[$x], 'then' => $names[$y], 'n' => $c, 'confidence' => round($conf * 100), 'lift' => round($lift, 1)];
        }
    }
    usort($rules, fn($p, $q) => [$q['lift'] * $q['confidence']] <=> [$p['lift'] * $p['confidence']]);
    return array_slice($rules, 0, $limit);
}

/* ---------------- loyalty tiers and churn ---------------- */
function miles_tier(int $m12): string { return $m12 >= 60000 ? 'platinum' : ($m12 >= 25000 ? 'gold' : ($m12 >= 8000 ? 'silver' : 'blue')); }
function churn_rows(): array {
    $since = date('Y-m-d H:i:s', time() - 365 * 86400);
    $rows = rows("SELECT c.id, c.name, c.email, c.segment, COUNT(o.id) trips, MAX(f.dep_at) last_trip, MIN(f.dep_at) first_trip, SUM(o.total) spent,
        SUM(CASE WHEN f.delay_min >= 60 THEN 1 ELSE 0 END) bad_delays,
        (SELECT COUNT(*) FROM cases k WHERE k.customer_id=c.id) cases, (SELECT AVG(stars) FROM reviews w WHERE w.customer_id=c.id) stars,
        (SELECT COALESCE(SUM(delta),0) FROM miles m WHERE m.customer_id=c.id) miles
        FROM customers c JOIN orders o ON o.customer_id=c.id AND o.status='completed' JOIN flights f ON f.id=o.flight_id GROUP BY c.id, c.name, c.email, c.segment HAVING COUNT(o.id) >= 2");
    $now = time();
    foreach ($rows as &$c) {
        $rec = ($now - strtotime($c['last_trip'])) / 86400; $span = max(30, (strtotime($c['last_trip']) - strtotime($c['first_trip'])) / 86400);
        $gap = $span / max(1, $c['trips'] - 1);                    // their usual time between trips
        $z = -2.2 + 1.6 * min(3, $rec / max(20, $gap)) - 0.5 + 0.55 * min(3, (int)$c['bad_delays']) + 0.7 * min(2, (int)$c['cases']) + ($c['stars'] !== null && $c['stars'] < 3 ? 1.1 : 0) - 0.08 * min(10, (int)$c['trips']);
        $c['risk'] = (int)round(100 / (1 + exp(-$z)));
        $c['days_since'] = (int)$rec; $c['usual_gap'] = (int)$gap;
        $why = [];
        if ($rec > 1.5 * $gap) $why[] = 'overdue'; if ($c['bad_delays']) $why[] = 'delays'; if ($c['cases']) $why[] = 'complaint'; if ($c['stars'] !== null && $c['stars'] < 3) $why[] = 'low_rating';
        $c['why'] = $why;
        $c['offer'] = $c['cases'] || in_array('delays', $why) ? 'miles' : ($c['segment'] === 'business' ? 'upgrade' : ($c['segment'] === 'family' ? 'bag' : 'discount'));
        $c['tier'] = miles_tier((int)$c['miles']);
    }
    unset($c);
    return $rows;
}
function act_loyalty(array $in): array {
    need('manager');
    $since = date('Y-m-d H:i:s', time() - 365 * 86400);
    $m = rows('SELECT customer_id, SUM(CASE WHEN delta > 0 AND created_at >= ? THEN delta ELSE 0 END) earned, SUM(delta) bal FROM miles GROUP BY customer_id', [$since]);
    $tiers = ['blue' => ['n' => 0, 'miles' => 0], 'silver' => ['n' => 0, 'miles' => 0], 'gold' => ['n' => 0, 'miles' => 0], 'platinum' => ['n' => 0, 'miles' => 0]];
    $members = 0; $liab = 0;
    foreach ($m as $r) { $t = miles_tier((int)$r['earned']); $tiers[$t]['n']++; $tiers[$t]['miles'] += (int)$r['bal']; $members++; $liab += (int)$r['bal']; }
    $tiers['blue']['n'] += (int)val('SELECT COUNT(*) FROM customers') - $members;
    $spend = rows("SELECT c.segment, COUNT(DISTINCT c.id) n, COALESCE(SUM(o.total),0) rev FROM customers c LEFT JOIN orders o ON o.customer_id=c.id AND o.status <> 'cancelled' GROUP BY c.segment");
    $ch = churn_rows(); usort($ch, fn($a, $b) => $b['risk'] <=> $a['risk']);
    $high = count(array_filter($ch, fn($c) => $c['risk'] >= 60));
    $lapsed = count(array_filter($ch, fn($c) => $c['days_since'] > 120));
    $sent = rows("SELECT detail, created_at FROM audit_log WHERE action='churn_offer' ORDER BY id DESC LIMIT 5");
    return ['tiers' => $tiers, 'members' => array_sum(array_map(fn($t) => $t['n'], $tiers)), 'liability' => $liab,
        'segments' => $spend, 'at_risk' => array_slice($ch, 0, 40), 'repeaters' => count($ch), 'high_risk' => $high, 'lapsed' => $lapsed, 'sent' => $sent];
}
function act_churn_offer(array $in): array {
    need('manager');
    $ids = array_slice(array_map('intval', (array)($in['ids'] ?? [])), 0, 200); if (!$ids) fail('Choose customers');
    $offer = in_array($in['offer'] ?? '', ['miles', 'discount', 'bag', 'upgrade']) ? $in['offer'] : 'miles';
    foreach ($ids as $id) {
        if ($offer === 'miles') q('INSERT INTO miles (customer_id, delta, reason, ref, created_at) VALUES (?,?,?,?,?)', [$id, 3000, 'goodwill', 'WINBACK', now()]);
        notify($id, null, 'offer', ['offer' => $offer]);
    }
    audit('churn_offer', count($ids) . " customers · $offer");
    return ['ok' => 1, 'sent' => count($ids)];
}

/* ---------------- satisfaction: ratings and review topics ---------------- */
// small keyword lexicon in three languages; each review can touch several topics
const TOPICS = [
    'food' => ['food', 'meal', 'tasty', 'еда', 'тамақ', 'вкусн', 'дәмді', 'питани', 'обед', 'plov', 'плов'],
    'delay' => ['delay', 'late', 'задерж', 'кешік', 'опозд', 'ждали'],
    'crew' => ['crew', 'staff', 'attendant', 'экипаж', 'бортпровод', 'бортсерік', 'вежлив', 'polite', 'friendly', 'қызмет'],
    'seat' => ['seat', 'legroom', 'кресл', 'мест', 'орындық', 'тесн', 'comfortable', 'удобн', 'жайлы'],
    'baggage' => ['bag', 'luggage', 'багаж', 'чемодан'],
    'price' => ['price', 'value', 'expensive', 'цен', 'дорог', 'баға', 'қымбат'],
    'clean' => ['clean', 'чист', 'таза', 'dirty', 'грязн'],
    'info' => ['information', 'информац', 'ақпарат', 'announce', 'объявл'],
];
function act_satisfaction(array $in): array {
    need('manager');
    $months = rows("SELECT SUBSTR(created_at, 1, 7) ym, ROUND(AVG(stars), 2) avg, COUNT(*) n FROM reviews WHERE created_at >= ? GROUP BY SUBSTR(created_at, 1, 7) ORDER BY ym", [date('Y-m-01', strtotime('-11 months'))]);
    $dist = rows('SELECT stars, COUNT(*) n FROM reviews GROUP BY stars ORDER BY stars DESC');
    $cabin = rows('SELECT o.cabin, ROUND(AVG(w.stars), 2) avg, COUNT(*) n FROM reviews w JOIN orders o ON o.id=w.order_id GROUP BY o.cabin');
    $topics = []; foreach (TOPICS as $k => $_) $topics[$k] = ['topic' => $k, 'n' => 0, 'stars' => 0, 'neg' => 0, 'ex_pos' => '', 'ex_neg' => ''];
    $recent = rows("SELECT w.stars, w.comment, w.created_at, c.name, f.flight_no FROM reviews w JOIN customers c ON c.id=w.customer_id JOIN orders o ON o.id=w.order_id JOIN flights f ON f.id=o.flight_id WHERE w.comment <> '' ORDER BY w.created_at DESC LIMIT 600");
    foreach ($recent as $r) {
        $tx = mb_strtolower($r['comment']);
        foreach (TOPICS as $k => $words) foreach ($words as $w) if (mb_strpos($tx, $w) !== false) {
            $t = &$topics[$k]; $t['n']++; $t['stars'] += $r['stars']; if ($r['stars'] <= 3) { $t['neg']++; if (!$t['ex_neg']) $t['ex_neg'] = $r['comment']; } elseif (!$t['ex_pos']) $t['ex_pos'] = $r['comment']; unset($t); break;
        }
    }
    foreach ($topics as &$t) { $t['avg'] = $t['n'] ? round($t['stars'] / $t['n'], 2) : null; $t['neg_pct'] = $t['n'] ? round($t['neg'] / $t['n'] * 100) : 0; } unset($t);
    $topics = array_values(array_filter($topics, fn($t) => $t['n'] > 0)); usort($topics, fn($a, $b) => $b['neg'] <=> $a['neg']);
    $promoters = (int)val('SELECT COUNT(*) FROM reviews WHERE stars = 5'); $detr = (int)val('SELECT COUNT(*) FROM reviews WHERE stars <= 3'); $all = max(1, (int)val('SELECT COUNT(*) FROM reviews'));
    $cases = rows('SELECT topic, status, COUNT(*) n FROM cases GROUP BY topic, status');
    return ['months' => $months, 'dist' => $dist, 'cabin' => $cabin, 'topics' => $topics, 'nps' => round(($promoters - $detr) / $all * 100), 'recent' => array_slice($recent, 0, 12), 'cases' => $cases, 'total' => $all];
}

/* ---------------- competitors ---------------- */
function act_compete(array $in): array {
    need('manager');
    $ours = rows("SELECT r.id, r.origin, r.dest, a.city, r.intl, ROUND(AVG(f.fare)) fare, COUNT(*) n, AVG(1.0*f.seats_sold/f.seats_total) lf FROM routes r JOIN airports a ON a.code=r.dest JOIN flights f ON f.route_id=r.id
        WHERE f.dep_at BETWEEN ? AND ? GROUP BY r.id, r.origin, r.dest, a.city, r.intl", [now(), date('Y-m-d', strtotime('+15 days'))]);
    $cp = []; foreach (rows('SELECT * FROM comp_prices') as $c) $cp[$c['route_id']][$c['carrier']] = $c;
    $lf = []; foreach (rows("SELECT route_id, AVG(1.0*seats_sold/seats_total) lf FROM flights WHERE status IN ('departed','arrived') AND dep_at >= ? GROUP BY route_id", [date('Y-m-d', time() - 30 * 86400)]) as $x) $lf[$x['route_id']] = (float)$x['lf'];
    $out = [];
    foreach ($ours as $o) {
        if (empty($cp[$o['id']])) continue;
        $o['week'] = (int)round($o['n'] / 2); $o['lf'] = round(($lf[$o['id']] ?? $o['lf']) * 100);
        $o['comp'] = array_values($cp[$o['id']]);
        $min = min(array_map(fn($c) => (int)$c['price'], $o['comp']));
        $o['gap'] = round(($o['fare'] - $min) / max(1, $min) * 100);
        $o['advice'] = $o['gap'] > 35 && $o['lf'] < 75 ? 'lower' : ($o['gap'] < 10 && $o['lf'] > 85 ? 'raise' : 'hold');
        $out[] = $o;
    }
    usort($out, fn($a, $b) => $b['gap'] <=> $a['gap']);
    $share = rows('SELECT carrier, SUM(flights_week) w FROM comp_prices GROUP BY carrier');
    return ['routes' => $out, 'share' => $share, 'our_week' => (int)round(val('SELECT COUNT(*) FROM flights WHERE dep_at BETWEEN ? AND ?', [now(), date('Y-m-d H:i:s', time() + 7 * 86400)]))];
}

/* ---------------- seasonal demand forecast ---------------- */
function act_demand(array $in): array {
    need('manager');
    $h = rows('SELECT ym, pax, revenue FROM monthly_stats ORDER BY ym');
    $byM = []; foreach ($h as $r) $byM[(int)substr($r['ym'], 5, 2)][] = $r['pax'];
    // seasonal index: each month against its own 12-month average
    $idx = []; $n = count($h);
    for ($i = 6; $i < $n - 6; $i++) { $avg = array_sum(array_map(fn($r) => $r['pax'], array_slice($h, $i - 6, 12))) / 12; $idx[(int)substr($h[$i]['ym'], 5, 2)][] = $h[$i]['pax'] / $avg; }
    $season = []; for ($m = 1; $m <= 12; $m++) $season[$m] = isset($idx[$m]) ? array_sum($idx[$m]) / count($idx[$m]) : 1;
    $s = array_sum($season) / 12; foreach ($season as &$v) $v /= $s; unset($v);
    $last12 = array_sum(array_map(fn($r) => $r['pax'], array_slice($h, -12))); $prev12 = array_sum(array_map(fn($r) => $r['pax'], array_slice($h, -24, 12)));
    $growth = $prev12 ? $last12 / $prev12 : 1.08;
    $base = $last12 / 12 * $growth; $fc = [];
    $last = end($h)['ym']; $yieldPax = array_sum(array_map(fn($r) => $r['revenue'], array_slice($h, -12))) / max(1, $last12);
    $hol = [1 => 'newyear', 3 => 'nauryz', 6 => 'summer', 7 => 'summer', 8 => 'summer', 12 => 'newyear'];
    $cap = $last12 / 12 / 0.82;            // capacity in seats per month at today's schedule (82% load)
    $daily = (int)round(val('SELECT COUNT(*) FROM flights WHERE dep_at >= ? AND dep_at < ?', [date('Y-m-d', time() - 7 * 86400), date('Y-m-d')]) / 7);
    for ($i = 1; $i <= 12; $i++) {
        $ym = date('Y-m', strtotime($last . '-01 +' . $i . ' month')); $m = (int)substr($ym, 5, 2);
        $pax = (int)round($base * $season[$m] * pow($growth, ($i - 6) / 12));
        $need = $pax / 0.85 - $cap;          // seats missing at an 85% load target, as a share of today's schedule
        $fc[] = ['ym' => $ym, 'pax' => $pax, 'low' => (int)round($pax * 0.93), 'high' => (int)round($pax * 1.07), 'revenue' => (int)round($pax * $yieldPax), 'holiday' => $hol[$m] ?? '',
            'index' => round($season[$m], 2), 'extra_pct' => $need > 0 ? (int)round($need / $cap * 100) : 0, 'extra_flights_day' => $need > 0 ? (int)ceil($need / $cap * $daily) : 0];
    }
    return ['history' => array_slice($h, -24), 'forecast' => $fc, 'growth' => round(($growth - 1) * 100, 1), 'season' => $season];
}

/* ---------------- CO2 ---------------- */
function act_co2(array $in): array {
    need('manager');
    $ap = ap_map(); $byT = []; $byM = [];
    foreach (flown(date('Y-m-01', strtotime('-5 months')), now()) as $f) {
        $km = dist_km($ap[$f['origin']], $ap[$f['dest']]); $pk = $km * $f['seats_sold'];
        $t = $f['aircraft']; $byT[$t] = $byT[$t] ?? ['type' => $t, 'co2' => 0, 'pkm' => 0, 'flights' => 0];
        $byT[$t]['co2'] += $f['e']['co2_kg']; $byT[$t]['pkm'] += $pk; $byT[$t]['flights']++;
        $m = substr($f['dep_at'], 0, 7); $byM[$m] = $byM[$m] ?? ['ym' => $m, 'co2' => 0, 'pkm' => 0, 'pax' => 0];
        $byM[$m]['co2'] += $f['e']['co2_kg']; $byM[$m]['pkm'] += $pk; $byM[$m]['pax'] += $f['seats_sold'];
    }
    foreach ($byT as &$x) $x['g_pkm'] = $x['pkm'] ? round($x['co2'] * 1000 / $x['pkm']) : 0; unset($x);
    foreach ($byM as &$x) { $x['g_pkm'] = $x['pkm'] ? round($x['co2'] * 1000 / $x['pkm']) : 0; $x['t'] = round($x['co2'] / 1000); } unset($x);
    $byT = array_values($byT); usort($byT, fn($a, $b) => $a['g_pkm'] <=> $b['g_pkm']); ksort($byM);
    return ['types' => $byT, 'months' => array_values($byM)];
}
