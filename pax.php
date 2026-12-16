<?php
/* SkyOps — passenger features: home page offers and price calendar, fares, preferences and auto seat,
   family booking, miles, notifications, refunds and exchanges, upgrade auction, reviews,
   destination info, "bought together" suggestions and the chat assistant. Loaded by api.php. */

const FARES = ['light' => 0.85, 'standard' => 1.0, 'flex' => 1.3];
const CHILD = 0.75;                 // children 2–11 pay 75% of the adult fare
const SPECIAL = ['halal', 'vegetarian', 'child', 'gluten_free'];

function fare_price(array $f, string $cabin, string $ft, string $type = 'adult'): int {
    $base = $cabin === 'business' ? $f['fare'] * 2.6 : $f['fare'] * (FARES[$ft] ?? 1);
    return (int)round($base * ($type === 'child' ? CHILD : 1) / 100) * 100;
}
// refund and change rules of each fare
function fare_rules(string $ft): array {
    return ['light' => ['refund' => 'none', 'change' => null], 'standard' => ['refund' => 'fee', 'fee' => 20000, 'change' => 15000],
        'flex' => ['refund' => 'full', 'change' => 0], 'business' => ['refund' => 'full', 'change' => 0]][$ft] ?? ['refund' => 'fee', 'fee' => 20000, 'change' => 15000];
}
function miles_balance(int $cid): int { return (int)val('SELECT COALESCE(SUM(delta),0) FROM miles WHERE customer_id=?', [$cid]); }
function miles_earned12(int $cid): int { return (int)val('SELECT COALESCE(SUM(delta),0) FROM miles WHERE customer_id=? AND delta > 0 AND created_at >= ?', [$cid, date('Y-m-d H:i:s', time() - 365 * 86400)]); }
// weather of the month (between the January and July averages), local time and currency of an airport
function dest_info(string $code): array {
    $a = row('SELECT * FROM airports WHERE code=?', [$code]); if (!$a) return [];
    $m = (int)date('n'); $w = (1 - cos(($m - 1) / 6 * M_PI)) / 2;                    // 0 in January, 1 in July
    $sh = $a['lat'] < 0 ? 1 - $w : $w;
    $temp = (int)round($a['t_jan'] + ($a['t_jul'] - $a['t_jan']) * $sh);
    return ['code' => $code, 'city' => $a['city'], 'country' => $a['country'], 'temp' => $temp, 'tz_min' => (int)$a['tz_min'],
        'local' => gmdate('H:i', time() + $a['tz_min'] * 60), 'diff_h' => round(($a['tz_min'] - 300) / 60, 1), 'currency' => $a['currency'], 'per_usd' => (float)$a['per_usd'], 'usd_kzt' => USD_KZT];
}
function act_dest(array $in): array { return dest_info(strtoupper((string)($in['code'] ?? ''))); }

