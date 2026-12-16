<?php
// The AI part of SkyOps: three small models trained on the system's own data.
//  1. Delay risk: how likely a flight is to leave 15+ minutes late
//     (learned from past flights by route, time of day and month).
//  2. Load forecast: how full a future flight will be, from the booking
//     curve learned from past orders plus the route's usual load; this
//     drives a recommended fare.
//  3. Stock demand: daily use of each on-board product, scaled by the
//     traffic forecast; this drives the reorder suggestions.
require_once __DIR__ . '/db.php';

function band(int $h): string { return $h < 3 ? 'evening' : ($h < 12 ? 'morning' : ($h < 17 ? 'day' : 'evening')); }

// ---------- 1. delay risk ----------
function delay_stats(?string $before = null): array {
    $sql = "SELECT route_id, dep_at, delay_min FROM flights WHERE status IN ('arrived','departed')";
    $p = [];
    if ($before) { $sql .= ' AND dep_at < ?'; $p[] = $before; }
    $all = 0; $allD = 0; $r = []; $rb = []; $m = [];
    foreach (rows($sql, $p) as $f) {
        $d = (int)$f['delay_min'] >= 15 ? 1 : 0;
        $h = (int)substr($f['dep_at'], 11, 2);
        $mo = (int)substr($f['dep_at'], 5, 2);
        $k = $f['route_id'] . '|' . band($h);
        $all++; $allD += $d;
        $r[$f['route_id']][0] = ($r[$f['route_id']][0] ?? 0) + 1; $r[$f['route_id']][1] = ($r[$f['route_id']][1] ?? 0) + $d;
        $rb[$k][0] = ($rb[$k][0] ?? 0) + 1; $rb[$k][1] = ($rb[$k][1] ?? 0) + $d;
        $m[$mo][0] = ($m[$mo][0] ?? 0) + 1; $m[$mo][1] = ($m[$mo][1] ?? 0) + $d;
    }
    return ['all' => $all ? $allD / $all : 0.2, 'n' => $all, 'r' => $r, 'rb' => $rb, 'm' => $m];
}

function delay_risk(array $s, int $routeId, string $depAt): float {
    $pAll = $s['all'];
    [$nr, $dr] = $s['r'][$routeId] ?? [0, 0];
    $pr = ($dr + 10 * $pAll) / ($nr + 10);
    $h = (int)substr($depAt, 11, 2);
    [$nb, $db] = $s['rb'][$routeId . '|' . band($h)] ?? [0, 0];
    $prb = ($db + 6 * $pr) / ($nb + 6);
    $mo = (int)substr($depAt, 5, 2);
    $mf = 1.0;
    if (isset($s['m'][$mo]) && $pAll > 0) { [$nm, $dm] = $s['m'][$mo]; $mf = (($dm + 20 * $pAll) / ($nm + 20)) / $pAll; }
    elseif (in_array($mo, [1, 2]) && isset($s['m'][12])) { [$nm, $dm] = $s['m'][12]; $mf = (($dm + 20 * $pAll) / ($nm + 20)) / $pAll; }
    return max(0.02, min(0.9, $prb * $mf));
}

// Check the model on the last 14 days, trained only on the days before.
function delay_eval(): array {
    $cut = date('Y-m-d 00:00:00', strtotime('-14 days'));
    $s = delay_stats($cut);
    $test = rows("SELECT route_id, dep_at, delay_min FROM flights WHERE status IN ('arrived','departed') AND dep_at >= ?", [$cut]);
    if (!$test) return [];
    $pred = [];
    foreach ($test as $f) $pred[] = [delay_risk($s, (int)$f['route_id'], $f['dep_at']), (int)$f['delay_min'] >= 15 ? 1 : 0];
    usort($pred, fn($a, $b) => $b[0] <=> $a[0]);
    $n = count($pred); $top = (int)max(1, round($n * 0.2));
    $rateAll = array_sum(array_column($pred, 1)) / $n;
    $rateTop = array_sum(array_column(array_slice($pred, 0, $top), 1)) / $top;
    $brier = 0; $brierBase = 0;
    foreach ($pred as [$p, $y]) { $brier += ($p - $y) ** 2; $brierBase += ($s['all'] - $y) ** 2; }
    return [
        'test_flights' => $n, 'delay_rate' => round($rateAll * 100, 1), 'top20_rate' => round($rateTop * 100, 1),
        'lift' => $rateAll > 0 ? round($rateTop / $rateAll, 2) : null,
        'brier' => round($brier / $n, 4), 'brier_base' => round($brierBase / $n, 4),
        'improvement' => $brierBase > 0 ? round((1 - $brier / $brierBase) * 100, 1) : 0,
    ];
}

