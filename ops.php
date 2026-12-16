<?php
// Airline operations and the numbers behind them: departures board, flight card, gate and check-in,
// bag drop, cabin service, crews, fleet and maintenance, passenger cases, notifications and the audit log.
// Each action is act_<name>($in) and is reached through api.php?a=<name>.

// Aircraft data used for weight, fuel and cost (rounded public figures for each type)
const AC = [
    'A321neo' => ['oew' => 51000, 'mtow' => 97000, 'burn' => 2400, 'crew' => 7],
    'A320neo' => ['oew' => 44500, 'mtow' => 79000, 'burn' => 2100, 'crew' => 6],
    'E190-E2' => ['oew' => 33000, 'mtow' => 56400, 'burn' => 1700, 'crew' => 4],
    'A321LR'  => ['oew' => 52000, 'mtow' => 97000, 'burn' => 2500, 'crew' => 7],
    'B767'    => ['oew' => 90000, 'mtow' => 186900, 'burn' => 4800, 'crew' => 10],
];
const FUEL_USD_KG = 0.92;          // jet fuel, US dollars per kg
const CREW_KZT_HOUR = 16000;       // average crew cost per person per flight hour
const FEE_PAX = 4500;              // airport and handling charges per passenger
const FEE_DEP_DOM = 180000;        // landing and navigation, domestic departure
const FEE_DEP_INTL = 1500000;      // landing and navigation, international departure