/* ---------------- home: destinations "from $", promos, price calendar ---------------- */
function act_home(array $in): array {
    $from = in_array($in['from'] ?? '', ['ALA', 'NQZ']) ? $in['from'] : 'ALA';
    $list = rows("SELECT r.dest, r.intl, a.city, a.country, MIN(f.fare) fare, COUNT(*) n FROM flights f JOIN routes r ON r.id=f.route_id JOIN airports a ON a.code=r.dest
        WHERE r.origin=? AND f.dep_at > ? AND f.dep_at < ? AND f.status IN ('scheduled','checkin') AND f.seats_sold < f.seats_total GROUP BY r.dest, r.intl, a.city, a.country ORDER BY r.intl DESC, fare",
        [$from, date('Y-m-d H:i:s', time() + 6 * 3600), date('Y-m-d', time() + 31 * 86400)]);
    foreach ($list as &$d) { $i = dest_info($d['dest']); $d['temp'] = $i['temp']; $d['local'] = $i['local']; $d['currency'] = $i['currency']; $d['light'] = (int)round($d['fare'] * FARES['light'] / 100) * 100; }
    $u = me(); $promos = rows('SELECT name, segment, discount_pct, scope FROM promos WHERE active=1');
    $mine = $u && $u['role'] === 'customer' ? row('SELECT segment FROM customers WHERE id=?', [$u['customer_id']]) : null;
    return ['from' => $from, 'dest' => $list, 'promos' => $promos, 'segment' => $mine['segment'] ?? null, 'rate' => USD_KZT];
}
function act_calendar(array $in): array {
    $from = (string)($in['from'] ?? ''); $to = (string)($in['to'] ?? '');
    $days = rows("SELECT SUBSTR(f.dep_at, 1, 10) d, MIN(f.fare) fare, COUNT(*) n FROM flights f JOIN routes r ON r.id=f.route_id WHERE r.origin=? AND r.dest=? AND f.dep_at > ? AND f.dep_at < ?
        AND f.status IN ('scheduled','checkin') AND f.seats_sold < f.seats_total GROUP BY SUBSTR(f.dep_at, 1, 10) ORDER BY d", [$from, $to, now(), date('Y-m-d', time() + 36 * 86400)]);
    return ['days' => $days, 'intl' => (int)val('SELECT intl FROM routes WHERE origin=? AND dest=?', [$from, $to])];
}

/* ---------------- preferences and automatic seats ---------------- */
function act_prefs(array $in): array {
    $u = need('customer');
    $seat = in_array($in['pref_seat'] ?? '', ['window', 'aisle', '']) ? $in['pref_seat'] : '';
    $meal = in_array($in['pref_meal'] ?? '', array_merge(SPECIAL, [''])) ? $in['pref_meal'] : '';
    q('UPDATE customers SET pref_seat=?, pref_meal=? WHERE id=?', [$seat, $meal, $u['customer_id']]);
    return ['ok' => 1];
}
function exit_rows(int $biz, int $eco): array { $r = $biz + (int)round($eco * 0.45); return [$r, $r + 1]; }
// best free seats for n people sitting together; children never in an exit row
function act_auto_seat(array $in): array {
    $f = flight_row(int($in['flight_id'])); if (!$f) fail('Flight not found', 404);
    $cabin = ($in['cabin'] ?? '') === 'business' ? 'business' : 'economy';
    $n = max(1, min(6, int($in['n'] ?? 1))); $kids = max(0, min($n - 1, int($in['children'] ?? 0)));
    $u = me(); $pref = $u && $u['role'] === 'customer' ? (string)val('SELECT pref_seat FROM customers WHERE id=?', [$u['customer_id']]) : '';
    [$all, $bizRows, $ecoRows] = seat_layout($f); $taken = array_flip(taken_seats($f)); $exits = exit_rows($bizRows, $ecoRows);
    $rows = [];
    foreach ($all as $s) { $r = (int)$s; if (($r <= $bizRows) !== ($cabin === 'business')) continue; $rows[$r][] = $s; }
    $best = null; $bestScore = -1e9;
    foreach ($rows as $r => $seats) {
        $sides = $cabin === 'business' ? [['A', 'C'], ['D', 'F']] : [['A', 'B', 'C'], ['D', 'E', 'F']];
        $blocks = $n <= 3 ? $sides : [array_merge($sides[0], $sides[1])];
        foreach ($blocks as $side) {
            $free = array_values(array_filter($side, fn($l) => in_array($r . $l, $seats) && !isset($taken[$r . $l])));
            if (count($free) < $n) continue;
            if ($kids && in_array($r, $exits)) continue;
            // pick n neighbouring letters, preferring the window or the aisle as the passenger likes
            for ($k = 0; $k + $n <= count($free); $k++) {
                $pick = array_slice($free, $k, $n);
                $sc = -$r * 0.15;                                                 // a little closer to the front is better
                if ($pref === 'window' && array_intersect($pick, ['A', 'F'])) $sc += 3;
                if ($pref === 'aisle' && array_intersect($pick, ['C', 'D'])) $sc += 3;
                if (in_array($r, $exits) && $n === 1) $sc += 1;                   // extra legroom for an adult travelling alone
                if ($sc > $bestScore) { $bestScore = $sc; $best = array_map(fn($l) => $r . $l, $pick); }
            }
        }
    }
    $together = (bool)$best;
    if (!$best) {
        // no block left: take the n free seats closest to each other (fewest rows apart), children away from exits
        $free = []; foreach ($rows as $r => $seats) foreach ($seats as $x) if (!isset($taken[$x]) && !($kids && $n > 1 && in_array($r, $exits) && count($free) < $kids)) $free[] = $x;
        $span = 1e9;
        for ($k = 0; $k + $n <= count($free); $k++) { $w = array_slice($free, $k, $n); $sp = (int)end($w) - (int)$w[0]; if ($sp < $span) { $span = $sp; $best = $w; } }
        if (!$best) fail('Not enough free seats in this cabin');
        if ($kids) { // put the adults' seats in exit rows if any fall there
            usort($best, fn($a, $b) => (in_array((int)$b, $exits) <=> in_array((int)$a, $exits)));
        }
    }
    return ['seats' => $best, 'together' => $together, 'exit_rows' => $exits, 'pref' => $pref];
}

/* ---------------- family and group booking ---------------- */
function new_code(): string {
    $letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    do { $c = ''; for ($j = 0; $j < 6; $j++) $c .= $letters[random_int(0, 31)]; } while (val('SELECT id FROM orders WHERE code=?', [$c]));
    return $c;
}
function act_book_group(array $in): array {
    $u = need('customer');
    $pax = array_slice((array)($in['pax'] ?? []), 0, 6); if (count($pax) < 2) fail('Add at least two passengers');
    $pdo = db(); $pdo->beginTransaction();
    try {
        $f = flight_row(int($in['flight_id']));
        if (!$f || strtotime($f['dep_at']) < time() || !in_array($f['status'], ['scheduled', 'checkin'])) throw new Exception('This flight is no longer on sale');
        if ($f['seats_sold'] + count($pax) > $f['seats_total']) throw new Exception('Not enough free seats');
        $cabin = ($in['cabin'] ?? '') === 'business' ? 'business' : 'economy';
        $ft = $cabin === 'business' ? 'business' : (isset(FARES[$in['fare_type'] ?? '']) ? $in['fare_type'] : 'standard');
        [$all, $bizRows, $ecoRows] = seat_layout($f); $taken = array_flip(taken_seats($f)); $exits = exit_rows($bizRows, $ecoRows);
        if (!array_filter($pax, fn($p) => ($p['type'] ?? '') !== 'child')) throw new Exception('A child must travel with an adult');
        $promo = promo_for($u['customer_id'], (int)$f['intl']);
        $group = new_code(); $codes = []; $sum = 0; $seen = [];
        foreach ($pax as $p) {
            $seat = strtoupper(trim($p['seat'] ?? '')); $type = ($p['type'] ?? '') === 'child' ? 'child' : 'adult'; $name = trim(mb_substr((string)($p['name'] ?? ''), 0, 80));
            if ($name === '') throw new Exception('Enter every passenger\'s name');
            if (!in_array($seat, $all) || isset($taken[$seat]) || isset($seen[$seat])) throw new Exception("Seat $seat is not free");
            if (((int)$seat <= $bizRows) !== ($cabin === 'business')) throw new Exception("Seat $seat is in the other cabin");
            if ($type === 'child' && in_array((int)$seat, $exits)) throw new Exception('Children cannot sit in an exit row');
            $seen[$seat] = 1;
            $ticket = fare_price($f, $cabin, $ft, $type); $disc = $promo ? (int)round($ticket * $promo['discount_pct'] / 100) : 0;
            $meal = in_array($p['meal'] ?? '', SPECIAL) ? $p['meal'] : ($type === 'child' ? 'child' : '');
            $code = new_code();
            q('INSERT INTO orders (code, customer_id, flight_id, cabin, seat, ticket_amount, extras_amount, discount_amount, total, promo_id, status, created_at, paid_at, channel, fare_type, special_meal, pax_name, pax_type, group_code) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
                [$code, $u['customer_id'], $f['id'], $cabin, $seat, $ticket, 0, $disc, $ticket - $disc, $promo['id'] ?? null, 'booked', now(), null, ($in['mobile'] ?? 0) ? 'mobile' : 'web', $ft, $meal, $name, $type, $group]);
            log_status((int)$pdo->lastInsertId(), 'booked', $u['name']);
            $codes[] = $code; $sum += $ticket - $disc;
        }
        q('UPDATE flights SET seats_sold = seats_sold + ? WHERE id=?', [count($pax), $f['id']]);
        $pdo->commit();
    } catch (Throwable $e) { if ($pdo->inTransaction()) $pdo->rollBack(); fail($e->getMessage()); }
    return ['group' => $group, 'codes' => $codes, 'total' => $sum];
}
function act_pay_group(array $in): array {
    $u = need('customer');
    $list = rows("SELECT * FROM orders WHERE group_code=? AND customer_id=? AND status='booked'", [(string)($in['group'] ?? ''), $u['customer_id']]);
    if (!$list) fail('Nothing to pay');
    foreach ($list as $o) { q("UPDATE orders SET status='paid', paid_at=? WHERE id=?", [now(), $o['id']]); log_status((int)$o['id'], 'paid', 'test payment gateway'); }
    return ['ok' => 1, 'paid' => count($list), 'payment_ref' => 'TEST-' . strtoupper(substr(md5($in['group'] . microtime()), 0, 10))];
}

/* ---------------- miles and notifications ---------------- */
function act_miles(array $in): array {
    $u = need('customer');
    $earned = miles_earned12($u['customer_id']);
    return ['balance' => miles_balance($u['customer_id']), 'earned12' => $earned, 'tier' => miles_tier($earned),
        'next' => $earned >= 60000 ? null : ['tier' => miles_tier($earned >= 25000 ? 60000 : ($earned >= 8000 ? 25000 : 8000)), 'need' => ($earned >= 25000 ? 60000 : ($earned >= 8000 ? 25000 : 8000)) - $earned],
        'history' => rows('SELECT delta, reason, ref, created_at FROM miles WHERE customer_id=? ORDER BY created_at DESC, id DESC LIMIT 30', [$u['customer_id']])];
}
function act_notifs(array $in): array {
    $u = need('customer');
    $list = rows('SELECT n.*, o.code FROM notifications n LEFT JOIN orders o ON o.id=n.order_id WHERE n.customer_id=? ORDER BY n.created_at DESC, n.id DESC LIMIT 40', [$u['customer_id']]);
    foreach ($list as &$n) $n['params'] = json_decode($n['params'] ?: '{}', true) ?: new stdClass;
    return ['list' => $list, 'unread' => count(array_filter($list, fn($n) => !$n['seen']))];
}
function act_notifs_seen(array $in): array { $u = need('customer'); q('UPDATE notifications SET seen=1 WHERE customer_id=?', [$u['customer_id']]); return ['ok' => 1]; }
// spend miles on extras in the same checkout: 1 mile = 1 tenge, at most the extras amount
function use_miles(int $cid, int $oid, string $code, int $extras, bool $want): int {
    if (!$want || $extras <= 0) return 0;
    $m = min(miles_balance($cid), $extras); if ($m <= 0) return 0;
    q('INSERT INTO miles (customer_id, delta, reason, ref, created_at) VALUES (?,?,?,?,?)', [$cid, -$m, 'redeem', $code, now()]);
    q('UPDATE orders SET miles_used = miles_used + ?, total = total - ? WHERE id=?', [$m, $m, $oid]);
    return $m;
}

/* ---------------- refunds and exchanges ---------------- */
function refund_quote(array $o): array {
    $r = fare_rules($o['fare_type']); $ticket = (int)$o['ticket_amount'] - (int)$o['discount_amount'];
    $taxes = (int)round($ticket * 0.12);           // airport taxes are always returned
    $back = match ($r['refund']) { 'full' => $ticket, 'fee' => max($taxes, $ticket - $r['fee']), default => $taxes };
    $extras = (int)$o['extras_amount'] - (int)$o['miles_used'];
    return ['ticket' => $ticket, 'refund' => $back + max(0, $extras), 'fee' => $ticket - $back, 'miles_back' => (int)$o['miles_used'], 'rule' => $r['refund'], 'fare_type' => $o['fare_type']];
}
function my_order(array $in, array $u): array {
    $o = row('SELECT o.*, f.dep_at, f.route_id, f.status flight_status FROM orders o JOIN flights f ON f.id=o.flight_id WHERE o.code=? AND o.customer_id=?', [$in['code'] ?? '', $u['customer_id']]);
    if (!$o) fail('Order not found', 404);
    return $o;
}
function act_refund_quote(array $in): array { $u = need('customer'); $o = my_order($in, $u); return refund_quote($o); }
function act_refund(array $in): array {
    $u = need('customer'); $o = my_order($in, $u);
    if (!in_array($o['status'], ['paid', 'checked_in'])) fail('This ticket cannot be refunded');
    if (strtotime($o['dep_at']) < time() + 3600) fail('Refunds close 1 hour before departure');
    $q = refund_quote($o);
    $pdo = db(); $pdo->beginTransaction();
    q("UPDATE orders SET status='cancelled', refund_amount=?, fee_amount=fee_amount+? WHERE id=?", [$q['refund'], $q['fee'], $o['id']]);
    q('UPDATE flights SET seats_sold = seats_sold - 1 WHERE id=?', [$o['flight_id']]);
    foreach (rows('SELECT oi.*, p.stock FROM order_items oi JOIN products p ON p.id=oi.product_id WHERE oi.order_id=?', [$o['id']]) as $it)
        if ($it['stock'] !== null) { q('UPDATE products SET stock = stock + ? WHERE id=?', [$it['qty'], $it['product_id']]); q('INSERT INTO stock_moves (product_id, qty, reason, ref, happened_at) VALUES (?,?,?,?,?)', [$it['product_id'], $it['qty'], 'return', 'order ' . $o['code'], now()]); }
    if ($q['miles_back']) q('INSERT INTO miles (customer_id, delta, reason, ref, created_at) VALUES (?,?,?,?,?)', [$u['customer_id'], $q['miles_back'], 'refund', $o['code'], now()]);
    log_status((int)$o['id'], 'cancelled', $u['name']);
    notify((int)$u['customer_id'], (int)$o['id'], 'refund', ['code' => $o['code'], 'amount' => $q['refund']]);
    $pdo->commit();
    return ['ok' => 1] + $q;
}
function act_exchange_options(array $in): array {
    $u = need('customer'); $o = my_order($in, $u);
    $r = fare_rules($o['fare_type']);
    if ($r['change'] === null) return ['allowed' => false, 'flights' => [], 'fee' => null];
    $fl = rows("SELECT f.id, f.flight_no, f.dep_at, f.arr_at, f.fare, f.seats_total, f.seats_sold, f.biz_seats FROM flights f WHERE f.route_id=? AND f.id<>? AND f.dep_at > ? AND f.dep_at < ? AND f.status IN ('scheduled','checkin') AND f.seats_sold < f.seats_total ORDER BY f.dep_at LIMIT 30",
        [$o['route_id'], $o['flight_id'], date('Y-m-d H:i:s', time() + 6 * 3600), date('Y-m-d', strtotime($o['dep_at'] . ' +10 days'))]);
    foreach ($fl as &$f) { $new = fare_price($f, $o['cabin'], $o['fare_type'] === 'business' ? 'standard' : $o['fare_type'], $o['pax_type']); $f['diff'] = max(0, $new - (int)$o['ticket_amount']); $f['pay'] = $f['diff'] + $r['change']; }
    return ['allowed' => true, 'fee' => $r['change'], 'flights' => $fl];
}
function act_exchange(array $in): array {
    $u = need('customer'); $o = my_order($in, $u);
    if (!in_array($o['status'], ['paid', 'checked_in'])) fail('This ticket cannot be changed');
    $opts = act_exchange_options($in); if (!$opts['allowed']) fail('Light fares cannot be changed');
    $nf = null; foreach ($opts['flights'] as $f) if ((int)$f['id'] === int($in['flight_id'])) $nf = $f; if (!$nf) fail('Choose another flight');
    $f = flight_row((int)$nf['id']); [$all, $bizRows] = seat_layout($f); $taken = array_flip(taken_seats($f));
    $letter = preg_replace('/\d+/', '', $o['seat']); $seat = null;
    foreach ([$letter, 'A', 'F', 'C', 'D', 'B', 'E'] as $l) { foreach ($all as $s) if (preg_replace('/\d+/', '', $s) === $l && !isset($taken[$s]) && (((int)$s <= $bizRows) === ($o['cabin'] === 'business'))) { $seat = $s; break 2; } }
    if (!$seat) fail('No free seat in your cabin on that flight');
    $pdo = db(); $pdo->beginTransaction();
    q('UPDATE orders SET flight_id=?, seat=?, status=?, ticket_amount=ticket_amount+?, fee_amount=fee_amount+?, total=total+? WHERE id=?', [$f['id'], $seat, 'paid', $nf['diff'], $opts['fee'], $nf['pay'], $o['id']]);
    q('UPDATE flights SET seats_sold = seats_sold - 1 WHERE id=?', [$o['flight_id']]); q('UPDATE flights SET seats_sold = seats_sold + 1 WHERE id=?', [$f['id']]);
    log_status((int)$o['id'], 'paid', 'exchange');
    notify((int)$u['customer_id'], (int)$o['id'], 'exchange', ['flight' => $f['flight_no'], 'dep' => $f['dep_at'], 'seat' => $seat, 'paid' => $nf['pay']]);
    $pdo->commit();
    return ['ok' => 1, 'seat' => $seat, 'paid' => $nf['pay'], 'payment_ref' => 'TEST-' . strtoupper(substr(md5($o['code'] . microtime()), 0, 10))];
}

/* ---------------- upgrade auction: the AI decides at once ---------------- */
function upgrade_eval(array $o, int $bid): array {
    $f = flight_row((int)$o['flight_id']); [$all, $bizRows] = seat_layout($f);
    $bizSeats = array_values(array_filter($all, fn($s) => (int)$s <= $bizRows)); $taken = array_flip(taken_seats($f));
    $free = array_values(array_filter($bizSeats, fn($s) => !isset($taken[$s])));
    $lf = 1 - count($free) / max(1, count($bizSeats)); $hours = (strtotime($f['dep_at']) - time()) / 3600;
    $gap = (int)round($f['fare'] * 2.6 - $o['ticket_amount']);
    // the emptier business is and the closer the flight, the lower the price we accept; loyal passengers get a small bonus
    $tier = miles_tier(miles_earned12((int)$o['customer_id']));
    $min = $gap * (0.22 + 0.5 * $lf + ($hours > 72 ? 0.12 : 0)) * (['blue' => 1, 'silver' => 0.95, 'gold' => 0.9, 'platinum' => 0.85][$tier]);
    $min = (int)round(max($gap * 0.18, $min) / 1000) * 1000;
    return ['gap' => $gap, 'min' => $min, 'free' => $free, 'biz_lf' => round($lf * 100), 'hours' => (int)$hours, 'tier' => $tier];
}
function act_upgrade_info(array $in): array {
    $u = need('customer'); $o = my_order($in, $u);
    if ($o['cabin'] !== 'economy' || !in_array($o['status'], ['paid', 'checked_in'])) fail('Only economy tickets can bid');
    $e = upgrade_eval($o, 0);
    return ['gap' => $e['gap'], 'suggest' => [(int)round($e['gap'] * 0.2 / 1000) * 1000, (int)round($e['gap'] * 0.6 / 1000) * 1000], 'free' => count($e['free']), 'last' => row('SELECT * FROM upgrades WHERE order_id=? ORDER BY id DESC LIMIT 1', [$o['id']])];
}
function act_upgrade_bid(array $in): array {
    $u = need('customer'); $o = my_order($in, $u);
    if ($o['cabin'] !== 'economy' || !in_array($o['status'], ['paid', 'checked_in'])) fail('Only economy tickets can bid');
    if (strtotime($o['dep_at']) - time() < 2 * 3600) fail('Bids close 2 hours before departure');
    $bid = int($in['bid']); $e = upgrade_eval($o, $bid);
    if ($bid < 5000) fail('The minimum bid is 5 000 ₸');
    if (!$e['free']) { $st = 'rejected'; $why = 'full'; }
    elseif ($bid >= $e['min']) { $st = 'accepted'; $why = 'ok'; }
    else { $st = 'rejected'; $why = 'low'; }
    q('INSERT INTO upgrades (order_id, bid, status, reason, created_at) VALUES (?,?,?,?,?)', [$o['id'], $bid, $st, json_encode(['why' => $why, 'min' => $e['min'], 'biz_lf' => $e['biz_lf']]), now()]);
    $seat = null;
    if ($st === 'accepted') {
        $seat = $e['free'][0];
        q("UPDATE orders SET cabin='business', fare_type='business', seat=?, ticket_amount=ticket_amount+?, total=total+? WHERE id=?", [$seat, $bid, $bid, $o['id']]);
        log_status((int)$o['id'], $o['status'], 'upgrade');
        notify((int)$u['customer_id'], (int)$o['id'], 'upgrade', ['seat' => $seat, 'bid' => $bid]);
    }
    return ['status' => $st, 'why' => $why, 'seat' => $seat, 'hint' => $st === 'rejected' && $why === 'low' ? (int)(ceil($e['min'] / 1000) * 1000) : null, 'biz_lf' => $e['biz_lf']];
}

/* ---------------- reviews ---------------- */
function act_review(array $in): array {
    $u = need('customer'); $o = my_order($in, $u);
    if ($o['status'] !== 'completed') fail('You can rate a flight after it lands');
    if (val('SELECT id FROM reviews WHERE order_id=?', [$o['id']])) fail('You have already rated this flight');
    $stars = max(1, min(5, int($in['stars']))); $c = trim(mb_substr((string)($in['comment'] ?? ''), 0, 400));
    q('INSERT INTO reviews (order_id, customer_id, stars, comment, created_at) VALUES (?,?,?,?,?)', [$o['id'], $u['customer_id'], $stars, $c, now()]);
    $bonus = $c !== '' ? 100 : 0;
    if ($bonus) q('INSERT INTO miles (customer_id, delta, reason, ref, created_at) VALUES (?,?,?,?,?)', [$u['customer_id'], $bonus, 'review', $o['code'], now()]);
    return ['ok' => 1, 'miles' => $bonus];
}

/* ---------------- frequently bought together ---------------- */
function act_suggest(array $in): array {
    $ids = array_map('intval', (array)($in['ids'] ?? []));
    $rules = basket_rules(date('Y-m-d H:i:s', time() - 180 * 86400), 200);
    $out = [];
    foreach ($rules as $r) if (in_array((int)$r['if']['id'], $ids) && !in_array((int)$r['then']['id'], $ids) && !isset($out[$r['then']['id']])) $out[$r['then']['id']] = ['product' => $r['then'], 'because' => $r['if'], 'confidence' => $r['confidence']];
    return ['items' => array_slice(array_values($out), 0, 4)];
}

/* ---------------- chat assistant: intents answered from the database ---------------- */
// city names as passengers type them in Russian and Kazakh (stems, so that case endings still match)
const CITY_ALIAS = ['ALA' => ['алмат'], 'NQZ' => ['астан'], 'CIT' => ['шымкент'], 'SCO' => ['актау', 'ақтау'], 'GUW' => ['атырау'], 'AKX' => ['актоб', 'ақтөбе'], 'UKK' => ['усть-каменог', 'оскемен', 'өскемен'],
    'KZO' => ['кызылорд', 'қызылорда'], 'KGF' => ['караганд', 'қарағанды'], 'PWQ' => ['павлодар'], 'KSN' => ['костана', 'қостанай'], 'URA' => ['уральск', 'орал'], 'PLX' => ['семе'], 'HSA' => ['туркестан', 'түркістан'],
    'DMB' => ['тараз'], 'DXB' => ['дуба'], 'IST' => ['стамбул', 'ыстамбұл'], 'AYT' => ['анталь', 'анталия'], 'TAS' => ['ташкент'], 'FRU' => ['бишкек'], 'ICN' => ['сеул'], 'BKK' => ['бангкок'], 'HKT' => ['пхукет'],
    'FRA' => ['франкфурт'], 'LHR' => ['лондон'], 'AMS' => ['амстердам'], 'CDG' => ['париж'], 'PEK' => ['пекин', 'бейжің'], 'PVG' => ['шанха'], 'URC' => ['урумч', 'үрімші'], 'CAN' => ['гуанчжоу'], 'DEL' => ['дели'],
    'GOI' => ['гоа'], 'TBS' => ['тбилиси'], 'GYD' => ['баку'], 'DYU' => ['душанбе'], 'MLE' => ['мальдив', 'мале'], 'JED' => ['джидд', 'жидда'], 'SSH' => ['шарм'], 'CXR' => ['нячанг', 'нья чанг']];
function find_city(string $txt): ?string {
    foreach (rows('SELECT code, city FROM airports') as $a) {
        if (mb_strpos($txt, mb_strtolower($a['city'])) !== false || preg_match('/\b' . strtolower($a['code']) . '\b/u', $txt)) return $a['code'];
        foreach (CITY_ALIAS[$a['code']] ?? [] as $w) if (mb_strpos($txt, $w) !== false) return $a['code'];
    }
    return null;
}
function has(string $t, array $w): bool { foreach ($w as $x) if (mb_strpos($t, $x) !== false) return true; return false; }
function act_chat(array $in): array {
    $txt = mb_strtolower(trim((string)($in['text'] ?? ''))); $u = me(); $cid = $u && $u['role'] === 'customer' ? (int)$u['customer_id'] : 0;
    $next = $cid ? row("SELECT o.code, o.seat, o.cabin, o.fare_type, o.status, f.id fid, f.flight_no, f.dep_at, f.status fs, f.delay_min, f.gate, r.origin, r.dest, a.city FROM orders o JOIN flights f ON f.id=o.flight_id JOIN routes r ON r.id=f.route_id JOIN airports a ON a.code=r.dest
        WHERE o.customer_id=? AND o.status IN ('booked','paid','checked_in','boarded') AND f.dep_at > ? ORDER BY f.dep_at LIMIT 1", [$cid, date('Y-m-d H:i:s', time() - 6 * 3600)]) : null;
    $A = fn($k, $p = [], $links = []) => ['intent' => $k, 'p' => $p, 'links' => $links];
    if (has($txt, ['багаж', 'baggage', 'bag', 'чемодан', 'kg', 'кг'])) return $A('baggage', ['fare' => $next['fare_type'] ?? null, 'cabin' => $next['cabin'] ?? null]);
    if (has($txt, ['задерж', 'delay', 'кешік', 'статус', 'status', 'выход', 'gate', 'гейт', 'мой рейс', 'my flight', 'рейсім'])) return $next ? $A('flight', $next, [['#/trips', 'trips']]) : $A('noflight', [], [['#/', 'search']]);
    if (has($txt, ['возврат', 'refund', 'вернуть', 'отмен', 'cancel', 'қайтар', 'обмен', 'change', 'поменять', 'ауыстыр'])) return $A('refund', ['fare' => $next['fare_type'] ?? null], [['#/trips', 'trips']]);
    if (has($txt, ['мил', 'mile', 'бонус', 'bonus', 'ұпай'])) return $cid ? $A('miles', ['balance' => miles_balance($cid), 'tier' => miles_tier(miles_earned12($cid))], [['#/profile', 'profile']]) : $A('login', [], [['#/login', 'login']]);
    if (has($txt, ['еда', 'питани', 'меню', 'menu', 'food', 'meal', 'тамақ', 'халал', 'halal', 'вегет', 'vegetar'])) return $A('menu', [], [['#/menu', 'menu']]);
    if (has($txt, ['duty', 'дьюти', 'парфюм', 'perfume', 'сувенир', 'souvenir', 'кәдесый'])) return $A('shop', [], [['#/shop', 'shop']]);
    if (has($txt, ['регистрац', 'check-in', 'checkin', 'check in', 'тіркел'])) return $A('checkin', ['code' => $next['code'] ?? null], [['#/trips', 'trips']]);
    if (has($txt, ['погод', 'weather', 'ауа', 'температур', 'время', 'time', 'уақыт', 'валют', 'currency'])) {
        $code = find_city($txt) ?? ($next['dest'] ?? null);
        return $code ? $A('weather', dest_info($code)) : $A('which_city');
    }
    if (has($txt, ['дешев', 'cheap', 'билет', 'ticket', 'цена', 'price', 'арзан', 'баға', 'лететь', 'fly to', 'ұшу'])) {
        if ($c = find_city($txt)) { $a = row('SELECT code, city FROM airports WHERE code=?', [$c]);
            $f = row("SELECT f.id, f.flight_no, f.dep_at, f.fare, r.origin, r.intl FROM flights f JOIN routes r ON r.id=f.route_id WHERE r.dest=? AND r.origin IN ('ALA','NQZ') AND f.dep_at > ? AND f.status IN ('scheduled','checkin') AND f.seats_sold < f.seats_total ORDER BY f.fare, f.dep_at LIMIT 1", [$a['code'], date('Y-m-d H:i:s', time() + 6 * 3600)]);
            return $f ? $A('cheapest', $f + ['city' => $a['city']], [['#/flight/' . $f['id'], 'open']]) : $A('noroute', ['city' => $a['city']]);
        }
        return $A('which_city');
    }
    if (has($txt, ['привет', 'hello', 'hi', 'сәлем', 'салем', 'здравств'])) return $A('hello');
    if (has($txt, ['оператор', 'human', 'жалоб', 'complain', 'шағым', 'помощь', 'help'])) return $A('human', [], [['mailto:support@skyops.demo', 'email']]);
    return $A('unknown');
}