// ---------- 2. load forecast and fare ----------
// Share of a flight's orders that were already booked d days before departure.
function booking_curve(): array {
    $rows = rows("SELECT o.created_at, f.dep_at FROM orders o JOIN flights f ON f.id=o.flight_id WHERE f.status='arrived' AND o.status<>'cancelled'");
    $cnt = array_fill(0, 61, 0); $n = 0;
    foreach ($rows as $r) {
        $d = (int)floor((strtotime($r['dep_at']) - strtotime($r['created_at'])) / 86400);
        $d = max(0, min(60, $d)); $cnt[$d]++; $n++;
    }
    $curve = []; $acc = 0;
    for ($d = 60; $d >= 0; $d--) { $acc += $cnt[$d]; $curve[$d] = $n ? $acc / $n : exp(-$d / 12); }
    // curve[d] = share booked at least d days before departure
    return $curve;
}

function route_load(): array {
    $out = [];
    foreach (rows("SELECT route_id, dep_at, seats_sold, seats_total FROM flights WHERE status='arrived'") as $f) {
        $wd = (int)date('N', strtotime($f['dep_at']));
        $lf = $f['seats_sold'] / $f['seats_total'];
        $k = $f['route_id'];
        $out[$k]['s'] = ($out[$k]['s'] ?? 0) + $lf; $out[$k]['n'] = ($out[$k]['n'] ?? 0) + 1;
        $out[$k]['w'][$wd]['s'] = ($out[$k]['w'][$wd]['s'] ?? 0) + $lf; $out[$k]['w'][$wd]['n'] = ($out[$k]['w'][$wd]['n'] ?? 0) + 1;
    }
    return $out;
}

function hist_lf(array $rl, int $routeId, string $depAt): float {
    if (!isset($rl[$routeId])) return 0.75;
    $r = $rl[$routeId]; $base = $r['s'] / $r['n'];
    $wd = (int)date('N', strtotime($depAt));
    if (!isset($r['w'][$wd])) return $base;
    return ($r['w'][$wd]['s'] + 3 * $base) / ($r['w'][$wd]['n'] + 3);
}

function forecast_flight(array $f, array $curve, array $rl): array {
    $daysOut = max(0, (strtotime($f['dep_at']) - time()) / 86400);
    $g = $curve[min(60, (int)floor($daysOut))] ?? 1;
    $hist = hist_lf($rl, (int)$f['route_id'], $f['dep_at']);
    $pace = $g > 0.05 ? ($f['seats_sold'] / $f['seats_total']) / $g : $hist;
    $w = max(0.15, min(0.85, $g));
    $lf = max($f['seats_sold'] / $f['seats_total'], min(1.0, $w * $pace + (1 - $w) * $hist));
    $chg = 0; $why = 'usual';
    if ($daysOut < 1) { $rec0 = (int)($f['fare'] ?? $f['base_fare']); return ['lf' => round($lf * 100, 1), 'hist' => round($hist * 100, 1), 'booked_share' => round($g * 100), 'pax' => (int)round($lf * $f['seats_total']), 'change' => 0, 'rec_fare' => $rec0, 'why' => 'closing']; }
    if ($lf >= 0.93) { $chg = 15; $why = 'sellout'; }
    elseif ($lf >= 0.85) { $chg = 7; $why = 'high'; }
    elseif ($lf < 0.55) { $chg = -12; $why = 'weak'; }
    elseif ($lf < 0.65) { $chg = -6; $why = 'low'; }
    $rec = (int)(round($f['base_fare'] * (1 + $chg / 100) / 500) * 500);
    $vsNow = isset($f['fare']) && $f['fare'] > 0 ? round(($rec / $f['fare'] - 1) * 100) : $chg;
    return ['lf' => round($lf * 100, 1), 'hist' => round($hist * 100, 1), 'booked_share' => round($g * 100), 'pax' => (int)round($lf * $f['seats_total']), 'change' => (int)$vsNow, 'rec_fare' => $rec, 'why' => $why];
}