function audit(string $action, string $detail): void {
    $u = me();
    q('INSERT INTO audit_log (who, role, action, detail, created_at) VALUES (?,?,?,?,?)', [$u['name'] ?? 'system', $u['role'] ?? 'system', $action, mb_substr($detail, 0, 250), now()]);
}
function notify(int $cid, ?int $oid, string $kind, array $params = []): void {
    q('INSERT INTO notifications (customer_id, order_id, kind, params, created_at, seen) VALUES (?,?,?,?,?,0)', [$cid, $oid, $kind, json_encode($params, JSON_UNESCAPED_UNICODE), now()]);
}
// one message to every passenger with a live ticket on the flight
function notify_flight(int $fid, string $kind, array $params, array $statuses = ['booked', 'paid', 'checked_in', 'boarded']): int {
    $list = rows('SELECT id, customer_id FROM orders WHERE flight_id=? AND status IN (' . implode(',', array_fill(0, count($statuses), '?')) . ')', array_merge([$fid], $statuses));
    $p = json_encode($params, JSON_UNESCAPED_UNICODE); $t = now();
    foreach (array_chunk($list, 200) as $ch) {
        $v = []; foreach ($ch as $o) array_push($v, $o['customer_id'], $o['id'], $kind, $p, $t, 0);
        q('INSERT INTO notifications (customer_id, order_id, kind, params, created_at, seen) VALUES ' . implode(',', array_fill(0, count($ch), '(?,?,?,?,?,?)')), $v);
    }
    return count($list);
}
function bag_allow(array $o): array {
    // pieces and kg per piece for the ticket, plus extra bags bought
    $extra = (int)val("SELECT COALESCE(SUM(oi.qty),0) FROM order_items oi JOIN products p ON p.id=oi.product_id WHERE oi.order_id=? AND p.sku IN ('SV-BAG23','SV-SPORT')", [$o['id']]);
    if ($o['cabin'] === 'business') return [2 + $extra, 32];
    return [(['light' => 0, 'standard' => 1, 'flex' => 2][$o['fare_type']] ?? 1) + $extra, 23];
}
// where a bag is now, from the bag record and the flight's progress
function bag_state(array $b, array $f): array {
    $now = time(); $dep = strtotime($f['dep_at']) + (int)$f['delay_min'] * 60; $arr = strtotime($f['arr_at']) + (int)$f['delay_min'] * 60;
    $belt = 1 + (int)$f['id'] % 6;
    if ($f['status'] === 'arrived') return [$now > $arr + 45 * 60 || $b['status'] === 'collected' ? 'collected' : 'belt', $belt];
    if ($f['status'] === 'departed') return ['in_flight', null];
    if ($f['status'] === 'boarding' || $now > $dep - 40 * 60) return ['loaded', null];
    if ($now > strtotime($b['created_at']) + 20 * 60) return ['screened', null];
    return ['dropped', null];
}
function crew_hours(int $cid): float {
    return round((float)val("SELECT COALESCE(SUM(r.duration_min),0) FROM flight_crew fc JOIN flights f ON f.id=fc.flight_id JOIN routes r ON r.id=f.route_id
        WHERE fc.crew_id=? AND f.dep_at >= ? AND f.dep_at < ? AND f.status<>'cancelled'", [$cid, date('Y-m-d H:i:s', time() - 28 * 86400), now()]) / 60, 1);
}
// weight and balance at take-off
function wb(array $f, int $adults, int $children, int $bagsKg): array {
    $t = AC[$f['aircraft']] ?? AC['A320neo'];
    $trip = (int)round($t['burn'] * ((int)$f['duration_min'] / 60));
    $fuel = $trip + (int)round($t['burn'] * 0.75) + 1200;       // trip + 45 min reserve + taxi
    $pax = $adults * 80 + $children * 35;
    $tow = $t['oew'] + $pax + $bagsKg + (int)$f['cargo_kg'] + $fuel;
    return ['oew' => $t['oew'], 'pax_kg' => $pax, 'bags_kg' => $bagsKg, 'cargo_kg' => (int)$f['cargo_kg'], 'fuel_kg' => $fuel, 'trip_fuel' => $trip, 'tow' => $tow, 'mtow' => $t['mtow'], 'pct' => round($tow / $t['mtow'] * 100, 1)];
}
// money and CO2 of one flight
function flight_econ(array $f): array {
    $t = AC[$f['aircraft']] ?? AC['A320neo'];
    $sold = (int)$f['seats_sold']; $bizShare = min(1, (int)$f['biz_seats'] / max(1, (int)$f['seats_total']));
    $avg = (int)$f['fare'] * (1 + 1.6 * $bizShare * 0.7);
    $revenue = (int)round($sold * $avg * 0.93 + $sold * 2600);      // tickets (after promos) + ancillaries
    $hours = (int)$f['duration_min'] / 60;
    $fuelKg = $t['burn'] * $hours + 600;
    $fuel = (int)round($fuelKg * ($f['intl'] ? FUEL_USD_KG : 0.72) * USD_KZT);   // domestic jet fuel is cheaper in Kazakhstan
    $crew = (int)round($t['crew'] * $hours * CREW_KZT_HOUR * 1.6);
    $fees = $sold * ($f['intl'] ? FEE_PAX : 2500) + ($f['intl'] ? FEE_DEP_INTL : FEE_DEP_DOM);
    $lease = (int)round($hours * ($t['oew'] / 1000) * 11000);
    // maintenance by block hour, ground handling per departure, sales and overhead as a share of revenue
    $other = (int)round($hours * ($t['oew'] / 1000) * 9000 + ($f['intl'] ? 450000 + $hours * 380000 : 120000) + $revenue * 0.11);
    $cost = $fuel + $crew + $fees + $lease + $other;
    return ['revenue' => $revenue, 'fuel' => $fuel, 'crew' => $crew, 'fees' => $fees, 'lease' => $lease, 'other' => $other, 'cost' => $cost, 'profit' => $revenue - $cost,
        'margin' => $revenue > 0 ? round(($revenue - $cost) / $revenue * 100, 1) : 0, 'co2_kg' => (int)round($fuelKg * 3.16), 'co2_pax' => $sold ? (int)round($fuelKg * 3.16 / $sold) : 0];
}
// stages of a departure with their times
function stages(array $f): array {
    $dep = strtotime($f['dep_at']) + (int)$f['delay_min'] * 60;
    $s = [['online', $dep - 30 * 3600], ['desk', $dep - 3 * 3600], ['desk_close', $dep - 50 * 60], ['boarding', $dep - 40 * 60], ['gate_close', $dep - 15 * 60], ['departure', $dep], ['arrival', strtotime($f['arr_at']) + (int)$f['delay_min'] * 60]];
    $now = time(); $cur = 0;
    foreach ($s as $i => $x) if ($now >= $x[1]) $cur = $i + 1;
    if ($f['status'] === 'arrived') $cur = 7; elseif ($f['status'] === 'departed') $cur = max($cur, 6);
    return ['list' => array_map(fn($x) => ['key' => $x[0], 'at' => date('Y-m-d H:i:s', $x[1])], $s), 'now' => $cur];
}

// landing: boarded passengers complete their trip, earn miles and learn the baggage belt
function flight_arrive(array $f, string $by): int {
    foreach (rows("SELECT id, customer_id, ticket_amount, cabin FROM orders WHERE flight_id=? AND status='boarded'", [$f['id']]) as $o) {
        q("UPDATE orders SET status='completed' WHERE id=?", [$o['id']]);
        log_status((int)$o['id'], 'completed', $by);
        q('INSERT INTO miles (customer_id, delta, reason, ref, created_at) VALUES (?,?,?,?,?)', [$o['customer_id'], (int)round($o['ticket_amount'] * ($o['cabin'] === 'business' ? 0.05 : 0.03)), 'flight', 'order ' . $o['id'], now()]);
    }
    return notify_flight((int)$f['id'], 'arrived', ['flight' => $f['flight_no'], 'belt' => 1 + (int)$f['id'] % 6, 'city' => $f['dest_city']], ['completed']);
}
// Flight statuses follow the clock: scheduled → check-in open 24 h before → boarding 40 min before → departed →
// at the arrival time it waits for staff to confirm the landing (shown as delayed); 3 h later it is closed as arrived.
// Statuses only move forward, so anything staff set by hand is kept. Runs on every request, checked at most once a minute.
const FLOW_RANK = ['scheduled' => 0, 'checkin' => 1, 'boarding' => 2, 'departed' => 3, 'delayed' => 4, 'arrived' => 5];
function auto_status(): void {
    $flag = __DIR__ . '/data/.auto'; $t = time();
    if (is_file($flag) && $t - (int)@file_get_contents($flag) < 60) return;
    @file_put_contents($flag, (string)$t);
    $list = rows("SELECT f.*, r.origin, r.dest, ad.city dest_city FROM flights f JOIN routes r ON r.id=f.route_id JOIN airports ad ON ad.code=r.dest
        WHERE f.status NOT IN ('arrived','cancelled') AND f.dep_at BETWEEN ? AND ?", [date('Y-m-d H:i:s', $t - 3 * 86400), date('Y-m-d H:i:s', $t + 26 * 3600)]);
    foreach ($list as $f) {
        $d = strtotime($f['dep_at']) + (int)$f['delay_min'] * 60; $a = strtotime($f['arr_at']) + (int)$f['delay_min'] * 60;
        $want = $t < $d - 24 * 3600 ? 'scheduled' : ($t < $d - 40 * 60 ? 'checkin' : ($t < $d ? 'boarding' : ($t < $a ? 'departed' : ($t < $a + 3 * 3600 ? 'delayed' : 'arrived'))));
        $cur = $f['status'] === 'delayed' && $t < $a ? 1 : (FLOW_RANK[$f['status']] ?? 0);   // a delay set before departure does not hold the flight back
        if (FLOW_RANK[$want] <= $cur) continue;
        q('UPDATE flights SET status=? WHERE id=?', [$want, $f['id']]);
        if ($want === 'boarding') notify_flight((int)$f['id'], 'boarding', ['flight' => $f['flight_no'], 'gate' => $f['gate']], ['checked_in']);
        if (FLOW_RANK[$want] >= 3) foreach (rows("SELECT id FROM orders WHERE flight_id=? AND status='checked_in'", [$f['id']]) as $o) { q("UPDATE orders SET status='boarded' WHERE id=?", [$o['id']]); log_status((int)$o['id'], 'boarded', 'gate system'); }
        if ($want === 'arrived') flight_arrive($f, 'system');
    }
}

/* ---------------- departures and arrivals board ---------------- */
function act_board(array $in): array {
    need('staff', 'manager');
    $date = $in['date'] ?? date('Y-m-d'); $ap = $in['ap'] ?? 'ALA'; $dir = ($in['dir'] ?? 'dep') === 'arr' ? 'arr' : 'dep';
    $col = $dir === 'arr' ? 'f.arr_at' : 'f.dep_at'; $end = $dir === 'arr' ? 'r.dest' : 'r.origin';
    $list = rows("SELECT f.id, f.flight_no, f.dep_at, f.arr_at, f.status, f.delay_min, f.delay_reason, f.gate, f.aircraft, f.seats_sold, f.seats_total, r.origin, r.dest, r.intl,
        ao.city origin_city, ad.city dest_city, a.reg FROM flights f JOIN routes r ON r.id=f.route_id JOIN airports ao ON ao.code=r.origin JOIN airports ad ON ad.code=r.dest
        LEFT JOIN aircraft a ON a.id=f.aircraft_id WHERE $col >= ? AND $col < ?" . ($ap ? " AND $end=?" : '') . " ORDER BY $col",
        array_merge([$date . ' 00:00:00', date('Y-m-d', strtotime($date . ' +1 day')) . ' 00:00:00'], $ap ? [$ap] : []));
    return ['flights' => $list, 'now' => now(), 'dir' => $dir];
}

/* ---------------- flight card ---------------- */
function act_flight_card(array $in): array {
    need('staff', 'manager');
    $f = flight_row(int($in['id'])); if (!$f) fail('Flight not found', 404);
    fill_manifest($f);
    $f = flight_row((int)$f['id']);
    $ac = $f['aircraft_id'] ? row('SELECT * FROM aircraft WHERE id=?', [$f['aircraft_id']]) : null;
    $orders = rows("SELECT o.id, o.code, o.seat, o.cabin, o.status, o.fare_type, o.special_meal, o.pax_type, o.channel, COALESCE(o.pax_name, c.name) name, c.segment
        FROM orders o JOIN customers c ON c.id=o.customer_id WHERE o.flight_id=? AND o.status<>'cancelled' ORDER BY o.seat", [$f['id']]);
    $cnt = ['pax' => 0, 'checked' => 0, 'boarded' => 0, 'waiting' => 0, 'children' => 0];
    $seats = [];
    foreach ($orders as $o) {
        if ($o['status'] === 'booked') continue;
        $cnt['pax']++; if ($o['pax_type'] === 'child') $cnt['children']++;
        if (in_array($o['status'], ['checked_in', 'boarded', 'completed'])) $cnt['checked']++;
        if (in_array($o['status'], ['boarded', 'completed'])) $cnt['boarded']++;
        $seats[$o['seat']] = $o['status'];
    }
    $closed = time() > strtotime($f['dep_at']) + (int)$f['delay_min'] * 60 - 15 * 60;
    $cnt['no_show'] = $closed ? $cnt['checked'] - $cnt['boarded'] : 0;
    $bags = row('SELECT COUNT(*) n, COALESCE(SUM(b.weight),0) kg FROM bags b JOIN orders o ON o.id=b.order_id WHERE o.flight_id=?', [$f['id']]);
    // catering: what passengers ordered, plus the meals the fare includes for everyone else
    $meals = rows("SELECT p.id, p.sku, p.name, p.name_ru, p.kind, p.icon, SUM(oi.qty) qty FROM order_items oi JOIN orders o ON o.id=oi.order_id JOIN products p ON p.id=oi.product_id
        WHERE o.flight_id=? AND o.status<>'cancelled' AND p.category='meal' GROUP BY p.id, p.sku, p.name, p.name_ru, p.kind, p.icon ORDER BY qty DESC", [$f['id']]);
    $eco = count(array_filter($orders, fn($o) => $o['cabin'] === 'economy' && $o['status'] !== 'booked'));
    $biz = count(array_filter($orders, fn($o) => $o['cabin'] === 'business' && $o['status'] !== 'booked'));
    $al = allowance($f, 'economy');
    $pre = (int)val("SELECT COUNT(DISTINCT o.id) FROM order_items oi JOIN orders o ON o.id=oi.order_id JOIN products p ON p.id=oi.product_id WHERE o.flight_id=? AND o.cabin='economy' AND p.category='meal' AND p.kind IN ('hot','snack')", [$f['id']]);
    $special = rows("SELECT special_meal k, COUNT(*) n FROM orders WHERE flight_id=? AND status<>'cancelled' AND special_meal<>'' GROUP BY special_meal", [$f['id']]);
    $std = ['hot' => $al['hot'] ? max(0, $eco - $pre) : 0, 'snack' => $al['snack'] ? max(0, $eco - $pre) : 0, 'biz' => $biz, 'drinks' => $eco + $biz];
    $df = rows("SELECT oi.id, o.seat, COALESCE(o.pax_name, c.name) name, p.sku, p.name pname, p.name_ru, p.icon, p.kind, oi.qty, oi.delivered FROM order_items oi JOIN orders o ON o.id=oi.order_id
        JOIN products p ON p.id=oi.product_id JOIN customers c ON c.id=o.customer_id WHERE o.flight_id=? AND o.status<>'cancelled' AND p.category='dutyfree' ORDER BY o.seat", [$f['id']]);
    $crew = rows('SELECT c.id, c.name, c.role, c.base FROM flight_crew fc JOIN crew c ON c.id=fc.crew_id WHERE fc.flight_id=? ORDER BY CASE fc.role WHEN \'captain\' THEN 0 WHEN \'first_officer\' THEN 1 WHEN \'purser\' THEN 2 ELSE 3 END, c.name', [$f['id']]);
    foreach ($crew as &$c) { $c['hours'] = crew_hours((int)$c['id']); $c['over'] = $c['hours'] > 85; }
    [$all, $bizRows, $ecoRows] = seat_layout($f);
    $adults = $cnt['pax'] - $cnt['children'];
    $expBagsKg = (int)$bags['kg'] + (int)round(max(0, $cnt['pax'] * 0.7 - (int)$bags['n']) * 17);
    return ['flight' => $f, 'aircraft' => $ac, 'counts' => $cnt, 'seats' => $all, 'biz_rows' => $bizRows, 'eco_rows' => $ecoRows, 'seat_status' => (object)$seats,
        'bags' => $bags, 'meals' => $meals, 'std' => $std, 'special' => $special, 'dutyfree' => $df, 'crew' => $crew, 'stages' => stages($f),
        'wb' => wb($f, $adults, $cnt['children'], $expBagsKg), 'econ' => flight_econ($f), 'pax' => array_values(array_filter($orders, fn($o) => $o['status'] !== 'booked')),
        'notified' => (int)val('SELECT COUNT(*) FROM notifications n JOIN orders o ON o.id=n.order_id WHERE o.flight_id=?', [$f['id']]), 'now' => now()];
}

/* ---------------- flight control: status, delay with reason, gate ---------------- */
function act_set_flight(array $in): array {
    $u = need('staff', 'manager');
    $f = flight_row(int($in['id'])); if (!$f) fail('Flight not found', 404);
    $st = $in['status'] ?? $f['status'];
    if (!in_array($st, ['scheduled', 'checkin', 'boarding', 'departed', 'arrived', 'delayed', 'cancelled'])) fail('Unknown status');
    $delay = max(0, int($in['delay_min'] ?? $f['delay_min']));
    $reason = $in['delay_reason'] ?? $f['delay_reason'];
    if ($delay >= 15 && !$reason) fail('Choose the reason for the delay');
    $gate = strtoupper(trim((string)($in['gate'] ?? $f['gate'])));
    q('UPDATE flights SET status=?, delay_min=?, delay_reason=?, gate=? WHERE id=?', [$st, $delay, $delay >= 15 ? $reason : null, $gate, $f['id']]);
    $sent = 0;
    if ($delay !== (int)$f['delay_min'] && $delay >= 15) { $sent += notify_flight((int)$f['id'], 'delay', ['flight' => $f['flight_no'], 'min' => $delay, 'reason' => $reason, 'dep' => date('H:i', strtotime($f['dep_at']) + $delay * 60)]); audit('delay', "{$f['flight_no']} delayed $delay min: $reason"); }
    if ($gate !== (string)$f['gate']) { $sent += notify_flight((int)$f['id'], 'gate', ['flight' => $f['flight_no'], 'gate' => $gate]); audit('gate', "{$f['flight_no']} gate {$f['gate']} → $gate"); }
    if ($st !== $f['status']) {
        audit('status', "{$f['flight_no']} {$f['status']} → $st");
        if ($st === 'boarding') $sent += notify_flight((int)$f['id'], 'boarding', ['flight' => $f['flight_no'], 'gate' => $gate]);
        if ($st === 'cancelled') $sent += notify_flight((int)$f['id'], 'cancelled', ['flight' => $f['flight_no']]);
        if ($st === 'arrived') $sent += flight_arrive($f, $u['name']);
    }
    return ['ok' => 1, 'notified' => $sent];
}

/* ---------------- gate and check-in desk ---------------- */
function act_pax_find(array $in): array {
    need('staff', 'manager');
    $qq = trim((string)($in['q'] ?? '')); if (mb_strlen($qq) < 2) return ['pax' => []];
    $from = date('Y-m-d H:i:s', time() - 8 * 3600); $to = date('Y-m-d H:i:s', time() + 30 * 3600);
    $fid = int($in['flight_id'] ?? 0);
    $sql = "SELECT o.id, o.code, o.seat, o.cabin, o.status, o.fare_type, o.special_meal, o.pax_type, COALESCE(o.pax_name, c.name) name, f.id flight_id, f.flight_no, f.dep_at, f.status flight_status, f.gate, r.origin, r.dest,
        (SELECT COUNT(*) FROM bags b WHERE b.order_id=o.id) bags FROM orders o JOIN customers c ON c.id=o.customer_id JOIN flights f ON f.id=o.flight_id JOIN routes r ON r.id=f.route_id
        WHERE o.status IN ('paid','checked_in','boarded') AND " . ($fid ? 'f.id=?' : 'f.dep_at BETWEEN ? AND ?') . " AND (UPPER(o.code)=? OR UPPER(COALESCE(o.pax_name, c.name)) LIKE ?) ORDER BY f.dep_at LIMIT 20";
    $list = rows($sql, array_merge($fid ? [$fid] : [$from, $to], [strtoupper($qq), '%' . mb_strtoupper($qq) . '%']));
    foreach ($list as &$o) { [$n, $kg] = bag_allow($o); $o['allow_pcs'] = $n; $o['allow_kg'] = $kg; }
    return ['pax' => $list];
}
function act_bag_drop(array $in): array {
    $u = need('staff', 'manager');
    $o = row('SELECT * FROM orders WHERE id=?', [int($in['order_id'])]);
    if (!$o || !in_array($o['status'], ['paid', 'checked_in'])) fail('This passenger cannot drop bags now');
    $w = array_values(array_filter(array_map('intval', $in['weights'] ?? []), fn($x) => $x > 0));
    if (!$w) fail('Enter the weight of each bag');
    foreach ($w as $x) if ($x > 32) fail('A bag over 32 kg must go as cargo');
    [$pcs, $kg] = bag_allow($o);
    $have = (int)val('SELECT COUNT(*) FROM bags WHERE order_id=?', [$o['id']]);
    $fee = 0; $tags = []; $notes = [];
    foreach ($w as $i => $x) {
        $n = $have + $i + 1;
        if ($n > $pcs) { $fee += 12000; $notes[] = ['bag' => $n, 'k' => 'extra']; }
        if ($x > $kg) { $fee += ($x - $kg) * 1500; $notes[] = ['bag' => $n, 'k' => 'over', 'kg' => $x - $kg]; }
        $tag = 'KC' . str_pad((string)(($o['id'] * 7 + ($n - 1) * 13) % 1000000), 6, '0', STR_PAD_LEFT);
        q('INSERT INTO bags (order_id, tag, weight, status, belt, created_at) VALUES (?,?,?,?,?,?)', [$o['id'], $tag, $x, 'dropped', null, now()]);
        $tags[] = $tag;
    }
    if ($o['status'] === 'paid') { q("UPDATE orders SET status='checked_in' WHERE id=?", [$o['id']]); log_status((int)$o['id'], 'checked_in', $u['name']); }
    if ($fee) q('UPDATE orders SET fee_amount = fee_amount + ?, total = total + ? WHERE id=?', [$fee, $fee, $o['id']]);
    notify((int)$o['customer_id'], (int)$o['id'], 'bag', ['tags' => implode(', ', $tags), 'fee' => $fee]);
    audit('bag_drop', "{$o['code']}: " . count($w) . ' bag(s), ' . array_sum($w) . " kg, fee $fee");
    return ['ok' => 1, 'tags' => $tags, 'fee' => $fee, 'notes' => $notes, 'allow' => [$pcs, $kg]];
}

/* ---------------- cabin crew: deliveries and the duty-free trolley ---------------- */
function act_cabin(array $in): array {
    need('staff', 'manager');
    $f = flight_row(int($in['id'] ?? 0));
    if (!$f) {   // pick list: today's departures from Almaty and Astana
        return ['flights' => rows("SELECT f.id, f.flight_no, f.dep_at, f.status, f.aircraft, r.origin, r.dest FROM flights f JOIN routes r ON r.id=f.route_id
            WHERE f.dep_at BETWEEN ? AND ? AND f.status<>'cancelled' ORDER BY f.dep_at", [date('Y-m-d H:i:s', time() - 6 * 3600), date('Y-m-d H:i:s', time() + 20 * 3600)])];
    }
    fill_manifest($f);
    $items = rows("SELECT oi.id, oi.qty, oi.price, oi.delivered, o.seat, COALESCE(o.pax_name, c.name) name, p.sku, p.name pname, p.name_ru, p.category, p.kind, p.icon
        FROM order_items oi JOIN orders o ON o.id=oi.order_id JOIN products p ON p.id=oi.product_id JOIN customers c ON c.id=o.customer_id
        WHERE o.flight_id=? AND o.status<>'cancelled' AND p.category IN ('meal','dutyfree') AND p.sku<>'ML-BIZ' ORDER BY o.seat, p.category", [$f['id']]);
    $special = rows("SELECT o.seat, o.special_meal, COALESCE(o.pax_name, c.name) name FROM orders o JOIN customers c ON c.id=o.customer_id WHERE o.flight_id=? AND o.status<>'cancelled' AND o.special_meal<>'' ORDER BY o.seat", [$f['id']]);
    $trolley = rows('SELECT t.*, p.sku, p.name, p.name_ru, p.icon, p.kind, p.price FROM trolley t JOIN products p ON p.id=t.product_id WHERE t.flight_id=? ORDER BY p.name', [$f['id']]);
    return ['flight' => $f, 'items' => $items, 'special' => $special, 'trolley' => $trolley];
}
function act_deliver(array $in): array {
    need('staff', 'manager');
    q('UPDATE order_items SET delivered = 1 - delivered WHERE id=?', [int($in['id'])]);
    return ['ok' => 1];
}
function act_trolley(array $in): array {
    need('staff', 'manager');
    $f = flight_row(int($in['flight_id'])); if (!$f) fail('Flight not found', 404);
    $op = $in['op'] ?? '';
    $pdo = db(); $pdo->beginTransaction();
    try {
        if ($op === 'load') {
            if (val('SELECT COUNT(*) FROM trolley WHERE flight_id=?', [$f['id']])) throw new Exception('The trolley is already loaded');
            $n = 0;
            foreach (rows("SELECT id, stock FROM products WHERE category='dutyfree' AND stock >= 3") as $p) {
                $k = $p['stock'] >= 40 ? 3 : 2;
                q('INSERT INTO trolley (flight_id, product_id, loaded) VALUES (?,?,?)', [$f['id'], $p['id'], $k]);
                q('UPDATE products SET stock = stock - ? WHERE id=?', [$k, $p['id']]);
                q('INSERT INTO stock_moves (product_id, qty, reason, ref, happened_at) VALUES (?,?,?,?,?)', [$p['id'], -$k, 'trolley', $f['flight_no'], now()]);
                $n += $k;
            }
            audit('trolley', "{$f['flight_no']}: trolley loaded with $n items");
        } elseif ($op === 'sell') {
            $t = row('SELECT * FROM trolley WHERE flight_id=? AND product_id=?', [$f['id'], int($in['product_id'])]);
            if (!$t || $t['sold'] + $t['returned'] >= $t['loaded']) throw new Exception('None left on the trolley');
            $o = row("SELECT * FROM orders WHERE flight_id=? AND seat=? AND status IN ('checked_in','boarded','completed')", [$f['id'], strtoupper(trim((string)($in['seat'] ?? '')))]);
            if (!$o) throw new Exception('No passenger on this seat');
            $p = row('SELECT * FROM products WHERE id=?', [$t['product_id']]);
            q('INSERT INTO order_items (order_id, product_id, qty, price, delivered) VALUES (?,?,?,?,1)', [$o['id'], $p['id'], 1, $p['price']]);
            q('UPDATE orders SET extras_amount = extras_amount + ?, total = total + ? WHERE id=?', [$p['price'], $p['price'], $o['id']]);
            q('UPDATE trolley SET sold = sold + 1 WHERE id=?', [$t['id']]);
        } elseif ($op === 'return') {
            $back = 0;
            foreach (rows('SELECT * FROM trolley WHERE flight_id=? AND loaded > sold + returned', [$f['id']]) as $t) {
                $k = $t['loaded'] - $t['sold'] - $t['returned'];
                q('UPDATE trolley SET returned = returned + ? WHERE id=?', [$k, $t['id']]);
                q('UPDATE products SET stock = stock + ? WHERE id=?', [$k, $t['product_id']]);
                q('INSERT INTO stock_moves (product_id, qty, reason, ref, happened_at) VALUES (?,?,?,?,?)', [$t['product_id'], $k, 'return', $f['flight_no'], now()]);
                $back += $k;
            }
            audit('trolley', "{$f['flight_no']}: $back unsold items returned to the warehouse");
        } else throw new Exception('Unknown trolley step');
        $pdo->commit();
    } catch (Throwable $e) { if ($pdo->inTransaction()) $pdo->rollBack(); fail($e->getMessage()); }
    return ['ok' => 1];
}

/* ---------------- crews ---------------- */
function act_crew(array $in): array {
    need('staff', 'manager');
    $role = $in['role'] ?? ''; $base = $in['base'] ?? '';
    $list = rows("SELECT c.*, (SELECT COUNT(*) FROM flight_crew fc JOIN flights f ON f.id=fc.flight_id WHERE fc.crew_id=c.id AND f.dep_at BETWEEN ? AND ?) next7,
        (SELECT MIN(f.dep_at) FROM flight_crew fc JOIN flights f ON f.id=fc.flight_id WHERE fc.crew_id=c.id AND f.dep_at > ?) next_dep
        FROM crew c WHERE 1=1" . ($role ? ' AND c.role=?' : '') . ($base ? ' AND c.base=?' : '') . ' ORDER BY c.role, c.name', array_merge([now(), date('Y-m-d H:i:s', time() + 7 * 86400), now()], $role ? [$role] : [], $base ? [$base] : []));
    // hours flown in the last 28 days, in one query
    $h = [];
    foreach (rows("SELECT fc.crew_id, SUM(r.duration_min) m FROM flight_crew fc JOIN flights f ON f.id=fc.flight_id JOIN routes r ON r.id=f.route_id WHERE f.dep_at >= ? AND f.dep_at < ? AND f.status<>'cancelled' GROUP BY fc.crew_id", [date('Y-m-d H:i:s', time() - 28 * 86400), now()]) as $r) $h[$r['crew_id']] = round($r['m'] / 60, 1);
    foreach ($list as &$c) { $c['hours'] = $h[$c['id']] ?? 0; $c['over'] = $c['hours'] > 85; }
    usort($list, fn($a, $b) => $b['hours'] <=> $a['hours']);
    return ['crew' => $list, 'limit' => 90];
}
function act_crew_swap(array $in): array {
    need('staff', 'manager');
    $fc = row('SELECT fc.*, c.base, c.name FROM flight_crew fc JOIN crew c ON c.id=fc.crew_id WHERE fc.flight_id=? AND fc.crew_id=?', [int($in['flight_id']), int($in['crew_id'])]);
    if (!$fc) fail('Crew member is not on this flight');
    $f = flight_row((int)$fc['flight_id']);
    $day = substr($f['dep_at'], 0, 10);
    $best = null; $bh = 1e9;
    foreach (rows("SELECT c.id, c.name FROM crew c WHERE c.role=? AND c.base=? AND c.id NOT IN (SELECT fc.crew_id FROM flight_crew fc JOIN flights f ON f.id=fc.flight_id WHERE f.dep_at >= ? AND f.dep_at < ?)", [$fc['role'], $fc['base'], $day . ' 00:00:00', date('Y-m-d', strtotime($day . ' +1 day')) . ' 00:00:00']) as $c) {
        $hh = crew_hours((int)$c['id']); if ($hh < $bh) { $bh = $hh; $best = $c; }
    }
    if (!$best) fail('No reserve crew member is free that day');
    q('UPDATE flight_crew SET crew_id=? WHERE id=?', [$best['id'], $fc['id']]);
    audit('crew', "{$f['flight_no']}: {$fc['name']} replaced by {$best['name']} ({$bh} h in 28 days)");
    return ['ok' => 1, 'new' => $best['name'], 'hours' => $bh];
}

// rest: take a crew member off their flights for the next days; each flight gets the free reserve with the fewest hours
function act_crew_rest(array $in): array {
    need('staff', 'manager');
    $c = row('SELECT * FROM crew WHERE id=?', [int($in['crew_id'])]); if (!$c) fail('Crew member not found', 404);
    $days = max(1, min(7, int($in['days'] ?? 2)));
    $moved = []; $left = [];
    foreach (rows('SELECT fc.id, f.flight_no, f.dep_at FROM flight_crew fc JOIN flights f ON f.id=fc.flight_id WHERE fc.crew_id=? AND f.dep_at BETWEEN ? AND ? ORDER BY f.dep_at', [$c['id'], now(), date('Y-m-d H:i:s', time() + $days * 86400)]) as $x) {
        $day = substr($x['dep_at'], 0, 10); $best = null; $bh = 1e9;
        foreach (rows("SELECT k.id, k.name FROM crew k WHERE k.role=? AND k.base=? AND k.id<>? AND k.id NOT IN (SELECT fc.crew_id FROM flight_crew fc JOIN flights f ON f.id=fc.flight_id WHERE f.dep_at >= ? AND f.dep_at < ?)", [$c['role'], $c['base'], $c['id'], $day . ' 00:00:00', date('Y-m-d', strtotime($day . ' +1 day')) . ' 00:00:00']) as $k) {
            $h = crew_hours((int)$k['id']); if ($h < $bh) { $bh = $h; $best = $k; }
        }
        if ($best) { q('UPDATE flight_crew SET crew_id=? WHERE id=?', [$best['id'], $x['id']]); $moved[] = $x['flight_no'] . ' → ' . $best['name']; } else $left[] = $x['flight_no'];
    }
    audit('crew', "{$c['name']}: $days days of rest, " . count($moved) . ' flights handed over');
    return ['ok' => 1, 'moved' => $moved, 'left' => $left];
}

/* ---------------- fleet and maintenance ---------------- */
function act_fleet(array $in): array {
    need('staff', 'manager');
    $list = rows("SELECT a.*, (SELECT COUNT(*) FROM flights f WHERE f.aircraft_id=a.id AND f.dep_at BETWEEN ? AND ?) today,
        (SELECT MIN(f.dep_at) FROM flights f WHERE f.aircraft_id=a.id AND f.dep_at > ?) next_dep FROM aircraft a ORDER BY a.type, a.reg",
        [date('Y-m-d 00:00:00'), date('Y-m-d 23:59:59'), now()]);
    foreach ($list as &$a) { $a['pct'] = round($a['since_check'] / $a['check_every'] * 100); $a['left'] = $a['check_every'] - $a['since_check']; }
    return ['fleet' => $list, 'types' => AC];
}
function act_fleet_set(array $in): array {
    need('staff', 'manager');
    $a = row('SELECT * FROM aircraft WHERE id=?', [int($in['id'])]); if (!$a) fail('Aircraft not found', 404);
    $to = $in['status'] === 'maintenance' ? 'maintenance' : 'active';
    $moved = [];
    if ($to === 'maintenance') {
        q("UPDATE aircraft SET status='maintenance' WHERE id=?", [$a['id']]);
        // its flights in the next 48 hours go to the least busy active aircraft of the same type
        foreach (rows("SELECT id, flight_no, dep_at FROM flights WHERE aircraft_id=? AND dep_at BETWEEN ? AND ? AND status IN ('scheduled','checkin')", [$a['id'], now(), date('Y-m-d H:i:s', time() + 48 * 3600)]) as $f) {
            $sub = row("SELECT a.id, a.reg, (SELECT COUNT(*) FROM flights f WHERE f.aircraft_id=a.id AND f.dep_at BETWEEN ? AND ?) n FROM aircraft a WHERE a.type=? AND a.status='active' AND a.id<>? ORDER BY n, a.since_check LIMIT 1",
                [date('Y-m-d 00:00:00', strtotime($f['dep_at'])), date('Y-m-d 23:59:59', strtotime($f['dep_at'])), $a['type'], $a['id']]);
            if ($sub) { q('UPDATE flights SET aircraft_id=? WHERE id=?', [$sub['id'], $f['id']]); $moved[] = $f['flight_no'] . ' → ' . $sub['reg']; }
        }
        audit('fleet', "{$a['reg']} sent to maintenance; " . count($moved) . ' flights reassigned');
    } else {
        q("UPDATE aircraft SET status='active', since_check=0 WHERE id=?", [$a['id']]);
        audit('fleet', "{$a['reg']} back in service after its check");
    }
    return ['ok' => 1, 'moved' => $moved];
}

/* ---------------- passenger cases ---------------- */
function act_cases(array $in): array {
    need('staff', 'manager');
    $st = $in['status'] ?? '';
    $list = rows("SELECT k.*, c.name, c.email, o.code, f.flight_no FROM cases k JOIN customers c ON c.id=k.customer_id LEFT JOIN orders o ON o.id=k.order_id LEFT JOIN flights f ON f.id=o.flight_id"
        . ($st ? ' WHERE k.status=?' : '') . " ORDER BY CASE k.status WHEN 'open' THEN 0 WHEN 'in_progress' THEN 1 ELSE 2 END, k.created_at DESC LIMIT 80", $st ? [$st] : []);
    $sum = rows('SELECT status, COUNT(*) n FROM cases GROUP BY status');
    return ['cases' => $list, 'summary' => $sum];
}
function act_case_reply(array $in): array {
    $u = need('staff', 'manager');
    $k = row('SELECT * FROM cases WHERE id=?', [int($in['id'])]); if (!$k) fail('Case not found', 404);
    $st = in_array($in['status'] ?? '', ['open', 'in_progress', 'resolved']) ? $in['status'] : 'in_progress';
    $ans = trim((string)($in['answer'] ?? ''));
    q('UPDATE cases SET status=?, answer=?, staff=?, updated_at=? WHERE id=?', [$st, $ans !== '' ? mb_substr($ans, 0, 500) : $k['answer'], $u['name'], now(), $k['id']]);
    if (!empty($in['miles'])) { q('INSERT INTO miles (customer_id, delta, reason, ref, created_at) VALUES (?,?,?,?,?)', [$k['customer_id'], int($in['miles']), 'goodwill', 'case ' . $k['id'], now()]); }
    notify((int)$k['customer_id'], $k['order_id'] ? (int)$k['order_id'] : null, 'case', ['id' => $k['id'], 'status' => $st]);
    audit('case', "Case #{$k['id']} → $st");
    return ['ok' => 1];
}
function act_audit(array $in): array {
    need('manager');
    return ['log' => rows('SELECT * FROM audit_log ORDER BY created_at DESC, id DESC LIMIT 100')];
}
