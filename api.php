<?php
// SkyOps JSON API. Every screen of the system talks to this one file,
// and every action reads or writes the same database.
require_once __DIR__ . '/ai.php';
require_once __DIR__ . '/ops.php';
require_once __DIR__ . '/mgr.php';
require_once __DIR__ . '/pax.php';
session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
session_start();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$in = json_decode(file_get_contents('php://input') ?: '[]', true) ?: [];
$in = array_merge($_GET, $in);
$a = $in['a'] ?? '';

function out($data) { echo json_encode($data, JSON_UNESCAPED_UNICODE); exit; }
function fail(string $msg, int $code = 400) { http_response_code($code); out(['error' => $msg]); }
function me(): ?array { return $_SESSION['user'] ?? null; }
function need(string ...$roles): array {
    $u = me();
    if (!$u) fail('Please log in', 401);
    if ($roles && !in_array($u['role'], $roles)) fail('Not allowed for your role', 403);
    return $u;
}
function int($v): int { return (int)($v ?? 0); }

const FLOW = ['booked', 'paid', 'checked_in', 'boarded', 'completed'];

function log_status(int $orderId, string $status, string $by) {
    q('INSERT INTO order_status_log (order_id, status, happened_at, by_user) VALUES (?,?,?,?)', [$orderId, $status, now(), $by]);
}

// Seats sold through other channels (agencies, airport desks) are not in our
// orders table, so they are placed on the map in a fixed pseudo-random way.
function taken_seats(array $f): array {
    [$all] = seat_layout($f);
    $ours = array_column(rows("SELECT seat FROM orders WHERE flight_id=? AND status<>'cancelled' AND seat IS NOT NULL", [$f['id']]), 'seat');
    $other = max(0, (int)$f['seats_sold'] - count($ours));
    mt_srand((int)$f['id'] * 7919);
    $pool = array_values(array_diff($all, $ours));
    for ($i = count($pool) - 1; $i > 0; $i--) { $j = mt_rand(0, $i); [$pool[$i], $pool[$j]] = [$pool[$j], $pool[$i]]; }
    return array_merge($ours, array_slice($pool, 0, $other));
}

function promo_for(?int $customerId, int $intl): ?array {
    if (!$customerId) return null;
    $seg = val('SELECT segment FROM customers WHERE id=?', [$customerId]);
    foreach (rows('SELECT * FROM promos WHERE active=1 AND segment=? ORDER BY discount_pct DESC', [$seg]) as $p) {
        if ($p['scope'] === 'all' || ($p['scope'] === 'domestic' && !$intl) || ($p['scope'] === 'international' && $intl)) return $p;
    }
    return null;
}