// Backtest: learn route x weekday load from flights before the last 14 days,
// then predict the last 14 days and compare with a flat average.
function load_eval(): array {
    $cut = date('Y-m-d 00:00:00', strtotime('-14 days'));
    $rl = []; $sum = 0; $n0 = 0;
    foreach (rows("SELECT route_id, dep_at, seats_sold, seats_total FROM flights WHERE status='arrived' AND dep_at < ?", [$cut]) as $f) {
        $wd = (int)date('N', strtotime($f['dep_at'])); $lf = $f['seats_sold'] / $f['seats_total']; $k = $f['route_id'];
        $rl[$k]['s'] = ($rl[$k]['s'] ?? 0) + $lf; $rl[$k]['n'] = ($rl[$k]['n'] ?? 0) + 1;
        $rl[$k]['w'][$wd]['s'] = ($rl[$k]['w'][$wd]['s'] ?? 0) + $lf; $rl[$k]['w'][$wd]['n'] = ($rl[$k]['w'][$wd]['n'] ?? 0) + 1;
        $sum += $lf; $n0++;
    }
    if (!$n0) return [];
    $avg = $sum / $n0; $e1 = 0; $e0 = 0; $n = 0;
    foreach (rows("SELECT route_id, dep_at, seats_sold, seats_total FROM flights WHERE status='arrived' AND dep_at >= ?", [$cut]) as $f) {
        $act = $f['seats_sold'] / $f['seats_total'];
        $e1 += abs(hist_lf($rl, (int)$f['route_id'], $f['dep_at']) - $act); $e0 += abs($avg - $act); $n++;
    }
    return $n ? ['flights' => $n, 'mae' => round($e1 / $n * 100, 1), 'mae_base' => round($e0 / $n * 100, 1), 'improvement' => round((1 - $e1 / $e0) * 100, 1)] : [];
}

// ---------- 3. stock demand and reorder ----------
function stock_plan(): array {
    $since = date('Y-m-d', strtotime('-14 days'));
    $use = [];
    foreach (rows("SELECT product_id, SUM(-qty) q FROM stock_moves WHERE reason='sale' AND happened_at >= ? GROUP BY product_id", [$since]) as $r) $use[$r['product_id']] = $r['q'] / 14;
    $paxPast = (int)val("SELECT COALESCE(SUM(seats_sold),0) FROM flights WHERE dep_at >= ? AND dep_at < ? AND status IN ('arrived','departed')", [date('Y-m-d', strtotime('-7 days')), date('Y-m-d')]);
    $curve = booking_curve(); $rl = route_load();
    $paxNext = 0;
    foreach (rows("SELECT f.*, r.base_fare FROM flights f JOIN routes r ON r.id=f.route_id WHERE f.dep_at >= ? AND f.dep_at < ? AND f.status<>'cancelled'", [now(), date('Y-m-d', strtotime('+8 days'))]) as $f)
        $paxNext += forecast_flight($f, $curve, $rl)['pax'];
    $growth = $paxPast > 0 ? max(0.6, min(1.6, $paxNext / $paxPast)) : 1;
    $onOrder = [];
    foreach (rows("SELECT product_id, SUM(qty) q FROM purchase_orders WHERE status='ordered' GROUP BY product_id") as $r) $onOrder[$r['product_id']] = (int)$r['q'];
    $out = [];
    foreach (rows("SELECT p.*, s.name supplier, s.lead_days FROM products p LEFT JOIN suppliers s ON s.id=p.supplier_id WHERE p.stock IS NOT NULL ORDER BY p.category, p.name") as $p) {
        $daily = ($use[$p['id']] ?? 0) * $growth;
        $cover = $daily > 0 ? $p['stock'] / $daily : 99;
        $oo = $onOrder[$p['id']] ?? 0;
        $need = $daily * ($p['lead_days'] + 7) + $p['reorder_level'];
        $sug = (int)(ceil(max(0, $need - $p['stock'] - $oo) / 10) * 10);
        $alert = $p['stock'] <= $p['reorder_level'];
        $level = $alert && ($cover < $p['lead_days'] || $p['stock'] <= $p['reorder_level'] * 0.5) ? 'critical' : ($alert ? 'low' : 'ok');
        $out[] = ['id' => (int)$p['id'], 'sku' => $p['sku'], 'name' => $p['name'], 'name_ru' => $p['name_ru'], 'category' => $p['category'], 'stock' => (int)$p['stock'],
            'reorder_level' => (int)$p['reorder_level'], 'daily' => round($daily, 1), 'cover_days' => round($cover, 1), 'on_order' => $oo,
            'suggest' => $alert ? max($sug, 10) : $sug, 'alert' => $alert, 'level' => $level, 'supplier' => $p['supplier'], 'supplier_id' => (int)$p['supplier_id'], 'lead_days' => (int)$p['lead_days'], 'unit_cost' => (int)$p['unit_cost']];
    }
    return ['items' => $out, 'growth' => round($growth, 2), 'pax_next7' => $paxNext, 'pax_last7' => $paxPast];
}