function flight_row(int $id): ?array {
    return row("SELECT f.*, r.origin, r.dest, r.duration_min, r.base_fare, r.intl, ao.city origin_city, ad.city dest_city
        FROM flights f JOIN routes r ON r.id=f.route_id JOIN airports ao ON ao.code=r.origin JOIN airports ad ON ad.code=r.dest WHERE f.id=?", [$id]);
}

// Passengers who booked through agencies, the airport desk or the call centre.
// They are written into orders the first time a flight is opened in operations
// (from two days back to three days ahead), so every flight has its full list.
function fill_manifest(array $f): void {
    $dep = strtotime($f['dep_at']);
    if ($dep < strtotime('-2 days') || $dep > strtotime('+3 days') || $f['status'] === 'cancelled') return;
    $ours = (int)val("SELECT COUNT(*) FROM orders WHERE flight_id=? AND status<>'cancelled'", [$f['id']]);
    if ($ours >= (int)$f['seats_sold']) return;
    [$all, $bizRows] = seat_layout($f);
    $seats = array_slice(taken_seats($f), $ours);
    $nC = (int)val('SELECT MAX(id) FROM customers');
    mt_srand((int)$f['id'] * 104729);
    $chan = ['agency', 'agency', 'agency', 'airport', 'airport', 'callcenter'];
    $rows = []; $logs = [];
    foreach ($seats as $k => $seat) {
        $biz = (int)$seat <= $bizRows;
        $p = mt_rand(1, 100);
        $st = match (true) {
            $f['status'] === 'arrived' => 'completed',
            $f['status'] === 'departed' => 'boarded',
            $f['status'] === 'boarding' => $p <= 78 ? 'boarded' : 'checked_in',
            $dep - time() < 30 * 3600 => $p <= 62 ? 'checked_in' : 'paid',
            default => 'paid',
        };
        $created = min(time() - 600, $dep - (int)round(-log(mt_rand(1, 1000) / 1000) * 12 * 86400) - mt_rand(3600, 86400));
        $ticket = (int)($f['fare'] * ($biz ? 2.6 : 1));
        $code = '0' . str_pad(strtoupper(base_convert((string)($f['id'] * 400 + $k), 10, 36)), 5, '0', STR_PAD_LEFT); // starts with 0: never clashes with app codes
        $ft = $biz ? 'business' : ['light', 'standard', 'standard', 'flex'][mt_rand(0, 3)];
        if ($ft === 'light') $ticket = (int)round($ticket * 0.85); elseif ($ft === 'flex') $ticket = (int)round($ticket * 1.3);
        $sm = mt_rand(1, 100) <= 5 ? ['halal', 'vegetarian', 'child', 'gluten_free'][mt_rand(0, 3)] : '';
        $rows[] = [$code, mt_rand(2, max(2, $nC)), $f['id'], $biz ? 'business' : 'economy', $seat, $ticket, 0, 0, $ticket, null, $st, date('Y-m-d H:i:s', $created), date('Y-m-d H:i:s', $created + 300), $chan[mt_rand(0, 5)], $ft, $sm];
    }
    $pdo = db(); $pdo->beginTransaction();
    foreach (array_chunk($rows, 100) as $ch) {
        $sql = 'INSERT INTO orders (code, customer_id, flight_id, cabin, seat, ticket_amount, extras_amount, discount_amount, total, promo_id, status, created_at, paid_at, channel, fare_type, special_meal) VALUES ' . implode(',', array_fill(0, count($ch), '(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)'));
        q($sql, array_merge(...$ch));
    }
    $made = rows("SELECT id, status, created_at, paid_at, cabin, fare_type FROM orders WHERE flight_id=? AND channel IN ('agency','airport','callcenter')", [$f['id']]);
    $bv = [];
    foreach ($made as $o) {
        if (!in_array($o['status'], ['checked_in', 'boarded', 'completed']) || ($o['status'] === 'checked_in' && $dep - time() > 3 * 3600)) continue;
        $k = $o['cabin'] === 'business' ? 2 : ['light' => 0, 'standard' => 1, 'flex' => 2][$o['fare_type']] ?? 1;
        for ($i = 0; $i < $k; $i++) if (mt_rand(1, 100) <= 80) array_push($bv, $o['id'], 'KC' . str_pad((string)(($o['id'] * 7 + $i * 13) % 1000000), 6, '0', STR_PAD_LEFT), mt_rand(8, 23), 'dropped', null, date('Y-m-d H:i:s', $dep - mt_rand(60, 170) * 60));
    }
    foreach (array_chunk($bv, 600) as $ch) q('INSERT INTO bags (order_id, tag, weight, status, belt, created_at) VALUES ' . implode(',', array_fill(0, count($ch) / 6, '(?,?,?,?,?,?)')), $ch);
    foreach (array_chunk($made, 100) as $ch) {
        $v = [];
        foreach ($ch as $o) { $v = array_merge($v, [$o['id'], 'booked', $o['created_at'], 'partner booking'], [$o['id'], $o['status'] === 'paid' ? 'paid' : $o['status'], $o['paid_at'], 'partner booking']); }
        q('INSERT INTO order_status_log (order_id, status, happened_at, by_user) VALUES ' . implode(',', array_fill(0, count($ch) * 2, '(?,?,?,?)')), $v);
    }
    $pdo->commit();
}

// ---------------- what the ticket includes, and pricing of meals and extras ----------------
// Economy: 1 bag of 23 kg, drinks; a snack on flights of 1.5-3 h, a hot meal on 3 h and longer.
// Business: 2 bags of 32 kg, the whole menu, lounge and priority boarding.
function allowance(array $f, string $cabin): array {
    $d = (int)$f['duration_min'];
    if ($cabin === 'business') return ['bags' => 2, 'bag_kg' => 32, 'drink' => 9, 'hot' => 9, 'snack' => 9, 'kids' => 9, 'airport' => 9, 'menu_free' => 1];
    return ['bags' => 1, 'bag_kg' => 23, 'drink' => 1, 'hot' => $d >= 180 ? 1 : 0, 'snack' => $d >= 90 && $d < 180 ? 1 : 0, 'kids' => 0, 'airport' => 0, 'menu_free' => 0];
}
// Hot meals only on flights of 2 h and longer; breakfast only on morning departures.
function on_menu(array $p, array $f): bool {
    if ($p['category'] !== 'meal' || $p['kind'] === 'biz') return $p['category'] !== 'meal';
    if ($p['kind'] === 'hot' && (int)$f['duration_min'] < 120) return false;
    if ($p['sku'] === 'ML-BREAK' && (int)substr($f['dep_at'], 11, 2) >= 12) return false;
    return true;
}
// Price each requested line; $used counts allowance already used on this order.
function price_lines(array $items, array $f, string $cabin, array $used = []): array {
    $al = allowance($f, $cabin); $out = []; $extras = 0;
    foreach ($items as $it) {
        $p = row('SELECT * FROM products WHERE id=?', [int($it['id'] ?? 0)]);
        $qty = max(1, min(5, int($it['qty'] ?? 1)));
        if (!$p) continue;
        if (!on_menu($p, $f)) throw new Exception($p['name'] . ' is not served on this flight');
        if ($p['stock'] !== null && $p['stock'] < $qty) throw new Exception($p['name'] . ' is out of stock');
        $key = $p['category'] === 'meal' ? $p['kind'] : ($p['kind'] === 'airport' ? 'airport' : '');
        $free = 0;
        if ($key !== '' && isset($al[$key])) { $left = max(0, $al[$key] - ($used[$key] ?? 0)); $free = min($qty, $left); $used[$key] = ($used[$key] ?? 0) + $free; }
        if ($free > 0) $out[] = [$p, $free, 0];
        if ($qty - $free > 0) { $out[] = [$p, $qty - $free, (int)$p['price']]; $extras += ($qty - $free) * $p['price']; }
    }
    return [$out, $extras, $used];
}
function save_lines(int $oid, array $lines, string $code) {
    foreach ($lines as [$p, $qty, $price]) {
        q('INSERT INTO order_items (order_id, product_id, qty, price) VALUES (?,?,?,?)', [$oid, $p['id'], $qty, $price]);
        if ($p['stock'] !== null) {
            q('UPDATE products SET stock = stock - ? WHERE id=?', [$qty, $p['id']]);
            q('INSERT INTO stock_moves (product_id, qty, reason, ref, happened_at) VALUES (?,?,?,?,?)', [$p['id'], -$qty, 'sale', 'order ' . $code, now()]);
        }
    }
}
const PRODUCT_COLS = 'id, sku, name, name_ru, category, kind, icon, price, stock';

function tier(int $flights): string { return $flights >= 12 ? 'gold' : ($flights >= 5 ? 'silver' : 'basic'); }

if ($a !== 'me') auto_status();
switch ($a) {

// ---------------- session ----------------
case 'me':
    out(['user' => me()]);

case 'login':
    $u = row('SELECT * FROM users WHERE email=?', [strtolower(trim($in['email'] ?? ''))]);
    if (!$u || !password_verify($in['password'] ?? '', $u['pass_hash'])) fail('Wrong e-mail or password', 401);
    $_SESSION['user'] = ['id' => (int)$u['id'], 'email' => $u['email'], 'role' => $u['role'], 'name' => $u['name'], 'customer_id' => $u['customer_id'] ? (int)$u['customer_id'] : null];
    out(['user' => $_SESSION['user']]);

case 'logout':
    session_destroy();
    out(['ok' => 1]);

case 'register':
    $email = strtolower(trim($in['email'] ?? ''));
    $name = trim($in['name'] ?? '');
    $seg = in_array($in['segment'] ?? '', ['student', 'family', 'business', 'regular']) ? $in['segment'] : 'regular';
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($name) < 3 || strlen($in['password'] ?? '') < 6) fail('Enter your name, a valid e-mail and a password of 6+ characters');
    if (val('SELECT id FROM users WHERE email=?', [$email])) fail('This e-mail is already registered');
    q('INSERT INTO customers (name, email, phone, city, segment, birth_year, created_at) VALUES (?,?,?,?,?,?,?)', [$name, $email, $in['phone'] ?? '', $in['city'] ?? 'Almaty', $seg, null, now()]);
    $cid = (int)db()->lastInsertId();
    q('INSERT INTO users (email, pass_hash, role, name, customer_id) VALUES (?,?,?,?,?)', [$email, password_hash($in['password'], PASSWORD_DEFAULT), 'customer', $name, $cid]);
    $_SESSION['user'] = ['id' => (int)db()->lastInsertId(), 'email' => $email, 'role' => 'customer', 'name' => $name, 'customer_id' => $cid];
    out(['user' => $_SESSION['user']]);

// ---------------- customer side ----------------
case 'airports':
    out(['airports' => rows('SELECT a.* FROM airports a WHERE a.code IN (SELECT origin FROM routes) OR a.code IN (SELECT dest FROM routes) ORDER BY a.country<>\'Kazakhstan\', a.city'),
         'routes' => rows('SELECT id, origin, dest FROM routes')]);

case 'search':
    $from = $in['from'] ?? ''; $to = $in['to'] ?? ''; $date = $in['date'] ?? date('Y-m-d');
    $u = me();
    $list = rows("SELECT f.id, f.flight_no, f.dep_at, f.arr_at, f.aircraft, f.seats_total, f.seats_sold, f.fare, f.status, f.route_id, r.origin, r.dest, r.duration_min, r.intl, ao.city origin_city, ad.city dest_city
        FROM flights f JOIN routes r ON r.id=f.route_id JOIN airports ao ON ao.code=r.origin JOIN airports ad ON ad.code=r.dest
        WHERE f.dep_at >= ? AND f.dep_at < ? AND f.dep_at > ? AND f.status IN ('scheduled','checkin')"
        . ($from ? ' AND r.origin=?' : '') . ($to ? ' AND r.dest=?' : '') . ' ORDER BY f.dep_at LIMIT 60',
        array_merge([$date . ' 00:00:00', date('Y-m-d', strtotime($date . ' +3 days')) . ' 00:00:00', now()], $from ? [$from] : [], $to ? [$to] : []));
    $ds = delay_stats();
    foreach ($list as &$f) {
        $p = promo_for($u['customer_id'] ?? null, (int)$f['intl']);
        $f['promo_pct'] = $p ? (int)$p['discount_pct'] : 0;
        $f['price'] = (int)round($f['fare'] * (1 - $f['promo_pct'] / 100));
        $f['seats_left'] = $f['seats_total'] - $f['seats_sold'];
        $f['ontime'] = (int)round((1 - delay_risk($ds, (int)$f['route_id'], $f['dep_at'])) * 100);
    }
    out(['flights' => $list]);

case 'flight':
    $f = flight_row(int($in['id']));
    if (!$f) fail('Flight not found', 404);
    $u = me();
    $p = promo_for($u['customer_id'] ?? null, (int)$f['intl']);
    [$all, $bizRows, $ecoRows] = seat_layout($f);
    $ds = delay_stats();
    $extras = rows('SELECT ' . PRODUCT_COLS . " FROM products WHERE sku<>'ML-BIZ' ORDER BY category, price");
    $extras = array_values(array_filter($extras, fn($e) => on_menu($e, $f)));
    foreach ($extras as &$e) { $e['available'] = $e['stock'] === null || $e['stock'] > 0; unset($e['stock']); }
    out(['flight' => $f, 'promo' => $p, 'biz_rows' => $bizRows, 'eco_rows' => $ecoRows, 'seats' => $all, 'taken' => taken_seats($f), 'rate' => USD_KZT,
         'allowance' => ['economy' => allowance($f, 'economy'), 'business' => allowance($f, 'business')],
         'ontime' => (int)round((1 - delay_risk($ds, (int)$f['route_id'], $f['dep_at'])) * 100), 'extras' => $extras,
         'fares' => ['light' => fare_price($f, 'economy', 'light'), 'standard' => fare_price($f, 'economy', 'standard'), 'flex' => fare_price($f, 'economy', 'flex'), 'business' => fare_price($f, 'business', 'business')],
         'dest' => dest_info($f['dest']), 'exit_rows' => exit_rows($bizRows, $ecoRows),
         'prefs' => $u && $u['role'] === 'customer' ? row('SELECT pref_seat, pref_meal FROM customers WHERE id=?', [$u['customer_id']]) : null,
         'miles' => $u && $u['role'] === 'customer' ? miles_balance((int)$u['customer_id']) : 0]);

case 'book':
    $u = need('customer');
    $pdo = db();
    $pdo->beginTransaction();
    try {
        $f = flight_row(int($in['flight_id']));
        if (!$f || strtotime($f['dep_at']) < time() || !in_array($f['status'], ['scheduled', 'checkin'])) throw new Exception('This flight is no longer on sale');
        if ($f['seats_sold'] >= $f['seats_total']) throw new Exception('The flight is sold out');
        $cabin = ($in['cabin'] ?? '') === 'business' ? 'business' : 'economy';
        $seat = strtoupper(trim($in['seat'] ?? ''));
        [$all, $bizRows] = seat_layout($f);
        if (!in_array($seat, $all)) throw new Exception('Choose a seat');
        $isBizSeat = (int)$seat <= $bizRows;
        if ($isBizSeat !== ($cabin === 'business')) throw new Exception('This seat is in the other cabin');
        if (in_array($seat, taken_seats($f))) throw new Exception('Seat ' . $seat . ' was just taken, choose another');
        $ft = $cabin === 'business' ? 'business' : (isset(FARES[$in['fare_type'] ?? '']) ? $in['fare_type'] : 'standard');
        $ticket = fare_price($f, $cabin, $ft);
        $meal = in_array($in['special_meal'] ?? '', SPECIAL) ? $in['special_meal'] : '';
        $promo = promo_for($u['customer_id'], (int)$f['intl']);
        $disc = $promo ? (int)round($ticket * $promo['discount_pct'] / 100) : 0;
        [$lines, $extras] = price_lines($in['items'] ?? [], $f, $cabin);
        $code = new_code();
        $total = $ticket - $disc + $extras;
        q('INSERT INTO orders (code, customer_id, flight_id, cabin, seat, ticket_amount, extras_amount, discount_amount, total, promo_id, status, created_at, paid_at, channel, fare_type, special_meal) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
          [$code, $u['customer_id'], $f['id'], $cabin, $seat, $ticket, $extras, $disc, $total, $promo['id'] ?? null, 'booked', now(), null, ($in['mobile'] ?? 0) ? 'mobile' : 'web', $ft, $meal]);
        $oid = (int)$pdo->lastInsertId();
        save_lines($oid, $lines, $code);
        $mu = use_miles((int)$u['customer_id'], $oid, $code, $extras, !empty($in['miles'])); $total -= $mu;
        q('UPDATE flights SET seats_sold = seats_sold + 1 WHERE id=?', [$f['id']]);
        log_status($oid, 'booked', $u['name']);
        $pdo->commit();
    } catch (Throwable $e) { $pdo->rollBack(); fail($e->getMessage()); }
    out(['code' => $code, 'total' => $total, 'discount' => $disc, 'promo' => $promo['name'] ?? null, 'miles_used' => $mu]);

case 'pay':
    $u = need('customer');
    $o = row('SELECT * FROM orders WHERE code=? AND customer_id=?', [$in['code'] ?? '', $u['customer_id']]);
    if (!$o) fail('Order not found', 404);
    if ($o['status'] !== 'booked') fail('This order is already paid');
    q("UPDATE orders SET status='paid', paid_at=? WHERE id=?", [now(), $o['id']]);
    log_status((int)$o['id'], 'paid', 'test payment gateway');
    out(['ok' => 1, 'payment_ref' => 'TEST-' . strtoupper(substr(md5($o['code'] . microtime()), 0, 10))]);

case 'checkin':
    $u = need('customer');
    $o = row('SELECT o.*, f.dep_at FROM orders o JOIN flights f ON f.id=o.flight_id WHERE o.code=? AND o.customer_id=?', [$in['code'] ?? '', $u['customer_id']]);
    if (!$o) fail('Order not found', 404);
    if ($o['status'] !== 'paid') fail('Only paid tickets can be checked in');
    if (strtotime($o['dep_at']) - time() > 30 * 3600) fail('Online check-in opens 30 hours before departure');
    q("UPDATE orders SET status='checked_in' WHERE id=?", [$o['id']]);
    log_status((int)$o['id'], 'checked_in', $u['name']);
    out(['ok' => 1]);

case 'cancel':
    $u = need('customer');
    $o = row('SELECT * FROM orders WHERE code=? AND customer_id=?', [$in['code'] ?? '', $u['customer_id']]);
    if (!$o || !in_array($o['status'], ['booked', 'paid'])) fail('This order cannot be cancelled');
    $pdo = db(); $pdo->beginTransaction();
    q("UPDATE orders SET status='cancelled' WHERE id=?", [$o['id']]);
    q('UPDATE flights SET seats_sold = seats_sold - 1 WHERE id=?', [$o['flight_id']]);
    foreach (rows('SELECT oi.*, p.stock FROM order_items oi JOIN products p ON p.id=oi.product_id WHERE oi.order_id=?', [$o['id']]) as $it) {
        if ($it['stock'] === null) continue;
        q('UPDATE products SET stock = stock + ? WHERE id=?', [$it['qty'], $it['product_id']]);
        q('INSERT INTO stock_moves (product_id, qty, reason, ref, happened_at) VALUES (?,?,?,?,?)', [$it['product_id'], $it['qty'], 'return', 'order ' . $o['code'], now()]);
    }
    log_status((int)$o['id'], 'cancelled', $u['name']);
    $pdo->commit();
    out(['ok' => 1]);

case 'catalog':
    // menu and duty-free: every product with its shelf and picture, plus the trips it can be ordered for
    $u = me();
    $items = rows('SELECT ' . PRODUCT_COLS . " FROM products WHERE category IN ('meal','dutyfree') AND sku<>'ML-BIZ' ORDER BY category, kind, price");
    foreach ($items as &$e) { $e['available'] = $e['stock'] === null || $e['stock'] > 0; unset($e['stock']); }
    $trips = [];
    if ($u && $u['role'] === 'customer') {
        $trips = rows("SELECT o.code, o.cabin, o.seat, o.status, f.id flight_id, f.flight_no, f.dep_at, r.origin, r.dest, r.intl, r.duration_min, ao.city origin_city, ad.city dest_city
            FROM orders o JOIN flights f ON f.id=o.flight_id JOIN routes r ON r.id=f.route_id JOIN airports ao ON ao.code=r.origin JOIN airports ad ON ad.code=r.dest
            WHERE o.customer_id=? AND o.status IN ('booked','paid','checked_in') AND f.dep_at > ? ORDER BY f.dep_at LIMIT 10", [$u['customer_id'], date('Y-m-d H:i:s', time() + 3 * 3600)]);
        foreach ($trips as &$tr) { $ff = flight_row((int)$tr['flight_id']); $tr['allowance'] = allowance($ff, $tr['cabin']); $tr['menu'] = array_values(array_map(fn($p) => (int)$p['id'], array_filter(rows('SELECT ' . PRODUCT_COLS . " FROM products WHERE category='meal'"), fn($p) => on_menu($p, $ff)))); }
    }
    out(['items' => $items, 'trips' => $trips, 'rate' => USD_KZT]);

case 'addon':
    // pre-order meals or duty-free for a ticket already bought (closes 3 hours before departure)
    $u = need('customer');
    $o = row('SELECT * FROM orders WHERE code=? AND customer_id=?', [$in['code'] ?? '', $u['customer_id']]);
    if (!$o || !in_array($o['status'], ['booked', 'paid', 'checked_in'])) fail('This ticket cannot take orders');
    $f = flight_row((int)$o['flight_id']);
    if (strtotime($f['dep_at']) - time() < 3 * 3600) fail('Pre-orders close 3 hours before departure');
    $used = [];
    foreach (rows("SELECT p.category, p.kind, oi.qty FROM order_items oi JOIN products p ON p.id=oi.product_id WHERE oi.order_id=? AND oi.price=0", [$o['id']]) as $x) {
        $k = $x['category'] === 'meal' ? $x['kind'] : ($x['kind'] === 'airport' ? 'airport' : ''); if ($k !== '') $used[$k] = ($used[$k] ?? 0) + $x['qty'];
    }
    $pdo = db(); $pdo->beginTransaction();
    try {
        [$lines, $extras] = price_lines($in['items'] ?? [], $f, $o['cabin'], $used);
        if (!$lines) throw new Exception('Your basket is empty');
        save_lines((int)$o['id'], $lines, $o['code']);
        q('UPDATE orders SET extras_amount = extras_amount + ?, total = total + ? WHERE id=?', [$extras, $extras, $o['id']]);
        $mu = use_miles((int)$u['customer_id'], (int)$o['id'], $o['code'], $extras, !empty($in['miles']));
        $pdo->commit();
    } catch (Throwable $e) { if ($pdo->inTransaction()) $pdo->rollBack(); fail($e->getMessage()); }
    out(['ok' => 1, 'charged' => $extras - $mu, 'miles_used' => $mu, 'payment_ref' => 'TEST-' . strtoupper(substr(md5($o['code'] . microtime()), 0, 10))]);

case 'my_orders':
    $u = need('customer');
    $list = rows("SELECT o.*, f.flight_no, f.dep_at, f.arr_at, f.status flight_status, f.delay_min, f.gate, r.origin, r.dest, r.intl, r.duration_min, ao.city origin_city, ad.city dest_city
        FROM orders o JOIN flights f ON f.id=o.flight_id JOIN routes r ON r.id=f.route_id JOIN airports ao ON ao.code=r.origin JOIN airports ad ON ad.code=r.dest
        WHERE o.customer_id=? ORDER BY f.dep_at DESC LIMIT 40", [$u['customer_id']]);
    foreach ($list as &$o) {
        $o['items'] = rows('SELECT p.sku, p.name, p.name_ru, p.category, p.kind, p.icon, oi.qty, oi.price FROM order_items oi JOIN products p ON p.id=oi.product_id WHERE oi.order_id=?', [$o['id']]);
        $o['allowance'] = allowance(['duration_min' => $o['duration_min']], $o['cabin']);
        $o['log'] = rows('SELECT status, happened_at AS at FROM order_status_log WHERE order_id=? ORDER BY happened_at, id', [$o['id']]);
        $fl = ['id' => $o['flight_id'], 'dep_at' => $o['dep_at'], 'arr_at' => $o['arr_at'], 'delay_min' => $o['delay_min'], 'status' => $o['flight_status']];
        $o['bags'] = rows('SELECT tag, weight, status, created_at FROM bags WHERE order_id=? ORDER BY id', [$o['id']]);
        foreach ($o['bags'] as &$b) [$b['state'], $b['belt']] = bag_state($b, $fl); unset($b);
        [$o['allow_pcs'], $o['allow_kg']] = bag_allow($o);
        $o['stars'] = val('SELECT stars FROM reviews WHERE order_id=?', [$o['id']]);
        $o['upgrade'] = row('SELECT bid, status, reason FROM upgrades WHERE order_id=? ORDER BY id DESC LIMIT 1', [$o['id']]);
        $o['rules'] = fare_rules($o['fare_type']);
    }
    unset($o);
    $c = row('SELECT * FROM customers WHERE id=?', [$u['customer_id']]);
    $flown = (int)val("SELECT COUNT(*) FROM orders WHERE customer_id=? AND status='completed'", [$u['customer_id']]);
    $promos = rows('SELECT name, discount_pct, scope FROM promos WHERE active=1 AND segment=?', [$c['segment']]);
    $earned = miles_earned12((int)$u['customer_id']);
    out(['now' => now(), 'rate' => USD_KZT, 'orders' => $list, 'customer' => $c, 'flown' => $flown, 'tier' => miles_tier($earned), 'miles' => miles_balance((int)$u['customer_id']), 'earned12' => $earned, 'promos' => $promos,
        'unread' => (int)val('SELECT COUNT(*) FROM notifications WHERE customer_id=? AND seen=0', [$u['customer_id']])]);

// ---------------- staff ----------------
case 'ops_flights':
    need('staff', 'manager');
    $date = $in['date'] ?? date('Y-m-d');
    $list = rows("SELECT f.*, r.origin, r.dest, r.intl,
        (SELECT COUNT(*) FROM orders o WHERE o.flight_id=f.id AND o.status IN ('paid','checked_in','boarded','completed')) pax,
        (SELECT COUNT(*) FROM orders o WHERE o.flight_id=f.id AND o.status IN ('checked_in','boarded','completed')) checked,
        (SELECT COUNT(*) FROM orders o WHERE o.flight_id=f.id AND o.status IN ('boarded','completed')) boarded
        FROM flights f JOIN routes r ON r.id=f.route_id WHERE f.dep_at >= ? AND f.dep_at < ? ORDER BY f.dep_at", [$date . ' 00:00:00', date('Y-m-d', strtotime($date . ' +1 day')) . ' 00:00:00']);
    foreach ($list as $f0) fill_manifest(flight_row((int)$f0['id']));
    $list = rows("SELECT f.*, r.origin, r.dest, r.intl,
        (SELECT COUNT(*) FROM orders o WHERE o.flight_id=f.id AND o.status IN ('paid','checked_in','boarded','completed')) pax,
        (SELECT COUNT(*) FROM orders o WHERE o.flight_id=f.id AND o.status IN ('checked_in','boarded','completed')) checked,
        (SELECT COUNT(*) FROM orders o WHERE o.flight_id=f.id AND o.status IN ('boarded','completed')) boarded
        FROM flights f JOIN routes r ON r.id=f.route_id WHERE f.dep_at >= ? AND f.dep_at < ? ORDER BY f.dep_at", [$date . ' 00:00:00', date('Y-m-d', strtotime($date . ' +1 day')) . ' 00:00:00']);
    $ds = delay_stats();
    foreach ($list as &$f) $f['risk'] = (int)round(delay_risk($ds, (int)$f['route_id'], $f['dep_at']) * 100);
    out(['flights' => $list]);

case 'flight_pax':
    need('staff', 'manager');
    if ($ff = flight_row(int($in['id']))) fill_manifest($ff);
    out(['pax' => rows("SELECT o.id, o.code, o.seat, o.cabin, o.status, o.total, o.channel, c.name, c.segment,
        (SELECT COUNT(*) FROM order_items oi JOIN products p ON p.id=oi.product_id WHERE oi.order_id=o.id AND p.category='meal') meals,
        (SELECT COUNT(*) FROM order_items oi JOIN products p ON p.id=oi.product_id WHERE oi.order_id=o.id AND p.sku='SV-BAG23') bags
        FROM orders o JOIN customers c ON c.id=o.customer_id WHERE o.flight_id=? ORDER BY o.status, o.seat", [int($in['id'])])]);

case 'set_order':
    $u = need('staff', 'manager');
    $o = row('SELECT * FROM orders WHERE id=?', [int($in['id'])]);
    $to = $in['status'] ?? '';
    if (!$o || !in_array($to, FLOW)) fail('Unknown order or status');
    if (array_search($to, FLOW) !== array_search($o['status'], FLOW) + 1) fail('Orders move one step at a time: ' . implode(' → ', FLOW));
    q('UPDATE orders SET status=?' . ($to === 'paid' ? ', paid_at=?' : '') . ' WHERE id=?', $to === 'paid' ? [$to, now(), $o['id']] : [$to, $o['id']]);
    log_status((int)$o['id'], $to, $u['name']);
    out(['ok' => 1]);

case 'stock':
    need('staff', 'manager');
    out(['plan' => stock_plan(), 'pos' => rows("SELECT po.*, p.sku, p.name, p.name_ru, s.name supplier FROM purchase_orders po JOIN products p ON p.id=po.product_id JOIN suppliers s ON s.id=po.supplier_id ORDER BY CASE WHEN po.status='ordered' THEN 0 ELSE 1 END, po.created_at DESC LIMIT 12"),
         'moves' => rows('SELECT m.*, m.happened_at AS at, p.sku, p.name, p.name_ru FROM stock_moves m JOIN products p ON p.id=m.product_id ORDER BY m.happened_at DESC, m.id DESC LIMIT 15')]);

case 'receive_po':
    $u = need('staff', 'manager');
    $po = row("SELECT * FROM purchase_orders WHERE id=? AND status='ordered'", [int($in['id'])]);
    if (!$po) fail('Purchase order not found');
    $pdo = db(); $pdo->beginTransaction();
    q("UPDATE purchase_orders SET status='received', received_at=? WHERE id=?", [now(), $po['id']]);
    q('UPDATE products SET stock = stock + ? WHERE id=?', [$po['qty'], $po['product_id']]);
    q('INSERT INTO stock_moves (product_id, qty, reason, ref, happened_at) VALUES (?,?,?,?,?)', [$po['product_id'], $po['qty'], 'receipt', 'PO-' . $po['id'], now()]);
    $pdo->commit();
    out(['ok' => 1]);

// ---------------- manager ----------------
case 'reorder':
    $u = need('manager');
    $p = row('SELECT p.*, s.lead_days FROM products p JOIN suppliers s ON s.id=p.supplier_id WHERE p.id=?', [int($in['product_id'])]);
    $qty = int($in['qty']);
    if (!$p || $qty <= 0) fail('Choose a product and a quantity');
    q('INSERT INTO purchase_orders (supplier_id, product_id, qty, status, created_at, eta, received_at, created_by) VALUES (?,?,?,?,?,?,?,?)',
      [$p['supplier_id'], $p['id'], $qty, 'ordered', now(), date('Y-m-d', strtotime('+' . $p['lead_days'] . ' days')), null, $u['name']]);
    out(['ok' => 1, 'eta' => date('Y-m-d', strtotime('+' . $p['lead_days'] . ' days'))]);

case 'suppliers':
    need('staff', 'manager');
    out(['suppliers' => rows("SELECT s.*, (SELECT COUNT(*) FROM products p WHERE p.supplier_id=s.id) products,
        (SELECT COUNT(*) FROM purchase_orders po WHERE po.supplier_id=s.id AND po.status='ordered') open_pos FROM suppliers s ORDER BY s.lead_days")]);

case 'dashboard':
    need('manager');
    $days = in_array(int($in['days'] ?? 30), [7, 30, 60]) ? int($in['days']) : 30;
    $from = date('Y-m-d 00:00:00', strtotime("-$days days"));
    $prevFrom = date('Y-m-d 00:00:00', strtotime('-' . (2 * $days) . ' days'));
    $paid = "o.status IN ('paid','checked_in','boarded','completed') AND o.channel IN ('web','mobile')";
    $k = row("SELECT COALESCE(SUM(o.total),0) revenue, COUNT(*) tickets, COALESCE(SUM(o.extras_amount),0) extras, COALESCE(SUM(o.discount_amount),0) discounts FROM orders o WHERE $paid AND o.created_at >= ?", [$from]);
    $kp = row("SELECT COALESCE(SUM(o.total),0) revenue, COUNT(*) tickets FROM orders o WHERE $paid AND o.created_at >= ? AND o.created_at < ?", [$prevFrom, $from]);
    $ops = row("SELECT AVG(1.0*seats_sold/seats_total) lf, AVG(CASE WHEN delay_min < 15 THEN 1.0 ELSE 0 END) ontime, COUNT(*) n FROM flights WHERE status IN ('arrived','departed') AND dep_at >= ?", [$from]);
    $opsP = row("SELECT AVG(1.0*seats_sold/seats_total) lf, AVG(CASE WHEN delay_min < 15 THEN 1.0 ELSE 0 END) ontime FROM flights WHERE status IN ('arrived','departed') AND dep_at >= ? AND dep_at < ?", [$prevFrom, $from]);
    $plan = stock_plan();
    $alerts = array_values(array_filter($plan['items'], fn($i) => $i['alert']));
    $daily = rows("SELECT DATE(o.created_at) d, SUM(o.total) revenue, COUNT(*) tickets FROM orders o WHERE $paid AND o.created_at >= ? GROUP BY DATE(o.created_at) ORDER BY d", [$from]);
    $routes = rows("SELECT r.origin, r.dest, COUNT(*) flights, AVG(1.0*f.seats_sold/f.seats_total) lf, AVG(CASE WHEN f.delay_min < 15 THEN 1.0 ELSE 0 END) ontime
        FROM flights f JOIN routes r ON r.id=f.route_id WHERE f.status IN ('arrived','departed') AND f.dep_at >= ? GROUP BY r.id, r.origin, r.dest ORDER BY lf DESC", [$from]);
    $segs = rows("SELECT c.segment, COUNT(*) tickets, SUM(o.total) revenue FROM orders o JOIN customers c ON c.id=o.customer_id WHERE $paid AND o.created_at >= ? GROUP BY c.segment ORDER BY revenue DESC", [$from]);
    $latest = rows("SELECT o.code, o.total, o.status, o.channel, o.created_at, c.name, f.flight_no, r.origin, r.dest FROM orders o JOIN customers c ON c.id=o.customer_id JOIN flights f ON f.id=o.flight_id JOIN routes r ON r.id=f.route_id WHERE o.channel IN ('web','mobile') ORDER BY o.created_at DESC, o.id DESC LIMIT 8");
    $today = row("SELECT COUNT(*) n, COALESCE(SUM(total),0) s FROM orders o WHERE $paid AND o.created_at >= ?", [date('Y-m-d 00:00:00')]);
    out(['days' => $days, 'kpi' => [
        'revenue' => (int)$k['revenue'], 'revenue_prev' => (int)$kp['revenue'], 'tickets' => (int)$k['tickets'], 'tickets_prev' => (int)$kp['tickets'],
        'ancillary_share' => $k['revenue'] > 0 ? round($k['extras'] / $k['revenue'] * 100, 1) : 0, 'discounts' => (int)$k['discounts'],
        'load_factor' => round($ops['lf'] * 100, 1), 'load_factor_prev' => round(($opsP['lf'] ?? 0) * 100, 1),
        'ontime' => round($ops['ontime'] * 100, 1), 'ontime_prev' => round(($opsP['ontime'] ?? 0) * 100, 1), 'flights' => (int)$ops['n'],
        'alerts' => count($alerts), 'today_orders' => (int)$today['n'], 'today_revenue' => (int)$today['s']],
        'alerts' => $alerts, 'daily' => $daily, 'routes' => $routes, 'segments' => $segs, 'latest' => $latest, 'server_time' => now()]);

case 'crm':
    need('manager', 'staff');
    $segs = rows("SELECT c.segment, COUNT(DISTINCT c.id) customers, COUNT(o.id) orders, COALESCE(SUM(o.total),0) revenue
        FROM customers c LEFT JOIN orders o ON o.customer_id=c.id AND o.status IN ('paid','checked_in','boarded','completed') GROUP BY c.segment ORDER BY revenue DESC");
    $search = '%' . trim($in['search'] ?? '') . '%';
    $segF = $in['segment'] ?? '';
    $list = rows("SELECT c.id, c.name, c.email, c.city, c.segment, COUNT(o.id) orders, COALESCE(SUM(o.total),0) spent, MAX(o.created_at) last_order,
        SUM(CASE WHEN o.status='completed' THEN 1 ELSE 0 END) flown
        FROM customers c LEFT JOIN orders o ON o.customer_id=c.id AND o.status<>'cancelled'
        WHERE (c.name LIKE ? OR c.email LIKE ?)" . ($segF ? ' AND c.segment=?' : '') . "
        GROUP BY c.id, c.name, c.email, c.city, c.segment ORDER BY spent DESC LIMIT 60", array_merge([$search, $search], $segF ? [$segF] : []));
    foreach ($list as &$c) $c['tier'] = tier((int)$c['flown']);
    $promos = rows("SELECT p.*, (SELECT COUNT(*) FROM orders o WHERE o.promo_id=p.id) uses, (SELECT COALESCE(SUM(discount_amount),0) FROM orders o WHERE o.promo_id=p.id) given,
        (SELECT COUNT(*) FROM customers c WHERE c.segment=p.segment) reach FROM promos p ORDER BY p.active DESC, p.id");
    out(['segments' => $segs, 'customers' => $list, 'promos' => $promos]);

case 'customer':
    need('manager', 'staff');
    $c = row('SELECT * FROM customers WHERE id=?', [int($in['id'])]);
    if (!$c) fail('Customer not found', 404);
    $orders = rows("SELECT o.code, o.cabin, o.seat, o.total, o.discount_amount, o.status, o.created_at, o.channel, f.flight_no, f.dep_at, r.origin, r.dest
        FROM orders o JOIN flights f ON f.id=o.flight_id JOIN routes r ON r.id=f.route_id WHERE o.customer_id=? ORDER BY f.dep_at DESC", [$c['id']]);
    $flown = count(array_filter($orders, fn($o) => $o['status'] === 'completed'));
    $fav = row("SELECT r.origin, r.dest, COUNT(*) n FROM orders o JOIN flights f ON f.id=o.flight_id JOIN routes r ON r.id=f.route_id WHERE o.customer_id=? AND o.status<>'cancelled' GROUP BY r.origin, r.dest ORDER BY n DESC LIMIT 1", [$c['id']]);
    $extras = row("SELECT p.sku, p.name, p.name_ru, SUM(oi.qty) n FROM order_items oi JOIN orders o ON o.id=oi.order_id JOIN products p ON p.id=oi.product_id WHERE o.customer_id=? AND oi.price > 0 GROUP BY p.sku, p.name, p.name_ru ORDER BY n DESC LIMIT 1", [$c['id']]);
    out(['customer' => $c, 'orders' => $orders, 'flown' => $flown, 'tier' => tier($flown), 'spent' => array_sum(array_map(fn($o) => $o['status'] === 'cancelled' ? 0 : (int)$o['total'], $orders)), 'favourite_route' => $fav, 'favourite_extra' => $extras]);

case 'promo_save':
    need('manager');
    $id = int($in['id'] ?? 0);
    $seg = in_array($in['segment'] ?? '', ['student', 'family', 'business', 'regular']) ? $in['segment'] : 'student';
    $scope = in_array($in['scope'] ?? '', ['domestic', 'international', 'all']) ? $in['scope'] : 'all';
    $pct = max(1, min(50, int($in['discount_pct'] ?? 10)));
    $name = trim($in['name'] ?? '') ?: ucfirst($seg) . " -$pct% ($scope)";
    if ($id) q('UPDATE promos SET name=?, segment=?, discount_pct=?, scope=?, active=? WHERE id=?', [$name, $seg, $pct, $scope, int($in['active'] ?? 1) ? 1 : 0, $id]);
    else q('INSERT INTO promos (name, segment, discount_pct, scope, active, created_at) VALUES (?,?,?,?,?,?)', [$name, $seg, $pct, $scope, 1, now()]);
    out(['ok' => 1]);

case 'ai':
    need('manager');
    $curve = booking_curve(); $rl = route_load(); $ds = delay_stats();
    $up = rows("SELECT f.*, r.origin, r.dest, r.base_fare, r.intl FROM flights f JOIN routes r ON r.id=f.route_id WHERE f.dep_at > ? AND f.dep_at < ? AND f.status IN ('scheduled','checkin') ORDER BY f.dep_at", [now(), date('Y-m-d', strtotime('+15 days'))]);
    foreach ($up as &$f) {
        $f = array_merge($f, forecast_flight($f, $curve, $rl));
        $f['risk'] = (int)round(delay_risk($ds, (int)$f['route_id'], $f['dep_at']) * 100);
    }
    unset($f);
    usort($up, fn($x, $y) => [($x['rec_fare'] == $x['fare']) ? 1 : 0, $x['dep_at']] <=> [($y['rec_fare'] == $y['fare']) ? 1 : 0, $y['dep_at']]);
    $byHour = [];
    foreach (rows("SELECT dep_at, delay_min FROM flights WHERE status IN ('arrived','departed')") as $f) {
        $b = band((int)substr($f['dep_at'], 11, 2));
        $byHour[$b][0] = ($byHour[$b][0] ?? 0) + 1; $byHour[$b][1] = ($byHour[$b][1] ?? 0) + ((int)$f['delay_min'] >= 15 ? 1 : 0);
    }
    $bands = [];
    foreach (['morning', 'day', 'evening'] as $b) $bands[] = ['band' => $b, 'rate' => isset($byHour[$b]) ? round($byHour[$b][1] / $byHour[$b][0] * 100, 1) : 0];
    out(['flights' => $up, 'delay_eval' => delay_eval(), 'load_eval' => load_eval(), 'curve' => [0 => round($curve[0] * 100), 3 => round($curve[3] * 100), 7 => round($curve[7] * 100), 14 => round($curve[14] * 100), 30 => round($curve[30] * 100)], 'bands' => $bands, 'stock' => stock_plan()]);

case 'set_fare':
    need('manager');
    $fare = int($in['fare']);
    if ($fare < 5000) fail('Fare is too low');
    q('UPDATE flights SET fare=? WHERE id=?', [$fare, int($in['id'])]);
    out(['ok' => 1]);

default:
    // newer actions live in ops.php as act_<name>()
    if (preg_match('/^[a-z0-9_]+$/', $a) && function_exists('act_' . $a)) out(('act_' . $a)($in));
    fail('Unknown action');
}
